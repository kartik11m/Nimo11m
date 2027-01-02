import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import './SectionRover.css'

function buildRover(scene) {
  const metal = color => new THREE.MeshStandardMaterial({color, metalness:.38, roughness:.43})
  const shell = metal(0xdce8f2), frame = metal(0x35465c), rubber = metal(0x131925)
  const orange = metal(0xff6325), light = new THREE.MeshBasicMaterial({color:0x56ffff})
  function mesh(parent,geometry,material,x,y,z) {
    const part = new THREE.Mesh(geometry,material)
    part.position.set(x,y,z)
    parent.add(part)
    return part
  }
  const box = (parent,material,x,y,z,w,h,d,r=.04) =>
    mesh(parent,new RoundedBoxGeometry(w,h,d,2,r),material,x,y,z)
  function hub(parent,mat,r,d,z) {
    mesh(parent,new THREE.CylinderGeometry(r,r,d,32),mat,0,0,z).rotation.x=Math.PI/2
  }
  const deck = new THREE.Group()
  scene.add(deck)
  box(deck,frame,0,.91,0,3.5,.49,1.32,.13)
  box(deck,shell,0,1.22,0,3.56,.47,1.46,.14)
  box(deck,orange,0,1.45,0,3.28,.09,1.28)
  box(deck,light,1.78,1.24,0,.04,.12,1)
  for(let i=0;i<5;i++) box(deck,frame,-1.32+i*.18,1.25,.735,.09,.18,.03)
  box(deck,frame,-.83,1.6,0,1.25,.22,1)
  box(deck,frame,-1.23,2,0,.06,.84,.06)
  box(deck,light,-1.23,2.43,0,.14,.12,.14)
  box(deck,frame,.71,1.88,0,.22,.84,.23)
  box(deck,orange,.71,1.65,0,.48,.26,.5)
  const sensor = new THREE.Group()
  sensor.position.set(.76,2.27,0)
  deck.add(sensor)
  box(sensor,shell,0,0,0,.92,.65,1.18,.14)
  box(sensor,rubber,.44,0,0,.15,.51,1.06,.07)
  for(const s of [-1,1]) {
    mesh(sensor,new THREE.CylinderGeometry(.15,.15,.09,24),light,.54,0,s*.25).rotation.z=Math.PI/2
    box(sensor,orange,0,0,s*.59,.35,.18,.04)
  }
  const wheels=[]
  const tread=new THREE.BoxGeometry(.125,.08,.45)
  for(const side of [-1,1]) for(const x of [-1.32,0,1.32]) {
    const wheel=new THREE.Group()
    wheel.position.set(x,.51,side*.76)
    scene.add(wheel)
    wheels.push(wheel)
    hub(wheel,rubber,.48,.43,0)
    hub(wheel,frame,.36,.06,side*.22)
    hub(wheel,orange,.27,.075,side*.25)
    hub(wheel,rubber,.15,.09,side*.28)
    hub(wheel,shell,.08,.1,side*.3)
    for(let i=0;i<16;i++) {
      const angle=i*Math.PI/8
      mesh(wheel,tread,rubber,.47*Math.cos(angle),.47*Math.sin(angle),0).rotation.z=angle+Math.PI/2
    }
  }
  return {wheels,deck,sensor}
}

export default function SectionRover() {
  const track = useRef(null)
  const canvas = useRef(null)
  useEffect(()=>{
    const lane=track.current, el=canvas.current
    let renderer
    try { renderer=new THREE.WebGLRenderer({canvas:el,alpha:true,antialias:true}) }
    catch { lane.hidden=true; return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
    const scene=new THREE.Scene()
    const camera=new THREE.OrthographicCamera(-2.4,2.4,1.6,-1.6,.1,50)
    camera.position.set(4,3,10)
    camera.lookAt(0,1.35,0)
    scene.add(new THREE.HemisphereLight(0xffffff,0x9aabd2,1.75))
    const sun=new THREE.DirectionalLight(0xfff4dc,2.8)
    sun.position.set(5,6,4)
    const rim=new THREE.DirectionalLight(0x21dbff,4)
    rim.position.set(-3,3,-4)
    scene.add(sun,rim)
    const {wheels,deck,sensor}=buildRover(scene)
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0, previous=0, position, visible=false, travel=0
    function draw(now) {
      frame=0
      const top=lane.getBoundingClientRect().top
      const progress=THREE.MathUtils.clamp((innerHeight*.95-top)/(innerHeight*.62),0,1)
      const goal=reduced.matches ? travel*.5 : progress*travel
      const dt=Math.min(80,now-previous)
      previous=now
      if(position==null || reduced.matches) position=goal
      position+=(goal-position)*(1-Math.exp(-dt/90))
      if(Math.abs(goal-position)<.15) position=goal
      el.style.transform='translate3d('+position+'px,0,0)'
      lane.style.setProperty('--driven',(position+el.clientWidth/2)+'px')
      const angle=position/(el.clientWidth*.51/4.8)
      wheels.forEach(w=>{w.rotation.z=-angle})
      deck.position.y=.018*Math.sin(angle*3)
      sensor.rotation.y=-.44-.32*Math.sin(position/Math.max(1,travel)*Math.PI*2)
      renderer.render(scene,camera)
      if(position!==goal) schedule()
    }
    function schedule() {
      if(visible && !frame) frame=requestAnimationFrame(draw)
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      if(!visible) position=undefined
      schedule()
    })
    const resize=new ResizeObserver(()=>{
      travel=Math.max(0,lane.clientWidth-el.clientWidth)
      renderer.setSize(el.clientWidth,el.clientHeight,false)
      position=undefined
      schedule()
    })
    resize.observe(lane)
    observer.observe(lane)
    window.addEventListener('scroll',schedule,{passive:true})
    reduced.addEventListener('change',schedule)
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      reduced.removeEventListener('change',schedule)
      resize.disconnect()
      observer.disconnect()
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
      renderer.dispose()
    }
  },[])
  return <div ref={track} className="section-rover" aria-hidden="true"><canvas ref={canvas}/></div>
}
