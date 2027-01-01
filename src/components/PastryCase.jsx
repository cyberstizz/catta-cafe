import { Croissant, PistachioLoaf, CremeBrulee, CarrotCake } from './pastries.jsx'

const CASE = [
  { name: 'Chocolate Pistachio Croissant', price: '$7.25', Drawing: Croissant },
  { name: 'Orange Olive Oil Pistachio Loaf', price: '$7.00', Drawing: PistachioLoaf },
  { name: 'Crème Brûlée', price: '$7.00', Drawing: CremeBrulee },
  { name: 'Carrot Cake', price: '$6.50', Drawing: CarrotCake },
]

export default function PastryCase() {
  return (
    <section id="case" className="section">
      <div className="wrap">
        <div className="case-head">
          <h2>In the case</h2>
          <p>Everything is made in-house, and the selection changes daily. Ask what just came out.</p>
        </div>
        <div className="shelf">
          {CASE.map(({ name, price, Drawing }) => (
            <article key={name} className="shelf-item">
              <div className="label-card">
                <h3>{name}</h3>
                <span>{price}</span>
              </div>
              <div className="label-pick" aria-hidden="true" />
              <Drawing />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
