import { accents } from '../styles/accents'
import ProgramHeading from './ProgramHeading'
import { Link } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { programs } from '../data/programs'
import './SectionRover.css'
import WorkshopGallery from './WorkshopGallery'
import { useState, useEffect, useRef, lazy, Suspense } from "react";
const SectionRover = lazy(() => import('./SectionRover'));
import EditableText from './EditableText';

const syne      = { fontFamily: "'Syne', sans-serif" };
const dmSans    = { fontFamily: "'DM Sans', sans-serif" };

const services = [
  {
    title: "School Workshops",
    description: "Interactive robotics sessions tailored for middle and high school students.",
    detail: "Curriculum-aligned sessions covering basic electronics, sensor programming, and robot assembly. Perfect for science fairs and STEM days.",
    photo: "9.17.12 PM", alt: "Students working together on a circuit", accent: accents.orange, tag: "01",
  },
  {
    title: "College Programs",
    description: "Advanced campus training for engineering and STEM clubs.",
    detail: "Deep-dive workshops on ESP32, computer vision, and autonomous systems. Ideal for hackathons and technical societies.",
    photo: "9.17.33 PM", alt: "A robot chassis on the workbench", accent: accents.purple, tag: "02",
  },
  {
    title: "Event Demonstrations",
    description: "Live robotics showcases and STEM fairs for young audiences.",
    detail: "High-energy live demos featuring line followers, maze solvers, and gesture-controlled bots that keep audiences captivated.",
    photo: "9.17.11 PM", alt: "Students interacting with a humanoid robot", accent: accents.cyan, tag: "03",
  },
  {
    title: "Custom Learning Paths",
    description: "Build a workshop around Arduino, ESP32, or full robot builds.",
    detail: "Fully bespoke curriculum designed around your institution's timeline, hardware availability, and learning goals.",
    photo: "9.17.27 PM (1)", alt: "A motor wired to a breadboard", accent: accents.pink, tag: "04",
  },
];

/* ─── Single card ─────────────────────────────── */
function ServiceCard({ s, i, active, onToggle }) {
  const detailRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ScrollTrigger.refresh()
    }
  }, [active])

  return (
    <article className="workshop-card" data-open={active} style={{ '--accent': s.accent }}
      onClick={event => {
        if (!event.target.closest('button, a, input, textarea, [contenteditable], [role="button"]')) onToggle(i)
      }}>
      <div className="workshop-photo">
        <img loading="lazy" decoding="async" alt={s.alt}
          src={'/Nimo-images/WhatsApp Image 2026-06-05 at '+s.photo+'.jpeg'} />
        <span aria-hidden="true">{s.tag}</span>
      </div>
      <div className="workshop-body">
        <h3 style={syne}>{s.title}</h3>
        <p style={dmSans}>
          <EditableText textColor="#c2d2e0" contentId={`services.card${i}.description`} accent={s.accent}>
            {s.description}
          </EditableText>
        </p>
        <button type="button" className="program-toggle" aria-expanded={active}
          aria-controls={'workshop-'+i} aria-label={(active?'Close details for ':'View details for ')+s.title}
          onClick={()=>onToggle(i)}>
          {active?'Close details':'View details'} <span aria-hidden="true">+</span>
        </button>
        <div className="workshop-detail" ref={detailRef} id={'workshop-'+i} aria-hidden={!active}
          onClick={event=>event.stopPropagation()}
          onTransitionEnd={event=>{
            if(event.propertyName !== 'grid-template-rows') return
            ScrollTrigger.refresh()
            if(active) detailRef.current.scrollIntoView({block:'nearest'})
          }}>
          <div>
            <p style={dmSans}>
              <EditableText textColor="#c2d2e0" contentId={`services.card${i}.detail`} accent={s.accent}>
                {s.detail}
              </EditableText>
            </p>
            {active && <Link className="program-link" to={'/book?program='+programs[i].id}>
              Request {programs[i].name} &rarr;
            </Link>}
          </div>
        </div>
      </div>
    </article>
  )
}

/* ─── Section ─────────────────────────────────── */
function WorkshopRover() {
  const lane = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setReady(true)
    }, { rootMargin: '800px 0px' })
    observer.observe(lane.current)
    return () => observer.disconnect()
  }, [])
  const placeholder = <div ref={lane} className="section-rover" aria-hidden="true"><canvas /></div>
  return ready ? <Suspense fallback={placeholder}><SectionRover /></Suspense> : placeholder
}

export default function ServiceHighlights() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const link  = document.createElement("link");
    link.rel    = "stylesheet";
    link.href   = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Syne:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  const handleToggle = (i) => setActive((prev) => (prev === i ? null : i));

  return (
    <section className="relative overflow-hidden px-[6%] py-[72px] bg-[#050508]">

      {/* Atmosphere */}
      <div className="absolute -top-[100px] -left-[80px] w-[500px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse,rgba(255,107,53,.09) 0%,transparent 70%)" }} />
      <div className="absolute -bottom-[100px] -right-[60px] w-[450px] h-[350px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse,rgba(168,85,247,.08) 0%,transparent 70%)" }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "linear-gradient(rgba(255,107,53,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,107,53,.02) 1px,transparent 1px)",
        backgroundSize: "48px 48px",
      }} />

      <div className="relative z-[2] max-w-6xl mx-auto">

        <div className="workshop-head">
          <div>
            <ProgramHeading contentKey="home.services" badge="Hands-on learning" first="Workshops" second="&amp; Programs"
              subtitle="Schools &middot; Colleges &middot; Events" />
            <p>
              <EditableText textColor="#c2d2e0" contentId="services.workshops.description">
                Choose a hands-on session for your school, college or event. Open a program to see what students will build.
              </EditableText>
            </p>
          </div>
          <WorkshopGallery />
        </div>
        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((s, i) => (
            <ServiceCard
              key={s.title}
              s={s} i={i}
              active={active === i}
              onToggle={handleToggle}
            />
          ))}
        </div>

        <WorkshopRover />
      </div>
    </section>
  );
}







