import { useEffect, useId, useRef, useState } from 'react'
import './InfoTip.css'

const TIP_WIDTH = 260 // px
const EDGE = 8 // px kept clear of the window edges

// Small "i" button that shows a short explanation while hovered or focused
// (Escape closes it). The tooltip is positioned against the window (fixed), so a
// scrolling parent such as the side panel's key block can't clip it. It opens above
// the button, or below if there isn't room above.
// It closes a moment after the pointer leaves, and stays open while focus is inside
// it, so a link in the tip (Step 6.5's chapter links) can be reached by mouse or Tab.
// label: what the tip explains (for screen readers). children: the explanation.
export default function InfoTip({ label, children }) {
  const id = useId()
  const buttonRef = useRef(null)
  const hideTimer = useRef(null)
  const [pos, setPos] = useState(null) // { left, top, above } while open
  useEffect(() => () => clearTimeout(hideTimer.current), [])

  const show = () => {
    clearTimeout(hideTimer.current)
    const r = buttonRef.current.getBoundingClientRect()
    const left = Math.min(Math.max(r.left + r.width / 2 - TIP_WIDTH / 2, EDGE),
      window.innerWidth - TIP_WIDTH - EDGE)
    const above = r.top > window.innerHeight / 2
    setPos({ left, top: above ? r.top - 6 : r.bottom + 6, above })
  }
  const hide = () => { clearTimeout(hideTimer.current); setPos(null) }
  const hideSoon = () => {
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setPos(null), 200)
  }
  // Focus left the button or the tip; close unless it moved to the other one.
  const onBlur = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) hide() }

  return (
    <span
      className="info-tip"
      onMouseEnter={() => { if (pos) clearTimeout(hideTimer.current); else show() }}
      onMouseLeave={hideSoon}
      onBlur={onBlur}
      // Escape closes the tip. If focus was on the tip's link, it goes back to the button
      // first (focusing reopens the tip, so hide afterwards).
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        if (e.target !== buttonRef.current) buttonRef.current?.focus()
        hide()
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="info-tip__button"
        aria-label={`About ${label}`}
        aria-describedby={id}
        onFocus={show}
      >
        i
      </button>
      <span
        id={id}
        role="tooltip"
        // Clicking inside (e.g. a chapter link) acts on it and closes the tip.
        onClick={hide}
        className={`info-tip__text${pos ? ' is-open' : ''}${pos?.above ? ' is-above' : ''}`}
        style={pos ? { left: pos.left, top: pos.top, width: TIP_WIDTH } : undefined}
      >
        {children}
      </span>
    </span>
  )
}
