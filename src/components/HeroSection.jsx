import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useOwnerAuth } from '../context/OwnerAuthContext'

import './nimo-intro.css'

const DEFAULT_HERO_VIDEO = '/videos/nimo 2 draft..mp4'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const normalizeToken = (value) => {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed.replace(/^Bearer\s+/i, '')
}

const getMediaBaseUrl = () => {
  const configuredBase = API_URL.replace(/\/api\/?$/, '')
  if (configuredBase && configuredBase !== API_URL) return configuredBase

  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol
    const hostname = window.location.hostname
    const isLocalHost = ['localhost', '127.0.0.1', '0.0.0.0'].includes(hostname)
    const backendHost = isLocalHost ? `${hostname}:5000` : hostname
    return `${protocol}//${backendHost}`
  }

  return 'http://localhost:5000'
}

const MEDIA_BASE_URL = getMediaBaseUrl()

export default function HeroSection() {
  const wrapRef    = useRef(null)
  const dialog = useRef(null)
  const videoRef = useRef(null)
  const [failed,setFailed] = useState(false)
  const { isOwner, token } = useOwnerAuth()
  const [heroVideoSrc, setHeroVideoSrc] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('hero-video-src') || DEFAULT_HERO_VIDEO
    }
    return DEFAULT_HERO_VIDEO
  })
  const [uploadingVideo, setUploadingVideo] = useState(false)

  const resolveVideoSrc = (src) => {
    if (!src) return DEFAULT_HERO_VIDEO
    if (src.startsWith('http://') || src.startsWith('https://')) return src
    if (src.startsWith('/uploads/')) return `${MEDIA_BASE_URL}${src}`
    if (src.startsWith('/')) return src
    return src
  }

  useEffect(() => {
    const loadHeroVideo = async () => {
      try {
        const res = await fetch(`${API_URL}/videos/page/home`)
        const data = await res.json()
        const heroVideo = data?.videos?.find((video) => video.page === 'home' || video.page === 'hero')
        if (heroVideo?.src) {
          const nextVideoSrc = resolveVideoSrc(heroVideo.src)
          localStorage.setItem('hero-video-src', nextVideoSrc)
          setHeroVideoSrc(nextVideoSrc)
        } else {
          setHeroVideoSrc(DEFAULT_HERO_VIDEO)
        }
      } catch (error) {
        console.error('Failed to load hero video:', error)
      }
    }

    loadHeroVideo()
  }, [])

  const handleHeroVideoChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('video/')) {
      alert('Please choose a valid video file.')
      return
    }

    try {
      setUploadingVideo(true)
      const formData = new FormData()
      formData.append('video', file)
      formData.append('sectionId', 'home')

      const authToken = normalizeToken(token)
      const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {}
      const res = await fetch(`${API_URL}/videos/upload`, {
        method: 'POST',
        headers,
        body: formData,
      })

      const data = await res.json()
      if (!data.success) throw new Error(data.message || 'Upload failed')

      const nextVideoSrc = resolveVideoSrc(data.src || data.video?.src || DEFAULT_HERO_VIDEO)
      setHeroVideoSrc(nextVideoSrc)
      localStorage.setItem('hero-video-src', nextVideoSrc)
    } catch (error) {
      console.error('Failed to upload hero video:', error)
      alert('Failed to update hero video.')
    } finally {
      setUploadingVideo(false)
      event.target.value = ''
    }
  }

  const resetHeroVideo = () => {
    setHeroVideoSrc(DEFAULT_HERO_VIDEO)
  }

  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = wrapRef.current
      const select = gsap.utils.selector(intro)
      gsap.timeline({ defaults: { ease: 'power3.out', duration: .65 } })
        .from(select('.nimo-kicker'), { opacity: 0, x: -14 }, 0)
        .from(select('.nimo-type span'), { yPercent: 98, stagger: .08, duration: .85 }, 0)
        .from(select('.nimo-film'), {
          clipPath: 'polygon(0 48%,92% 48%,100% 49%,100% 52%,8% 52%,0 51%)',
          duration: .95, ease: 'power3.inOut'
        }, 0)
        .from(select('.nimo-orbit'), { opacity: 0, scale: .78, duration: 1.2 }, .12)
        .from(select('.nimo-disciplines, .nimo-pitch, .nimo-actions'), {
          opacity: 0, y: 12, stagger: .07, duration: .5
        }, .22)
    })
    return () => media.revert()
  }, [])

  function playFilm() {
    setFailed(false)
    dialog.current.showModal()
    const video = videoRef.current
    video.src = heroVideoSrc
    video.play().catch(error => {
      if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') setFailed(true)
    })
  }

  return (
    <div className="nimo-intro" ref={wrapRef}>
      <div className="nimo-copy">
        <p className="nimo-kicker">Welcome to</p>
        <h1 className="nimo-type" aria-label="Nimo Labs">
          <b><span>NIMO</span></b>
          <b><span>LABS</span></b>
        </h1>
        <p className="nimo-disciplines">Robotics <i/> Innovation <i/> Education</p>
        <p className="nimo-pitch">Build a circuit, program a robot and test it on the track in a hands-on school or college workshop.</p>
        <div className="nimo-actions">
          <a href="#home-services">See programs <span>&darr;</span></a>
          <Link to="/book">Book a workshop</Link>
        </div>
        {isOwner && (
          <div className="relative mt-4 flex flex-wrap gap-2">
            <label className="cursor-pointer rounded-full border border-white/15 bg-black/45 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/80 backdrop-blur transition hover:bg-white/10">
              <input type="file" accept="video/*" className="hidden" onChange={handleHeroVideoChange} />
              {uploadingVideo ? 'Uploading...' : 'Change Hero Video'}
            </label>
            <button
              onClick={resetHeroVideo}
              className="rounded-full border border-white/15 bg-black/45 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/70 backdrop-blur transition hover:bg-white/10"
            >
              Reset
            </button>
          </div>
        )}

      </div>
      <div className="nimo-display">
        <div aria-hidden="true" className="nimo-orbit"><i/><i/></div>
      <button className="nimo-film" onClick={playFilm} aria-label="Watch Nikki in action">
        <img src="/videos/nimo-poster.jpg" alt="Nikki, the Nimo Labs humanoid robot" fetchpriority="high"/>
        <span className="nimo-play">
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="21" fill="#03101999" stroke="currentColor"/>
            <path d="M18 14L30 22L18 30Z" fill="currentColor"/>
          </svg>
          Watch Nikki in action
        </span>
      </button>
      </div>
      <dialog ref={dialog} aria-label="Nimo Labs film" onClick={e=>{
        if(e.target===dialog.current) dialog.current.close()
      }} onClose={()=>{
        videoRef.current.removeAttribute('src')
        videoRef.current.load()
      }}>
        <button autoFocus onClick={()=>dialog.current.close()}>Close &times;</button>
        <video controls playsInline ref={videoRef} preload="none" onError={e=>{
          if(e.currentTarget.hasAttribute('src')) setFailed(true)
        }}/>
        {failed && <p role="alert">The film couldn't load. Please try again later.</p>}
      </dialog>
    </div>
  )
}


