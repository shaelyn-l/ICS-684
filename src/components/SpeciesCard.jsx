import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SPECIES_HEADING, SPECIES_PERIOD } from './siteSpecies.js'
import SpeciesStrip from './SpeciesStrip.jsx'
import './SpeciesCard.css'

// Honeycreeper species recorded at the focused site: the bottom card of the left
// column while zoomed in. Kept apart from the site card because it doesn't follow the
// season buttons (all seasons combined, like the station dots), which its title says.
// The header collapses the card to leave more map visible.
// species: the site's list from site_species.json. onOverflow: called when the card
// first shows a site's species and they don't fit without scrolling (the app then
// minimizes the profile strip to make room). forceOpen: a story chapter needs the
// card expanded. badge: a number shown before the title when a chapter refers to
// this card by number (or null).
export default function SpeciesCard({ species, onOverflow, forceOpen = false, badge = null }) {
  const [open, setOpen] = useState(true)
  useEffect(() => { if (forceOpen) setOpen(true) }, [forceOpen])
  const bodyRef = useRef(null)
  useLayoutEffect(() => {
    const body = bodyRef.current
    if (body && body.scrollHeight > body.clientHeight + 1) onOverflow?.()
    // Checked once per site (species list); later scrolling is the reader's choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [species])
  return (
    <section className="species-card" aria-labelledby="species-card-title">
      <button
        type="button"
        className="species-card__header"
        aria-expanded={open}
        aria-controls="species-card-body"
        onClick={() => setOpen((o) => !o)}
      >
        <span>
          <span id="species-card-title" className="species-card__title">
            {badge != null && <span className="story-badge" aria-hidden="true">{badge}</span>}
            {SPECIES_HEADING}
          </span>
          <span className="species-card__period">All seasons · {SPECIES_PERIOD}</span>
        </span>
        <span className="species-card__toggle" aria-hidden="true">{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <div id="species-card-body" className="species-card__body" ref={bodyRef}>
          <SpeciesStrip species={species} showHeading={false} />
        </div>
      )}
    </section>
  )
}
