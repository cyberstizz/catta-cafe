import { CAFE } from '../data/cafe.js'
import logo from '../assets/catta-logo.png'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <img src={logo} alt="Catta Artisan Café" width="180" height="86" />
        <div>
          {CAFE.street}, {CAFE.city}<br />
          <a href={CAFE.phoneLink}>{CAFE.phone}</a>
        </div>
      </div>
    </footer>
  )
}
