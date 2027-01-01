import { useState } from 'react'
import { MENU } from '../data/menu.js'

export default function Menu() {
  const [current, setCurrent] = useState(0)
  const section = MENU[current]
  return (
    <section id="menu" className="section menu">
      <div className="wrap">
        <h2>Menu</h2>
        <div className="tabs" role="group" aria-label="Menu sections">
          {MENU.map((m, i) => (
            <button key={m.tab} type="button" className="tab" aria-pressed={i === current} onClick={() => setCurrent(i)}>
              {m.tab}
            </button>
          ))}
        </div>
        <div className="board">
          <div className="board-columns">
            {section.groups.map((g) => (
              <div key={g.name} className="group">
                <h3>{g.name}</h3>
                {g.items.map((item) => (
                  <div key={item.name} className="item">
                    <div className="item-line">
                      <span>{item.name}</span>
                      <span className="price">{item.price}</span>
                    </div>
                    {item.info && <p>{item.info}</p>}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="board-note">{section.note} Food allergy? Please talk to us before you order.</p>
        </div>
      </div>
    </section>
  )
}
