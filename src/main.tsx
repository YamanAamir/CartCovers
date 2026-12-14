import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
// basename="/Cart-Covers"
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename="/Cart-Covers" >
      <App />
    </BrowserRouter>
  </StrictMode>,
)
