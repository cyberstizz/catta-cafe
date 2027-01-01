import { CAFE } from '../data/cafe.js'
import logo from '../assets/catta-logo.png'

const LAMPS = [[80, 108], [340, 72], [600, 62], [860, 72], [1120, 108]]

function IronWindow() {
  return (
    <div className="window" aria-hidden="true">
      <svg viewBox="0 0 320 470" preserveAspectRatio="xMidYMid slice">
        <use href="#corner" x="8" y="8" />
        <use href="#corner" transform="translate(312 8) scale(-1 1)" />
        <use href="#corner" transform="translate(8 462) scale(1 -1)" />
        <use href="#corner" transform="translate(312 462) scale(-1 -1)" />
        <use href="#rose" transform="translate(160 235)" />
      </svg>
    </div>
  )
}

export default function Storefront({ status }) {
  return (
    <section className={status.open ? 'storefront lit' : 'storefront'} aria-label="Welcome">
      <div className="sign">
        <svg aria-hidden="true" viewBox="0 0 1280 340" preserveAspectRatio="xMidYMax slice">
          <rect width="1280" height="340" fill="url(#brick)" />
          <path d="M0 158 Q640 14 1280 158 V340 H0 Z" fill="#40521F" />
          <g className="beams" fill="#F4C95C">
            <path d="M94 128 L142 128 L230 340 H20 Z" opacity=".16" />
            <path d="M354 92 L402 92 L500 340 H270 Z" opacity=".18" />
            <path d="M614 82 L662 82 L780 340 H500 Z" opacity=".2" />
            <path d="M874 92 L922 92 L1010 340 H780 Z" opacity=".18" />
            <path d="M1134 128 L1182 128 L1260 340 H1050 Z" opacity=".16" />
          </g>
          <path d="M0 158 Q640 14 1280 158" fill="none" stroke="#5B3324" strokeWidth="18" />
          <path d="M196 126 L306 340 M1084 126 L974 340" stroke="#5B3324" strokeWidth="20" fill="none" />
          <path d="M191 132 L299 340 M1079 136 L971 340" stroke="#7A4A35" strokeWidth="2" fill="none" />
          {LAMPS.map(([x, y]) => <use key={x} href="#lamp" x={x} y={y} />)}
        </svg>
        <img className="sign-logo" src={logo} alt="Catta Artisan Café" width="466" height="222" />
      </div>
      <div className="beam" aria-hidden="true" />
      <div className="front">
        <IronWindow />
        <div className="door">
          <div className="door-number" aria-hidden="true">{CAFE.doorNumber}</div>
          <h1>Baked right here<br />on Myrtle Avenue.</h1>
          <p className="door-text">
            Pastries, breakfast, sandwiches and really good coffee from a family-run café in Glendale, Queens.
          </p>
          <div className="buttons">
            <a className="btn btn-gold" href="#menu">See the menu</a>
            {CAFE.onlineOrdering ? (
              <a className="btn btn-gold-line" href="/order">Order pickup</a>
            ) : (
              <a className="btn btn-gold-line" href={CAFE.phoneLink}>Call ahead</a>
            )}
          </div>
          <p className="door-status">{status.long}</p>
        </div>
        <IronWindow />
      </div>
      <svg className="tiles" aria-hidden="true" width="100%" height="56">
        <rect width="100%" height="56" fill="url(#scale)" />
      </svg>
    </section>
  )
}
