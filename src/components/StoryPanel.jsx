import './StoryPanel.css'

// One story chapter in the side panel: progress, title, text, and Back / Next.
// The last chapter's forward button is "Start exploring" (switches to Explore mode).
// chapters: CHAPTERS from config/chapters.js. index: the chapter shown.
export default function StoryPanel({ chapters, index, onGoTo, onFinish }) {
  const chapter = chapters[index]
  const isFirst = index === 0
  const isLast = index === chapters.length - 1
  return (
    <section className="story-panel" aria-labelledby="story-title">
      {/* Announced when the chapter changes, so screen reader users hear the new one. */}
      <div aria-live="polite">
        <div className="story-panel__progress">
          Chapter {index + 1} of {chapters.length}
        </div>
        <h2 id="story-title" className="story-panel__title">{chapter.title}</h2>
        <div className="story-panel__text">
          {typeof chapter.text === 'string' ? <p>{chapter.text}</p> : chapter.text}
        </div>
      </div>

      <div className="story-panel__nav">
        <button
          type="button"
          className="story-panel__button"
          onClick={() => onGoTo(index - 1)}
          disabled={isFirst}
        >
          ← Back
        </button>
        {isLast ? (
          <button type="button" className="story-panel__button is-primary" onClick={onFinish}>
            Start exploring
          </button>
        ) : (
          <button type="button" className="story-panel__button is-primary" onClick={() => onGoTo(index + 1)}>
            Next →
          </button>
        )}
      </div>
      <p className="story-panel__hint">Tip: the ← and → keys also move between chapters.</p>
    </section>
  )
}
