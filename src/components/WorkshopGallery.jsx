import { useState } from 'react'
import './WorkshopGallery.css'

const photos = [
  ['9.17.01 PM (1)', 'Students connecting components on a workbench', 'Building a circuit'],
  ['9.17.01 PM', 'Students examining a humanoid robot', 'Meet the humanoid'],
  ['9.17.29 PM', 'Students holding their awards together', 'Student achievements'],
]

export default function WorkshopGallery() {
  const [index,setIndex] = useState(0)
  const [file,alt,title] = photos[index]
  const change = delta => setIndex(i=>(i+delta+photos.length)%photos.length)
  return (
    <figure className="workshop-gallery" aria-label="Nimo Labs workshop photos">
      <img key={file} src={'/Nimo-images/WhatsApp Image 2026-06-05 at '+file+'.jpeg'} alt={alt} loading="lazy"/>
      <figcaption>
        <div aria-live="polite"><small>0{index+1} / 0{photos.length}</small>{title}</div>
        <button type="button" aria-label="Previous photo" onClick={()=>change(-1)}>&larr;</button>
        <button type="button" aria-label="Next photo" onClick={()=>change(1)}>&rarr;</button>
      </figcaption>
    </figure>
  )
}

