import {
  SPECIES_HEADING, SPECIES_PERIOD, speciesCaption, speciesPhoto, speciesTitle,
} from './siteSpecies.js'
import './SpeciesStrip.css'

// Photos of the honeycreeper species recorded at a site, for the site card. The
// hover popup builds the same markup with speciesStripNode (siteSpecies.js).
// species: the site's list from site_species.json ([] = none recorded,
// undefined = file not loaded).
export default function SpeciesStrip({ species }) {
  return (
    <div className="species-strip">
      <div className="species-strip__heading">{SPECIES_HEADING} · {SPECIES_PERIOD}</div>
      {!species?.length ? (
        <div className="species-strip__none">
          {species ? 'No honeycreepers recorded' : 'Species list not available'}
        </div>
      ) : (
        <ul className="species-strip__list">
          {species.map((s) => {
            const photo = speciesPhoto(s.code)
            return (
              <li key={s.code} className="species-strip__item" title={speciesTitle(s)}>
                {photo
                  ? <img className="species-strip__photo" src={photo.src} alt={s.common_name} />
                  : <div className="species-strip__photo is-missing" />}
                <div className="species-strip__name">{s.common_name}</div>
                <div className="species-strip__caption">{speciesCaption(s)}</div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="species-strip__note">
        Seen or heard in 8-minute bird counts, all seasons. Photo credits are on the Data sources
        page.
      </p>
    </div>
  )
}
