import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import StaggeredMenu from './components/StaggeredMenu';
import { UiContext, type Ui } from './uiContext';

export function Bolt() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor" />
    </svg>
  );
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const openModal = useCallback(() => {
    setMenuOpen(false);
    setModalOpen(true);
  }, []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!modalOpen) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusable = () => Array.from(
      modalRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
      ) ?? [],
    );
    getFocusable()[0]?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setModalOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      if (!focusable.length) return;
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

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [modalOpen]);

  const ui: Ui = {
    openModal,
    closeModal,
    openMenu,
    closeMenu,
  };

  return (
    <UiContext.Provider value={ui}>
      {children}

      <div
        className={`modal-backdrop${modalOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal={modalOpen}
        aria-hidden={!modalOpen}
        inert={!modalOpen}
        aria-labelledby="modal-title"
        onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
      >
        <div className="modal" ref={modalRef}>
          <button className="x" type="button" onClick={() => setModalOpen(false)} aria-label="Close">✕</button>
          <div id="form-wrap">
            <h2 id="modal-title">Contact form unavailable</h2>
            <p className="sub">No message will be sent until a contact inbox is configured.</p>
            <form id="lead-form">
              <fieldset disabled>
                <legend className="visually-hidden">Contact form unavailable</legend>
                <label htmlFor="f-name">Full Name *</label>
                <input id="f-name" name="name" type="text" autoComplete="name" />
                <div className="row2">
                  <div><label htmlFor="f-company">Company</label><input id="f-company" name="company" type="text" autoComplete="organization" /></div>
                  <div><label htmlFor="f-phone">Phone *</label><input id="f-phone" name="phone" type="tel" autoComplete="tel" /></div>
                </div>
                <label htmlFor="f-email">Email *</label>
                <input id="f-email" name="email" type="email" autoComplete="email" />
                <label htmlFor="f-location">Location</label>
                <input id="f-location" name="location" type="text" placeholder="City, Country" />
                <label htmlFor="f-message">Message</label>
                <textarea id="f-message" name="message" placeholder="Tell us about your project or goals..." />
                <button className="pill solid" type="submit" style={{ marginTop: 20 }}>Form unavailable</button>
              </fieldset>
            </form>
            <p className="modal-status">The form is temporarily disabled.</p>
          </div>
        </div>
      </div>

      <StaggeredMenu open={menuOpen} onClose={closeMenu} onContact={openModal} />
    </UiContext.Provider>
  );
}
