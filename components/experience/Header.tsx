import { useEffect, useId, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { navigation } from './content';

type HeaderProps = {
  chapter: number;
  onNavigate: (chapter: number) => void;
};

export default function Header({ chapter, onNavigate }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Escape closes the menu and returns focus to its toggle.
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (target: number) => {
    setOpen(false);
    onNavigate(target);
  };

  return (
    <>
      <header className="navigation">
        <button
          className="wordmark"
          aria-label="Shoes On The Go, back to the opening"
          onClick={() => go(0)}
        >
          SHOES
          <span>
            ON THE GO
            <Icon className="wordmark-arrow" />
          </span>
        </button>
        <nav aria-label="Chapters">
          {navigation.map((item) => (
            <button
              key={item.label}
              aria-current={chapter === item.chapter ? 'step' : undefined}
              onClick={() => go(item.chapter)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
          <Icon name={open ? 'close' : 'plus'} />
        </button>
      </header>
      <div
        ref={panel}
        id={panelId}
        className={`menu-panel${open ? ' is-open' : ''}`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Chapters, mobile">
          {navigation.map((item, index) => (
            <button key={item.label} onClick={() => go(item.chapter)}>
              {item.label}
              <span>0{index + 1}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
