import { accents, pageTone } from '../styles/accents'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useOwnerAuth } from '../context/OwnerAuthContext'

const links = [
  { label: 'About',    to: '/about'    },
  { label: 'Robots',   to: '/robots'    },
  { label: 'Training', to: '/training'  },
  { label: 'Events',   to: '/events'    },
  { label: 'Achievements', to: '/achievement'},
  { label: 'Lab Setup',  to: '/lab-setup'   },
  { label: 'Competitions', to: '/competitions'}
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const { pathname } = useLocation()
  const linkProps = to => ({
    style: { '--link-accent': accents[pageTone[to]] },
    'aria-current': pathname === to ? 'page' : pathname.startsWith(to + '/') ? 'location' : undefined,
  })
  const { isOwner, logout } = useOwnerAuth()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const close = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [open])

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between
      px-[5%] h-16 border-b border-white/10 backdrop-blur-lg"
      style={{ background: 'rgba(2,6,10,.90)' }}>

      {/* Logo */}
      <Link to="/" className="font-mono text-sm font-bold tracking-[4px] uppercase text-white">
        Nimo<span className="text-cyan">.</span>Labs
      </Link>

      {/* Desktop links */}
      <ul className="hidden xl:flex gap-5 list-none">
        {links.map(l => (
          <li key={l.label}>
            <Link to={l.to} {...linkProps(l.to)}
              className="nimo-nav-link text-[11px] tracking-[1px] uppercase transition-colors duration-300 no-underline text-white/75">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      {/* Book button + Owner button */}
      <div className="hidden xl:flex gap-4 items-center">
        <Link to="/book"
          className="font-mono text-[10px] tracking-[3px] uppercase
            border border-cyan/40 text-cyan px-5 py-2.5 no-underline
            hover:bg-cyan hover:text-bg transition-all duration-300">
          Book Now
        </Link>
        {isOwner ? (
          <button onClick={logout}
            className="font-mono text-[10px] tracking-[3px] uppercase
              text-white/70 px-1 py-2.5
              hover:bg-[#FF6B35] hover:text-bg transition-all duration-300 bg-transparent cursor-pointer">
            Logout
          </button>
        ) : (
          <Link to="/owner-login"
            className="font-mono text-[10px] tracking-[3px] uppercase
              text-white/70 px-1 py-2.5 no-underline
              hover:bg-[#FF6B35] hover:text-bg transition-all duration-300">
            Owner Login
          </Link>
        )}
      </div>

      {/* Mobile hamburger */}
      <button ref={toggle} aria-label="Toggle navigation" aria-expanded={open} className="xl:hidden flex flex-col items-center justify-center w-11 h-11 gap-[5px] cursor-pointer bg-transparent border-none p-0"
        onClick={() => setOpen(!open)}>
        <span className={`block w-6 h-[1.5px] bg-white/70 transition-all duration-300
          ${open ? 'rotate-45 translate-y-[6.5px]' : ''}`} />
        <span className={`block w-6 h-[1.5px] bg-white/70 transition-all duration-300
          ${open ? 'opacity-0' : ''}`} />
        <span className={`block w-6 h-[1.5px] bg-white/70 transition-all duration-300
          ${open ? '-rotate-45 -translate-y-[6.5px]' : ''}`} />
      </button>

      {/* Mobile menu */}
      {open && (
        <div className="absolute top-full left-0 right-0 bg-bg/95 backdrop-blur-xl
          border-t border-cyan/10 flex flex-col p-6 gap-4 max-h-[80svh] overflow-y-auto xl:hidden">
          {links.map(l => (
            <Link key={l.label} to={l.to} {...linkProps(l.to)} onClick={() => setOpen(false)}
              className="nimo-nav-link text-[11px] tracking-[3px] uppercase text-white/75 transition-colors duration-300 no-underline">
              {l.label}
            </Link>
          ))}
          <Link to="/book" onClick={() => setOpen(false)}
            className="mt-2 font-mono text-[10px] tracking-[3px] uppercase
              border border-cyan/40 text-cyan px-5 py-2.5 text-center no-underline
              hover:bg-cyan hover:text-bg transition-all duration-300">
            Book Now
          </Link>
          {isOwner ? <button onClick={()=>{logout(); setOpen(false)}}>Logout</button> : <Link to="/owner-login" className="text-center text-sm" onClick={()=>setOpen(false)}>Owner Login</Link>}
        </div>
      )}
    </nav>
  )
}

