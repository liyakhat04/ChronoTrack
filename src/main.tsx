import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { ThemeProvider } from './components/theme-provider'
import { Toaster } from 'sonner'

ReactDOM.createRoot(document.getElementById('app') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="chronotrack-theme">
      <BrowserRouter>
        <App />
        <Toaster position="top-right" richColors theme="system" />
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
)

