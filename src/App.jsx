import { useCallback, useEffect, useRef, useState } from 'react'
import Map from './components/Map.jsx'
import SidePanel from './components/SidePanel.jsx'
import SitePicker from './components/SitePicker.jsx'
import SeasonPicker from './components/SeasonPicker.jsx'
import TopBar from './components/TopBar.jsx'
import InfoOverlay from './components/InfoOverlay.jsx'
import MapKey from './components/MapKey.jsx'
import ProfileView from './components/ProfileView.jsx'
import StoryPanel from './components/StoryPanel.jsx'
import WelcomeCard from './components/WelcomeCard.jsx'
import { ENCODINGS, SITES_URL } from './config/map.js'
import { TABS } from './config/tabs.js'
import { CHAPTERS } from './config/chapters.jsx'
import { PERIOD_HEADINGS } from './config/periods.js'
import { PROFILE_URL } from './config/profile.js'

// The welcome card's choice ('story' or 'explore') is kept for the browser session
// only, so the card shows once per visit. Storage can be unavailable (private
// windows, blocked site data); then the card simply shows on every load.
const WELCOME_KEY = 'avian-malaria-welcome-choice'
const readWelcomeChoice = () => { try { return sessionStorage.getItem(WELCOME_KEY) } catch { return null } }
const saveWelcomeChoice = (choice) => { try { sessionStorage.setItem(WELCOME_KEY, choice) } catch { /* not saved */ } }

export default function App() {
  // sites.geojson is loaded once and shared by the map and the site buttons.
  const [sites, setSites] = useState(null)
  useEffect(() => {
    fetch(SITES_URL).then((r) => r.json()).then(setSites)
  }, [])

  // profile.json (mountain profile): loaded once, shared by the profile strip and
  // the map (which can draw the profile line).
  const [profile, setProfile] = useState(null)
  useEffect(() => {
    fetch(PROFILE_URL).then((r) => r.json()).then(setProfile)
  }, [])

  // A focus request: { site, id }. site is null for the overview. Every request
  // gets a new id, so asking for the same site again still moves the camera.
  const [focus, setFocus] = useState({ site: null, id: 0 })
  const focusSite = useCallback((site) => setFocus((f) => ({ site, id: f.id + 1 })), [])

  // Site hovered on the map or in the mountain profile (highlighted in both), and
  // whether the profile line is drawn on the map (off until turned on in the profile strip).
  const [hoveredSite, setHoveredSite] = useState(null)
  const [showProfileLine, setShowProfileLine] = useState(false)
  // true once the reader uses the line checkbox during a chapter (see below)
  const [lineOverrideOff, setLineOverrideOff] = useState(false)

  // Selected season period (a site_summary.json period id, chosen with the season
  // buttons in the side panel's Sites section). Held here so the map and side panel share it.
  const [period, setPeriod] = useState(CHAPTERS[0].period)

  // Story mode (Phase 6): the side panel shows one chapter at a time, and entering a
  // chapter flies to its site (or the overview) and sets its season. Explore mode
  // shows the controls. The app opens in Story mode on chapter 1, whose overview
  // camera is the starting view, so nothing moves on load.
  const [mode, setMode] = useState(() => (readWelcomeChoice() === 'explore' ? 'explore' : 'story'))
  const [showWelcome, setShowWelcome] = useState(() => !readWelcomeChoice())
  const [chapterIndex, setChapterIndex] = useState(0)
  // Step within the chapter, for chapters with `steps` (each step reveals the next
  // paragraph and moves the highlight); 0 for chapters without steps.
  const [chapterStep, setChapterStep] = useState(0)
  // Season for a chapter step: a step can set its own `period` (e.g. dry, then wet),
  // otherwise the chapter's.
  const periodFor = (i, step) => CHAPTERS[i].steps?.[step]?.period ?? CHAPTERS[i].period
  const goToChapter = useCallback((i, step = 0) => {
    if (i < 0 || i >= CHAPTERS.length) return
    setChapterIndex(i)
    setChapterStep(step)
    setLineOverrideOff(false)
    focusSite(CHAPTERS[i].site)
    setPeriod(periodFor(i, step))
  }, [focusSite])
  // Moves to another step of the current chapter (no camera move), applying its season.
  const goToStep = useCallback((step) => {
    setChapterStep(step)
    setPeriod(periodFor(chapterIndex, step))
  }, [chapterIndex])
  // Next / Back (buttons and arrow keys): through a chapter's steps first, then on to
  // the next chapter. Going back into a chapter with steps lands on its last step.
  const lastStep = (i) => Math.max(0, (CHAPTERS[i]?.steps?.length ?? 1) - 1)
  const storyNext = useCallback(() => {
    if (chapterStep < lastStep(chapterIndex)) goToStep(chapterStep + 1)
    else goToChapter(chapterIndex + 1)
  }, [chapterIndex, chapterStep, goToChapter, goToStep])
  const storyBack = useCallback(() => {
    if (chapterStep > 0) goToStep(chapterStep - 1)
    else if (chapterIndex > 0) goToChapter(chapterIndex - 1, lastStep(chapterIndex - 1))
  }, [chapterIndex, chapterStep, goToChapter, goToStep])
  // Switching to Explore leaves the map where it is; switching back to Story returns
  // to the chapter you left (its camera and season).
  const changeMode = useCallback((next) => {
    if (next === mode) return
    setMode(next)
    setLineOverrideOff(false)
    if (next === 'story') goToChapter(chapterIndex, chapterStep)
  }, [mode, chapterIndex, chapterStep, goToChapter])
  // Welcome card (Step 6.5): Story starts at chapter 1 (already showing underneath);
  // Explore switches modes. Either way the choice is remembered for the session.
  const chooseWelcome = useCallback((choice) => {
    saveWelcomeChoice(choice)
    setShowWelcome(false)
    if (choice === 'explore') changeMode('explore')
  }, [changeMode])
  // Opens Story mode at a chapter (from the "i" tips' chapter links, Step 6.5).
  const openChapter = useCallback((id) => {
    const i = CHAPTERS.findIndex((c) => c.id === id)
    if (i < 0) return
    setMode('story')
    setLineOverrideOff(false)
    goToChapter(i)
  }, [goToChapter])
  // Site measures drawn (Step 6.2): the chapter's own set in Story mode, all three
  // in Explore mode.
  const chapter = mode === 'story' ? CHAPTERS[chapterIndex] : null
  const encodings = chapter?.encodings ?? ENCODINGS
  // A chapter whose steps change the season shows a banner on the map naming the
  // season, re-announced (and animated in) at each step, so the switch is obvious.
  const seasonBanner = chapter?.steps?.some((s) => s.period) ? PERIOD_HEADINGS[period] : null
  // In a stepped chapter, the left-column card the current step is about (1 or 2).
  const activeCard = chapter?.steps?.[chapterStep]?.card ?? null
  // Step 6.3: sites the chapter spotlights (the rest dim, on the map and in the
  // profile strip), and whether station dots show. Explore: no spotlight, stations on.
  const highlight = chapter?.highlight ?? null
  const showStations = chapter?.stations ?? true
  // Step 6.5: short labels pinned to sites, only in their chapter.
  const callouts = chapter?.callouts ?? null
  // A chapter can point at the risk bands in the profile strip.
  const emphasizeBands = !!chapter?.emphasizeBands
  // A chapter about the left-column site cards: badges and glow on the cards, and the
  // profile strip minimized so both cards fit (see the strip effects below).
  const emphasizeCards = !!chapter?.emphasizeCards
  // A chapter can set the profile line (showProfileLine). The reader's own checkbox
  // setting is kept underneath and comes back when the chapter ends. Using the
  // checkbox during a chapter overrides the chapter until the next chapter.
  const lineFromChapter = chapter?.showProfileLine !== undefined && !lineOverrideOff
  const profileLineShown = lineFromChapter ? chapter.showProfileLine : showProfileLine
  const toggleProfileLine = useCallback((on) => {
    setShowProfileLine(on)
    setLineOverrideOff(true)
  }, [])

  // Profile strip auto-minimize: when a zoomed-in site's species card would need to
  // scroll, minimize the strip so the site cards fit; going back to the overview
  // brings it back (unless the reader used the strip's toggle in between).
  const [profileCollapse, setProfileCollapse] = useState(0)
  const [profileRestore, setProfileRestore] = useState(0)
  const onSpeciesOverflow = useCallback(() => setProfileCollapse((n) => n + 1), [])
  useEffect(() => {
    if (!focus.site) setProfileRestore((n) => n + 1)
  }, [focus.site])
  // A chapter about the site cards minimizes the strip; leaving it brings the strip
  // back (same rule: only if the reader didn't use the strip's toggle meanwhile).
  const cardsChapterSeen = useRef(false)
  useEffect(() => {
    if (emphasizeCards) {
      cardsChapterSeen.current = true
      setProfileCollapse((n) => n + 1)
    } else if (cardsChapterSeen.current) {
      cardsChapterSeen.current = false
      setProfileRestore((n) => n + 1)
    }
  }, [emphasizeCards])

  // Top bar page open in the overlay (tab id or null), and the control that opened
  // it, so focus can go back there on close.
  const [activeTab, setActiveTab] = useState(null)
  const openerRef = useRef(null)
  const openTab = useCallback((id, opener) => {
    openerRef.current = opener ?? document.activeElement
    setActiveTab(id)
  }, [])
  const closeTab = useCallback(() => setActiveTab(null), [])
  const tab = TABS.find((t) => t.id === activeTab)

  // Escape returns to the overview, like the Overview button and home control,
  // except while the overlay is open: then Escape only closes the overlay. In Story
  // mode, Left/Right arrows move between chapters instead (Escape does nothing there,
  // so the chapter's view stays put). Arrows are left alone while focus is in a text
  // field, on the map (which pans with them), or on the panel's resize handle.
  useEffect(() => {
    if (activeTab || showWelcome) return
    const onKey = (e) => {
      if (mode === 'explore') {
        if (e.key === 'Escape') focusSite(null)
        return
      }
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable], [role="separator"], .maplibregl-canvas')) return
      e.preventDefault()
      if (e.key === 'ArrowRight') storyNext()
      else storyBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focusSite, activeTab, showWelcome, mode, storyNext, storyBack])

  return (
    <>
      <TopBar activeTab={activeTab} onOpenTab={openTab} />
      <div className="app-body">
        <Map
          sites={sites}
          focus={focus}
          onFocusSite={focusSite}
          hoverDisabled={!!activeTab}
          period={period}
          hoveredSite={hoveredSite}
          onHoverSite={setHoveredSite}
          profileLine={profile?.line}
          showProfileLine={profileLineShown}
          encodings={encodings}
          highlight={highlight}
          showStations={showStations}
          callouts={callouts}
          onSpeciesOverflow={onSpeciesOverflow}
          emphasizeCards={emphasizeCards}
          activeCard={activeCard}
        />
        <ProfileView
          profile={profile}
          hoveredSite={hoveredSite}
          focusedSite={focus.site}
          onHoverSite={setHoveredSite}
          onSelectSite={focusSite}
          showLine={profileLineShown}
          onToggleLine={toggleProfileLine}
          highlight={highlight}
          emphasizeBands={emphasizeBands}
          collapseRequest={profileCollapse}
          restoreRequest={profileRestore}
        />
        <SidePanel
          mode={mode}
          onChangeMode={changeMode}
          storyContent={
            <StoryPanel
              chapters={CHAPTERS}
              index={chapterIndex}
              step={chapterStep}
              onNext={storyNext}
              onBack={storyBack}
              onFinish={() => changeMode('explore')}
            />
          }
          sitesContent={
            <>
              <SitePicker sites={sites} focusedSite={focus.site} onFocusSite={focusSite} />
              <SeasonPicker period={period} onChangePeriod={setPeriod} />
            </>
          }
          // Key section: explains what the map is showing right now, as set by the
          // controls above (station key when zoomed in to a site, otherwise the
          // site-circle key).
          keyContent={
            <MapKey
              focusedSite={focus.site}
              period={period}
              encodings={encodings}
              onOpenChapter={mode === 'explore' ? openChapter : null}
              onExplain={(opener) => openTab('about-data', opener)}
            />
          }
        />
        {seasonBanner && (
          <div key={period} className="season-banner" role="status">
            Now showing: <strong>{seasonBanner}</strong>
          </div>
        )}
        {showWelcome && (
          <WelcomeCard onStory={() => chooseWelcome('story')} onExplore={() => chooseWelcome('explore')} />
        )}
      </div>
      {tab && (
        <InfoOverlay title={tab.label} onClose={closeTab} returnFocusRef={openerRef}>
          <tab.Content />
        </InfoOverlay>
      )}
    </>
  )
}
