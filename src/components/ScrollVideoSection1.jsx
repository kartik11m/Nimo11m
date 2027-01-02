import { watchRobotChapter } from './watchRobotChapter'
import { Fragment, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AnimatedTextCard from './AnimatedTextCard'
import VideoUploader from './VideoUploader'
import { sections } from '../data/sections'
import { useOwnerAuth } from '../context/OwnerAuthContext'

gsap.registerPlugin(ScrollTrigger)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function ScrollVideoSection1({ chapterMode = false }) {
  const { isOwner } = useOwnerAuth()
  const sectionRef      = useRef(null)
  const videoRef        = useRef(null)
  const videoDuration   = useRef(1)
  const videoTargetTime = useRef(0)
  const videoFrame      = useRef(null)
  const cardRefs        = useRef([])
  const tlRef           = useRef(null)       // GSAP timeline ref

  const [activeChapter, setActiveChapter] = useState(0)
  const [chapterLabel,  setChapterLabel]  = useState('Chapter One')
  const [autoplayEnabled, setAutoplayEnabled] = useState(false)
  const autoplayEnabledRef = useRef(false)
  const [videoUrl, setVideoUrl] = useState('/videos/nikki1.mp4')
  const [videoKey] = useState('section-1')
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false)

  const animatedSection = sections[0]
  const staticSections = sections.slice(1)

  // Fetch video from database on mount
  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const res = await fetch(`${API_URL}/videos/page/${videoKey}`)
        const data = await res.json()
        if (data.success && data.videos && data.videos.length > 0) {
          const video = data.videos[0]
          // Use base64 src data directly
          setVideoUrl(video.src)
        }
      } catch (error) {
        console.error('Error fetching video:', error)
      }
    }
    fetchVideo()
  }, [videoKey])

  const handleVideoUploadSuccess = (video) => {
    // Use base64 src data from uploaded video
    setVideoUrl(video.src)
    // Reset video player
    if (videoRef.current) {
      videoRef.current.src = video.src
      videoRef.current.load()
    }
  }

  useEffect(() => {
    autoplayEnabledRef.current = autoplayEnabled
    const video = videoRef.current
    if (!video || video.readyState < 2) return
    if (autoplayEnabled) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [autoplayEnabled])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleLoadedMetadata = () => {
      videoDuration.current = video.duration || 1
      video.currentTime = 0
      // Video swap can change layout height below this section — recalc
      // all ScrollTrigger start/end + pin positions so later sections
      // don't overlap or jump while scrolling.
      if (!chapterMode) ScrollTrigger.refresh()
    }

    video.addEventListener('loadedmetadata', handleLoadedMetadata)
    video.load()

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
    }
  }, [videoUrl, isMobile, chapterMode])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const handleMediaChange = (event) => setIsMobile(event.matches)
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange)
    } else {
      mediaQuery.addListener(handleMediaChange)
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMediaChange)
      } else {
        mediaQuery.removeListener(handleMediaChange)
      }
    }
  }, [])

  useEffect(() => {
    const cards = isMobile ? [cardRefs.current[0]] : cardRefs.current

    // ── Build GSAP timeline ──────────────────────────────────────
    //
    // Timeline positions are in seconds; GSAP normalises them when we
    // call tl.progress(0-1) from ScrollTrigger's onUpdate.
    //
    // Layout per card (each owns 0.25 of the total progress range):
    //   s + 0.00 → fade IN  starts  (duration 0.10)
    //   s + 0.03 → rule     expands (duration 0.09)
    //   s + 0.25 → fade OUT starts  (duration 0.10)
    //
    const tl = gsap.timeline({ paused: true })
    tlRef.current = tl

    cards.forEach((card, i) => {
      if (!card) return
      const s    = i * 0.25
      const rule = card.querySelector('.card-rule')

      // Fade in with blur
      tl.fromTo(
        card,
        { opacity: 0, y: 68, filter: 'blur(14px)' },
        { opacity: 1, y: 0,  filter: 'blur(0px)', ease: 'power3.out', duration: 0.10 },
        s,
      )

      // Rule line expands left → right
      if (rule) {
        tl.fromTo(
          rule,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, ease: 'power2.out', duration: 0.09 },
          s + 0.03,
        )
      }

      // Crossfade out (desktop only — mobile should keep chapter one visible)
      if (!isMobile && i < sections.length - 1) {
        tl.to(
          card,
          { opacity: 0, y: -55, filter: 'blur(12px)', ease: 'power2.in', duration: 0.10 },
          (i + 1) * 0.25,
        )
      }
    })

    // Only the homepage uses GSAP pinning.
    const update = progress => {
      tl.progress(progress)

      const clipProgress = Math.min(Math.max(progress, 0), 1)
      videoTargetTime.current = clipProgress * videoDuration.current
    }
    const stop = chapterMode
      ? watchRobotChapter(sectionRef.current, update)
      : (() => {
          const trigger = ScrollTrigger.create({
            trigger: sectionRef.current,
            start: 'top top',
            end: isMobile ? '+=1400' : '+=2000',
            scrub: 1.2,
            pin: true,
            anticipatePin: 1,
            onUpdate: self => update(self.progress),
          })
          return () => trigger.kill()
        })()

    const animateVideo = () => {
      const video = videoRef.current
      if (video?.readyState >= 2 && !autoplayEnabledRef.current) {
        const desired = videoTargetTime.current
        const current = video.currentTime
        const delta = desired - current
        if (Math.abs(delta) > 0.03) {
          video.currentTime = current + delta * 0.09
        } else if (Math.abs(delta) > 0.0005) {
          video.currentTime = desired
        }
      }
      videoFrame.current = requestAnimationFrame(animateVideo)
    }

    animateVideo()

    return () => {
      cancelAnimationFrame(videoFrame.current)
      stop()
      tl.kill()
    }
  }, [isMobile, videoUrl, chapterMode])

  const Track = chapterMode ? 'div' : Fragment
  return (
    <>
      <Track {...(chapterMode ? { className: "robot-film-track" } : {})}>
      <section
        ref={sectionRef}
        className="relative min-h-screen flex flex-col md:flex-row overflow-hidden"
      >
        {/* ════════ LEFT — Three.js canvas panel ════════ */}
        {!isMobile && (
          <div className="relative w-full md:w-[55%] h-[50vh] md:h-full flex-shrink-0 overflow-hidden">
            <video
              key="desktop-video"
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-contain"
              src={videoUrl}
              muted
              playsInline
              preload="auto"
            />

            {/* Gradient vignette — fades canvas edges into the bg */}
            <div className="canvas-vignette absolute inset-0 pointer-events-none z-[2]" />
            
            {/* Video upload button for owner */}
            {isOwner && (
              <div className="absolute top-8 right-8 z-20">
                <VideoUploader sectionId="section-1" onUploadSuccess={handleVideoUploadSuccess} />
              </div>
            )}
            <div className="absolute bottom-8 right-8 z-20">
              <button
                type="button"
                onClick={() => setAutoplayEnabled((value) => !value)}
                aria-label={autoplayEnabled ? 'Pause autoplay' : 'Enable autoplay'}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white transition duration-300 hover:bg-cyan/90 hover:text-slate-950"
              >
                <span className="text-xl">
                  {autoplayEnabled ? '❚❚' : '↻'}
                </span>
              </button>
            </div>

            {/* Vertical chapter dot-nav */}
            <div className="absolute left-8 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
              {sections.map((s, i) => (
                <div key={s.id} className="flex flex-col items-center">
                  {i > 0 && (
                    <div className="w-px h-5 bg-white/[.07]" />
                  )}
                  <div className={`nav-dot${activeChapter === i ? ' active' : ''}`} />
                </div>
              ))}
            </div>

            {/* Chapter label at bottom */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 whitespace-nowrap">
              <div
                className="w-8 h-px flex-shrink-0"
                style={{ background: '#FF6230' }}
              />
              <span className="font-condensed font-light text-[.68rem] tracking-[.45em] uppercase text-white/35 transition-all duration-500">
                {chapterLabel}
              </span>
            </div>
          </div>
        )}

      {/* ════════ RIGHT — Chapter content ════════ */}
      {isMobile ? (
        <div className="w-full flex flex-col">
<div className="w-full h-[44vh] sm:h-[48vh] overflow-hidden relative">
          <video
            key="mobile-video"
            ref={videoRef}
            className="absolute inset-0 h-full w-full "
            src={videoUrl}
            muted
            playsInline
            preload="auto"
          />
          </div>

          <div className="w-full px-4 py-8 relative">
            <AnimatedTextCard
              data={animatedSection}
              staticMode
              ref={(el) => { cardRefs.current[0] = el }}
            />
          </div>
        </div>
      ) : (
        <div className="relative w-full md:w-[45%] h-full overflow-hidden">
          {sections.map((section, i) => (
            <div
              key={section.id}
              className="absolute inset-0"
              style={{
                pointerEvents: activeChapter === i ? 'auto' : 'none',
                zIndex: activeChapter === i ? 10 : 0,
              }}
            >
              <AnimatedTextCard
                data={section}
                ref={(el) => { cardRefs.current[i] = el }}
              />
            </div>
          ))}
        </div>
      )}
    </section>
    </Track>

    {isMobile ? (
      <div className="bg-[#020203] px-4 py-12">
        <div className="mx-auto max-w-6xl space-y-6">
          {staticSections.map((section) => (
            <AnimatedTextCard key={section.id} data={section} staticMode />
          ))}
        </div>
      </div>
    ) : null}
    </>
  )
}
