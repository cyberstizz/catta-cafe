import { CAFE } from '../data/cafe.js'

export default function Header({ status }) {
  return (
    <header className="header">
      <div className="status">
        <span className={status.open ? 'dot dot-open' : 'dot'} aria-hidden="true" />
        <span>{status.short}</span>
      </div>
      <nav className="nav" aria-label="Main">
        <a href="#case">Pastry case</a>
        <a href="#menu">Menu</a>
        <a href="#visit">Visit</a>
      </nav>
      <a className="header-phone" href={CAFE.phoneLink}>{CAFE.phone}</a>
    </header>
  )
}
