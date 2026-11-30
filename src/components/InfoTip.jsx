import { useId, useRef, useState } from 'react'
import './InfoTip.css'

const TIP_WIDTH = 260 // px
const EDGE = 8 // px kept clear of the window edges

// Small "i" button that shows a short explanation while hovered or focused
// (Escape closes it). The tooltip is positioned against the window (fixed), so a
// scrolling parent such as the side panel's key block can't clip it. It opens above
// the button, or below if there isn't room above.
// label: what the tip explains (for screen readers). children: the explanation.
export default function InfoTip({ label, children }) {
  const id = useId()
  const buttonRef = useRef(null)
  const [pos, setPos] = useState(null) // { left, top, above } while open

  const show = () => {
    const r = buttonRef.current.getBoundingClientRect()
    const left = Math.min(Math.max(r.left + r.width / 2 - TIP_WIDTH / 2, EDGE),
      window.innerWidth - TIP_WIDTH - EDGE)
    const above = r.top > window.innerHeight / 2
    setPos({ left, top: above ? r.top - 6 : r.bottom + 6, above })
  }
  const hide = () => setPos(null)

  return (
    <span className="info-tip" onMouseEnter={show} onMouseLeave={hide}>
      <button
        ref={buttonRef}
        type="button"
        className="info-tip__button"
        aria-label={`About ${label}`}
        aria-describedby={id}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => { if (e.key === 'Escape') hide() }}
      >
        i
      </button>
      <span
        id={id}
        role="tooltip"
        className={`info-tip__text${pos ? ' is-open' : ''}${pos?.above ? ' is-above' : ''}`}
        style={pos ? { left: pos.left, top: pos.top, width: TIP_WIDTH } : undefined}
      >
        {children}
      </span>
    </span>
  )
}
