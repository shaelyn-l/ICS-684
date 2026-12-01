// One color per honeycreeper species (canonical codes, as in site_species.json),
// used by the site card's stacked share bar and the matching color strip under each
// species photo. The same species keeps the same color at every site. Chosen to be
// easy to tell apart, and none matches the Culex orange scale's darkest shades.
export const SPECIES_COLORS = {
  APAP: '#b2182b', // ʻApapane (crimson)
  IIWI: '#f4a261', // ʻIʻiwi (salmon)
  HAAM: '#7fae3e', // Hawaiʻi ʻAmakihi (yellow-green)
  AKIP: '#e9c46a', // ʻAkiapōlāʻau (yellow)
  HAAK: '#2c7fb8', // Hawaiʻi ʻĀkepa (blue)
  HCRE: '#8c6bb1', // Hawaiʻi Creeper / ʻAlawī (purple)
}
export const SPECIES_FALLBACK_COLOR = '#9e9e9e'
