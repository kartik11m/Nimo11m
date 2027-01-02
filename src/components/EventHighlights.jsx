import { useEffect,useState } from 'react'
import { Link } from 'react-router-dom'
import { Gallery,localPhoto,useSectionSize } from './Highlights'

const api=import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const photos=[
  localPhoto('9.17.55 PM','Humanoid demonstration'),
  localPhoto('9.17.12 PM','Hands-on electronics'),
  localPhoto('9.17.12 PM (1)','Teamwork in the lab'),
]

function Countdown({target}) {
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),1000)
    return ()=>clearInterval(timer)
  },[])
  const seconds=Math.floor((Date.parse(target)-now)/1000)
  if(!(seconds>0)) return null
  return <p className="hl-clock">Starts in {Math.floor(seconds/86400)}d {Math.floor(seconds/3600)%24}h {Math.floor(seconds/60)%60}m {seconds%60}s</p>
}

function eventDate(event) {
  return Date.parse(event.target || [event.day,event.month,event.year,'23:59:59 GMT+0530'].join(' '))
}

export default function EventHighlights() {
  const ref=useSectionSize()
  const [schedule,setSchedule]=useState(null)
  const [selected,select]=useState(0)
  const [past,setPast]=useState(false)
  useEffect(()=>{
    const controller=new AbortController()
    async function load(path) {
      try {
        const res=await fetch(api+'/events/'+path,{signal:controller.signal})
        const data=await res.json()
        return data.success?data.events.filter(e=>e.isActive!==false):[]
      } catch {return []}
    }
    Promise.all([load('upcoming'),load('past')]).then(([next,archive])=>{
      if(controller.signal.aborted) return
      const upcoming=next.filter(e=>!e.isPast && eventDate(e)>Date.now())
        .sort((a,b)=>Number(!!b.featured)-Number(!!a.featured) || eventDate(a)-eventDate(b))
      setSchedule({upcoming,archive:archive.sort((a,b)=>b.order-a.order)})
      setPast(!upcoming.length && !!archive.length)
    })
    return ()=>controller.abort()
  },[])
  const list=(past?schedule?.archive:schedule?.upcoming) || []
  const event=list[selected]
  return <section className="hl-section" ref={ref}>
    <header><h2>Events <em>&amp; workshops</em></h2><Link to="/events">All events &#8599;</Link></header>
    <div className="hl-layout">
      <div>
        {schedule && (schedule.upcoming.length>0 || schedule.archive.length>0) &&
          <div className="hl-tabs">{['Upcoming','Past events'].map((label,i)=>
            <button key={label} aria-pressed={past===!!i} onClick={()=>{select(0);setPast(!!i)}}>{label}</button>)}</div>}
        {event ? <>
          <article key={event.eventId || selected} aria-live="polite">
            <small>{[event.type,event.day,event.month,event.year].filter(Boolean).join(' ')}</small>
            <h3>{event.title}</h3>
            <p>{(past && event.highlight) || event.desc || event.sub}</p>
            <p>{[event.venue,event.time,event.duration].filter(Boolean).join(' · ')}</p>
            {!past && <p>{[event.status,event.price,event.seats>0 && event.seats<900 && Number.isFinite(event.filled) && Math.max(0,event.seats-event.filled)+' seats left'].filter(Boolean).join(' · ')}</p>}
          </article>
          {!past && event.target && <Countdown target={event.target}/>}
          {list.length>1 && <div className="hl-controls">
            <span>{selected+1} / {list.length}</span>
            <button aria-label="Previous event" onClick={()=>select((selected+list.length-1)%list.length)}>&larr;</button>
            <button aria-label="Next event" onClick={()=>select((selected+1)%list.length)}>&rarr;</button>
          </div>}
        </> : <article>
          <small>{!schedule?'Loading events':past?'No past events to display':'No upcoming dates to display'}</small>
          <h3>Bring robotics to your campus</h3>
          <p>Plan a live robot demonstration for a school science fair or a hands-on session for your college club.</p>
          <Link to="/book?program=showcase">Request a showcase &rarr;</Link>
        </article>}
      </div>
      <Gallery title="event photos" photos={photos}/>
    </div>
  </section>
}
