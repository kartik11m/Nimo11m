import { useOwnerAuth } from '../context/OwnerAuthContext'
import './robots-intro.css'
import ProgramHeading from '../components/ProgramHeading'
import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import ScrollVideoSection1   from '../components/ScrollVideoSection1'
import ScrollVideoSection2   from '../components/ScrollVideoSection2'
import ScrollVideoSection3   from '../components/ScrollVideoSection3'
import ChapterVideoGallery   from '../components/ChapterVideoGallery'
import ChapterPhotoGallery   from '../components/ChapterPhotoGallery'
import ChapterHeader        from '../components/ChapterHeader'
import AddChapterButton     from '../components/AddChapterButton'
import EditableText         from '../components/EditableText'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const bebasNeue = { fontFamily: "'Bebas Neue', Impact, 'Arial Narrow', sans-serif" }
const syne      = { fontFamily: "'Syne', sans-serif" }
const dmSans    = { fontFamily: "'DM Sans', sans-serif" }

const chapterIndex = [
  { id:'ch1', title:'Build', sub:'Chassis, drive and power' },
  { id:'ch2', title:'Connect', sub:'Sensors, wireless and control' },
  { id:'ch3', title:'Automate', sub:'Vision, AI and autonomy' },
]

// ── Chapter 1 — videos ─────────────────────────────────────────────
const ch1Videos = [
  { id:'c1-v1', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.15 PM.mp4', title:'Nimo Build 1', tag:'Mechanical Build', color:'#FF6B35', rgb:'255,107,53', duration:'0:45' },
  { id:'c1-v2', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.20 PM.mp4', title:'Nimo Build 2', tag:'Electronics', color:'#FF6B35', rgb:'255,107,53', duration:'0:52' },
  { id:'c1-v3', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.25 PM.mp4', title:'Nimo Build 3', tag:'Embedded Systems', color:'#FF006E', rgb:'255,0,110', duration:'0:38' },
  { id:'c1-v4', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.25 PM (1).mp4', title:'Nimo Build 4', tag:'Circuit Design', color:'#FF6B35', rgb:'255,107,53', duration:'0:41' },
  { id:'c1-v5', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.27 PM.mp4', title:'Nimo Build 5', tag:'Testing & Debug', color:'#00F5FF', rgb:'0,245,255', duration:'0:55' },
  { id:'c1-v6', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.27 PM (1).mp4', title:'Nimo Build 6', tag:'Hardware Engineering', color:'#A855F7', rgb:'168,85,247', duration:'0:47' },
]

// ── Chapter 1 — photos ─────────────────────────────────────────────
const ch1Photos = [
  { id:'c1-p1',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.01 PM.jpeg', caption:'Chassis Assembly', tag:'Mechanical' },
  { id:'c1-p2',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.01 PM (1).jpeg', caption:'Framework Build', tag:'Electronics' },
  { id:'c1-p3',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.01 PM (2).jpeg', caption:'Electronics Setup', tag:'Prototyping' },
  { id:'c1-p4',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.11 PM.jpeg', caption:'Motor Configuration', tag:'PCB Design' },
  { id:'c1-p5',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.12 PM.jpeg', caption:'Sensor Array', tag:'Firmware' },
  { id:'c1-p6',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.12 PM (1).jpeg', caption:'PCB Layout Review', tag:'Testing' },
  { id:'c1-p7',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.15 PM.jpeg', caption:'Wiring Integration', tag:'Iteration' },
  { id:'c1-p8',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.15 PM (1).jpeg', caption:'Power Distribution', tag:'Showcase' },
]

// ── Chapter 2 — videos ─────────────────────────────────────────────
const ch2Videos = [
  { id:'c2-v1', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.31 PM.mp4', title:'Sensor Array Rig', tag:'Sensor Fusion', color:'#00F5FF', rgb:'0,245,255', duration:'0:50' },
  { id:'c2-v2', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.31 PM (1).mp4', title:'PID Tuning Demo', tag:'Motor Control', color:'#FF6B35', rgb:'255,107,53', duration:'0:43' },
  { id:'c2-v3', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.32 PM.mp4', title:'ESP-NOW Latency Test', tag:'Wireless Link', color:'#A855F7', rgb:'168,85,247', duration:'0:39' },
  { id:'c2-v4', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.32 PM (1).mp4', title:'Live MQTT Dashboard', tag:'IoT Cloud', color:'#00F5FF', rgb:'0,245,255', duration:'0:48' },
]

// ── Chapter 2 — photos ─────────────────────────────────────────────
const ch2Photos = [
  { id:'c2-p1',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.25 PM.jpeg', caption:'Testing Phase', tag:'Hardware' },
  { id:'c2-p2',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.27 PM.jpeg', caption:'Field Deployment', tag:'Control Loop' },
  { id:'c2-p3',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.27 PM (1).jpeg', caption:'Team Assembly', tag:'RF Engineering' },
  { id:'c2-p4',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.28 PM.jpeg', caption:'Performance Test', tag:'IoT' },
  { id:'c2-p5',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.29 PM.jpeg', caption:'Component Detail', tag:'Power Systems' },
  { id:'c2-p6',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.30 PM.jpeg', caption:'Final Build', tag:'Web UI' },
  { id:'c2-p7',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.33 PM.jpeg', caption:'Documentation', tag:'Field Testing' },
  { id:'c2-p8',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.35 PM.jpeg', caption:'Nimo in Action', tag:'Showcase' },
]

// ── Chapter 3 — videos ─────────────────────────────────────────────
const ch3Videos = [
]

// ── Chapter 3 — photos ─────────────────────────────────────────────
const ch3Photos = [
]

// ── Nimo Robots — videos ──────────────────────────────────────
const nimoVideos = [
  { id:'nimo-v1', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.15 PM.mp4', title:'Nimo Demo 1', tag:'Field Testing', color:'#FF6B35', rgb:'255,107,53', duration:'0:45' },
  { id:'nimo-v2', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.20 PM.mp4', title:'Nimo Demo 2', tag:'Performance', color:'#00F5FF', rgb:'0,245,255', duration:'0:52' },
  { id:'nimo-v3', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.25 PM.mp4', title:'Nimo Demo 3', tag:'Build', color:'#A855F7', rgb:'168,85,247', duration:'0:38' },
  { id:'nimo-v4', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.25 PM (1).mp4', title:'Nimo Demo 4', tag:'Integration', color:'#FF006E', rgb:'255,0,110', duration:'0:41' },
  { id:'nimo-v5', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.27 PM.mp4', title:'Nimo Demo 5', tag:'Testing', color:'#FF6B35', rgb:'255,107,53', duration:'0:55' },
  { id:'nimo-v6', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.27 PM (1).mp4', title:'Nimo Demo 6', tag:'Calibration', color:'#00F5FF', rgb:'0,245,255', duration:'0:47' },
  { id:'nimo-v7', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.31 PM.mp4', title:'Nimo Demo 7', tag:'Challenge', color:'#A855F7', rgb:'168,85,247', duration:'0:50' },
  { id:'nimo-v8', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.31 PM (1).mp4', title:'Nimo Demo 8', tag:'Showcase', color:'#FF006E', rgb:'255,0,110', duration:'0:43' },
  { id:'nimo-v9', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.32 PM.mp4', title:'Nimo Demo 9', tag:'Live Demo', color:'#FF6B35', rgb:'255,107,53', duration:'0:39' },
  { id:'nimo-v10', src:'/Nimo-videos/WhatsApp Video 2026-06-05 at 9.18.32 PM (1).mp4', title:'Nimo Demo 10', tag:'Final Run', color:'#00F5FF', rgb:'0,245,255', duration:'0:48' },
]

// ── Nimo Robots — photos ──────────────────────────────────────
const nimoPhotos = [
  { id:'nimo-p1',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.01 PM.jpeg', caption:'Nimo Build Process', tag:'Build' },
  { id:'nimo-p2',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.01 PM (1).jpeg', caption:'Chassis Assembly', tag:'Mechanical' },
  { id:'nimo-p3',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.01 PM (2).jpeg', caption:'Electronics Integration', tag:'Hardware' },
  { id:'nimo-p4',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.11 PM.jpeg', caption:'Motor Mounting', tag:'Drive System' },
  { id:'nimo-p5',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.12 PM.jpeg', caption:'Sensor Configuration', tag:'Perception' },
  { id:'nimo-p6',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.12 PM (1).jpeg', caption:'PCB Installation', tag:'Electronics' },
  { id:'nimo-p7',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.15 PM.jpeg', caption:'Wiring Details', tag:'Integration' },
  { id:'nimo-p8',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.15 PM (1).jpeg', caption:'Power System', tag:'Power' },
  { id:'nimo-p9',  src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.25 PM.jpeg', caption:'Quality Testing', tag:'Validation' },
  { id:'nimo-p10', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.27 PM.jpeg', caption:'Field Deployment', tag:'Demo' },
  { id:'nimo-p11', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.27 PM (1).jpeg', caption:'Team Collaboration', tag:'Team' },
  { id:'nimo-p12', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.28 PM.jpeg', caption:'Performance Testing', tag:'Testing' },
  { id:'nimo-p13', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.29 PM.jpeg', caption:'Component Details', tag:'Engineering' },
  { id:'nimo-p14', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.30 PM.jpeg', caption:'Complete Assembly', tag:'Showcase' },
  { id:'nimo-p15', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.33 PM.jpeg', caption:'Documentation', tag:'Records' },
  { id:'nimo-p16', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.35 PM.jpeg', caption:'Nimo in Action', tag:'Live Demo' },
  { id:'nimo-p17', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.35 PM (1).jpeg', caption:'Team Success', tag:'Milestone' },
  { id:'nimo-p18', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.37 PM.jpeg', caption:'Assembly Review', tag:'Building' },
  { id:'nimo-p19', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.41 PM.jpeg', caption:'Component Check', tag:'QA' },
  { id:'nimo-p20', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.42 PM.jpeg', caption:'Debug Session', tag:'Testing' },
  { id:'nimo-p21', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.43 PM.jpeg', caption:'Final Robot', tag:'Complete' },
  { id:'nimo-p22', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.52 PM.jpeg', caption:'Side Profile', tag:'Design' },
  { id:'nimo-p23', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.55 PM.jpeg', caption:'Top View', tag:'Layout' },
  { id:'nimo-p24', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.55 PM (1).jpeg', caption:'Component Layout', tag:'Planning' },
  { id:'nimo-p25', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.57 PM.jpeg', caption:'Final Assembly Check', tag:'Verification' },
  { id:'nimo-p26', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.17.57 PM (1).jpeg', caption:'Quality Inspection', tag:'QC' },
  { id:'nimo-p27', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.18.00 PM.jpeg', caption:'Ready for Deployment', tag:'Launch' },
  { id:'nimo-p28', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.18.01 PM.jpeg', caption:'Test Environment', tag:'Testing' },
  { id:'nimo-p29', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.18.02 PM.jpeg', caption:'Live Operation', tag:'Demo' },
  { id:'nimo-p30', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.18.03 PM.jpeg', caption:'Success Moment', tag:'Achievement' },
  { id:'nimo-p31', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.18.12 PM.jpeg', caption:'Team Celebration', tag:'Success' },
  { id:'nimo-p32', src:'/Nimo-images/WhatsApp Image 2026-06-05 at 9.18.35 PM.jpeg', caption:'Final Product', tag:'Complete' },
]



// Keep gallery inputs stable while chapter metadata loads.
const buildVideos = nimoVideos.slice(0, 6)
const buildPhotos = nimoPhotos.slice(0, 8)
const connectVideos = nimoVideos.slice(4, 10)
const connectPhotos = nimoPhotos.slice(8, 16)
const automatePhotos = nimoPhotos.slice(16, 32)
const builtInChapters = chapterIndex.map(({ id }) => ({ chapterId: id }))

export default function RobotsPage() {
  const { isOwner } = useOwnerAuth()
  const [chapters, setChapters] = useState(builtInChapters)
  const [loading, setLoading] = useState(true)

  // Render the bundled program immediately, then respect the CMS chapter list.
  useEffect(() => {
    const controller = new AbortController()
    const fetchChapters = async () => {
      try {
        const res = await fetch(`${API_URL}/chapters`, { signal: controller.signal })
        const data = await res.json()
        if (res.ok && data.success && Array.isArray(data.chapters) && !controller.signal.aborted) {
          setChapters(data.chapters)
        }
      } catch (error) {
        if (!controller.signal.aborted) console.warn('Using bundled robotics chapters', error)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    fetchChapters()
    return () => controller.abort()
  }, [])

  // Handle chapter deletion from UI
  const handleChapterDelete = useCallback((chapterId) => {
    setChapters(current => current.filter(ch => ch.chapterId !== chapterId))
  }, [])

  useEffect(() => {
    const link = document.createElement('link')
    link.rel   = 'stylesheet'
    link.href  = 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Syne:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap'
    document.head.appendChild(link)
    return () => document.head.removeChild(link)
  }, [])

  return (
    <main className="robot-program bg-[#050508] text-[#F0EAD6]" style={dmSans}>

      {/* ══ HERO ═════════════════════════════════════════════════ */}
      <section className="robot-intro program-intro">
        <div className="robot-intro__layout">
          <div>
            <ProgramHeading tone="cyan" as="h1" contentKey="robots.hero" badge="Nimo Labs &middot; Robotics Program"
              first="Build" second="Robots" subtitle="From Circuit To Autonomous Machine" />
            <p className="robot-intro__summary" style={dmSans}>
              <EditableText contentId="robots.hero.description" textColor="#BDCEDA">Build a chassis, connect sensors and program a robot to navigate on its own. Each chapter takes you from the workbench to a working machine.</EditableText>
            </p>
            <div className="robot-intro__actions" style={syne}>
              <Link to="/book"><EditableText contentId="robots.hero.cta-primary" textColor="#03171B">Book a Workshop</EditableText></Link>
              <Link to="/training"><EditableText contentId="robots.hero.cta-secondary" textColor="#E5F8FF">View Courses</EditableText></Link>
            </div>
          </div>
          {chapters.length > 0 && (
            <nav aria-label="Robotics chapters" className="robot-index">
              <div className="robot-index__label">Explore the program</div>
              {chapterIndex.map((ch,i) => chapters.some(item => item.chapterId === ch.id) && (
                <a key={ch.id} href={'#robot-' + ch.id}>
                  <span className="robot-index__number">0{i+1}</span>
                  <span><strong>{ch.title}</strong><small>{ch.sub}</small></span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M5 5l14 14M6 19h13V6"/>
                  </svg>
                </a>
              ))}
            </nav>
          )}
        </div>
      </section>

      {/* ══ OWNER CONTROLS ═══════════════════════════════════════════ */}
      {isOwner && (
        <section className="px-6 md:px-12 py-12 bg-gradient-to-r from-white/[.05] to-white/[.02] border-b border-white/[.055]">
          <div className="max-w-[1100px] mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2" style={syne}><EditableText contentId="robots.manage.title">📚 Manage Your Chapters</EditableText></h2>
                <p className="text-base text-white/60" style={dmSans}><EditableText contentId="robots.manage.description">Create new chapters or edit existing ones to organize your robotics content</EditableText></p>
              </div>
              <div className="flex-shrink-0">
                <AddChapterButton />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══ CHAPTER SECTIONS - Dynamically rendered ════════════════ */}
      {chapters.length === 0 && !loading && <p className="text-center text-white/50 py-8">No chapters available</p>}
      
      {chapters.find(ch => ch.chapterId === 'ch1') && (
        <>
          <ChapterHeader color="#FF6B35" label="Chapter One · Build · Chassis · Electronics · Firmware" chapterId="ch1" onChapterDelete={handleChapterDelete} />
          <ScrollVideoSection1 chapterMode />
          <ChapterVideoGallery
            videos={buildVideos}
            chapter="Chapter One"
            chapterKey="ch1"
            sectionTitle={['OUR BUILDS', 'SPEAK LOUDEST']}
            sectionSub="Chassis · Electronics · Firmware · Real Student Work"
            chapterColor="#FF6B35"
            chapterRgb="255,107,53"
            stats={[
              { num: '6', label: 'Build Videos', color: '#FF6B35' },
              { num: '8', label: 'PCB Details', color: '#00F5FF' },
              { num: '100%', label: 'Student-Made', color: '#A855F7' },
            ]}
          />
          <ChapterPhotoGallery
            photos={buildPhotos}
            chapter="Chapter One"
            chapterKey="ch1"
            sectionTitle={['BUILT WITH', 'BARE HANDS']}
            sectionSub="Lab Sessions · Soldering · Assembly · Prototype Days"
            chapterColor="#FF6B35"
            chapterRgb="255,107,53"
          />
        </>
      )}

      {chapters.find(ch => ch.chapterId === 'ch2') && (
        <>
          <ChapterHeader color="#00F5FF" label="Chapter Two · Connect · Sensors · Wireless · Power" chapterId="ch2" onChapterDelete={handleChapterDelete} />
          <ScrollVideoSection2 />
          <ChapterVideoGallery
            videos={connectVideos}
            chapter="Chapter Two"
            chapterKey="ch2"
            sectionTitle={['WIRED IN,', 'SWITCHED ON']}
            sectionSub="Sensor Fusion · Wireless · IoT · Live Demos"
            chapterColor="#00F5FF"
            chapterRgb="0,245,255"
            stats={[
              { num: '6', label: 'Connection Tests', color: '#00F5FF' },
              { num: '4', label: 'Protocols', color: '#FF6B35' },
              { num: '3×', label: 'Performance Gain', color: '#A855F7' },
            ]}
          />
          <ChapterPhotoGallery
            photos={connectPhotos}
            chapter="Chapter Two"
            chapterKey="ch2"
            sectionTitle={['EVERY SIGNAL', 'COUNTS']}
            sectionSub="Sensor Rigs · Field Tests · Dashboard Sessions"
            chapterColor="#00F5FF"
            chapterRgb="0,245,255"
          />
        </>
      )}

      {chapters.find(ch => ch.chapterId === 'ch3') && (
        <>
          <ChapterHeader color="#A855F7" label="Chapter Three · Automate · Vision · Edge AI · Capstone" chapterId="ch3" onChapterDelete={handleChapterDelete} />
          <ScrollVideoSection3 />
          <ChapterVideoGallery
            videos={nimoVideos}
            chapter="Chapter Three"
            chapterKey="ch3"
            sectionTitle={['INTELLIGENT.', 'AUTONOMOUS.']}
            sectionSub="Computer Vision · Path Planning · Edge AI · Capstone"
            chapterColor="#A855F7"
            chapterRgb="168,85,247"
            stats={[
              { num: '10', label: 'Demo Videos', color: '#A855F7' },
              { num: '6', label: 'AI Models', color: '#FF6B35' },
              { num: '0', label: 'Cloud Dependency', color: '#00F5FF' },
            ]}
          />
          <ChapterPhotoGallery
            photos={automatePhotos}
            chapter="Chapter Three"
            chapterKey="ch3"
            sectionTitle={['MACHINES THAT', 'THINK FOR THEMSELVES']}
            sectionSub="Vision Labs · Algorithm Boards · Competition Day"
            chapterColor="#A855F7"
            chapterRgb="168,85,247"
          />
        </>
      )}

      {/* ══ CLOSING CTA ══════════════════════════════════════════ */}
      <section className="relative overflow-hidden px-6 md:px-12 py-24 border-t border-white/[.055]">
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(rgba(255,107,53,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,107,53,.02) 1px,transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'repeating-linear-gradient(to bottom,transparent 0px,transparent 3px,rgba(0,0,0,.055) 3px,rgba(0,0,0,.055) 4px)',
        }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse,rgba(255,107,53,.08) 0%,transparent 70%)' }} />

        <div className="relative z-[2] max-w-[1100px] mx-auto">
          <div className="h-[1.5px] mb-12"
            style={{ background: 'linear-gradient(90deg,#FF6B35,#A855F7,transparent)' }} />
          <div className="flex items-center justify-between gap-12 flex-wrap">
            <div>
              <ProgramHeading contentKey="robots.cta" tone="cyan" badge="Ready to Build?" first="Three chapters." second="One complete engineer." />
              <p className="font-light leading-[1.8] text-[#F0EAD6]/45 max-w-[460px]"
                style={{ ...dmSans, fontSize: 'clamp(13px,1.2vw,15px)' }}>
                <EditableText contentId="robots.cta.description" textColor="inherit">Enroll in the full Robotics Program or book a custom workshop
                for your school or college. Seats are limited every cohort.</EditableText>
              </p>
            </div>
            <div className="flex flex-col gap-3 flex-shrink-0">
              <Link to="/book"
                className="text-[10px] font-bold tracking-[.32em] uppercase text-white bg-[#FF6B35] px-10 py-4 no-underline shadow-[0_0_24px_rgba(255,107,53,.25)] hover:bg-[#ff8040] hover:shadow-[0_0_40px_rgba(255,107,53,.5)] hover:-translate-y-px transition-all duration-300 text-center inline-block"
                style={syne}><EditableText contentId="robots.cta.primary" textColor="inherit">Book a Workshop</EditableText> &rarr;</Link>
              <Link to="/training"
                className="text-[10px] font-semibold tracking-[.32em] uppercase text-[#F0EAD6]/45 bg-white/[.03] border border-white/10 px-10 py-4 no-underline hover:border-[#00F5FF] hover:text-[#00F5FF] hover:bg-[#00F5FF]/[.04] transition-all duration-300 text-center inline-block"
                style={syne}><EditableText contentId="robots.cta.secondary" textColor="inherit">Explore Courses</EditableText> &rarr;</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
