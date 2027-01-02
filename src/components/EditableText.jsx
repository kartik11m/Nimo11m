import { createPortal } from 'react-dom'
import { useState, useEffect, useRef } from 'react'
import { useOwnerAuth } from '../context/OwnerAuthContext'

const dmSans = { fontFamily: "'DM Sans', sans-serif" }
export default function EditableText({ contentId, children, className = '', accent = '#FF6B35', textColor = 'rgba(255,255,255,.45)', hasGradient = false, style = {} }) {
  const { token, isOwner, updateContent, loadText, textByKey } = useOwnerAuth()
  const [isEditing, setIsEditing] = useState(false)
  // Convert children to string to handle React elements
  const childrenString = typeof children === 'string' ? children : String(children)
  const displayText = textByKey.get(contentId) ?? childrenString
  const [editValue, setEditValue] = useState(childrenString)
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState([])
  useEffect(() => {
    if (!isOwner || !isEditing) return
    const controller = new AbortController()
    const api = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
    setHistory([])
    fetch(`${api}/content/${encodeURIComponent(contentId)}/history`, {
      signal: controller.signal, headers: { Authorization: `Bearer ${token}` },
    }).then(response => response.json()).then(data => {
      if (!controller.signal.aborted) setHistory(data.history || null)
    }).catch(() => { if (!controller.signal.aborted) setHistory(null) })
    return () => controller.abort()
  }, [isOwner, isEditing, token, contentId])
  const dialog = useRef(null)
  const [errorMessage, setErrorMessage] = useState('')
  useEffect(() => {
    if (!isOwner || !isEditing) return
    const node = dialog.current
    node.showModal()
    node.querySelector('textarea').focus()
    return () => node.close()
  }, [isOwner, isEditing])

  useEffect(loadText, [loadText])

  const startEditing = event => {
    if (!isOwner) return
    event.preventDefault()
    event.stopPropagation()
    setErrorMessage("")
    setEditValue(displayText)
    setIsEditing(true)
  }

  const handleSave = async () => {
    if (editValue === displayText) {
      setIsEditing(false)
      return
    }

    setSaving(true)
    try {
      await updateContent(contentId, editValue)
      setIsEditing(false)
    } catch (error) {
      setErrorMessage(error.message || 'Unable to save. Please retry.')

    } finally {
      setSaving(false)
    }
  }

  return (
    <>
    {isOwner && isEditing && createPortal(
      <dialog ref={dialog} aria-label="Edit text" style={dmSans}
        className="m-auto w-[min(92vw,480px)] bg-[#101319] text-white border border-white/20 p-6 rounded-xl backdrop:bg-black/75"
        onCancel={event => { event.preventDefault(); if (!saving) setIsEditing(false) }}
        onClick={event => event.stopPropagation()}
        onKeyDown={event => event.stopPropagation()}>
        <label className="block text-sm">
          Edit text
          <span className="block text-xs text-white/60 mt-1">{contentId}</span>
          <textarea className="block w-full p-3 my-4 text-base bg-black/40 border border-white/20 rounded focus:outline-cyan-300"
            rows={5} value={editValue} disabled={saving}
            onChange={event => { setEditValue(event.target.value); setErrorMessage('') }} />
        </label>
        <select aria-label="Load previous text" className="w-full bg-[#171c24] text-sm p-2 mb-4"
          value="" disabled={saving} onChange={event => {
            const choice = event.target.value
            setEditValue(choice === 'default' ? childrenString : history[Number(choice)].text)
            setErrorMessage('')
          }}>
          <option disabled value="">Load a version to preview before saving</option>
          <option value="default">Original website text</option>
          {history?.map((entry, i) => (
            <option key={entry._id || i} value={i}>{new Date(entry.savedAt).toLocaleString()} — {entry.text.slice(0, 45)}</option>
          ))}
          {!history && <option disabled>History unavailable</option>}
        </select>
        {errorMessage && <p role="alert" className="mb-3 text-sm text-red-300">{errorMessage}</p>}
        <div className="flex justify-end gap-3 text-sm">
          <button type="button" disabled={saving} onClick={() => setIsEditing(false)} className="px-4 py-2">Cancel</button>
          <button type="button" disabled={saving || !editValue.trim()} onClick={handleSave}
            className="px-5 py-2 font-bold text-black rounded disabled:opacity-50" style={{ backgroundColor: accent }}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </dialog>, document.body
    )}
    <span
      onClick={startEditing}
      className={`${isOwner ? 'cursor-pointer hover:bg-white/5 px-1 rounded transition-colors' : ''} ${className}`}
      style={{ 
        pointerEvents: 'auto',
        color: textColor,
        ...style
      }}
      role={isOwner ? "button" : undefined}
      tabIndex={isOwner ? 0 : -1}
      onKeyDown={(e) => {
        if (isOwner && (e.key === 'Enter' || e.key === ' ')) {
          startEditing(e)
        }
      }}
      aria-label={isOwner ? `Click to edit ${contentId}` : undefined}
    >
      {hasGradient ? (
        <span style={{ 
          background: 'linear-gradient(90deg, #FF6230, #E0357A)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          {displayText}
        </span>
      ) : (
        displayText
      )}
    </span>
    </>
  )
}

