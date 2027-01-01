import { useState } from 'react'
import CounterApp from './CounterApp.jsx'
import CustomerApp from './CustomerApp.jsx'
import { isLive } from './api.js'
import { load } from './shared.js'

// Both sides on one screen. On a phone, the bar at the bottom switches between them,
// and the counter keeps ringing while the customer side is showing.
export default function DemoApp() {
  const [side, setSide] = useState(() => (isLive && !load('catta-counter') ? 'counter' : 'customer'))
  const [ringing, setRinging] = useState(false)
  return (
    <div className={`d-demo d-${side}`}>
      <div className="d-panes">
        <div className="d-pane d-pane-customer"><CustomerApp embedded /></div>
        <div className="d-pane d-pane-counter"><CounterApp autoStart onRinging={setRinging} /></div>
      </div>
      <nav className="d-switch" aria-label="Side">
        <button type="button" aria-pressed={side === 'customer'} onClick={() => setSide('customer')}>Customer</button>
        <button type="button" aria-pressed={side === 'counter'} className={ringing ? 'd-ringing' : ''} onClick={() => setSide('counter')}>{ringing ? 'Counter: new order' : 'Counter'}</button>
      </nav>
    </div>
  )
}
