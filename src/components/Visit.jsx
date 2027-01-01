import { CAFE } from '../data/cafe.js'
import { DAYS, hourLabel } from '../useOpenStatus.js'

const WEEK = [1, 2, 3, 4, 5, 6, 0] // Monday first

export default function Visit({ today }) {
  return (
    <section id="visit" className="section">
      <div className="wrap visit">
        <div className="visit-info">
          <h2>Come by</h2>
          <address>{CAFE.street}<br />{CAFE.city}</address>
          <p>Look for the green front with the iron windows. The entrance is wheelchair accessible, and pets are welcome.</p>
          <div className="buttons">
            <a className="btn btn-green" href={CAFE.directions} target="_blank" rel="noreferrer">Get directions</a>
            <a className="btn btn-green-line" href={CAFE.instagram} target="_blank" rel="noreferrer">{CAFE.instagramName}</a>
          </div>
        </div>
        <div className="hours">
          <h3>Hours</h3>
          {WEEK.map((d) => {
            const h = CAFE.hours[d]
            return (
              <div key={d} className={d === today ? 'hours-row hours-today' : 'hours-row'}>
                <span>{DAYS[d]}</span>
                <span>{h ? `${hourLabel(h[0])} to ${hourLabel(h[1])}` : 'Closed'}</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
