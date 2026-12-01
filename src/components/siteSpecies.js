// Honeycreeper species for a site (site_species.json + SPECIES_PHOTOS), shared by
// the hover popup (names and counts only, built as DOM nodes in Map.jsx) and the
// site card (with photos, SpeciesStrip.jsx). Both use the .species-strip styles in
// SpeciesStrip.css.
import { SPECIES_PHOTOS } from '../config/images.jsx'
import { number } from './siteSummary.js'

export const SPECIES_HEADING = 'Honeycreepers recorded here'
export const SPECIES_PERIOD = 'May 2002 – Oct 2004'

// Below this many detections in the bird counts a species is marked "rare here".
export const RARE_BELOW = 10

// Detections in the counts, e.g. "1,616 seen" or "1 seen · rare here".
export function speciesCaption(s) {
  const seen = `${number(s.count_detections)} seen`
  return s.count_detections < RARE_BELOW ? `${seen} · rare here` : seen
}

// Full detail for a tooltip: counts, mist nets, photo credit.
export function speciesTitle(s) {
  const photo = SPECIES_PHOTOS[s.code]
  const lines = [
    `${s.common_name} (${s.scientific_name})`,
    `${number(s.count_detections)} seen or heard in bird counts, ${number(s.netted_n)} caught in mist nets`,
  ]
  if (photo) lines.push(`Photo: ${photo.credit} (${photo.license})`)
  return lines.join('\n')
}

export const speciesPhoto = (code) => SPECIES_PHOTOS[code] ?? null

// Starts loading every species photo, so they're cached before a site card opens.
export function preloadSpeciesPhotos() {
  for (const { src } of Object.values(SPECIES_PHOTOS)) new Image().src = src
}

// DOM version for the MapLibre hover popup: a text list of names and counts, no
// photos (those show in the site card once the site is clicked). Site data comes
// from files, so no innerHTML.
export function speciesListNode(species) {
  const root = document.createElement('div')
  root.className = 'species-strip is-text'
  const heading = document.createElement('div')
  heading.className = 'species-strip__heading'
  heading.textContent = `${SPECIES_HEADING} · ${SPECIES_PERIOD}`
  root.appendChild(heading)

  if (!species?.length) {
    const none = document.createElement('div')
    none.className = 'species-strip__none'
    none.textContent = species ? 'No honeycreepers recorded' : 'Species list not available'
    root.appendChild(none)
    return root
  }

  const list = document.createElement('ul')
  list.className = 'species-strip__list'
  for (const s of species) {
    const item = document.createElement('li')
    item.className = 'species-strip__item'
    const name = document.createElement('div')
    name.className = 'species-strip__name'
    name.textContent = s.common_name
    const caption = document.createElement('div')
    caption.className = 'species-strip__caption'
    caption.textContent = speciesCaption(s)
    item.append(name, caption)
    list.appendChild(item)
  }
  root.appendChild(list)
  return root
}
