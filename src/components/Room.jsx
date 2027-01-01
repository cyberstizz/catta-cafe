import { useState } from 'react'

// Shows the photo when the file exists in public/photos, and a labeled box when it doesn't.
function Photo({ file, alt, label, className }) {
  const [missing, setMissing] = useState(false)
  if (missing) return <div className={`photo photo-empty ${className}`}>{label}</div>
  return <img className={`photo ${className}`} src={`/photos/${file}`} alt={alt} onError={() => setMissing(true)} />
}

export default function Room() {
  return (
    <section className="section">
      <div className="wrap room">
        <Photo className="room-big" file="dining-room.jpg" alt="The dining room at Catta" label="Your dining room photo" />
        <div className="room-side">
          <div className="room-text">
            <h2>Pull up a chair</h2>
            <p>Exposed brick, warm lamps, wooden tables. Stay for a cappuccino, or gather the table for breakfast.</p>
          </div>
          <figure className="room-dish">
            <Photo className="room-small" file="cachapa.jpg" alt="A golden corn cachapa filled with cheese, on a green plate" label="Your cachapa photo" />
            <figcaption>Venezuelan cachapa, Saturdays and Sundays</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
