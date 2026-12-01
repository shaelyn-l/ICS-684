import { useEffect, useRef, useState } from 'react'
import {
  LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, Popup, setWorkerUrl,
} from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  BASEMAP_STYLE, CULEX_SCALE, DRAPE_BEFORE_LAYER, ELEVATION_TINT, HILLSHADE, INITIAL_VIEW, MAX_PITCH,
  SITE_CARD, SITE_FOCUS, SITE_MARKER, SITE_SPECIES_URL, SITE_SUMMARY_URL, SKY, START_CAMERA, STATION_MARKER, STATION_SUMMARY_URL,
  STATIONS_URL, TERRAIN, SITE_NEUTRAL, prevalenceRingImage, ringOuterRadius, siteRadius,
} from '../config/map.js'
import { PERIOD_HEADINGS } from '../config/periods.js'
import { PROFILE } from '../config/profile.js'
import StationTooltip from './StationTooltip.jsx'
import SiteCard from './SiteCard.jsx'
import SpeciesCard from './SpeciesCard.jsx'
import { SITE_SUMMARY_METRICS, metres, siteMetricShort } from './siteSummary.js'
import { preloadSpeciesPhotos } from './siteSpecies.js'

// MapLibre 6 finds its worker relative to its own file, which Vite moves when
// bundling. Point it at the worker explicitly so dev and build both work.
setWorkerUrl(workerUrl)

const demSource = () => ({
  type: 'raster-dem',
  tiles: TERRAIN.tiles,
  encoding: TERRAIN.encoding,
  tileSize: TERRAIN.tileSize,
  maxzoom: TERRAIN.maxzoom,
})

// Insert draped layers before DRAPE_BEFORE_LAYER, or before the first label
// layer if the basemap style no longer has it.
function drapeBeforeId(map) {
  if (map.getLayer(DRAPE_BEFORE_LAYER)) return DRAPE_BEFORE_LAYER
  return map.getStyle().layers.find((l) => l.type === 'symbol')?.id
}

function addTerrain(map) {
  // Separate sources for terrain and hillshade, as MapLibre recommends; the
  // browser caches the shared tiles.
  map.addSource('terrain-dem', { ...demSource(), attribution: TERRAIN.attribution })
  map.addSource('hillshade-dem', demSource())
  const beforeId = drapeBeforeId(map)
  map.addLayer({
    id: 'elevation-tint',
    type: 'color-relief',
    source: 'hillshade-dem',
    paint: {
      'color-relief-opacity': ELEVATION_TINT.opacity,
      'color-relief-color': ['interpolate', ['linear'], ['elevation'], ...ELEVATION_TINT.stops.flat()],
    },
  }, beforeId)
  map.addLayer({
    id: 'hillshade',
    type: 'hillshade',
    source: 'hillshade-dem',
    paint: {
      'hillshade-exaggeration': HILLSHADE.exaggeration,
      'hillshade-shadow-color': HILLSHADE.shadowColor,
      'hillshade-highlight-color': HILLSHADE.highlightColor,
    },
  }, beforeId)
  map.setTerrain({ source: 'terrain-dem', exaggeration: TERRAIN.exaggeration })
  map.setSky(SKY)
}

// Fits the starting view to the sites and returns it, so Overview can return to
// exactly this camera.
// px of the map covered at the bottom by the mountain profile strip (ProfileView).
const profileOffset = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--profile-offset')) || 0

function fitToSites(map, sites) {
  const bounds = new LngLatBounds()
  sites.features.forEach((f) => bounds.extend(f.geometry.coordinates))
  const { padding } = START_CAMERA
  map.fitBounds(bounds, {
    ...START_CAMERA, padding: { ...padding, bottom: padding.bottom + profileOffset() }, duration: 0,
  })
  return { center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }
}

// Name of the prevalence ring image for a circle radius and prevalence (null = too
// few sampled). Images are made once per name and reused (see addRingImages).
const ringIconName = (radius, pct) => `prevalence-ring-${radius.toFixed(2)}-${pct ?? 'none'}`

// Site features for one period (Step 4.1): each site's honeycreepers per count and
// Culex per trap night from site_summary.json, plus the circle radius. A site with
// either value missing has has_data = false and is drawn as a grey outline at the
// minimum radius, never as a zero. Also its honeycreeper malaria prevalence and the
// names of its ring images (normal, and grown for hover).
// sizeOn false (Story mode, Step 6.2): every circle gets SITE_NEUTRAL.radius instead.
function siteFeatures(sites, periodSummary, sizeOn = true) {
  return {
    ...sites,
    features: sites.features.map((f) => {
      const row = periodSummary?.[f.properties.site]
      const honeycreepers = row?.honeycreepers_per_count ?? null
      const culex = row?.mosquito_per_trap_night ?? null
      const hasData = honeycreepers != null && culex != null
      const prevalence = row?.honeycreeper_prevalence_pct ?? null
      const radius = !sizeOn ? SITE_NEUTRAL.radius
        : hasData ? siteRadius(honeycreepers) : SITE_MARKER.size.minRadius
      return {
        ...f,
        properties: {
          ...f.properties,
          honeycreepers_per_count: honeycreepers,
          mosquito_per_trap_night: culex,
          has_data: hasData,
          marker_radius: radius,
          honeycreeper_prevalence_pct: prevalence,
          ring_icon: ringIconName(radius, prevalence),
          ring_icon_hover: ringIconName(radius + SITE_MARKER.hoverGrow, prevalence),
        },
      }
    }),
  }
}

// Adds any ring images the site features name that the map doesn't have yet. Must
// run before the features are given to the 'sites' source.
function addRingImages(map, data) {
  for (const { properties: p } of data.features) {
    for (const [name, radius] of [[p.ring_icon, p.marker_radius],
      [p.ring_icon_hover, p.marker_radius + SITE_MARKER.hoverGrow]]) {
      if (map.hasImage(name)) continue
      const { image, pixelRatio } = prevalenceRingImage(radius, p.honeycreeper_prevalence_pct)
      map.addImage(name, image, { pixelRatio })
    }
  }
}

// Site circle fill: Culex per trap night on CULEX_SCALE, or SITE_NEUTRAL.fill when
// color is turned off (Step 6.2). No-data sites are outline only either way.
function siteColor(colorOn) {
  return ['case', ['get', 'has_data'],
    colorOn
      ? ['interpolate', ['linear'], ['get', 'mosquito_per_trap_night'], ...CULEX_SCALE.stops.flat()]
      : SITE_NEUTRAL.fill,
    'rgba(0, 0, 0, 0)']
}

// Site labels sit beside each circle (outside its prevalence ring), so their offset depends on the circle's size.
// Text anchored on the right sits to the left of the circle.
function siteLabelLayout(data) {
  const { labelSide, labelSize, labelGap } = SITE_MARKER
  const isLeft = (site) => labelSide[site] === 'left'
  return {
    'text-anchor': ['match', ['get', 'site'],
      ...Object.keys(labelSide).flatMap((site) => [site, isLeft(site) ? 'right' : 'left']),
      'left'],
    // text-offset is in ems of the label's font size.
    'text-offset': ['match', ['get', 'site'],
      ...data.features.flatMap(({ properties: p }) => {
        const em = (ringOuterRadius(p.marker_radius) + labelGap) / labelSize
        return [p.site, ['literal', [isLeft(p.site) ? -em : em, 0]]]
      }),
      ['literal', [1, 0]]],
  }
}

// Sites and stations are data-driven layers (not HTML markers) so later steps can
// restyle and animate them. Added without a beforeId, so they sit above the basemap.
// `sites` here is the output of siteFeatures for the selected period.
function addSitesAndStations(map, sites, stations) {
  // generateId gives each station a feature id, used for the hover highlight.
  map.addSource('stations', { type: 'geojson', data: stations, generateId: true })
  map.addLayer({
    id: 'stations',
    type: 'circle',
    source: 'stations',
    minzoom: STATION_MARKER.minZoom,
    paint: {
      'circle-opacity': STATION_MARKER.opacity,
      'circle-pitch-scale': 'viewport',
      ...stationPaint(null),
    },
  })
  // Invisible, larger circles on top of the dots: the hover target.
  map.addLayer({
    id: 'stations-hit',
    type: 'circle',
    source: 'stations',
    minzoom: STATION_MARKER.minZoom,
    paint: {
      'circle-radius': STATION_MARKER.hitRadius,
      'circle-opacity': 0,
      'circle-pitch-scale': 'viewport',
    },
  })

  addRingImages(map, sites)
  map.addSource('sites', { type: 'geojson', data: sites })
  map.addLayer({
    id: 'sites',
    type: 'circle',
    source: 'sites',
    layout: {
      // Higher sort keys draw on top, so negating the radius puts smaller circles
      // above larger ones and close pairs (CJR/SOL, CRA/COO) don't hide each other.
      'circle-sort-key': ['-', ['get', 'marker_radius']],
    },
    paint: {
      // Radius in screen pixels, not tied to zoom; 'viewport' keeps it the same
      // at any distance from the camera, so size reads as data.
      'circle-radius': ['get', 'marker_radius'],
      'circle-color': siteColor(true),
      'circle-pitch-scale': 'viewport',
      ...sitePaint(null),
    },
  })
  // Prevalence ring around each circle: one image per site (see prevalenceRingImage),
  // facing the viewer and the same pixel size at any distance, like the circles.
  map.addLayer({
    id: 'site-rings',
    type: 'symbol',
    source: 'sites',
    layout: {
      'icon-image': ['get', 'ring_icon'],
      'icon-pitch-alignment': 'viewport',
      'icon-rotation-alignment': 'viewport',
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
      'symbol-sort-key': ['-', ['get', 'marker_radius']],
    },
  })
  map.addLayer({
    id: 'site-labels',
    type: 'symbol',
    source: 'sites',
    layout: {
      'text-field': ['get', 'site'],
      'text-font': SITE_MARKER.labelFont,
      'text-size': SITE_MARKER.labelSize,
      ...siteLabelLayout(sites),
      'text-allow-overlap': true, // always show all nine site codes
    },
    paint: {
      'text-color': SITE_MARKER.labelColor,
      'text-halo-color': SITE_MARKER.labelHaloColor,
      'text-halo-width': SITE_MARKER.labelHaloWidth,
    },
  })

  map.on('mouseenter', 'sites', () => { map.getCanvas().style.cursor = 'pointer' })
  map.on('mouseleave', 'sites', () => { map.getCanvas().style.cursor = '' })
}

// Adds each station's all-seasons totals (station_summary.json) to its point in
// stations.geojson, matched by site + station + transect.
function joinStationSummary(stationPoints, stationSummary) {
  const key = (p) => `${p.site}|${p.station}|${p.transect}`
  const byKey = new globalThis.Map(stationSummary.map((r) => [key(r), r]))
  return {
    ...stationPoints,
    features: stationPoints.features.map((f) => ({
      ...f,
      properties: { ...f.properties, ...byKey.get(key(f.properties)) },
    })),
  }
}

// Site marker paint for the focused site (or none): focused site gets a gold
// outline (keeping its data size), other sites dim. No-data sites have a grey outline.
// hovered: site hovered on the map or in the mountain profile (or null). While a site
// is hovered it grows and every other site dims, even the focused one (which keeps its
// gold outline); when nothing is hovered, the focused site is the one left undimmed.
// highlight: sites a story chapter spotlights (Step 6.3), or null. They stay lit and
// the rest dim, except while a site is hovered (hover wins).
function spotlightSites(focused, hovered, highlight) {
  if (hovered) return [hovered]
  if (highlight?.length) return highlight
  return focused ? [focused] : null
}

// (value for spotlit sites, value for the others), or `yes` for all when no spotlight.
const litBy = (spotlight, yes, no) =>
  (spotlight ? ['case', ['in', ['get', 'site'], ['literal', spotlight]], yes, no] : yes)

function sitePaint(focused, hovered = null, highlight = null) {
  // (focused site's value, other sites' value, value when no site is focused)
  const pick = (yes, no, none) => (focused ? ['case', ['==', ['get', 'site'], focused], yes, no] : none)
  const spotlight = spotlightSites(focused, hovered, highlight)
  const lit = (yes, no) => litBy(spotlight, yes, no)
  const { selected, dimmedOpacity, hoverGrow } = SITE_MARKER
  const stroke = ['case', ['get', 'has_data'], SITE_MARKER.strokeColor, CULEX_SCALE.noDataColor]
  const radius = ['get', 'marker_radius']
  return {
    'circle-radius': hovered
      ? ['case', ['==', ['get', 'site'], hovered], ['+', radius, hoverGrow], radius] : radius,
    'circle-stroke-color': pick(selected.strokeColor, stroke, stroke),
    'circle-stroke-width': pick(selected.strokeWidth, SITE_MARKER.strokeWidth, SITE_MARKER.strokeWidth),
    'circle-opacity': lit(1, dimmedOpacity),
    'circle-stroke-opacity': lit(1, dimmedOpacity),
  }
}

// Station paint: the focused site's stations are larger and colored by Culex per
// trap night on the shared scale; all other stations keep the Step 2.3 grey style.
function stationPaint(focused) {
  const hovered = ['boolean', ['feature-state', 'hover'], false]
  const value = ['get', 'culex_per_trap_night']
  const culexColor = ['case',
    ['!=', ['typeof', value], 'number'], CULEX_SCALE.noDataColor,
    ['interpolate', ['linear'], value, ...CULEX_SCALE.stops.flat()]]
  const inFocus = ['==', ['get', 'site'], focused ?? '']
  return {
    'circle-stroke-color': ['case', hovered, STATION_MARKER.hoverStrokeColor,
      focused ? ['case', inFocus, STATION_MARKER.focusedStrokeColor, STATION_MARKER.strokeColor]
        : STATION_MARKER.strokeColor],
    'circle-color': focused ? ['case', inFocus, culexColor, STATION_MARKER.color] : STATION_MARKER.color,
    'circle-radius': focused ? ['case', inFocus, STATION_MARKER.focusedRadius, STATION_MARKER.radius]
      : STATION_MARKER.radius,
    'circle-stroke-width': ['case', hovered, STATION_MARKER.hoverStrokeWidth,
      focused ? ['case', inFocus, 1, STATION_MARKER.strokeWidth] : STATION_MARKER.strokeWidth],
  }
}

// Moves the station hover outline to feature `id` (or clears it with null).
function setStationHover(map, hoveredIdRef, id) {
  if (hoveredIdRef.current !== null) {
    map.setFeatureState({ source: 'stations', id: hoveredIdRef.current }, { hover: false })
  }
  hoveredIdRef.current = id
  if (id !== null) map.setFeatureState({ source: 'stations', id }, { hover: true })
}

function applyFocusStyle(map, focused, hovered = null, highlight = null) {
  if (!map.getLayer('sites')) return
  for (const [prop, value] of Object.entries(sitePaint(focused, hovered, highlight))) map.setPaintProperty('sites', prop, value)
  for (const [prop, value] of Object.entries(stationPaint(focused))) map.setPaintProperty('stations', prop, value)
  map.setPaintProperty('stations', 'circle-opacity', focused
    ? ['case', ['==', ['get', 'site'], focused], 1, STATION_MARKER.opacity] : STATION_MARKER.opacity)
  const lit = litBy(spotlightSites(focused, hovered, highlight), 1, SITE_MARKER.dimmedOpacity)
  map.setPaintProperty('site-labels', 'text-opacity', lit)
  // The ring dims with its circle, and grows with it on hover.
  map.setPaintProperty('site-rings', 'icon-opacity', lit)
  map.setLayoutProperty('site-rings', 'icon-image', hovered
    ? ['case', ['==', ['get', 'site'], hovered], ['get', 'ring_icon_hover'], ['get', 'ring_icon']]
    : ['get', 'ring_icon'])
}

// Camera for a focused site: fitted to its stations, clear of the side panel.
function siteCamera(map, site, stations) {
  const bounds = new LngLatBounds()
  stations.features.filter((f) => f.properties.site === site)
    .forEach((f) => bounds.extend(f.geometry.coordinates))
  const panel = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-offset')) || 0
  const { padding, pitch, bearing } = SITE_FOCUS
  const fitted = map.cameraForBounds(bounds, {
    padding: {
      ...padding,
      left: padding.left + SITE_CARD.width + SITE_CARD.inset, // clear of the site card
      right: padding.right + panel,
      bottom: padding.bottom + profileOffset(),
    },
    pitch, bearing,
  })
  return { ...fitted, pitch, bearing, ...SITE_FOCUS.overrides[site] }
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function moveCamera(map, camera) {
  if (prefersReducedMotion()) map.jumpTo(camera)
  else map.flyTo({ ...camera, duration: SITE_FOCUS.duration, essential: false })
}

// Home button shown under the navigation controls; returns to the overview.
class HomeControl {
  constructor(onHome) { this.onHome = onHome }

  onAdd() {
    this.container = document.createElement('div')
    this.container.className = 'maplibregl-ctrl maplibregl-ctrl-group'
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'map-home-button'
    button.title = 'Back to overview'
    button.setAttribute('aria-label', 'Back to overview')
    button.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">'
      + '<path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z" fill="currentColor"/></svg>'
    button.addEventListener('click', () => this.onHome())
    this.container.appendChild(button)
    return this.container
  }

  onRemove() { this.container.remove() }
}

// Hover popup content, kept compact so it fits beside the site without covering the
// map: site and elevation, the season, one row per measure (value only; sample sizes
// are in the site card), and a hint to click for the full card, which also has the
// honeycreeper species photos. Built as DOM nodes (site names come from data, so no
// innerHTML).
function sitePopup(p, summary, period) {
  const el = (tag, className, text) => {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text != null) node.textContent = text
    return node
  }
  const layout = el('div', 'site-popup')

  const header = el('div', 'site-popup__header')
  const title = el('div', 'site-popup__title')
  title.append(el('strong', null, p.site), ` · ${p.site_name ?? 'Site name not available'}`)
  header.append(title, el('div', 'site-popup__elevation', metres(p.elevation_m)))
  layout.append(header, el('div', 'site-popup__period', PERIOD_HEADINGS[period]))

  const rows = el('dl', 'site-popup__rows')
  for (const metric of SITE_SUMMARY_METRICS) {
    const { text, missing } = siteMetricShort(p.site, summary, metric)
    // Label worded like the site key; "Culex" in italics there too.
    const label = el('dt')
    const name = metric.short ?? metric.label
    if (name.startsWith('Culex ')) label.append(el('i', null, 'Culex'), name.slice('Culex'.length))
    else label.textContent = name
    rows.append(label, el('dd', missing ? 'is-missing' : null, text))
  }
  layout.append(rows, el('div', 'site-popup__hint', 'Click the site for details →'))
  return layout
}

// Measures the hover popup's content before it opens: the same element inside a
// hidden .maplibregl-popup-content box, so the popup's own CSS applies.
function measurePopupContent(content) {
  const box = document.createElement('div')
  box.className = 'maplibregl-popup-content'
  box.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0'
  box.appendChild(content)
  document.body.appendChild(box)
  const { width, height } = box.getBoundingClientRect()
  box.remove()
  return { width, height }
}

// Popup anchor for a site at screen point `point`, given the popup's size and its
// offset from the site. The visible map is above the profile strip and left of the
// side panel. Prefer opening above or below (whichever has more room), leaning
// away from the nearer side edge. If it doesn't fit above or below, open beside the
// site (left or right, vertically centered) when that fits. Otherwise fall back to
// the roomier of above/below.
const POPUP_MARGIN = 8 // px kept clear of the map's visible edges

function popupAnchor(map, point, size, offset) {
  const { width: mapWidth, height } = map.getCanvas().getBoundingClientRect()
  const visibleHeight = height - profileOffset()
  const panel = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-offset')) || 0
  const visibleWidth = mapWidth - panel
  const above = point.y - offset - POPUP_MARGIN
  const below = visibleHeight - point.y - offset - POPUP_MARGIN
  const vertical = above >= below ? 'bottom' : 'top' // 'bottom' anchor = popup above the site
  const lean = point.x < visibleWidth * 0.3 ? '-left' : point.x > visibleWidth * 0.7 ? '-right' : ''
  if (Math.max(above, below) >= size.height) return vertical + lean

  const halfFits = point.y - size.height / 2 >= POPUP_MARGIN
    && point.y + size.height / 2 <= visibleHeight - POPUP_MARGIN
  const left = point.x - offset - POPUP_MARGIN
  const right = visibleWidth - point.x - offset - POPUP_MARGIN
  if (halfFits && Math.max(left, right) >= size.width) return right >= left ? 'left' : 'right'
  return vertical + lean
}

// focus: { site, id } — a request to focus a site (site = null for the overview).
// A new id means a new request, so re-clicking the same site flies there again.
// hoverDisabled: true while the info overlay is open; no station tooltip or site popup shows.
// period: the selected site_summary.json period (chosen with the season buttons in
// the side panel): sets the site circles and the popup. Station dots always show
// once zoomed in far enough (STATION_MARKER.minZoom).
// hoveredSite / onHoverSite: site hovered here or in the mountain profile; the map
// enlarges it and dims the others. profileLine: [[lon, lat], ...] from profile.json, drawn dashed while
// showProfileLine is true. encodings: which site measures are drawn, any of 'size',
// 'color', 'ring' (Story mode can turn some off; Explore always passes all three).
// highlight: sites a story chapter spotlights (null in Explore), dimmed like hover.
// showStations: false hides the station dots (a story chapter can ask for this).
// callouts: [{ site, text }] short labels pinned above sites (a story chapter's), or null.
// onSpeciesOverflow(site): the zoomed-in site's species card doesn't fit without scrolling.
// emphasizeCards: a story chapter is about the left-column cards (numbered badges,
// a staggered glow, species card expanded). activeCard: 1 or 2 when a stepped chapter
// is on one card (that card is highlighted and flashes, the other fades), or null.
export default function Map({
  sites, focus, onFocusSite, hoverDisabled, period,
  hoveredSite, onHoverSite, profileLine, showProfileLine, encodings,
  highlight = null, showStations = true, callouts = null, onSpeciesOverflow, emphasizeCards = false,
  activeCard = null,
}) {
  const sizeOn = encodings.includes('size')
  const colorOn = encodings.includes('color')
  const ringOn = encodings.includes('ring')
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const startCameraRef = useRef(null)
  const stationsRef = useRef(null)
  const popupRef = useRef(null) // { popup, site, properties }
  const siteSummariesRef = useRef({})
  const siteSpeciesRef = useRef({}) // site code -> honeycreeper species list
  const hoveredIdRef = useRef(null) // station feature with the hover outline
  const onFocusRef = useRef(onFocusSite)
  const onHoverSiteRef = useRef(onHoverSite)
  const closePopupRef = useRef(null) // hides the site popup; set once the sites layer exists
  const hoverDisabledRef = useRef(hoverDisabled)
  hoverDisabledRef.current = hoverDisabled
  const [mapLoaded, setMapLoaded] = useState(false)
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState(null) // { station, x, y } while hovering a station
  const periodRef = useRef(period)
  periodRef.current = period

  useEffect(() => { onFocusRef.current = onFocusSite }, [onFocusSite])
  useEffect(() => { onHoverSiteRef.current = onHoverSite }, [onHoverSite])

  // Opening the overlay drops any tooltip, so a stale one can't reappear on close.
  useEffect(() => {
    if (!hoverDisabled) return
    setHover(null)
    closePopupRef.current?.()
  }, [hoverDisabled])

  useEffect(() => {
    // MapLibre tracks window resizes itself (trackResize defaults to true).
    const map = new MapLibreMap({
      container: containerRef.current,
      style: BASEMAP_STYLE,
      center: INITIAL_VIEW.center,
      zoom: INITIAL_VIEW.zoom,
      maxPitch: MAX_PITCH,
    })
    mapRef.current = map
    // Zoom only with the + / − buttons and the site buttons, not with gestures on the
    // map itself (scroll, trackpad pinch, double-click, shift-drag box, touch pinch),
    // so the view can't drift into angles that distort the site markers. Drag to pan
    // and right-drag to rotate/tilt still work.
    map.scrollZoom.disable()
    map.doubleClickZoom.disable()
    map.boxZoom.disable()
    map.touchZoomRotate.disable()
    map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right')
    map.addControl(new HomeControl(() => onFocusRef.current(null)), 'top-right')
    map.on('load', () => {
      addTerrain(map)
      setMapLoaded(true)
    })
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Once the basemap and the site data are both in, fit the starting view and add
  // the markers. Sites come from App (loaded once); stations, their all-seasons
  // totals, the site summaries and the species lists (for the site popups and card)
  // are loaded here.
  useEffect(() => {
    if (!mapLoaded || !sites) return
    const map = mapRef.current
    let cancelled = false
    const getJson = (url) => fetch(url).then((r) => r.json())
    Promise.all([getJson(STATIONS_URL), getJson(STATION_SUMMARY_URL), getJson(SITE_SUMMARY_URL),
      getJson(SITE_SPECIES_URL)])
      .then(([stationPoints, stationSummary, siteSummary, siteSpecies]) => {
      if (cancelled || map.getSource('sites')) return
      siteSpeciesRef.current = Object.fromEntries(siteSpecies.map((r) => [r.site, r.species]))
      preloadSpeciesPhotos()
      const stations = joinStationSummary(stationPoints, stationSummary)
      siteSummariesRef.current = siteSummary.reduce((periods, row) => {
        periods[row.period] ??= {}
        periods[row.period][row.site] = row
        return periods
      }, {})
      stationsRef.current = stations
      startCameraRef.current = fitToSites(map, sites)
      addSitesAndStations(map, siteFeatures(sites, siteSummariesRef.current[periodRef.current]), stations)

      const setHoverState = (id) => setStationHover(map, hoveredIdRef, id)
      map.on('mousemove', 'stations-hit', (e) => {
        const feature = e.features[0]
        setHoverState(feature.id)
        map.getCanvas().style.cursor = 'pointer'
        setHover({
          station: feature.properties,
          x: e.originalEvent.clientX,
          y: e.originalEvent.clientY,
        })
      })
      map.on('mouseleave', 'stations-hit', () => {
        setHoverState(null)
        map.getCanvas().style.cursor = ''
        setHover(null)
      })
      // Site info popup, shown while the pointer is over a site circle. No close button:
      // it goes away when the pointer leaves. Offset clears the (hover-enlarged) circle.
      // Its content is the site's stats plus the names and counts of its honeycreepers.
      const closePopup = () => {
        popupRef.current?.popup.remove()
        popupRef.current = null
      }
      const openPopup = (feature) => {
        const site = feature.properties.site
        popupRef.current?.popup.remove()
        const selectedPeriod = periodRef.current
        const content = sitePopup(
          feature.properties,
          siteSummariesRef.current[selectedPeriod]?.[site],
          selectedPeriod,
        )
        const offset = ringOuterRadius(feature.properties.marker_radius + SITE_MARKER.hoverGrow) + 4
        const anchor = popupAnchor(map, map.project(feature.geometry.coordinates),
          measurePopupContent(content), offset)
        const popup = new Popup({
          maxWidth: 'none', // width set by .site-popup
          closeButton: false,
          closeOnClick: false,
          className: 'site-hover-popup',
          anchor,
          offset,
        })
          .setLngLat(feature.geometry.coordinates)
          .setDOMContent(content)
        popup.on('close', () => {
          if (popupRef.current?.popup === popup) popupRef.current = null
        })
        popup.addTo(map)
        popupRef.current = { popup, site, properties: feature.properties }
      }
      closePopupRef.current = closePopup
      // Clicking a site flies to it (Step 2.5); its info shows on hover, not on click.
      map.on('click', 'sites', (e) => onFocusRef.current(e.features[0].properties.site))

      // Hovering a site circle shows its popup and highlights it here and in the
      // mountain profile; leaving hides the popup.
      map.on('mousemove', 'sites', (e) => {
        const feature = e.features[0]
        onHoverSiteRef.current?.(feature.properties.site)
        if (hoverDisabledRef.current) return
        if (popupRef.current?.site !== feature.properties.site) openPopup(feature)
      })
      map.on('mouseleave', 'sites', () => {
        onHoverSiteRef.current?.(null)
        closePopup()
      })
      setReady(true)
      })
    return () => { cancelled = true }
  }, [mapLoaded, sites])

  // Each focus request: move the camera to the site or back to the starting view.
  // (Marker styling is in the effect below, with the hovered site.)
  useEffect(() => {
    if (!ready) return
    const map = mapRef.current
    if (focus.site) closePopupRef.current?.() // the site card replaces the popup
    if (focus.id === 0) return // initial state: stay on the starting view
    moveCamera(map, focus.site ? siteCamera(map, focus.site, stationsRef.current) : startCameraRef.current)
  }, [focus, ready])

  // Each period change (or size turned on/off): resize and recolor the site circles
  // (and move their labels to match), and refresh any open popup.
  useEffect(() => {
    if (!ready) return
    const map = mapRef.current
    const data = siteFeatures(sites, siteSummariesRef.current[period], sizeOn)
    addRingImages(map, data)
    map.getSource('sites').setData(data)
    map.setLayoutProperty('site-labels', 'text-offset', siteLabelLayout(data)['text-offset'])
    const currentPopup = popupRef.current
    if (!currentPopup) return
    currentPopup.popup.setDOMContent(sitePopup(
      currentPopup.properties,
      siteSummariesRef.current[period]?.[currentPopup.site],
      period,
    ))
  }, [period, ready, sites, sizeOn])

  // Color and ring turned on/off (Step 6.2): neutral fill, and show/hide the rings.
  useEffect(() => {
    if (!ready) return
    const map = mapRef.current
    map.setPaintProperty('sites', 'circle-color', siteColor(colorOn))
    map.setLayoutProperty('site-rings', 'visibility', ringOn ? 'visible' : 'none')
  }, [colorOn, ringOn, ready])

  // Marker styling for the focused site and the hovered one (hovered here or in the
  // profile): the hovered site grows (with its prevalence ring), the other sites dim.
  // No extra outline. The focused site's own circle, label and ring are hidden while zoomed in, so they don't cover
  // its stations; its summary is in the site card instead.
  useEffect(() => {
    if (!ready) return
    const map = mapRef.current
    applyFocusStyle(map, focus.site, hoveredSite, highlight)
    const notFocused = focus.site ? ['!=', ['get', 'site'], focus.site] : null
    map.setFilter('sites', notFocused)
    map.setFilter('site-labels', notFocused)
    map.setFilter('site-rings', notFocused)
  }, [focus.site, hoveredSite, highlight, ready])

  // Station dots on or off (a story chapter can hide them). Hide the dots and their
  // invisible hover targets together, and drop any station hover so it can't linger.
  useEffect(() => {
    if (!ready) return
    const map = mapRef.current
    const visibility = showStations ? 'visible' : 'none'
    map.setLayoutProperty('stations', 'visibility', visibility)
    map.setLayoutProperty('stations-hit', 'visibility', visibility)
    if (!showStations) {
      setStationHover(map, hoveredIdRef, null)
      setHover(null)
    }
  }, [showStations, ready])

  // Story callouts (Step 6.5): a small label box with a leader line down to its site.
  // They're HTML markers, so they stay attached to the site as the camera moves (and
  // follow the terrain). Recreated whenever the chapter's callouts change.
  useEffect(() => {
    if (!ready || !callouts?.length) return
    const map = mapRef.current
    const markers = callouts.flatMap(({ site, text }) => {
      const feature = sites.features.find((f) => f.properties.site === site)
      if (!feature) return []
      const el = document.createElement('div')
      el.className = 'map-callout'
      const box = document.createElement('div')
      box.className = 'map-callout__box'
      box.textContent = text
      const line = document.createElement('div')
      line.className = 'map-callout__line'
      el.append(box, line)
      // Bottom of the leader line sits just above the site's circle.
      return [new Marker({ element: el, anchor: 'bottom', offset: [0, -10] })
        .setLngLat(feature.geometry.coordinates)
        .addTo(map)]
    })
    return () => markers.forEach((m) => m.remove())
  }, [callouts, ready, sites])

  // Profile line (where the mountain profile slice was taken): a thin dashed line
  // under the markers, shown while showProfileLine is true.
  useEffect(() => {
    if (!ready || !profileLine) return
    const map = mapRef.current
    if (!map.getSource('profile-line')) {
      map.addSource('profile-line', {
        type: 'geojson',
        data: { type: 'Feature', geometry: { type: 'LineString', coordinates: profileLine } },
      })
      map.addLayer({
        id: 'profile-line',
        type: 'line',
        source: 'profile-line',
        layout: { 'line-cap': 'round' },
        paint: {
          'line-color': PROFILE.mapLine.color,
          'line-width': PROFILE.mapLine.width,
          'line-dasharray': PROFILE.mapLine.dash,
        },
      }, 'stations')
    }
    map.setLayoutProperty('profile-line', 'visibility', showProfileLine ? 'visible' : 'none')
  }, [profileLine, showProfileLine, ready])

  const focusedSiteProps = focus.site
    ? sites?.features.find((f) => f.properties.site === focus.site)?.properties
    : null

  return (
    <>
      <div ref={containerRef} className="map" />
      {ready && focusedSiteProps && (
        // Left column: season measures (site card) above all-seasons species.
        <div
          className={`site-cards${emphasizeCards ? ' is-emphasized' : ''}${activeCard ? ` focus-card-${activeCard}` : ''}`}
          style={{ width: SITE_CARD.width, top: SITE_CARD.inset, left: SITE_CARD.inset }}
        >
          <SiteCard
            site={focusedSiteProps}
            summary={siteSummariesRef.current[period]?.[focus.site]}
            period={period}
            onBack={() => onFocusSite(null)}
            badge={emphasizeCards ? 1 : null}
          />
          <SpeciesCard
            species={siteSpeciesRef.current[focus.site]}
            onOverflow={() => onSpeciesOverflow?.(focus.site)}
            forceOpen={emphasizeCards}
            badge={emphasizeCards ? 2 : null}
          />
        </div>
      )}
      {hover && !hoverDisabled && <StationTooltip {...hover} />}
    </>
  )
}
