import { chapters } from './content';

type ChapterRailProps = {
  active: number;
  onSelect: (chapter: number) => void;
};

/** Eight ticks on the stage's right edge: position in the story, and a way to jump. */
export default function ChapterRail({ active, onSelect }: ChapterRailProps) {
  return (
    <nav className="chapter-rail" aria-label="Story chapters">
      <ol>
        {chapters.map((chapter, index) => (
          <li key={chapter.title}>
            <button
              aria-current={active === index ? 'step' : undefined}
              aria-label={`Chapter ${index + 1}: ${chapter.title}`}
              onClick={() => onSelect(index)}
            >
              <span className="rail-title" aria-hidden="true">
                {chapter.title}
              </span>
              <span className="rail-tick" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
