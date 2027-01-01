import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/montserrat/latin-400.css'
import '@fontsource/montserrat/latin-500.css'
import '@fontsource/montserrat/latin-600.css'
import '@fontsource/montserrat/latin-700.css'
import '@fontsource/krona-one/latin-400.css'
import '@fontsource/oleo-script/latin-400.css'
import './styles.css'
import './order/order.css'
import App from './App.jsx'
import CustomerApp from './order/CustomerApp.jsx'
import CounterApp from './order/CounterApp.jsx'
import DemoApp from './order/DemoApp.jsx'
import { isLive } from './order/api.js'

// Four pages: the website, customer ordering, the counter, and both side by side.
// Until Supabase is connected, /order shows both sides too, so there is always a counter to answer.
const PAGES = { '/order': isLive ? CustomerApp : DemoApp, '/counter': CounterApp, '/demo': DemoApp }
const Page = PAGES[window.location.pathname.replace(/\/+$/, '')] || App

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
