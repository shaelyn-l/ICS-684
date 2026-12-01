import './StoryPanel.css'

// One story chapter in the side panel: progress, title, text, optional pictures
// (chapter.images), and Back / Next.
// The last chapter's forward button is "Start exploring" (switches to Explore mode).
// chapters: CHAPTERS from config/chapters.jsx. index: the chapter shown. step: the
// step within a chapter that has `steps` (each step adds its paragraph below the
// earlier ones, which fade; the current one is highlighted to match its card).
// onNext / onBack: move through steps, then chapters.
export default function StoryPanel({ chapters, index, step = 0, onNext, onBack, onFinish }) {
  const chapter = chapters[index]
  const steps = chapter.steps ?? []
  const isFirst = index === 0 && step === 0
  const isLast = index === chapters.length - 1 && step >= steps.length - 1
  return (
    <section className="story-panel" aria-labelledby="story-title">
      {/* Announced when the chapter changes, so screen reader users hear the new one. */}
      <div aria-live="polite">
        <div className="story-panel__progress">
          Chapter {index + 1} of {chapters.length}
          {steps.length > 1 && ` · Step ${step + 1} of ${steps.length}`}
        </div>
        <h2 id="story-title" className="story-panel__title">{chapter.title}</h2>
        <div className="story-panel__text">
          {typeof chapter.text === 'string' ? <p>{chapter.text}</p> : chapter.text}
          {steps.slice(0, step + 1).map((s, i) => (
            <div
              key={i}
              className={`story-panel__step${i === step ? ' is-active' : ' is-past'}`}
            >
              {s.text}
            </div>
          ))}
        </div>
        {chapter.images?.length > 0 && (
          <div className={`story-panel__images${chapter.images.length > 1 ? ' is-pair' : ''}`}>
            {chapter.images.map((image) => (
              <figure key={image.src} className="story-panel__figure">
                <img src={image.src} alt={image.alt} />
                <figcaption>
                  {image.caption}{' '}
                  <span className="story-panel__credit">
                    Photo: {image.credit}{image.license === 'Public domain' ? '' : ` (${image.license})`}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      <div className="story-panel__nav">
        <button
          type="button"
          className="story-panel__button"
          onClick={onBack}
          disabled={isFirst}
        >
          ← Back
        </button>
        {isLast ? (
          <button type="button" className="story-panel__button is-primary" onClick={onFinish}>
            Start exploring
          </button>
        ) : (
          <button type="button" className="story-panel__button is-primary" onClick={onNext}>
            Next →
          </button>
        )}
      </div>
      <p className="story-panel__hint">Tip: the ← and → keys also move between chapters.</p>
    </section>
  )
}
