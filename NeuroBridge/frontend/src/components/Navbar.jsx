
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Brain, Menu, X, ArrowRight } from 'lucide-react'
import '../styles/Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="nb-header">
      <nav className="nb-navbar" aria-label="Main navigation">

        <Link to="/" className="nb-brand" onClick={closeMenu}>
          <Brain size={34} aria-hidden="true" />
          <span>NeuroBridge</span>
        </Link>

        <button
          type="button"
          className="nb-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="nb-navigation"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        <div
          id="nb-navigation"
          className={`nb-navigation ${menuOpen ? 'is-open' : ''}`}
        >
          <div className="nb-links">

            <a href="#home" onClick={closeMenu}>
              Home
            </a>

            <a href="#features" onClick={closeMenu}>
              Explore Tools
            </a>

            <a href="#how-it-works" onClick={closeMenu}>
              How It Works
            </a>

            <a href="#about" onClick={closeMenu}>
              About
            </a>

          </div>

          <div className="nb-actions">

            <Link
              to="/login"
              className="nb-signin"
              onClick={closeMenu}
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="nb-get-started"
              onClick={closeMenu}
            >
              Get started
              <ArrowRight size={17} aria-hidden="true" />
            </Link>

          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
