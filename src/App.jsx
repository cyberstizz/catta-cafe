import { CAFE } from './data/cafe.js'
import { useOpenStatus } from './useOpenStatus.js'
import StorefrontShapes from './components/StorefrontShapes.jsx'
import Header from './components/Header.jsx'
import Storefront from './components/Storefront.jsx'
import PastryCase from './components/PastryCase.jsx'
import Menu from './components/Menu.jsx'
import Room from './components/Room.jsx'
import Reviews from './components/Reviews.jsx'
import Visit from './components/Visit.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  const status = useOpenStatus()
  return (
    <>
      <StorefrontShapes />
      {CAFE.showConceptBar && (
        <div className="concept">
          <span>Design concept by E.C. Technology.</span> <span>Not the official Catta website.</span>
        </div>
      )}
      <Header status={status} />
      <main>
        <Storefront status={status} />
        <PastryCase />
        <Menu />
        <Room />
        <Reviews />
        <Visit today={status.today} />
      </main>
      <Footer />
    </>
  )
}
