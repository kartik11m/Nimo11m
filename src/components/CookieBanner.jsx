import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const syne  = { fontFamily: "'Syne', sans-serif" }
const dmSans = { fontFamily: "'DM Sans', sans-serif" }

const STORAGE_KEY = 'nimo_cookie_consent'

export default function CookieBanner() {
  const [visible,  setVisible]  = useState(false)
  const [leaving,  setLeaving]  = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [prefs, setPrefs] = useState({ analytics: true, marketing: false })

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      const t = setTimeout(() => setVisible(true), 2000)
      return () => clearTimeout(t)
    }
  }, [])

  const dismiss = (accepted) => {
    setLeaving(true)
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        accepted,
        prefs: accepted ? prefs : { analytics: false, marketing: false },
        timestamp: Date.now(),
      }))
      setVisible(false)
    }, 380)
  }

  if (!visible || leaving) return null
  return (
    <aside aria-label="Cookie preferences" className="cookie-strip">
      <p>We use optional cookies for analytics and marketing. <Link to="/privacy">Privacy policy</Link></p>
      {expanded && <fieldset>
        <legend>Essential cookies are always on.</legend>
        {Object.keys(prefs).map(key=><label key={key}>
          <input type="checkbox" checked={prefs[key]} onChange={()=>setPrefs(p=>({...p,[key]:!p[key]}))}/> {key}
        </label>)}
      </fieldset>}
      <div>
        <button aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>Settings</button>
        <button onClick={()=>dismiss(false)}>Decline</button>
        <button onClick={()=>dismiss(true)}>{expanded?'Save choices':'Accept selected'}</button>
      </div>
    </aside>
  )
}
