import ProgramHeading from './ProgramHeading'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useOwnerAuth } from '../context/OwnerAuthContext'
import { Link } from 'react-router-dom'
import { localPhoto, useSectionSize } from './Highlights'
import './Makers.css'

const bebasNeue = { fontFamily: "'Bebas Neue', Impact, sans-serif" }
const barlowCond = { fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 300 }
const barlow     = { fontFamily: "'Barlow', sans-serif", fontWeight: 300 }
const syne      = { fontFamily: "'Syne', sans-serif" }
const dmSans    = { fontFamily: "'DM Sans', sans-serif" }

// ── Cinematic theme palette ──────────────────────────────────────
const C = {
  bg:     "#020203",
  orange: "#FF6230",
  pink:   "#E0357A",
  purple: "#8B31E8",
  cyan:   "#00DFFF",
}

// ── Data ─────────────────────────────────────────────────────────
const typeMap = {
  competition:   { label: 'Competition Win',     color: '#FF6B35', rgb: '255,107,53',  icon: String.fromCodePoint(9733) },
  project:       { label: 'Project Showcase',    color: '#A855F7', rgb: '168,85,247',  icon: String.fromCodePoint(9881) },
  certification: { label: 'Certification',       color: '#00F5FF', rgb: '0,245,255',   icon: String.fromCodePoint(10003) },
  special:       { label: 'Special Recognition', color: '#FF006E', rgb: '255,0,110',   icon: String.fromCodePoint(10022) },
}

const levelColor = { Beginner: '#00F5FF', Intermediate: '#FF6B35', Advanced: '#A855F7' }


const marqueeItems = [
  { icon: '⭐', text: '6,200+ Students Trained Across MP Region' },
  { icon: '🏆', text: 'Arjun S. — National Robotics Champion 2025' },
  { icon: '🎓', text: 'Batch 14 — 100% Certification Rate' },
  { icon: '🤖', text: 'Priya M. — Best Innovation Award, Science Expo' },
  { icon: '⚡', text: 'Sneha P. — Youngest Project Lead, Age 13' },
  { icon: '🥈', text: 'Robowar Finals — 2nd Place, MP State Level' },
  { icon: '📜', text: 'ROS2 Advanced — 8 New Certifications, March 2025' },
  { icon: '🎯', text: 'Rahul V. — Top Scorer, Batch 14 Cohort' },
]

const photos = [
  localPhoto('9.17.25 PM','Award presentation'),
  localPhoto('9.17.27 PM','Student recognition'),
  localPhoto('9.17.30 PM','Celebrating with the team'),
]

function story(data,index) {
  const student=data.student || data.name || data.built || 'Student team'
  return {
    ...data, id:index, student,
    initial:data.initial || data.init || student.split(' ').map(word=>word[0]).join('').slice(0,2).toUpperCase(),
    type:Object.hasOwn(typeMap,data.type)?data.type:'special',
    title:data.title || data.headline || data.project || data.robot || student,
    subtitle:data.subtitle || data.sub || data.desc,
    robot:data.robot || data.project,
    tags:Array.isArray(data.tags)?data.tags:(data.tag?[data.tag]:[])
  }
}
function useCounter(end, duration = 2200, active = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!active) return
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setCount(end);return}
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(eased * end))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [end, duration, active])
  return count
}

// ── Stat counter box ─────────────────────────────────────────────
function StatBox({ end, suffix, label, color, rgb, active }) {
  const count = useCounter(end, 2200, active)
  return (
    <div
      className="relative flex-1 min-w-[130px] px-6 py-5 overflow-hidden backdrop-blur-lg"
      style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)' }}
    >
      {/* top accent */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px]" style={{ background: color }} />
      {/* corner bracket */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t border-l" style={{ borderColor: color }} />

      <div className="leading-none mb-1" style={{ ...bebasNeue, fontSize: 'clamp(2rem,4vw,3rem)', color }}>
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-[10px] font-bold tracking-[.35em] uppercase text-white/70" style={syne}>
        {label}
      </div>

      {/* subtle bg glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(ellipse at 10% 50%, rgba(${rgb},.07) 0%, transparent 70%)`,
      }} />
    </div>
  )
}

// ── Tilt wrapper hook ─────────────────────────────────────────────
function useTilt(accentRgb, strength = 16) {
  const shellRef = useRef(null)
  const cardRef  = useRef(null)
  const rafRef   = useRef(null)
  const st = useRef({ cRX:0, cRY:0, tRX:0, tRY:0, on:false })

  const [hovered,   setHovered]   = useState(false)
  const [glowPos,   setGlowPos]   = useState({ x:50, y:50 })
  const [glowOn,    setGlowOn]    = useState(false)
  const [dynShadow, setDynShadow] = useState('')
  const [dynBorder, setDynBorder] = useState('rgba(255,255,255,.07)')

  const lerp = (a,b,t) => a+(b-a)*t

  const tick = useCallback(() => {
    const s = st.current
    s.cRX = lerp(s.cRX, s.tRX, .1)
    s.cRY = lerp(s.cRY, s.tRY, .1)
    if (cardRef.current)
      cardRef.current.style.transform = `rotateX(${s.cRX}deg) rotateY(${s.cRY}deg) translateZ(${s.on?10:0}px)`
    if (Math.abs(s.cRX-s.tRX)>.01 || Math.abs(s.cRY-s.tRY)>.01 || s.on)
      rafRef.current = requestAnimationFrame(tick)
  }, [])

  const onMove = useCallback((e) => {
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const r = shellRef.current?.getBoundingClientRect(); if (!r) return
    const x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height
    st.current.tRY = (x-.5)*strength; st.current.tRX = (.5-y)*(strength*.75)
    const ox=(x-.5)*56, oy=(y-.5)*44
    setGlowPos({ x:x*100, y:y*100 })
    setDynShadow(`${ox}px ${oy}px 40px rgba(${accentRgb},.28), 0 0 18px rgba(${accentRgb},.14)`)
    setDynBorder(`rgba(${accentRgb},.44)`)
  }, [accentRgb, strength])

  const onEnter = useCallback(() => {
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) return
    st.current.on = true
    if (cardRef.current) cardRef.current.style.transition = 'none'
    setHovered(true); setGlowOn(true)
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(tick)
  }, [tick])

  const onLeave = useCallback(() => {
    st.current.on = false; st.current.tRX=0; st.current.tRY=0
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform .7s cubic-bezier(.23,1,.32,1)'
      cardRef.current.style.transform  = 'rotateX(0deg) rotateY(0deg) translateZ(0px)'
    }
    setHovered(false); setGlowOn(false); setDynShadow(''); setDynBorder('rgba(255,255,255,.07)')
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(tick)
  }, [tick])

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  return { shellRef, cardRef, hovered, glowPos, glowOn, dynShadow, dynBorder, onMove, onEnter, onLeave }
}

// ── Featured card (large) ─────────────────────────────────────────
function FeaturedCard({ ach, visible }) {
  const tm = typeMap[ach.type]
  const { shellRef, cardRef, hovered, glowPos, glowOn, dynShadow, dynBorder, onMove, onEnter, onLeave } = useTilt(tm.rgb, 12)

  return (
    <div ref={shellRef} style={{ perspective:'900px', height:'100%' }}
      onMouseMove={onMove} onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <div ref={cardRef} style={{ transformStyle:'preserve-3d', willChange:'transform', height:'100%',
        opacity: visible?1:0, transform: visible?'translateY(0)':'translateY(16px)',
        transition:'opacity .35s ease, transform .35s ease',
      }}>

        {/* Glow layer */}
        <div style={{ position:'absolute', inset:-1, pointerEvents:'none', zIndex:0,
          background:`radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, rgba(${tm.rgb},.5) 0%, rgba(${tm.rgb},.12) 30%, transparent 62%)`,
          opacity: glowOn?1:0, transition:'opacity .3s ease' }} />

        {/* Card surface */}
        <div className="relative z-[1] h-full overflow-hidden backdrop-blur-xl flex flex-col" style={{
          background: hovered ? 'rgba(255,255,255,.045)' : 'rgba(255,255,255,.03)',
          border:`1px solid ${dynBorder}`, boxShadow:dynShadow,
          transition:'background .3s ease',
        }}>
          {/* Top accent bar */}
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{
            background:tm.color, transform:hovered?'scaleX(1)':'scaleX(0)',
            transformOrigin:'left', transition:'transform .45s cubic-bezier(.16,1,.3,1)',
          }} />
          {/* Corner brackets */}
          <div className="absolute top-0 left-0 w-5 h-5" style={{ borderTop:`1px solid ${tm.color}`, borderLeft:`1px solid ${tm.color}`, opacity:hovered?1:0, transition:'opacity .3s' }} />
          <div className="absolute bottom-0 right-0 w-5 h-5" style={{ borderBottom:`1px solid rgba(${tm.rgb},.35)`, borderRight:`1px solid rgba(${tm.rgb},.35)`, opacity:hovered?1:0, transition:'opacity .3s' }} />

          {/* Large background initial — decorative */}
          <div className="absolute -right-4 -bottom-6 leading-none select-none pointer-events-none" style={{
            ...bebasNeue, fontSize:'11rem', color:`rgba(${tm.rgb},.05)`, lineHeight:1,
          }}>{ach.initial}</div>

          {/* Content */}
          <div className="relative z-[2] p-7 flex flex-col h-full">

            {/* Type pill + date */}
            <div className="flex items-center justify-between mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 border text-[10px] font-bold tracking-[.32em] uppercase"
                style={{ ...syne, background:`rgba(${tm.rgb},.1)`, borderColor:`rgba(${tm.rgb},.28)`, color:tm.color }}>
                <span>{tm.icon}</span>{tm.label}
              </div>
              <span className="text-[10px] font-bold tracking-[.32em] uppercase text-[#F0EAD6]/30" style={syne}>{ach.date}</span>
            </div>

            {/* Student avatar + name */}
            <div className="flex items-center flex-wrap gap-4 mb-5">
              <div className="flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg relative"
                style={{ ...syne, background:`rgba(${tm.rgb},.12)`, border:`1px solid rgba(${tm.rgb},.3)`, color:tm.color,
                  boxShadow:`0 0 24px rgba(${tm.rgb},.25)` }}>
                {ach.initial}
                {/* Pulse ring */}
                <div className="absolute inset-0 rounded-full animate-ping opacity-[.15]"
                  style={{ background:`rgba(${tm.rgb},.4)`, animationDuration:'2.5s' }} />
              </div>
              <div>
                <div className="text-[15px] font-bold tracking-[.04em] text-[#F0EAD6]" style={syne}>{ach.student}</div>
                <div className="text-[10px] font-light text-[#F0EAD6]/40 mt-0.5" style={dmSans}>{[ach.city,ach.robot].filter(Boolean).join(' / ')}</div>
              </div>
              {/* Level badge */}
              <div hidden={!ach.level} className="ml-auto flex-shrink-0 px-2.5 py-1 border text-[10px] font-bold tracking-[.28em] uppercase"
                style={{ ...syne, borderColor:`${levelColor[ach.level]}44`, color:levelColor[ach.level], background:`rgba(${tm.rgb},.06)` }}>
                {ach.level}
              </div>
            </div>

            {/* Achievement title */}
            <h3 className="leading-[.92] tracking-[-0.01em] mb-2" style={{
              ...bebasNeue, fontSize:'clamp(1.6rem,3vw,2.4rem)',
              color: hovered ? tm.color : '#F0EAD6', transition:'color .3s ease',
            }}>{ach.title}</h3>
            <div className="text-[9px] font-bold tracking-[.3em] uppercase text-white/70 mb-5" style={syne}>
              {ach.subtitle}
            </div>

            {/* Divider */}
            <div className="h-px mb-5" style={{ background:`linear-gradient(90deg,${tm.color}44,transparent)` }} />

            {ach.photo && <img loading="lazy" className="maker-photo" src={ach.photo} alt={ach.title}/>}
            <p className="text-[13px] font-light leading-[1.8] text-[#F0EAD6]/60 italic flex-1" style={dmSans}>
              {ach.quote && <q>{ach.quote}</q>}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-5">
              {ach.tags.map(tag => (
                <span key={tag} className="px-2.5 py-1 text-[9px] font-bold tracking-[.22em] uppercase"
                  style={{ ...syne, background:`rgba(${tm.rgb},.08)`, border:`1px solid rgba(${tm.rgb},.2)`, color:tm.color }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Small achievement card ────────────────────────────────────────
function SmallCard({ ach, isActive, onClick }) {
  const tm = typeMap[ach.type]
  const { shellRef, cardRef, hovered, glowPos, glowOn, dynShadow, dynBorder, onMove, onEnter, onLeave } = useTilt(tm.rgb, 14)
  const lit = hovered || isActive

  return (
    <div ref={shellRef} style={{ perspective:'900px', cursor:'pointer' }}
      onMouseMove={onMove} onMouseEnter={onEnter} onMouseLeave={onLeave} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onClick()}}} onClick={onClick}>
      <div ref={cardRef} style={{ transformStyle:'preserve-3d', willChange:'transform' }}>

        {/* Glow layer */}
        <div style={{ position:'absolute', inset:-1, pointerEvents:'none', zIndex:0,
          background:`radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, rgba(${tm.rgb},.5) 0%, rgba(${tm.rgb},.1) 28%, transparent 60%)`,
          opacity:glowOn||isActive?1:0, transition:'opacity .3s ease' }} />

        {/* Surface */}
        <div className="relative z-[1] overflow-hidden backdrop-blur-lg" style={{
          background: lit ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.025)',
          border:`1px solid ${isActive ? tm.color+'66' : dynBorder}`,
          boxShadow: isActive ? `0 0 32px rgba(${tm.rgb},.22), inset 0 0 20px rgba(${tm.rgb},.06)` : dynShadow,
          transition:'background .3s, border-color .3s, box-shadow .3s',
          padding:'18px 20px',
        }}>
          {/* Active top bar */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px]" style={{
            background:tm.color, transform:lit?'scaleX(1)':'scaleX(0)',
            transformOrigin:'left', transition:'transform .4s cubic-bezier(.16,1,.3,1)',
          }} />
          {/* TL corner */}
          <div className="absolute top-0 left-0 w-4 h-4" style={{
            borderTop:`1px solid ${tm.color}`, borderLeft:`1px solid ${tm.color}`,
            opacity:lit?1:0, transition:'opacity .3s',
          }} />

          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm"
              style={{ background:`rgba(${tm.rgb},.12)`, boxShadow:`0 0 0 1px rgba(${tm.rgb},.25)` }}>
              {tm.icon}
            </div>
            <div className="min-w-0 flex-1">
              {/* Type */}
              <div className="text-[10px] font-bold tracking-[.32em] uppercase mb-1 transition-colors duration-300"
                style={{ ...syne, color: lit ? tm.color : 'rgba(240,234,214,.3)' }}>
                {tm.label}
              </div>
              {/* Title */}
              <div className="text-[13px] font-bold leading-[1.25] text-[#F0EAD6] mb-1 transition-colors duration-300"
                style={{ ...syne, color: lit ? tm.color : '#F0EAD6', fontSize:13 }}>
                {ach.student}
              </div>
              <div className="text-[11px] font-light leading-[1.5] text-white/75 line-clamp-2" style={dmSans}>
                {ach.title}
              </div>
            </div>
            {/* Date */}
            <div className="flex-shrink-0 text-[10px] font-bold tracking-[.22em] uppercase text-[#F0EAD6]/25 mt-0.5" style={syne}>
              {ach.date}
            </div>
          </div>

          {/* "Make featured" hint */}
          {!isActive && (
            <div className="mt-3 pt-2.5 border-t border-white/[.05] flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-[.28em] uppercase text-white/65" style={syne}>
                View story
              </span>
              <span className="text-[10px]" style={{ color:`rgba(${tm.rgb},.4)`, opacity: hovered?1:0, transition:'opacity .3s' }}>→</span>
            </div>
          )}
          {isActive && (
            <div className="mt-3 pt-2.5 border-t border-white/[.05] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background:tm.color }} />
              <span className="text-[10px] font-bold tracking-[.28em] uppercase" style={{ ...syne, color:tm.color }}>
                Currently Featured
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Rising star chip ──────────────────────────────────────────────
function StarChip({ s }) {
  const [hov, setHov] = useState(false)
  return (
    <div className="flex-shrink-0 flex items-center gap-3 px-4 py-3 cursor-default backdrop-blur-lg"
      style={{
        background: hov ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.025)',
        border:`1px solid ${hov ? s.color+'44' : 'rgba(255,255,255,.07)'}`,
        boxShadow: hov ? `0 0 20px rgba(${s.color},.1)` : 'none',
        transition:'all .3s ease',
      }}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      {/* Avatar */}
      <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold"
        style={{ ...syne, border:`1px solid ${s.color}44`, color:s.color, background:`rgba(0,0,0,.3)`, boxShadow: hov?`0 0 14px ${s.color}44`:'' }}>
        {s.initial}
      </div>
      <div>
        <div className="text-[12px] font-bold text-[#F0EAD6]" style={syne}>{s.name}</div>
        <div className="text-[9px] text-white/70 font-light" style={dmSans}>{s.spec}</div>
      </div>
      <div className="ml-2 flex-shrink-0">
        <span className="w-1.5 h-1.5 rounded-full block" style={{ background:s.color }} />
      </div>
    </div>
  )
}

// ── Main section ──────────────────────────────────────────────────

export default function StudentAchievements() {
  const {getCards}=useOwnerAuth()
  const sectionRef=useSectionSize()
  const focusRef=useRef(null)
  const dialog=useRef(null)
  const [featuredIdx,setFeaturedIdx]=useState(0)
  const [statsOn,setStatsOn]=useState(false)
  const [data,setData]=useState({achievement:[],photo:[],star:[],robot:[]})
  const [slide,setSlide]=useState(0)

  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){setStatsOn(true);observer.disconnect()}
    })
    observer.observe(sectionRef.current)
    return ()=>observer.disconnect()
  },[sectionRef])

  useEffect(()=>{
    let live=true
    async function read(key) {
      try {
        const cards=await getCards(key,'achievements')
        return [key,cards.map(c=>c.data).filter(d=>key==='photo'?d?.src:d?.name||d?.student||d?.title||d?.headline)]
      } catch {return [key,[]]}
    }
    Promise.all(['achievement','photo','star','robot'].map(read)).then(entries=>{
      if(live) setData(Object.fromEntries(entries))
    })
    return ()=>{live=false}
  },[getCards])

  const gallery=data.photo.length?data.photo:photos
  const records=[...data.achievement,...data.robot.map(r=>({...r,type:'project',title:r.name,name:r.built || 'Student team',tags:r.specs}))]
  const achievements=(records.length?records:gallery.map((p,i)=>({
    student:'Student gallery',initial:String(i+1).padStart(2,'0'),title:p.label || 'Student achievements',
    photo:p.src,type:'special'
  }))).map(story)
  const current=featuredIdx%achievements.length
  const featured=achievements[current]
  const others=Array.from({length:Math.min(3,achievements.length-1)},(_,i)=>{
    const index=(current+i+1)%achievements.length
    return {...achievements[index],index}
  })
  const stars=data.star.map(s=>({...s,initial:s.init || s.name?.[0],color:s.color || C.purple}))
  const previewStats=[
    [data.achievement.length,'Achievements',C.orange,'255,98,48'],
    [data.robot.length,'Featured projects',C.cyan,'0,223,255'],
    [data.star.length,'Rising stars',C.purple,'139,49,232'],
    [gallery.length,'Gallery photos',C.pink,'224,53,122']
  ].filter(([end])=>end).map(([end,label,color,rgb])=>({end,label,color,rgb,suffix:''}))
  function handleSwap(index) {
    setFeaturedIdx(index)
    if(window.innerWidth<1024) focusRef.current.scrollIntoView({block:'nearest'})
  }
  const photo=gallery[slide%gallery.length]
  const move=delta=>setSlide(i=>(i+delta+gallery.length)%gallery.length)
  return (
    <section
      ref={sectionRef}
      aria-label="Student achievements"
      className="makers relative overflow-hidden px-[6%] py-[72px] bg-[#050508]"
    >
      {/* ── Atmosphere ──────────────────────────────────────── */}
      <div className="absolute -top-[100px] -right-[60px] w-[500px] h-[400px] rounded-full pointer-events-none"
        style={{ background:'radial-gradient(ellipse,rgba(255,107,53,.09) 0%,transparent 70%)' }} />
      <div className="absolute -bottom-[80px] -left-[60px] w-[450px] h-[350px] rounded-full pointer-events-none"
        style={{ background:'radial-gradient(ellipse,rgba(168,85,247,.08) 0%,transparent 70%)' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
        style={{ background:'radial-gradient(ellipse,rgba(0,245,255,.03) 0%,transparent 70%)' }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage:'linear-gradient(rgba(255,107,53,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,107,53,.02) 1px,transparent 1px)',
        backgroundSize:'48px 48px',
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background:'repeating-linear-gradient(to bottom,transparent 0px,transparent 3px,rgba(0,0,0,.05) 3px,rgba(0,0,0,.05) 4px)',
      }} />

      <div className="relative z-[2] max-w-[1100px] mx-auto">

        {/* ── Section header ──────────────────────────────── */}
        <div className="mb-12 max-w-2xl">
          <ProgramHeading contentKey="home.achievements" tone="pink" badge="Hall of Makers" first="Student" second="Achievements" />

          {/* Body copy — Barlow light, white/45 */}
          <p className="leading-[1.85] max-w-[420px] mb-5"
            style={{
              ...barlow,
              fontSize: "clamp(13px,1.3vw,15px)",
              color: "rgba(255,255,255,.45)",
              letterSpacing: ".02em",
            }}>
            Explore student projects, team milestones and recognition from robotics events.
          </p>
        </div>

        <div className="maker-tools">
          <button onClick={()=>{setSlide(records.length?0:current);dialog.current.showModal()}}>View photo gallery &#8599;</button>
          {achievements.length>1 && <div>
            <button aria-label="Previous achievement" onClick={()=>handleSwap((current+achievements.length-1)%achievements.length)}>&larr;</button>
            <span>{current+1} / {achievements.length}</span>
            <button aria-label="Next achievement" onClick={()=>handleSwap((current+1)%achievements.length)}>&rarr;</button>
          </div>}
        </div>
        <dialog className="maker-view" ref={dialog} aria-label="Student gallery" onKeyDown={e=>{
          if(e.key==='ArrowLeft') move(-1)
          if(e.key==='ArrowRight') move(1)
        }}>
          <button onClick={()=>dialog.current.close()}>Close &times;</button>
          <img loading="lazy" src={photo.src} alt={photo.label || 'Student gallery'}/>
          <div className="maker-tools">
            <button aria-label="Previous photo" onClick={()=>move(-1)}>&larr;</button>
            <span aria-live="polite">{photo.label}</span>
            <button aria-label="Next photo" onClick={()=>move(1)}>&rarr;</button>
          </div>
        </dialog>
        <div className="flex gap-4 flex-wrap mb-8">
          {previewStats.map(s=><StatBox key={s.label} {...s} active={statsOn}/>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5 mb-5 items-start">
          <div ref={focusRef} className="scroll-mt-24 min-w-0" aria-live="polite">
            <FeaturedCard key={current} ach={featured} visible/>
          </div>
          <div className="flex flex-col gap-4 min-w-0">
            {others.length>0 && <p className="text-xs uppercase tracking-widest text-white/70">More achievements</p>}
            {others.map(ach=><SmallCard key={ach.id} ach={ach} onClick={()=>handleSwap(ach.index)}/>)}
            <Link className="maker-all" to="/achievement">View all achievements &rarr;</Link>
          </div>
        </div>
        {/* ── Scrolling marquee ────────────────────────────── */}
        <div className="relative overflow-hidden border-y border-white/[.055] mb-10"
          style={{ background:'rgba(255,255,255,.015)' }}>
          <div className="flex" style={{ animation:'makerScroll 32s linear infinite', width:'max-content' }}>
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <div key={i} aria-hidden={i >= marqueeItems.length} className="flex items-center gap-3 px-8 py-3.5 border-r border-white/[.055] flex-shrink-0">
                <span className="text-base">{item.icon}</span>
                <span className="text-[11px] font-light text-[#F0EAD6]/55 whitespace-nowrap tracking-[.04em]" style={dmSans}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Rising stars ─────────────────────────────────── */}

        {stars.length>0 && <div>
          <h3 className="mb-4 uppercase tracking-widest text-sm text-white/80">Rising stars</h3>
          <div className="flex flex-wrap gap-3">{stars.map((s,i)=><StarChip key={i} s={s}/>)}</div>
        </div>}
      </div>
    </section>
  )
}
