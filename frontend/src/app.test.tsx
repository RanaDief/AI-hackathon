import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { renderApp } from '@/test/renderApp'

afterEach(() => localStorage.clear())

describe('app', () => {
  it('starts on the welcome screen in Arabic, right to left', async () => {
    renderApp({ locale: 'ar' })
    expect(
      await screen.findByRole('heading', { level: 1, name: 'تعلّم مع فهّمني' }),
    ).toBeInTheDocument()
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.documentElement.lang).toBe('ar')
  })

  it('switches to English', async () => {
    const user = userEvent.setup()
    renderApp({ locale: 'ar' })
    await user.click(await screen.findByRole('button', { name: 'Switch to English' }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn with Fahemny' }),
    ).toBeInTheDocument()
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('opens the lessons after a learner is picked', async () => {
    const user = userEvent.setup()
    const { router } = renderApp()
    await user.click(await screen.findByRole('button', { name: /Omar/ }))
    expect(router.state.location.pathname).toBe('/learn')
    expect(screen.getByRole('heading', { level: 1, name: 'Hi, Omar!' })).toBeInTheDocument()
    expect(screen.getByText('Fahemny suggests')).toBeInTheDocument()
  })

  it('sends learner pages back to the welcome screen when nobody is picked', async () => {
    const { router } = renderApp({ path: '/progress' })
    await screen.findByRole('heading', { name: 'Who is learning today?' })
    expect(router.state.location.pathname).toBe('/')
  })

  it('shows a friendly page for unknown addresses', async () => {
    renderApp({ path: '/nowhere' })
    expect(await screen.findByRole('heading', { name: 'This page flew away' })).toBeInTheDocument()
  })
})

describe('lesson flow', () => {
  it('diagnoses a mistake, teaches with an activity and explains its reasoning', async () => {
    const user = userEvent.setup()
    renderApp({ path: '/learn/fractions-intro', studentId: 'omar' })

    const question = await screen.findByRole('heading', {
      level: 2,
      name: /cut into 8 equal slices/,
    })
    expect(question).toBeInTheDocument()

    // 8/3 is the numerator/denominator swap.
    await user.click(screen.getByRole('button', { name: '8/3' }))
    expect(screen.getByText(/Not this time, and that is okay/)).toBeInTheDocument()

    const notebook = screen.getByRole('complementary', { name: "Fahemny's notebook" })
    expect(
      within(notebook).getByText(/Likely misconception: "Swaps numerator and denominator"/),
    ).toBeInTheDocument()
    // Both the start turn and this turn cite the same textbook page.
    expect(
      within(notebook).getAllByText(
        /Grade 4 Mathematics \(demo edition\), 2025\/2026 edition, page 44/,
      ),
    ).not.toHaveLength(0)

    await user.click(screen.getByRole('button', { name: "Let's play: Build the pizza fraction" }))
    expect(
      screen.getByRole('heading', { level: 2, name: 'Build the pizza fraction' }),
    ).toBeInTheDocument()
  })

  it('completes the pizza activity and confirms with a football question for Omar', async () => {
    const user = userEvent.setup()
    renderApp({ path: '/learn/fractions-intro', studentId: 'omar' })
    await user.click(await screen.findByRole('button', { name: '8/3' }))
    await user.click(screen.getByRole('button', { name: "Let's play: Build the pizza fraction" }))

    // A swapped attempt first: 3 slices, 8 taken is impossible, so cut into 3 and check.
    const more = screen.getByRole('button', { name: 'More slices' })
    await user.click(more)
    await user.click(screen.getByRole('button', { name: 'Check' }))
    expect(screen.getByText(/we need 8 equal slices/)).toBeInTheDocument()

    for (let i = 0; i < 5; i++) await user.click(more)
    const slices = screen.getAllByRole('checkbox')
    expect(slices).toHaveLength(8)
    for (const slice of slices.slice(0, 3)) await user.click(slice)
    await user.click(screen.getByRole('button', { name: 'Check' }))
    await user.click(screen.getByRole('button', { name: "I'm done!" }))

    expect(screen.getByRole('heading', { level: 2, name: /football pitch/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '2/6' }))
    await user.click(screen.getByRole('button', { name: 'See my result' }))
    expect(screen.getByRole('heading', { name: 'Amazing! You got it' })).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Next lesson: The journey of the Nile' }),
    ).toBeInTheDocument()
  })
})

describe("grown-ups' corner", () => {
  it('is behind a simple grown-up question', async () => {
    const user = userEvent.setup()
    renderApp({ path: '/grown-ups', studentId: 'omar' })
    const label = await screen.findByText(/What is \d+ × \d+\?/)
    const [a, b] = label.textContent!.match(/\d+/g)!.map(Number)

    const input = screen.getByRole('textbox')
    await user.type(input, '1')
    await user.click(screen.getByRole('button', { name: 'Enter' }))
    expect(screen.getByText(/Ask a grown-up for help/)).toBeInTheDocument()

    await user.clear(input)
    await user.type(input, String(a * b))
    await user.click(screen.getByRole('button', { name: 'Enter' }))
    expect(screen.getByRole('heading', { level: 1, name: "Grown-ups' corner" })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Mark reviewed' })).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: "Delete Omar's data" }))
    expect(screen.getByRole('status')).toHaveTextContent('Data deleted.')
    expect(screen.getByText('No mix-ups recorded.')).toBeInTheDocument()
  })
})
