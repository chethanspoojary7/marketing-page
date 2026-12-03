import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';

const items = [
  { label: 'Services', section: 'services' },
  { label: 'About', section: 'about' },
  { label: 'Results', section: 'results' },
  { label: 'Contact', section: 'contact' },
] as const;

interface StaggeredMenuProps {
  open: boolean;
  onClose: () => void;
  onContact: () => void;
}

export default function StaggeredMenu({ open, onClose, onContact }: StaggeredMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const layers = layerRefs.current.filter((layer): layer is HTMLDivElement => layer !== null);
    const links = linkRefs.current.filter((link): link is HTMLAnchorElement => link !== null);
    const context = gsap.context(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!open) {
        if (reduceMotion) {
          gsap.set([...layers, panel], { xPercent: 100, autoAlpha: 0 });
          return;
        }
        gsap.to([...layers, panel], {
          xPercent: 100,
          autoAlpha: 0,
          duration: 0.35,
          ease: 'power3.in',
          stagger: { each: 0.05, from: 'end' },
          overwrite: 'auto',
        });
        return;
      }

      gsap.set([...layers, panel], { xPercent: 100, autoAlpha: 1 });
      gsap.set(links, { yPercent: 140, rotate: 8, autoAlpha: 0 });
      if (reduceMotion) {
        gsap.set([...layers, panel], { xPercent: 0, autoAlpha: 1 });
        gsap.set(links, { yPercent: 0, rotate: 0, autoAlpha: 1 });
        return;
      }

      const timeline = gsap.timeline();
      layers.forEach((layer, index) => {
        timeline.to(layer, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, index * 0.07);
      });

      const panelStart = layers.length ? (layers.length - 1) * 0.07 + 0.08 : 0;
      timeline.to(panel, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, panelStart);
      timeline.to(
        links,
        { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 0.8, ease: 'power4.out', stagger: 0.08 },
        panelStart + 0.15,
      );
    }, rootRef);

    return () => context.revert();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    linkRefs.current[0]?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = rootRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus({ preventScroll: true });
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div ref={rootRef} className={`sm-menu${open ? ' open' : ''}`} aria-hidden={!open}>
      <button className="sm-menu-backdrop" type="button" aria-label="Close menu" onClick={onClose} tabIndex={-1} />
      <div className="sm-menu-layers" aria-hidden="true">
        {['#ff6d29', '#4b2111'].map((color, index) => (
          <div
            className="sm-menu-layer"
            key={color}
            ref={(element) => { layerRefs.current[index] = element; }}
            style={{ background: color, zIndex: index + 1 }}
          />
        ))}
      </div>

      <aside ref={panelRef} className="sm-menu-panel" role="dialog" aria-modal="true" aria-label="Site navigation">
        <header className="sm-menu-header">
          <Link className="sm-menu-brand" to="/" onClick={onClose} aria-label="The Flash Marketing home">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor" /></svg>
            <span>THE FLASH</span>
          </Link>
          <button className="sm-menu-close" type="button" onClick={onClose} aria-label="Close menu">
            <span></span><span></span>
          </button>
        </header>

        <nav className="sm-menu-nav" aria-label="Site sections">
          <ul>
            {items.map(({ label, section }, index) => (
              <li key={section}>
                <Link
                  ref={(element) => { linkRefs.current[index] = element; }}
                  to="/"
                  state={{ scrollTo: section }}
                  onClick={onClose}
                  aria-label={label}
                >
                  <span className="sm-menu-number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="sm-menu-item-label">{label}</span>
                  <span className="sm-menu-arrow" aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sm-menu-footer">
          <p>READY WHEN YOU ARE</p>
          <button className="pill solid" type="button" onClick={onContact}>Let&rsquo;s talk about your project <span aria-hidden="true">→</span></button>
        </div>
      </aside>
    </div>
  );
}
