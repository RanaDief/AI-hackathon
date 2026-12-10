import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from '@/App'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { AppProvider } from '@/store/AppProvider'
import '@/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocaleProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </LocaleProvider>
  </StrictMode>,
)
