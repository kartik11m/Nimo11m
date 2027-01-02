// Keep scroll progress relative to the live chapter bounds. Gallery uploads and
// delayed media above this chapter can move it without a window resize.
export function watchRobotChapter(section, update) {
  const track = section.parentElement
  let frame = 0
  function measure() {
    frame = 0
    const bounds = track.getBoundingClientRect()
    const distance = bounds.height - section.offsetHeight
    const progress = Math.min(1, Math.max(0, -bounds.top / Math.max(1, distance)))
    update(progress)
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure)
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(track)
  observer.observe(track.parentElement)
  const video = section.querySelector('video')
  video?.addEventListener('loadedmetadata', schedule)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  measure()
  return () => {
    observer.disconnect()
    video?.removeEventListener('loadedmetadata', schedule)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    cancelAnimationFrame(frame)
  }
}
