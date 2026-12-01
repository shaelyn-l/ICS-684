import { useEffect, useRef } from 'react'
import './WelcomeCard.css'

// Small card over the map on first load (Step 6.5): one sentence about the project
// and a choice between the guided story and exploring freely. App remembers the
// choice for the browser session, so the card shows once per visit.
export default function WelcomeCard({ onStory, onExplore }) {
  const startRef = useRef(null)
  useEffect(() => { startRef.current?.focus() }, [])
  return (
    <section
      className="welcome-card"
      role="dialog"
      aria-labelledby="welcome-title"
      aria-describedby="welcome-text"
      onKeyDown={(e) => { if (e.key === 'Escape') onStory() }}
    >
      <h2 id="welcome-title" className="welcome-card__title">Avian malaria on Hawaiʻi Island</h2>
      <p id="welcome-text" className="welcome-card__text">
        Follow how mosquitoes, temperature and elevation decide where Hawaiʻi's native
        honeycreepers can still survive, using field data from nine forest sites on Mauna Loa
        and Kīlauea.
      </p>
      <div className="welcome-card__buttons">
        <button ref={startRef} type="button" className="welcome-card__button is-primary" onClick={onStory}>
          Start the story
        </button>
        <button type="button" className="welcome-card__button" onClick={onExplore}>
          Explore on my own
        </button>
      </div>
    </section>
  )
}
