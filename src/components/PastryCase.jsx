// The photos live in public/photos. To change a dish, swap the photo and edit its line here.
const CASE = [
  { name: 'Berries Napoleon', price: '$7.00', photo: 'berries-napoleon.jpg', alt: 'Layers of flaky pastry and cream with strawberries and blueberries' },
  { name: 'Orange Olive Oil Pistachio Loaf', price: '$7.00', photo: 'pistachio-loaf.jpg', alt: 'A pistachio-glazed loaf being sliced' },
  { name: 'Pear Almond Tart', price: '$6.75', photo: 'pear-almond-tart.jpg', alt: 'A golden, glazed pear almond tart' },
  { name: 'Tiramisu', price: '$7.00', photo: 'tiramisu.jpg', alt: 'Cocoa being dusted over a tray of tiramisu' },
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
          {CASE.map(({ name, price, photo, alt }) => (
            <article key={name} className="shelf-item">
              <div className="label-card">
                <h3>{name}</h3>
                <span>{price}</span>
              </div>
              <div className="label-pick" aria-hidden="true" />
              <img className="pastry" src={`/photos/${photo}`} alt={alt} width="920" height="1150" loading="lazy" />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
