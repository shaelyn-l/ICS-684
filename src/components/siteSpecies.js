// Honeycreeper species for a site (site_species.json + SPECIES_PHOTOS), shown with
// photos in the site card (SpeciesStrip.jsx, styles in SpeciesStrip.css).
import { SPECIES_PHOTOS } from '../config/images.jsx'
import { number } from './siteSummary.js'

export const SPECIES_HEADING = 'Honeycreepers Recorded Here'
export const SPECIES_PERIOD = 'May 2002 – Oct 2004'

// A site's species, most detections first, each with its share of all the
// honeycreeper detections at that site (0–1). The site card draws the share as an
// abundance bar, so how common or rare a species is reads at a glance.
export function speciesByAbundance(species) {
  const total = species.reduce((sum, s) => sum + s.count_detections, 0)
  return [...species]
    .sort((a, b) => b.count_detections - a.count_detections)
    .map((s) => ({ ...s, share: total ? s.count_detections / total : 0 }))
}

// Share as a label: "59%", or "<1%" for tiny shares (never "0%" for a species seen).
export const shareLabel = (share) => (share > 0 && share < 0.005 ? '<1%' : `${Math.round(share * 100)}%`)

// Detections in the counts and share of the site's honeycreepers, e.g. "1,619 seen · 59%".
export function speciesCaption(s) {
  return `${number(s.count_detections)} seen · ${shareLabel(s.share)}`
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
