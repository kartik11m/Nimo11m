import ProgramHeading from '../components/ProgramHeading'
import { Link } from 'react-router-dom'
import { useEffect, useState, useRef, useMemo } from 'react'
import { useOwnerAuth } from '../context/OwnerAuthContext'
import AddEventButton from '../components/AddEventButton'
import EditEventButton from '../components/EditEventButton'
import EditableText from '../components/EditableText'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ── Countdown hook ───────────────────────────────────────────────
function useCountdown(target) {
  const calc = () => {
    if (!target) return { days: 0, hours: 0, mins: 0, secs: 0 }
    const diff = target - Date.now()
    if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0 }
    return {
      days:  Math.floor(diff / 86_400_000),
      hours: Math.floor((diff % 86_400_000) / 3_600_000),
      mins:  Math.floor((diff % 3_600_000)  / 60_000),
      secs:  Math.floor((diff % 60_000)     / 1_000),
    }
  }
  const [t, setT] = useState(calc)
  useEffect(() => {
    if (!target) return
    setT(calc())
    const id = setInterval(() => setT(calc()), 1000)
    return () => clearInterval(id)
  }, [target])
  return t
}

// ── Data ─────────────────────────────────────────────────────────
const TYPE_STYLES = {
  'Workshop':     { text: 'text-brand-orange', border: 'border-brand-orange/30', bg: 'bg-brand-orange/[.07]', accent: '#FF6230' },
  'Summer Camp':  { text: 'text-brand-cyan',   border: 'border-brand-cyan/30',   bg: 'bg-brand-cyan/[.06]',   accent: '#00DFFF' },
  'School Visit': { text: 'text-brand-purple', border: 'border-brand-purple/30', bg: 'bg-brand-purple/[.07]', accent: '#8B31E8' },
  'Competition':  { text: 'text-brand-pink',   border: 'border-brand-pink/30',   bg: 'bg-brand-pink/[.06]',   accent: '#E0357A' },
}

const STATUS_STYLES = {
  'Open':          'text-[#4ADE80] border-[#4ADE80]/30 bg-[#4ADE80]/[.06]',
  'Filling Fast':  'text-brand-orange border-brand-orange/30 bg-brand-orange/[.07]',
  'Booking Open':  'text-[#4ADE80] border-[#4ADE80]/30 bg-[#4ADE80]/[.06]',
  'Coming Soon':   'text-white/35 border-white/[.12] bg-white/[.03]',
}

const FILTERS = ['All', 'Workshop', 'Summer Camp', 'School Visit', 'Competition']


function expired(event) {
  const date = event.target || [event.day,event.month,event.year,'23:59:59 GMT+0530'].join(' ')
  return Date.parse(date) < Date.now()
}

function EventActions({event}) {
  const details=useRef(null)
  const full=event.seats>0 && event.seats<900 && event.filled>=event.seats
  const enquire=full || event.status==='Coming Soon' || expired(event)
  const label=enquire?'Enquire':'Request a seat'
  const request=<Link to="/contact" state={{eventTitle:event.title,eventDate:[event.day,event.month,event.year].join(' '),enquire}}
    className="inline-block bg-[#ff6735] text-black font-semibold text-sm px-3 py-3 hover:bg-white">{label}</Link>
  return <>
    {request}
    <button type="button" onClick={()=>details.current.showModal()} className="border border-white/30 px-3 py-3 text-sm text-white hover:border-cyan">Details</button>
    <dialog ref={details} className="m-auto bg-[#07121c] border border-cyan/40 text-white p-6 w-[min(92vw,520px)] backdrop:bg-black/80">
      <button className="float-right text-cyan p-1" onClick={()=>details.current.close()}>Close ×</button>
      <p className="text-cyan">{event.type}</p>
      <h3 className="mt-4 text-2xl font-bold">{event.title}</h3>
      <p className="my-4 text-white/80">{event.desc || event.sub}</p>
      <p>{[event.day,event.month,event.year,event.time].filter(Boolean).join(' ')}</p>
      <p className="mb-5">{[event.venue,event.duration,event.price,full?'Full':event.status].filter(Boolean).join(' · ')}</p>
      {request}
    </dialog>
  </>
}

const PAGE_CSS = `
  .events-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .events-scrollbar::-webkit-scrollbar { display: none; height: 0; }
  .events-scrollbar::-webkit-scrollbar-track { background: transparent; }
  .events-scrollbar::-webkit-scrollbar-thumb { background: transparent; }



  .event-card-appear {
    animation: card-appear .4s cubic-bezier(.4,0,.2,1) both;
  }

  @keyframes card-appear {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0);    }
  }

  .cd-unit {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .cd-box {
    width: 62px;
    height: 62px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255,255,255,.03);
    border: 1px solid rgba(255,255,255,.09);
    position: relative;
  }
  .cd-box::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 1.5px;
    background: linear-gradient(90deg,transparent,#FF6230,transparent);
  }
  .cd-num {
    font-size: 28px;
    line-height: 1;
    color: rgba(255,255,255,.92);
    font-variant-numeric: tabular-nums;
  }
  .cd-label {
    font-size: 7px;
    letter-spacing: .42em;
    text-transform: uppercase;
    color: rgba(255,255,255,.28);
    font-weight: 400;
  }

  .atm-scanlines {
    background: repeating-linear-gradient(to bottom,transparent 0px,transparent 3px,rgba(0,0,0,.065) 3px,rgba(0,0,0,.065) 4px);
  }
  .atm-grid {
    background-image:
      linear-gradient(rgba(255,98,48,.02) 1px,transparent 1px),
      linear-gradient(90deg,rgba(255,98,48,.02) 1px,transparent 1px);
    background-size: 48px 48px;
  }
`

// ── Sub-components ────────────────────────────────────────────────
function Atmosphere() {
  return (
    <>
      <div aria-hidden="true" className="absolute -top-[160px] -left-[120px] w-[640px] h-[520px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse,rgba(255,98,48,.13) 0%,transparent 70%)' }} />
      <div aria-hidden="true" className="absolute top-[30%] -right-[100px] w-[520px] h-[440px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse,rgba(139,49,232,.11) 0%,transparent 70%)' }} />
      <div aria-hidden="true" className="absolute -bottom-[140px] left-[30%] w-[400px] h-[300px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse,rgba(0,223,255,.04) 0%,transparent 70%)' }} />
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none atm-scanlines" />
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none atm-grid" />
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none opacity-[.022]"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.78' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23g)'/%3E%3C/svg%3E\")" }} />
    </>
  )
}

function CountdownUnit({ value, label }) {
  return (
    <div className="cd-unit">
      <div className="cd-box">
        <span className="cd-num font-display">{String(value).padStart(2, '0')}</span>
      </div>
      <span className="cd-label font-condensed">{label}</span>
    </div>
  )
}

// ── Featured event spotlight ──────────────────────────────────────
function FeaturedEvent({ event, onEventUpdated, onEventDeleted, isOwner }) {
  const targetDate = useMemo(() => event.target ? new Date(event.target) : null, [event.target])
  const { days, hours, mins, secs } = useCountdown(targetDate)
  const ts = TYPE_STYLES[event.type] ?? TYPE_STYLES['Workshop']
  const pct = Math.round((event.filled / event.seats) * 100)

  return (
    <div className="group relative overflow-hidden border border-white/[.08] bg-white/[.02] mb-5">
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px]"
        style={{ background: `linear-gradient(90deg,${ts.accent},#E0357A,#8B31E8,transparent)` }} />
      {/* TL bracket */}
      <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2" style={{ borderColor: ts.accent }} />
      {/* BR bracket */}
      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2" style={{ borderColor: `${ts.accent}80` }} />

      {/* FEATURED label */}
      <div className="absolute top-4 right-6 z-10 flex items-start gap-2">
        {isOwner && (
          <EditEventButton 
            event={event}
            onEventUpdated={onEventUpdated}
            onEventDeleted={onEventDeleted}
          />
        )}
        <div
          className="flex items-center gap-2 px-3 py-1.5 border"
          style={{ background: `${ts.accent}12`, borderColor: `${ts.accent}30` }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: ts.accent }} />
          <span className="font-condensed font-normal text-[8px] tracking-[.4em] uppercase" style={{ color: ts.accent }}>
            Featured
          </span>
        </div>
      </div>

      <div className="flex flex-wrap lg:flex-nowrap">

        {/* Left — date + countdown */}
        <div
          className="lg:w-[300px] shrink-0 flex flex-col items-center justify-center gap-6 p-10 border-b lg:border-b-0 lg:border-r border-white/[.06]"
          style={{ background: `radial-gradient(ellipse at 50% 40%,${ts.accent}10 0%,transparent 70%)` }}
        >
          {/* Date display */}
          <div className="text-center">
            <div className="font-display leading-none mb-1"
              style={{
                fontSize:             'clamp(4rem,8vw,6rem)',
                background:           `linear-gradient(180deg,#ffffff,rgba(255,255,255,.65))`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor:  'transparent',
                backgroundClip:       'text',
              }}>
              {event.day}
            </div>
            <div className="font-condensed font-normal text-[11px] tracking-[.4em] uppercase mb-0.5"
              style={{ color: ts.accent }}>
              {event.month}
            </div>
            <div className="font-condensed font-normal text-[9px] tracking-[.3em] text-white/28">
              {event.year}
            </div>
          </div>

          {/* Divider */}
          <div className="w-10 h-px" style={{ background: `linear-gradient(to right,transparent,${ts.accent},transparent)` }} />

          {/* Countdown */}
          {event.target && (
            <div>
              <div className="font-condensed font-normal text-[7.5px] tracking-[.42em] uppercase text-white/28 text-center mb-3">
                Starts In
              </div>
              <div className="flex items-end gap-2">
                <CountdownUnit value={days}  label="Days" />
                <CountdownUnit value={hours} label="Hrs"  />
                <CountdownUnit value={mins}  label="Min"  />
                <CountdownUnit value={secs}  label="Sec"  />
              </div>
            </div>
          )}
        </div>

        {/* Right — event details */}
        <div className="flex-1 p-8 flex flex-col justify-between gap-6">
          <div>
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className={`font-condensed font-normal text-[7.5px] tracking-[.35em] uppercase border px-2.5 py-1 ${ts.text} ${ts.border} ${ts.bg}`}>
                {event.type}
              </span>
              <span className={`font-condensed font-normal text-[7.5px] tracking-[.35em] uppercase border px-2.5 py-1 ${STATUS_STYLES[event.status]}`}>
                {event.status}
              </span>
              <span className="font-condensed font-normal text-[7.5px] tracking-[.28em] uppercase text-white/28">
                {event.price}
              </span>
            </div>

            {/* Title */}
            <h2
              className="font-display leading-[.88] mb-3"
              style={{
                fontSize:             'clamp(2rem,4.5vw,3.8rem)',
                letterSpacing:        '.02em',
                background:           'linear-gradient(90deg,#ffffff,rgba(255,255,255,.8))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor:  'transparent',
                backgroundClip:       'text',
              }}>
              {event.title}
            </h2>

            {/* Sub */}
            <p className="font-condensed font-normal text-[11px] tracking-[.18em] uppercase text-brand-cyan mb-4">
              {event.sub}
            </p>

            {/* Rule */}
            <div className="w-12 h-[1.5px] mb-4"
              style={{ background: `linear-gradient(to right,${ts.accent},#E0357A,transparent)` }} />

            {/* Desc */}
            <p className="font-body text-[13.5px] leading-[1.85] text-white/42 tracking-[.02em] max-w-[55ch] mb-5">
              {event.desc}
            </p>

            {/* Meta row */}
            <div className="flex flex-wrap gap-5 mb-5">
              {[
                { dot: '#FF6230', val: event.time },
                { dot: '#8B31E8', val: event.venue },
                { dot: '#00DFFF', val: event.duration },
              ].map(({ dot, val }) => (
                <div key={val} className="flex items-center gap-1.5">
                  <span className="w-[5px] h-[5px] rounded-full shrink-0" style={{ background: dot }} />
                  <span className="font-condensed font-normal text-[10px] tracking-[.22em] uppercase text-white/40">{val}</span>
                </div>
              ))}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mb-6">
              {(event.tags || []).map((t) => (
                <span key={t} className="font-condensed font-normal text-[8px] tracking-[.22em] uppercase px-2.5 py-1 border border-white/[.09] text-white/38 bg-white/[.03]">
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom: seats bar + CTAs */}
          <div className="flex flex-wrap items-end justify-between gap-5">
            {/* Seats */}
            <div className="flex-1 min-w-[180px] max-w-[260px]">
              <div className="flex justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: ts.accent }} />
                  <span className="font-condensed font-normal text-[7.5px] tracking-[.38em] uppercase text-white/28">
                    Seats
                  </span>
                </div>
                <span className="font-condensed font-normal text-[10px] tracking-[.04em]" style={{ color: ts.accent }}>
                  {Math.max(0,event.seats-event.filled)} / {event.seats} left
                </span>
              </div>
              <div className="h-[2px] bg-white/[.07] overflow-hidden rounded-full">
                <div className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: `linear-gradient(90deg,${ts.accent},#E0357A)`, boxShadow: `0 0 8px ${ts.accent}40` }} />
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <EventActions event={event}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Regular event card ────────────────────────────────────────────
function EventCard({ event, index, onEventUpdated, onEventDeleted, isOwner }) {
  const ts  = TYPE_STYLES[event.type] ?? TYPE_STYLES['Workshop']
  const pct = event.seats < 900 ? Math.round((event.filled / event.seats) * 100) : 5

  return (
    <div
      className="group event-card-appear relative flex flex-wrap sm:flex-nowrap bg-white/[.025] border border-white/[.07] hover:-translate-y-0.5 transition-all duration-300"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Corner brackets */}
      <div
        className="absolute top-0 left-0 w-4 h-4 border-t border-l opacity-40 group-hover:opacity-100 transition-opacity duration-300"
        style={{ borderColor: `${ts.accent}60` }}
      />
      <div
        className="absolute bottom-0 right-0 w-4 h-4 border-b border-r transition-all duration-300"
        style={{ borderColor: `${ts.accent}40` }}
      />

      {/* Top accent on hover */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg,${ts.accent},#E0357A,transparent)` }} />

      {/* Edit/Delete buttons */}
      {isOwner && (
        <EditEventButton 
          event={event}
          onEventUpdated={onEventUpdated}
          onEventDeleted={onEventDeleted}
        />
      )}

      {/* Date column */}
      <div
        className="shrink-0 w-[70px] flex flex-col items-center justify-center py-5 border-r border-white/[.06]"
        style={{ background: `linear-gradient(180deg,${ts.accent}0c,transparent)` }}
      >
        <span className="font-display text-[2.2rem] leading-none text-white/88 tabular-nums">{event.day}</span>
        <span className="font-condensed font-normal text-[8px] tracking-[.3em] uppercase mt-0.5" style={{ color: ts.accent }}>
          {event.month}
        </span>
        <span className="font-condensed font-normal text-[7px] tracking-[.2em] text-white/22 mt-0.5">{event.year}</span>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col gap-3 min-w-0">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`font-condensed font-normal text-[7px] tracking-[.32em] uppercase border px-2 py-0.5 ${ts.text} ${ts.border} ${ts.bg}`}>
            {event.type}
          </span>
          <span className={`font-condensed font-normal text-[7px] tracking-[.32em] uppercase border px-2 py-0.5 ${STATUS_STYLES[event.status]}`}>
            {event.status}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display text-white leading-[1.15] break-words"
          style={{ fontSize: 'clamp(1.1rem,2vw,1.45rem)', letterSpacing: '.02em' }}>
          {event.title}
        </h3>

        {/* Sub */}
        <p className="font-body text-[11.5px] text-white/38 leading-[1.6] line-clamp-2 tracking-[.02em]">
          {event.sub}
        </p>

        {/* Meta */}
        <div className="flex flex-wrap gap-3">
          {[event.time, event.venue].map((v) => (
            <div key={v} className="flex items-center gap-1.5">
              <span className="w-[4px] h-[4px] rounded-full shrink-0" style={{ backgroundColor: `${ts.accent}99` }} />
              <span className="font-condensed font-normal text-[8px] tracking-[.2em] uppercase text-white/30 truncate max-w-[160px]">{v}</span>
            </div>
          ))}
        </div>

        {/* Seats bar */}
        {event.seats < 900 && (
          <div>
            <div className="flex justify-between mb-1">
              <span className="font-condensed font-normal text-[7px] tracking-[.32em] uppercase text-white/22">Seats</span>
              <span className="font-condensed font-normal text-[8px] text-brand-orange">{Math.max(0,event.seats-event.filled)} left</span>
            </div>
            <div className="h-px bg-white/[.06] overflow-hidden">
              <div className="h-full" style={{ width: `${pct}%`, background: `linear-gradient(90deg,${ts.accent},#E0357A)` }} />
            </div>
          </div>
        )}
      </div>

      {/* CTA column */}
      <div className="w-full sm:w-auto shrink-0 flex flex-wrap sm:flex-col items-center justify-center gap-2 p-4">
        <span className="font-condensed text-[9px] tracking-[.1em] font-medium" style={{ color: ts.accent }}>
          {event.price}
        </span>
        <EventActions event={event}/>
      </div>
    </div>
  )
}

// ── Past event card ───────────────────────────────────────────────
function PastCard({ event, onEventUpdated, onEventDeleted, isOwner }) {
  const ts = TYPE_STYLES[event.type] ?? TYPE_STYLES['Workshop']
  return (
    <div className="relative shrink-0 w-[220px] p-5 border border-white/[.06] bg-white/[.02] hover:-translate-y-0.5 transition-all duration-300 group"
      style={{ borderColor: `${ts.accent}25` }}
    >
      <div
        className="absolute top-0 left-0 w-4 h-4 border-t border-l opacity-30 group-hover:opacity-70 transition-opacity duration-300"
        style={{ borderColor: ts.accent }}
      />

      {/* Edit/Delete buttons */}
      {isOwner && (
        <EditEventButton 
          event={event}
          onEventUpdated={onEventUpdated}
          onEventDeleted={onEventDeleted}
        />
      )}

      <span className={`font-condensed font-normal text-[7px] tracking-[.32em] uppercase border px-2 py-0.5 mb-3 inline-block ${ts.text} ${ts.border} ${ts.bg}`}>
        {event.type}
      </span>
      <h4 className="font-display text-white/80 leading-[.92] mb-2"
        style={{ fontSize: '1.2rem', letterSpacing: '.02em' }}>
        {event.title}
      </h4>
      <p className="font-body text-[11px] text-white/32 mb-3 leading-[1.6]">
        {event.highlight}
      </p>
      <div className="flex items-center justify-between">
        <span className="font-condensed font-normal text-[8px] tracking-[.25em] uppercase text-white/22">{event.date}</span>
        <div className="flex items-center gap-1">
          <span className="w-[4px] h-[4px] rounded-full" style={{ backgroundColor: `${ts.accent}50` }} />
          <span className="font-condensed font-normal text-[8px] tracking-[.2em]" style={{ color: `${ts.accent}80` }}>{event.attendees}</span>
        </div>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────
export default function EventsPage() {
  const { isOwner } = useOwnerAuth()
  const [upcomingEvents, setUpcomingEvents] = useState([])
  const [pastEvents, setPastEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('All')
  const [filterKey, setFilterKey] = useState(0)
  const pastRef = useRef(null)

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const [upcomingRes, pastRes] = await Promise.all([
          fetch(`${API_URL}/events/upcoming`),
          fetch(`${API_URL}/events/past`)
        ])
        
        const upcomingData = await upcomingRes.json()
        const pastData = await pastRes.json()
        
        if (upcomingData.success) {
          setUpcomingEvents(upcomingData.events.sort((a, b) => a.order - b.order))
        }
        if (pastData.success) {
          setPastEvents(pastData.events.sort((a, b) => b.order - a.order))
        }
      } catch (error) {
        console.error('Error fetching events:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchEvents()
  }, [])

  // Handle event update
  const handleEventUpdated = (updatedEvent) => {
    if (updatedEvent.isPast) {
      setPastEvents(pastEvents.map(e => e.eventId === updatedEvent.eventId ? updatedEvent : e))
    } else {
      setUpcomingEvents(upcomingEvents.map(e => e.eventId === updatedEvent.eventId ? updatedEvent : e))
    }
  }

  // Handle event deletion
  const handleEventDeleted = (eventId) => {
    setUpcomingEvents(upcomingEvents.filter(e => e.eventId !== eventId))
    setPastEvents(pastEvents.filter(e => e.eventId !== eventId))
  }

  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = PAGE_CSS
    document.head.appendChild(style)
    const link = document.createElement('link')
    link.rel   = 'stylesheet'
    link.href  = 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@300;400&family=Barlow:wght@300&display=swap'
    document.head.appendChild(link)
    return () => {
      document.head.removeChild(style)
      document.head.removeChild(link)
    }
  }, [])

  const handleFilter = (f) => {
    setActiveFilter(f)
    setFilterKey((k) => k + 1)
  }

  const matching = upcomingEvents.filter(e=>(isOwner || !expired(e)) && (activeFilter==='All' || e.type===activeFilter))
  const featured = matching.find(e=>e.featured)
  const others = matching.filter(e=>e!==featured)

  return (
    <div className="relative min-h-screen bg-brand-bg overflow-x-hidden">

      {/* ═══════════════════════════════════════
          PAGE HERO
      ═══════════════════════════════════════ */}
      <section className="program-intro relative overflow-hidden" style={{ borderBottom: '1px solid rgba(255,255,255,.055)' }}>
        <Atmosphere />

        {/* Decorative calendar grid (background) */}
        <div className="absolute right-0 top-0 bottom-0 w-[42%] pointer-events-none overflow-hidden opacity-[.025]" aria-hidden="true">
          <div className="grid grid-cols-7 gap-px p-6 h-full content-start">
            {['S','M','T','W','T','F','S'].map((d, i) => (
              <div key={i} className="text-center font-display text-[.65rem] tracking-[.2em] text-white pb-2">{d}</div>
            ))}
            {Array.from({ length: 35 }).map((_, i) => (
              <div key={i} className="aspect-square border border-white/10 flex items-center justify-center">
                {[3,8,17,22,26].includes(i) && (
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-[2] max-w-[1200px] mx-auto px-6 md:px-12">
          <ProgramHeading as="h1" contentKey="events.hero" badge="Events &amp; Workshops"
            first="What's" second="Happening" subtitle="Workshops / Summer Camps / School Visits / Competitions" />

          {/* Stats strip */}
          <div className="grid grid-cols-3 border border-white/10 max-w-xl bg-white/[.02]">
            {[
              { num: '12+', label: 'Events This Year' },
              { num: '20+', label: 'Schools Visited'  },
              { num: '800+', label: 'Students Reached' },
            ].map((s, i) => (
              <div key={s.label}
                className={`px-1 sm:px-4 py-4 text-center ${i > 0 ? 'border-l border-white/[.06]' : ''}`}>
                <div className="font-display leading-none mb-0.5"
                  style={{ fontSize: '1.8rem', letterSpacing: '.03em', background: 'linear-gradient(90deg,#FF6230,#E0357A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  <EditableText contentId={`events.stats.${i}.num`}>{s.num}</EditableText>
                </div>
                <div className="font-condensed font-normal block mx-auto text-[10px] tracking-[.1em] uppercase text-white/70"><EditableText contentId={`events.stats.${i}.label`}>{s.label}</EditableText></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          CONTENT
      ═══════════════════════════════════════ */}
      <div className="relative max-w-[1200px] mx-auto px-6 md:px-12 py-12">
        <Atmosphere />
        <div className="relative z-[2]">

          {/* ── Featured event ── */}
          {featured && (
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-[1.5px]" style={{ background: 'linear-gradient(to right,#FF6230,#E0357A)' }} />
                <span className="font-condensed font-normal text-[9px] tracking-[.42em] uppercase text-white/30">
                  <EditableText contentId="events.featured.label">Featured Event</EditableText>
                </span>
              </div>
              <FeaturedEvent 
                event={featured} 
                onEventUpdated={handleEventUpdated}
                onEventDeleted={handleEventDeleted}
                isOwner={isOwner}
              />
            </div>
          )}

          {/* ── Manage Your Events (Owner Only) ── */}
          {isOwner && (
            <div className="my-8 p-6 border border-white/[.06] bg-white/[.02] flex items-center justify-between">
              <div>
                <h3 className="font-display text-white/90 mb-1" style={{ fontSize: '1.3rem', letterSpacing: '.02em' }}>
                  Manage Your Events
                </h3>
                <p className="font-body text-[12px] text-white/40">
                  Add, edit, or delete events to keep your calendar up to date
                </p>
              </div>
              <AddEventButton onEventCreated={(newEvent) => {
                if (!newEvent.isPast) {
                  setUpcomingEvents([...upcomingEvents, newEvent].sort((a, b) => a.order - b.order))
                } else {
                  setPastEvents([...pastEvents, newEvent].sort((a, b) => b.order - a.order))
                }
              }} />
            </div>
          )}

          {/* ── Filter tabs ── */}
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <span className="font-condensed font-normal text-[10px] tracking-[.15em] uppercase text-white/65 mr-1">
              Filter:
            </span>
            {FILTERS.map((f) => (
              <button
                key={f}
                aria-pressed={activeFilter === f}
                onClick={() => handleFilter(f)}
                className={`catalog-filter font-condensed font-normal text-[9px] tracking-[.32em] uppercase px-4 py-2 border cursor-pointer
                  ${activeFilter === f
                    ? 'bg-brand-orange text-white border-brand-orange shadow-[0_0_18px_rgba(255,98,48,.3)]'
                    : 'text-white/40 border-white/[.1] bg-white/[.02] hover:border-brand-orange/35 hover:text-white/70'
                  }`}
              >
                {f}
              </button>
            ))}
            <span className="font-condensed font-normal basis-full mt-2 text-[10px] tracking-[.15em] uppercase text-white/65">
              {matching.length} {activeFilter === 'All' ? 'upcoming' : activeFilter.toLowerCase()} events
            </span>
          </div>

          {/* ── Events list ── */}
          <div key={filterKey} className="flex flex-col gap-3 mb-16">
            {others.length > 0
              ? others.map((e, i) => (
                  <EventCard 
                    key={e.eventId} 
                    event={e} 
                    index={i}
                    onEventUpdated={handleEventUpdated}
                    onEventDeleted={handleEventDeleted}
                    isOwner={isOwner}
                  />
                ))
              : featured ? null : (
                <div className="flex items-center justify-center py-16 border border-white/[.06] bg-white/[.02]">
                  <p className="font-condensed font-normal text-[10px] tracking-[.42em] uppercase text-white/22">
                    {loading ? 'Loading events...' : 'No scheduled events in this category'}
                  </p>
                </div>
              )
            }
          </div>

          {/* ── Past events ── */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-[1.5px]" style={{ background: 'linear-gradient(to right,#FF6230,#E0357A)' }} />
                <span className="font-condensed font-normal text-[9px] tracking-[.42em] uppercase text-white/30">
                  Past Events
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => pastRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
                  className="w-8 h-8 border border-white/[.1] bg-white/[.03] hover:border-brand-orange/40 hover:bg-brand-orange/[.07] transition-all duration-300 flex items-center justify-center font-condensed text-white/40 hover:text-brand-orange text-sm cursor-pointer">
                  ‹
                </button>
                <button onClick={() => pastRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
                  className="w-8 h-8 border border-white/[.1] bg-white/[.03] hover:border-brand-orange/40 hover:bg-brand-orange/[.07] transition-all duration-300 flex items-center justify-center font-condensed text-white/40 hover:text-brand-orange text-sm cursor-pointer">
                  ›
                </button>
              </div>
            </div>
            <div ref={pastRef} className="flex gap-4 overflow-x-auto pb-2 events-scrollbar scroll-smooth">
              {pastEvents.map((p) => (
                <PastCard 
                  key={p.eventId} 
                  event={p}
                  onEventUpdated={handleEventUpdated}
                  onEventDeleted={handleEventDeleted}
                  isOwner={isOwner}
                />
              ))}
            </div>
          </div>

          {/* ── School booking CTA ── */}
          <div className="relative flex flex-wrap items-center justify-between gap-6 p-8 bg-white/[.02] border border-white/[.07]">
            <div className="absolute top-0 left-0 right-0 h-[1.5px]"
              style={{ background: 'linear-gradient(90deg,#FF6230,#E0357A,#8B31E8,transparent)' }} />
            <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-brand-orange" />
            <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-brand-purple/45" />

            {/* Ghost school icon */}
            <div className="relative z-10">
              <h2 className="program-heading__title uppercase mb-4">
                <EditableText contentId="events.cta.title" textColor="#FF6B35">Bring Us To Your Campus</EditableText>
              </h2>
              <span className="font-body text-[13.5px] text-white/38 tracking-[.02em]">
                <EditableText contentId="events.cta.description">We run robotics workshops and live demos at schools and colleges across Bhopal.</EditableText>
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0 flex-wrap relative z-10">
              <Link to="/book" className="font-condensed font-normal text-[9px] tracking-[.4em] uppercase text-white bg-brand-orange border-none px-7 py-3.5 cursor-pointer shadow-[0_0_22px_rgba(255,98,48,.28)] hover:bg-[#ff7a4a] hover:shadow-[0_0_40px_rgba(255,98,48,.55)] hover:-translate-y-px transition-all duration-300"><EditableText contentId="events.cta.primary">Book a Session →</EditableText></Link>
              <Link to="/contact" className="border border-white/30 p-3 text-sm">Contact the team</Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
