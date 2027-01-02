import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Highlights.css'

export function localPhoto(stamp, label) {
  return {src:'/Nimo-images/WhatsApp Image 2026-06-05 at '+stamp+'.jpeg', label}
}

export function useSectionSize() {
  const ref = useRef(null)
  useEffect(()=>{
    let timer
    const observer = new ResizeObserver(()=>{
      clearTimeout(timer)
      timer = setTimeout(()=>ScrollTrigger.refresh(),160)
    })
    observer.observe(ref.current)
    return ()=>{observer.disconnect();clearTimeout(timer)}
  },[])
  return ref
}

export function Gallery({photos,title}) {
  const [index,setIndex] = useState(0)
  const dialog = useRef(null)
  const start = useRef(null)
  const current = index % photos.length
  const photo = photos[current]
  const change = delta => setIndex((current+delta+photos.length)%photos.length)
  const image = <img key={photo.src} src={photo.src} alt={photo.label || title} loading="lazy"
    onError={e=>{e.currentTarget.onerror=null; if(!e.currentTarget.src.endsWith('nimo-poster.jpg')) {
      e.currentTarget.alt='Nikki, the Nimo Labs robot'
      e.currentTarget.src='/videos/nimo-poster.jpg'
    }}}/>
  const controls = <div className="hl-controls">
    <span aria-live="polite">{current+1} / {photos.length} &nbsp; {photo.label}</span>
    {photos.length>1 && <>
      <button aria-label="Previous image" onClick={()=>change(-1)}>&larr;</button>
      <button aria-label="Next image" onClick={()=>change(1)}>&rarr;</button>
    </>}
  </div>
  return <div className="hl-gallery" onKeyDown={e=>{
    if(e.key==='ArrowLeft') change(-1)
    if(e.key==='ArrowRight') change(1)
  }} onTouchStart={e=>{start.current=e.touches[0]}} onTouchEnd={e=>{
    const point=e.changedTouches[0]
    if(!start.current) return
    const dx=point.clientX-start.current.clientX
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(point.clientY-start.current.clientY)) change(dx<0?1:-1)
    start.current=null
  }}>
    <button className="hl-photo" aria-label={'Enlarge '+title} onClick={()=>dialog.current.showModal()}>
      {image}<span aria-hidden="true">&#x2922;</span>
    </button>
    {controls}
    <dialog ref={dialog} aria-label={title}>
      <button className="hl-close" onClick={()=>dialog.current.close()}>Close &times;</button>
      {image}{controls}
    </dialog>
  </div>
}
