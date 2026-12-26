import { useLoadProgress } from '@/lib/loadProgress';
import { MODEL_BYTES } from '@/lib/assets';
import Icon from '@/components/ui/Icon';

/** Progress while the model downloads; a clear way forward if 3D is unavailable. */
export default function Loader({ failure, ready }: { failure: boolean; ready: boolean }) {
  const progress = useLoadProgress();
  const total = progress.total || MODEL_BYTES;

  if (failure) {
    return (
      <div className="loader is-failed" role="alert">
        <p className="loader-title">3D view unavailable</p>
        <p>This device couldn’t render the model. The full study is still below, in text.</p>
        <div className="loader-actions">
          <button onClick={() => window.location.reload()}>
            Try again <Icon name="reset" />
          </button>
          <a href="#study-notes">
            Read the study <Icon direction="down" />
          </a>
        </div>
      </div>
    );
  }

  // Downloaded bytes still need decoding: hold at 99 until the model is ready.
  const percent = ready ? 100 : Math.min(99, Math.floor((progress.loaded / total) * 100));

  return (
    <div className={`loader${ready ? ' is-done' : ''}`} role="status" aria-live="polite">
      <span className="loader-count" aria-hidden="true">
        {String(percent).padStart(3, '0')}
        <small>%</small>
      </span>
      <span className="loader-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${percent / 100})` }} />
      </span>
      <span className="loader-title" aria-hidden="true">
        {ready ? 'Form ready' : 'Preparing the form'}
      </span>
      <span className="sr-only">{ready ? '3D model ready.' : 'Loading the 3D model.'}</span>
    </div>
  );
}
