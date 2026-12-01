// Map settings: basemap, terrain, and camera for Hawaiʻi Island.

// OpenFreeMap: free vector basemap, no account or API key.
export const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty'

// View used while the basemap loads, before the camera is fitted to the sites.
export const INITIAL_VIEW = {
  center: [-155.5, 19.6], // [longitude, latitude], middle of Hawaiʻi Island
  zoom: 8.3,
}

// AWS Terrain Tiles (Terrarium encoding): free, no key. Visual only; elevations
// shown to users come from the data (elevation_m), not from these tiles.
export const TERRAIN = {
  tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
  encoding: 'terrarium',
  tileSize: 256,
  maxzoom: 15,
  attribution:
    '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain Tiles</a> (USGS 3DEP and others)',
  // 3× so the 28–1,836 m study gradient stands out on the gentle shield slope.
  // Summits look steeper than reality; this is for readability only.
  exaggeration: 3,
}

// Draped layers (hillshade now; land cover and malaria zones later) are inserted
// before this basemap layer: above land and vegetation, below waterways, water,
// roads, and labels. The water layer covers the hillshade offshore, where the
// terrain tiles include sea-floor depth.
export const DRAPE_BEFORE_LAYER = 'waterway_tunnel'

export const HILLSHADE = {
  exaggeration: 0.75,
  shadowColor: '#2b2b2b',
  highlightColor: '#ffffff',
}

// Elevation tint (color relief), drawn under the hillshade. Most of the color
// change falls in 0–2,000 m, where the study sites are; above that it fades to
// grey and white toward the summits (Mauna Loa ~4,170 m).
export const ELEVATION_TINT = {
  opacity: 0.45,
  stops: [
    [0, '#2e7d32'],
    [400, '#7cb342'],
    [800, '#c0ca33'],
    [1200, '#e6c35c'],
    [1600, '#c8894a'],
    [2000, '#a1704f'],
    [3000, '#9e9289'],
    [4200, '#f5f5f5'],
  ],
}

// Starting camera, fitted to the bounds of sites.geojson once the map loads.
// Bearing 270 looks west: upslope from the ocean side, low sites in the
// foreground and Mauna Loa rising behind the high sites.
export const SITES_URL = `${import.meta.env.BASE_URL}data/sites.geojson`
export const STATIONS_URL = `${import.meta.env.BASE_URL}data/stations.geojson`
export const STATION_SUMMARY_URL = `${import.meta.env.BASE_URL}data/station_summary.json`
export const SITE_SUMMARY_URL = `${import.meta.env.BASE_URL}data/site_summary.json`
export const SITE_SPECIES_URL = `${import.meta.env.BASE_URL}data/site_species.json`
export const START_CAMERA = {
  pitch: 60,
  bearing: 270,
  // Room around the sites; the extra right padding keeps them clear of the
  // side panel (about 350px wide, Step 2.4).
  padding: { top: 120, bottom: 80, left: 80, right: 430 },
  maxZoom: 11,
}
// Site and station markers, drawn above all basemap layers.
// Step 4.1: site circles encode two measures for the selected period.
//   size  = honeycreepers per count (circle area proportional to the value)
//   color = Culex per CO2 trap night, on the shared CULEX_SCALE below
export const SITE_MARKER = {
  // Size scale, the same for every period so sizes compare across periods.
  // Radii are screen pixels: circles stay the same size at any zoom or distance.
  size: {
    domainMax: 16, // honeycreepers per count; largest value in any period is 15.6 (SOL, wet)
    maxRadius: 20, // px at domainMax
    minRadius: 6, // px floor so the smallest sites (WAI, ~1.2–1.7) stay easy to see and click
    legendValues: [2, 6, 12], // reference circles in the side panel legend
  },
  // Thin dark outline so the palest colors (CJR, SOL, CRA) show on the light terrain tint.
  strokeColor: '#333333',
  strokeWidth: 1.25,
  labelGap: 4, // px between a circle's edge and its label
  labelFont: ['Noto Sans Bold'],
  labelSize: 13,
  labelColor: '#1a1a1a',
  labelHaloColor: '#ffffff',
  labelHaloWidth: 2,
  // Labels sit to the right of each circle, except where sites are close
  // together (CJR is just west of SOL, CRA just west of COO).
  labelSide: { CJR: 'left', CRA: 'left' },
  // Focused site (Step 2.5): gold outline, keeping its data size. Other sites dim.
  selected: { strokeColor: '#f5b700', strokeWidth: 3.5 },
  // Hovered site (on the map or in the mountain profile): grows by this many px and
  // the other sites dim, until the pointer leaves.
  hoverGrow: 4,
  dimmedOpacity: 0.35,
}

// Story mode (Step 6.2) can turn site measures off one at a time, to introduce them
// one by one. With size off, every site circle uses neutralRadius; with color off,
// every circle with data uses neutralFill. Explore mode always shows all three.
export const ENCODINGS = ['size', 'color', 'ring']
export const SITE_NEUTRAL = {
  radius: 9, // px
  fill: '#d9d9d9',
}

// Circle radius for a honeycreepers-per-count value: area proportional to the
// value (radius ∝ √value), with a minimum so small values stay visible. Used by
// the map and the legend so both draw the same sizes.
export function siteRadius(value) {
  const { domainMax, maxRadius, minRadius } = SITE_MARKER.size
  if (value == null) return minRadius
  return Math.max(minRadius, maxRadius * Math.sqrt(Math.min(value, domainMax) / domainMax))
}

// Ring around each site circle: honeycreeper malaria prevalence for the selected
// period (honeycreeper_prevalence_pct). The filled share of the ring is the share of
// sampled honeycreepers infected, clockwise from 12 o'clock: a full ring is 100%.
// A site with too few honeycreepers sampled (null) gets an empty ring with a grey
// outline, never a zero-length arc.
export const PREVALENCE_RING = {
  gap: 1.5, // px between the circle's outline and the ring
  width: 4.5, // px ring thickness
  color: '#6a3d9a', // filled part (purple: apart from the orange Culex fill and the green terrain)
  trackColor: 'rgba(255, 255, 255, 0.92)', // unfilled part
  edgeColor: '#333333', // thin lines along both ring edges, so it shows on light ground
  edgeWidth: 0.75,
  noDataEdgeColor: '#9e9e9e',
  legendValues: [10, 50, 90], // sample rings in the side panel legend
}

// Distance in px from a site's center to the outside of its ring.
export const ringOuterRadius = (circleRadius) =>
  circleRadius + SITE_MARKER.strokeWidth / 2 + PREVALENCE_RING.gap + PREVALENCE_RING.width

// Draws a prevalence ring around a circle of `circleRadius` px as RGBA pixels for
// map.addImage. pct is 0–100, or null for "too few sampled". pixelRatio sharpens it
// on high-density screens.
export function prevalenceRingImage(circleRadius, pct, pixelRatio = 2) {
  const { width, color, trackColor, edgeColor, edgeWidth, noDataEdgeColor } = PREVALENCE_RING
  const outer = ringOuterRadius(circleRadius)
  const size = Math.ceil((outer + edgeWidth + 1) * 2)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size * pixelRatio
  const ctx = canvas.getContext('2d')
  ctx.scale(pixelRatio, pixelRatio)
  const c = size / 2
  const mid = outer - width / 2 // centerline of the ring band
  const start = -Math.PI / 2 // 12 o'clock
  ctx.lineWidth = width
  ctx.strokeStyle = trackColor
  ctx.beginPath()
  ctx.arc(c, c, mid, 0, 2 * Math.PI)
  ctx.stroke()
  if (pct != null && pct > 0) {
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.arc(c, c, mid, start, start + 2 * Math.PI * Math.min(pct, 100) / 100)
    ctx.stroke()
  }
  ctx.lineWidth = edgeWidth
  ctx.strokeStyle = pct == null ? noDataEdgeColor : edgeColor
  for (const r of [outer, outer - width]) {
    ctx.beginPath()
    ctx.arc(c, c, r, 0, 2 * Math.PI)
    ctx.stroke()
  }
  return { image: ctx.getImageData(0, 0, canvas.width, canvas.height), pixelRatio }
}

// Camera when a site is focused (Step 2.5). The zoom is fitted to the site's 45
// stations so all of them are in view; the side panel's width is added to the
// right padding at fly time. `overrides` sets a fixed { zoom, pitch } for a site
// if its fitted view needs adjusting.
export const SITE_FOCUS = {
  pitch: 55,
  bearing: 270, // same upslope, west-facing direction as the starting view
  duration: 2000, // ms
  padding: { top: 80, bottom: 80, left: 80, right: 80 },
  overrides: {},
}

// Card at the top-left of the map with the focused site's summary (replaces its
// circle while zoomed in). The site camera leaves this much extra room on the left.
export const SITE_CARD = {
  width: 270, // px
  inset: 12, // px from the map's top and left edges
}

export const STATION_MARKER = {
  // Each site's 45 stations fit in about 1 km², so they only appear zoomed in.
  minZoom: 11,
  radius: 3,
  color: '#555555',
  opacity: 0.7,
  strokeColor: '#ffffff',
  strokeWidth: 0.75,
  // Step 2.6: stations of the focused site are larger and colored by Culex.
  focusedRadius: 5.5,
  focusedStrokeColor: '#666666', // keeps the palest colors visible on light ground
  hoverStrokeColor: '#111111',
  hoverStrokeWidth: 2.5,
  hitRadius: 11, // invisible hover target, larger than the dot so it's easy to hit
}

// Culex per trap night, all seasons, for the focused site's stations (Step 2.6).
// One shared scale for every site, so the same color means the same value
// everywhere. Values are skewed (median 0.19, 90th percentile 1.9, max 4.7 per
// night; 98 of 405 stations caught none), so the stops are spaced where most
// values fall. Values at or above the last stop get the darkest color.
export const CULEX_SCALE = {
  stops: [
    [0, '#fff5eb'],
    [0.25, '#fdd0a2'],
    [0.5, '#fdae6b'],
    [1, '#f16913'],
    [2, '#d94801'],
    [4, '#7f2704'],
  ],
  noDataColor: '#9e9e9e',
}

// How far the camera can tilt toward the horizon (MapLibre's default is 60).
export const MAX_PITCH = 80

export const SKY = {
  'sky-color': '#9ec7ea',
  'horizon-color': '#eaf2f8',
  'fog-color': '#eaf2f8',
  'sky-horizon-blend': 0.5,
  'horizon-fog-blend': 0.6,
  'fog-ground-blend': 0.85,
}
