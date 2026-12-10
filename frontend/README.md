# Frontend: Fahemny (فهّمني) learning website

An Arabic-first, child-friendly proof of concept for the *Autonomous AI-Powered Personalized
Interactive Learning Platform*. Requirements are in [docs/REQUIREMENTS.md](../docs/REQUIREMENTS.md).

React 19, TypeScript, Vite, Tailwind CSS v4 and React Router.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest + Testing Library
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production bundle in dist/
```

## Demo walkthrough

1. Pick a learner (all synthetic). **Omar** loves football and tends to swap numerator and
   denominator; **Salma** is strong in maths but unsure about the Nile; **Mariam** starts fresh.
2. Open *Fractions: parts of a whole* and pick **8/3**. Fahemny diagnoses the swap, cites the
   (demo) textbook page, picks the pizza activity and shows every step in *Fahemny's notebook*.
3. Finish the pizza, then get a check question themed on the learner's interest. Get it wrong
   again and Fahemny simplifies or revisits a prerequisite; a third miss stops the lesson and
   sends it to the teacher review queue.
4. *My progress* shows mastery growing from seed to flower and what Fahemny noticed.
5. *Grown-ups* (behind a small multiplication question) has consent toggles, data deletion,
   the teacher review queue and *Reset demo*.

The language button switches between Arabic (right to left) and English.

## Structure

```
src/
├── domain/types.ts   # Domain model: lessons, items, misconceptions, student state
├── data/             # Synthetic content: concepts, curriculum excerpts, items, activities, learners
├── agent/            # The tutor loop (pure TypeScript, unit-tested)
│   ├── tutor.ts      #   observe → diagnose → update → plan → retrieve → verify
│   ├── planner.ts    #   chooses reteach / simplify / prerequisite / check / finish
│   ├── retrieve.ts   #   curriculum retrieval (stand-in for BGE-M3 + ChromaDB)
│   ├── verify.ts     #   grounding, exact fraction maths, age and review checks
│   ├── mastery.ts    #   rule-based mastery model
│   └── recommend.ts  #   which lesson to suggest next
├── store/            # App state (learners, consent, review queue), saved to localStorage
├── i18n/             # Locale context, UI copy (ar/en), text formatting with Arabic digits
├── features/
│   ├── lesson/       # Lesson session hook, question card, Fahemny's notebook, finish card
│   └── activities/   # Pizza builder, equal-parts sorter, Nile journey, Nile life map
├── components/       # App shell (sidebar / bottom nav), Fahemny mascot, buttons, fraction visuals, mastery badges
├── pages/            # One file per route
├── lib/              # storage, speech, geometry, cn(); apiClient/sseClient for the backend
└── index.css         # Design tokens from the "المعلّم الذكي للأطفال" template (Alexandria, purple/orchid/butter)
```

## Adding content

- **Question:** add an item to `src/data/items.ts`; tag every wrong choice with a misconception and
  list the item in its lesson. The content-integrity tests check the answer key and run the verifier.
- **Lesson:** add it to `src/data/lessons.ts` with a diagnostic item and check items.
- **Activity:** add its data to `src/data/activities.ts`, a component in `src/features/activities/`,
  and a case in `features/lesson/ActivityView.tsx`.

## Moving the agent to the backend

`agent/tutor.ts` exposes `startSession`, `submitAnswer` and `completeActivity`, which take a
`TutorContext` and return a `TutorTurn`. The same contract can be served by the FastAPI/LangGraph
backend later; `lib/apiClient.ts` and `lib/sseClient.ts` are already in place for that.
