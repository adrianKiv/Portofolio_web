import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Footer from './partials/Footer.jsx'
import Header from './partials/Header.jsx'
import PortfolioCursor from './components/PortfolioCursor.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import { PrefsProvider } from './i18n/PrefsProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PrefsProvider>
      <SmoothScroll />
      <PortfolioCursor />
      <Header />
      <App />
      <Footer />
    </PrefsProvider>
  </StrictMode>,
)
