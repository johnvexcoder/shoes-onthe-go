import type { CSSProperties, ReactNode } from 'react';
import Icon from '@/components/ui/Icon';
import { variants, ZOOM } from '@/lib/motion';

export type ViewPreset = 'profile' | 'top' | 'sole' | 'reset';

type ScenesProps = {
  interactive: boolean;
  selected: number;
  wireframe: boolean;
  inspection: boolean;
  zoom: number;
  signature: boolean;
  onNavigate: (chapter: number) => void;
  onColor: (index: number) => void;
  onWireframe: () => void;
  onInspect: () => void;
  onZoom: (value: number) => void;
  onPreset: (preset: ViewPreset) => void;
  onSignature: () => void;
};

const swatch = (color: string) => ({ '--swatch': color }) as CSSProperties;

/** Display line that masks its words for the kinetic entrance and exit. */
function Line({ children, outlined = false }: { children: ReactNode; outlined?: boolean }) {
  return (
    <span className="mask">
      <span className={outlined ? 'kinetic outlined' : 'kinetic'}>{children}</span>
    </span>
  );
}

const Stop = () => <span className="volt">.</span>;

export default function Scenes(props: ScenesProps) {
  const { interactive, selected, wireframe, inspection, zoom, signature } = props;
  const current = variants[selected];

  return (
    <>
      <div className="scene scene-0">
        <div className="arrival-copy">
          <h1>
            <Line>SHOES</Line>
            <Line outlined>
              ON THE GO
              <Stop />
            </Line>
          </h1>
          <p className="lead scene-detail">A study in form. An experiment in motion.</p>
        </div>
        <div className="arrival-coordinate scene-detail">
          <span>Creative development / J0hnvexcoder</span>
          <span>Independent concept / Vol. 01</span>
        </div>
        <button className="scroll-cue scene-detail" onClick={() => props.onNavigate(1)}>
          <span className="scroll-line" aria-hidden="true" />
          Begin the experience <Icon direction="down" />
        </button>
      </div>

      <div className="scene scene-1">
        <div className="hero-copy">
          <h2>
            <Line>MOTION</Line>
            <Line>HAS A</Line>
            <Line outlined>
              FORM
              <Stop />
            </Line>
          </h2>
          <p className="lead scene-detail">
            Made to move.
            <br />
            Designed to be seen.
          </p>
        </div>
        <div className="product-tag scene-detail">
          <span className="label">The subject</span>
          <strong>FORM / 01</strong>
          <span>Materials Variants Sneaker</span>
          <span className="label">One form. Three perspectives.</span>
        </div>
        <button className="scroll-cue scene-detail" onClick={() => props.onNavigate(2)}>
          <span className="scroll-line" aria-hidden="true" />
          Scroll to set it in motion <Icon direction="down" />
        </button>
      </div>

      <div className="scene scene-2">
        <div className="motion-copy">
          <h2>
            <span className="sr-only">Break the frame.</span>
            <span aria-hidden="true">
              <span className="mask">
                <span className="kinetic">
                  {Array.from('BREAK').map((letter, index) => (
                    <span className="letter" key={index}>
                      {letter}
                    </span>
                  ))}
                </span>
              </span>
              <Line>
                THE FRAME
                <Stop />
              </Line>
            </span>
          </h2>
          <p className="lead scene-detail">
            A shift in perspective.
            <br />A new way to see the everyday.
          </p>
        </div>
        <span className="giant-index kinetic" aria-hidden="true">
          01
        </span>
        <div className="motion-note scene-detail">
          <span>Form is only the beginning</span>
          <span className="label">Rotation / Light / Perspective</span>
        </div>
      </div>

      <div className="scene scene-3">
        <div className="engineering-title">
          <h2>
            <Line>EVERY LINE.</Line>
            <Line outlined>A PURPOSE.</Line>
          </h2>
        </div>
        <div className="annotation label-upper scene-detail">
          <span className="leader" aria-hidden="true" />
          <span className="label">Upper construction</span>
          <strong>Layered contours.</strong>
          <p>Follow the panel edges, stitching and textured surface.</p>
        </div>
        <div className="annotation label-sole scene-detail">
          <span className="leader" aria-hidden="true" />
          <span className="label">Sole geometry</span>
          <strong>The shape beneath.</strong>
          <p>A closer look at the sculpted midsole and outsole profile.</p>
        </div>
        <div className="engineering-foot scene-detail">
          <span>Observe the form</span>
          <span className="label">
            Drag to change your perspective <Icon name="swap" />
          </span>
        </div>
      </div>

      <div className="scene scene-4">
        <div className="detail-title">
          <h2>
            <Line>CLOSER.</Line>
            <Line outlined>STILL.</Line>
          </h2>
          <p className="lead scene-detail">
            Let the light do the talking.
            <br />
            The smallest details change the whole.
          </p>
        </div>
        <div className="detail-reticle scene-detail" aria-hidden="true">
          <span>Detail / 01</span>
          <i />
          <span>The surface study</span>
        </div>
        <button
          className="text-button wireframe-button scene-detail"
          disabled={!interactive}
          aria-pressed={wireframe}
          onClick={props.onWireframe}
        >
          {wireframe ? 'Show the surface' : 'Reveal the mesh'} <Icon />
        </button>
      </div>

      <div className="scene scene-5">
        <div className="color-title">
          <h2>
            <Line>SAME FORM.</Line>
            <Line outlined>NEW ENERGY.</Line>
          </h2>
          <p className="lead scene-detail">
            Three authored colorways.
            <br />
            Choose your perspective.
          </p>
        </div>
        <div className="color-panel scene-detail">
          <span className="label" id="colorway-label">
            Choose a colorway
          </span>
          <div className="swatches" role="group" aria-labelledby="colorway-label">
            {variants.map((variant, index) => (
              <button
                key={variant.id}
                disabled={!interactive}
                aria-pressed={selected === index}
                onClick={() => props.onColor(index)}
                style={swatch(variant.color)}
              >
                <span className="swatch-dot" aria-hidden="true" />
                {variant.name}
              </button>
            ))}
          </div>
          <p className="variant-note" aria-live="polite">
            <strong>{current.name}</strong> {current.note}. A visual study, not a product for sale.
          </p>
        </div>
      </div>

      <div className="scene scene-6">
        <div className="inspector-title">
          <h2>
            <Line>YOUR POINT</Line>
            <Line outlined>OF VIEW.</Line>
          </h2>
          <p className="lead scene-detail">
            Turn it. Look closer. Find a detail.
            <br />
            The perspective is yours.
          </p>
        </div>
        <div className="inspector-panel scene-detail">
          <button
            className="primary-cta"
            onClick={props.onInspect}
            disabled={!interactive}
            aria-pressed={inspection}
          >
            {inspection ? 'Leave the inspector' : 'Enter the inspector'} <Icon />
          </button>
          <label className="zoom-control">
            <span className="label">Zoom</span>
            <output>{Math.round(zoom * 100)}%</output>
            <input
              type="range"
              min={ZOOM.min}
              max={ZOOM.max}
              step={ZOOM.step}
              value={zoom}
              disabled={!interactive}
              onChange={(event) => props.onZoom(Number(event.target.value))}
            />
          </label>
          <div className="view-presets" role="group" aria-label="View">
            {(['profile', 'top', 'sole'] as const).map((preset) => (
              <button key={preset} disabled={!interactive} onClick={() => props.onPreset(preset)}>
                {preset}
              </button>
            ))}
            <button disabled={!interactive} onClick={() => props.onPreset('reset')}>
              Reset <Icon name="reset" />
            </button>
          </div>
          <div className="inspector-colors" role="group" aria-label="Colorway">
            {variants.map((variant, index) => (
              <button
                key={variant.id}
                disabled={!interactive}
                aria-pressed={selected === index}
                onClick={() => props.onColor(index)}
                style={swatch(variant.color)}
              >
                <span className="swatch-dot" aria-hidden="true" />
                {variant.name}
              </button>
            ))}
          </div>
          <button
            className="signature-button"
            disabled={!interactive}
            aria-pressed={signature}
            onClick={props.onSignature}
          >
            <span>
              Light study <span className="volt">/ {signature ? 'After hours' : 'Studio'}</span>
            </span>
            <Icon name="light" />
          </button>
        </div>
      </div>

      <div className="scene scene-7">
        <div className="final-title">
          <h2>
            <Line>NEVER</Line>
            <Line outlined>
              STAND STILL
              <Stop />
            </Line>
          </h2>
          <p className="lead scene-detail">Every move starts somewhere.</p>
          <button className="primary-cta scene-detail" onClick={() => props.onNavigate(6)}>
            Find your perspective <Icon />
          </button>
        </div>
      </div>
    </>
  );
}
