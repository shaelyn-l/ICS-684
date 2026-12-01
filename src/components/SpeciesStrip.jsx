import { useState } from 'react'
import { SPECIES_COLORS, SPECIES_FALLBACK_COLOR } from '../config/speciesColors.js'
import {
  SPECIES_HEADING, SPECIES_PERIOD, shareLabel, speciesByAbundance, speciesCaption, speciesPhoto, speciesTitle,
} from './siteSpecies.js'
import './SpeciesStrip.css'

const colorFor = (code) => SPECIES_COLORS[code] ?? SPECIES_FALLBACK_COLOR

// Honeycreeper species recorded at a site, for the site card: photos (most common
// first), then one stacked bar split into each species' share of all honeycreepers
// recorded at the site. Each species has its own color (a strip under its photo
// matches its bar segment). Hovering or focusing a photo or a segment highlights that
// species in both places and dims the rest. (The hover popup doesn't list species;
// it points readers to the card.)
// species: the site's list from site_species.json ([] = none recorded,
// undefined = file not loaded). showHeading: false when the parent (SpeciesCard)
// already titles it.
export default function SpeciesStrip({ species, showHeading = true }) {
  const [active, setActive] = useState(null) // species code being hovered or focused

  if (!species?.length) {
    return (
      <div className={`species-strip${showHeading ? '' : ' is-bare'}`}>
        {showHeading && <div className="species-strip__heading">{SPECIES_HEADING} · {SPECIES_PERIOD}</div>}
        <div className="species-strip__none">
          {species ? 'No honeycreepers recorded' : 'Species list not available'}
        </div>
      </div>
    )
  }

  const ranked = speciesByAbundance(species)
  // Props that link a photo or a segment to its species.
  const linkProps = (code) => ({
    onMouseEnter: () => setActive(code),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(code),
    onBlur: () => setActive(null),
  })
  const state = (code) => (active ? (active === code ? ' is-active' : ' is-dimmed') : '')

  return (
    <div className={`species-strip${showHeading ? '' : ' is-bare'}`}>
      {showHeading && <div className="species-strip__heading">{SPECIES_HEADING} · {SPECIES_PERIOD}</div>}
      <ul className="species-strip__list">
        {ranked.map((s) => {
          const photo = speciesPhoto(s.code)
          return (
            <li
              key={s.code}
              className={`species-strip__item${state(s.code)}`}
              title={speciesTitle(s)}
              tabIndex={0}
              {...linkProps(s.code)}
            >
              {photo
                ? <img className="species-strip__photo" src={photo.src} alt={s.common_name} />
                : <div className="species-strip__photo is-missing" />}
              <div className="species-strip__swatch" style={{ background: colorFor(s.code) }} />
              <div className="species-strip__name">{s.common_name}</div>
              <div className="species-strip__caption">{speciesCaption(s)}</div>
            </li>
          )
        })}
      </ul>

      <div className="species-strip__share-title">Proportion of Honeycreepers Seen Here</div>
      <div className="species-strip__share" role="list">
        {ranked.map((s) => (
          <div
            key={s.code}
            role="listitem"
            className={`species-strip__segment${state(s.code)}`}
            style={{ flexGrow: s.count_detections, background: colorFor(s.code) }}
            title={`${s.common_name}: ${speciesCaption(s)}`}
            aria-label={`${s.common_name}, ${shareLabel(s.share)}`}
            tabIndex={0}
            {...linkProps(s.code)}
          />
        ))}
      </div>
    </div>
  )
}
