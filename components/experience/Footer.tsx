import Icon from '@/components/ui/Icon';

type FooterProps = {
  reduced: boolean;
  onReducedChange: (reduced: boolean) => void;
  onCredits: () => void;
  onTop: () => void;
};

export default function Footer({ reduced, onReducedChange, onCredits, onTop }: FooterProps) {
  return (
    <footer className="footer">
      <div className="footer-heading">
        <h2>
          KEEP MOVING
          <Icon className="volt" />
        </h2>
        <button className="text-button" onClick={onTop}>
          Back to the opening <Icon direction="up" />
        </button>
      </div>
      <div className="footer-bottom">
        <span className="label">Shoes On The Go © 2026</span>
        <div className="developer-credit">
          <span>A Creative Development Experiment by J0hnvexcoder</span>
          <span>
            Designed &amp; Developed by{' '}
            <a href="https://johnvexcoder.github.io/" target="_blank" rel="noopener noreferrer">
              J0hnvexcoder <Icon />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </span>
        </div>
        <p className="footer-disclaimer">
          Independent, noncommercial concept.
          <br />
          No brand affiliation or endorsement. No products for sale.
        </p>
        <div className="footer-options">
          <button
            className="text-button"
            aria-pressed={reduced}
            onClick={() => onReducedChange(!reduced)}
          >
            Motion <span className="volt">/ {reduced ? 'Reduced' : 'Full'}</span>
          </button>
          <button className="text-button" onClick={onCredits}>
            Model &amp; credits <Icon />
          </button>
        </div>
      </div>
    </footer>
  );
}
