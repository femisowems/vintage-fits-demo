import { useCallback, useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';

export const DEMO_POPUP_STORAGE_KEY = 'vin-fits-demo-popup-dismissed';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const riseIn = keyframes`
  from { opacity: 0; transform: translateY(16px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 1.6rem;
  background: rgba(17, 19, 24, 0.68);
  backdrop-filter: blur(3px);
  animation: ${fadeIn} 0.18s ease-out;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Card = styled.div`
  position: relative;
  width: min(100%, 44rem);
  padding: 3.2rem 2.8rem 2.8rem;
  background: var(--offWhite, #fff);
  color: var(--black, #2f3542);
  border-top: 0.8rem solid var(--red, #ff4757);
  box-shadow: 0 2.4rem 6rem rgba(0, 0, 0, 0.35);
  animation: ${riseIn} 0.22s ease-out;
  @media (max-width: 700px) {
    padding: 2.8rem 2rem 2rem;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
  .brand {
    display: inline-block;
    margin: 0 0 1.6rem;
    padding: 0.3rem 0.9rem;
    background: var(--red, #ff4757);
    color: white;
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    transform: skew(-7deg);
  }
  h2 {
    margin: 0 4.8rem 1rem 0;
    font-size: 3.2rem;
    line-height: 1.1;
    text-transform: uppercase;
  }
  p {
    margin: 0 0 2.4rem;
    font-size: 1.7rem;
    line-height: 1.55;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  width: 4.8rem;
  height: 4.8rem;
  border: 0;
  background: transparent;
  color: var(--black, #2f3542);
  font-size: 2.8rem;
  line-height: 1;
  &:hover,
  &:focus-visible {
    color: var(--red, #ff4757);
  }
  &:focus-visible {
    outline: 3px solid var(--red, #ff4757);
    outline-offset: -3px;
  }
`;

const GotItButton = styled.button`
  width: 100%;
  min-height: 5.2rem;
  border: 0;
  background: var(--red, #ff4757);
  color: white;
  font-size: 1.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  transform: skew(-7deg);
  &:hover {
    filter: brightness(0.94);
  }
  &:focus-visible {
    outline: 3px solid var(--black, #2f3542);
    outline-offset: 3px;
  }
`;

const DemoPill = styled.button`
  position: fixed;
  right: 1.6rem;
  bottom: 1.6rem;
  z-index: 900;
  min-height: 4.4rem;
  padding: 0.8rem 1.6rem;
  border: 0;
  border-radius: 999px;
  background: var(--black, #2f3542);
  color: white;
  box-shadow: 0 0.8rem 2.4rem rgba(0, 0, 0, 0.28);
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  &:hover {
    background: var(--red, #ff4757);
  }
  &:focus-visible {
    outline: 3px solid var(--red, #ff4757);
    outline-offset: 3px;
  }
`;

function hasDismissed() {
  try {
    return window.localStorage.getItem(DEMO_POPUP_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    window.localStorage.setItem(DEMO_POPUP_STORAGE_KEY, '1');
  } catch {
    // Storage can be unavailable (private mode); the popup still closes.
  }
}

export default function DemoPopup() {
  const [open, setOpen] = useState(false);
  const gotItRef = useRef(null);
  const pillRef = useRef(null);
  const restoreFocusRef = useRef(null);

  useEffect(() => {
    if (!hasDismissed()) {
      const timer = window.setTimeout(() => setOpen(true), 350);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, []);

  const close = useCallback(() => {
    rememberDismissal();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    restoreFocusRef.current = document.activeElement;
    const pillElement = pillRef.current;
    gotItRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key === 'Tab') {
        const focusable = Array.from(
          document.querySelectorAll('[data-demo-popup] button:not([disabled])'),
        );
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
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      const restoreTarget =
        restoreFocusRef.current && restoreFocusRef.current !== document.body
          ? restoreFocusRef.current
          : pillElement;
      restoreTarget?.focus?.();
    };
  }, [close, open]);

  return (
    <>
      <DemoPill
        ref={pillRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        Demo
      </DemoPill>
      {open && (
        <Backdrop
          data-testid="demo-popup-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <Card
            data-demo-popup
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-popup-title"
            aria-describedby="demo-popup-description"
          >
            <CloseButton
              type="button"
              aria-label="Close demo notice"
              onClick={close}
            >
              ×
            </CloseButton>
            <span className="brand">Vin Fits</span>
            <h2 id="demo-popup-title">Demo mode</h2>
            <p id="demo-popup-description">
              Demo mode — sample catalogue, cart and checkout are simulated. No
              real orders or payments.
            </p>
            <GotItButton ref={gotItRef} type="button" onClick={close}>
              Got it
            </GotItButton>
          </Card>
        </Backdrop>
      )}
    </>
  );
}
