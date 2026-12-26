import Icon from '@/components/ui/Icon';
import { chapters, specifications } from './content';

type StudyNotesProps = {
  onChapter: (chapter: number) => void;
  onCredits: () => void;
};

/** The whole story in plain text, plus the facts behind it. */
export default function StudyNotes({ onChapter, onCredits }: StudyNotesProps) {
  return (
    <section
      id="study-notes"
      className="study-notes"
      aria-labelledby="study-notes-title"
      tabIndex={-1}
    >
      <div className="notes-chapters">
        <div className="notes-intro">
          <h2 id="study-notes-title">
            The study,
            <br />
            <span className="outlined">in eight chapters.</span>
          </h2>
          <p>
            Everything the motion piece shows, written down. Jump back into any chapter to see it on
            the stage.
          </p>
        </div>

        <ol className="chapter-list">
          {chapters.map((chapter, index) => (
            <li key={chapter.title}>
              <span className="chapter-list-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3>{chapter.title}</h3>
                <p>{chapter.summary}</p>
              </div>
              <button
                onClick={() => onChapter(index)}
                aria-label={`View chapter ${index + 1}, ${chapter.title}`}
              >
                View <Icon direction="up" />
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="spec-sheet">
        <h2 className="spec-title">Specification</h2>
        <dl>
          {specifications.map((item) => (
            <div key={item.term}>
              <dt>{item.term}</dt>
              <dd>{item.detail}</dd>
            </div>
          ))}
        </dl>
        <button className="text-button" onClick={onCredits}>
          Full model credits <Icon />
        </button>
      </div>
    </section>
  );
}
