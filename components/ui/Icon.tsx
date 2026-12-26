/**
 * Drawn icons, one stroke weight, sized to the surrounding text (1em).
 * Never handed to a device's emoji font.
 */

type Direction = 'up-right' | 'up' | 'down' | 'left' | 'right';
type IconName = 'arrow' | 'swap' | 'close' | 'plus' | 'light' | 'reset';

const rotation: Record<Direction, number> = {
  right: 0,
  down: 90,
  left: 180,
  up: -90,
  'up-right': -45,
};

const paths: Record<Exclude<IconName, 'arrow'>, string> = {
  swap: 'M3 12h18M8 7l-5 5 5 5M16 7l5 5-5 5',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  light:
    'M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2',
  reset: 'M4.5 9.5A8 8 0 1 1 4 13M4 4v5.5h5.5',
};

export default function Icon({
  name = 'arrow',
  direction = 'up-right',
  className,
}: {
  name?: IconName;
  direction?: Direction;
  className?: string;
}) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'arrow' ? (
        <path d="M4 12h15M13 6l6 6-6 6" transform={`rotate(${rotation[direction]} 12 12)`} />
      ) : (
        <path d={paths[name]} />
      )}
    </svg>
  );
}
