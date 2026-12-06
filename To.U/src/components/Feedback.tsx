import {
  createContext, useCallback, useContext, useEffect, useId, useRef, useState,
  type FormEvent, type ReactNode,
} from 'react';
import styled, { css } from 'styled-components';

const darkSurface = css`
  background: var(--ink);
  color: white;
  overflow-wrap: anywhere;
`;

const Toast = styled.p<{ $error: boolean }>`
  ${darkSurface}
  ${({ $error }) => $error && css`
    background: white;
    color: var(--ink);
    box-shadow: 0 0 5px rgb(0 0 0 / 25%);
    min-height: 55px;
    display: grid;
    place-items: center;
  `};

  position: fixed;
  z-index: 4;
  bottom: calc(var(--nav-offset) + 70px);
  left: 50%;
  translate: -50%;
  width: ${({ $error }) => $error ? 'calc(min(100%, var(--mobile-width)) - 2 * var(--page-inset))' : 'max-content'};
  max-width: calc(min(100%, var(--mobile-width)) - 32px);
  padding: 12px 20px;
  border-radius: ${({ $error }) => $error ? '200px' : '999px'};
  text-align: center;
  white-space: pre-line;
  font-weight: 600;
  pointer-events: none;

  body:has([data-keyboard-open]) & {
    bottom: calc(var(--toast-keyboard-inset, 0px) + 90px);
  }
`;

const Dialog = styled.dialog<{ $light: boolean }>`
  ${darkSurface}
  width: min(320px, calc(100% - 40px));
  max-width: none;
  padding: 23px;
  border: 0;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 6px 24px rgb(0 0 0 / 24%);

  &::backdrop { background: rgb(0 0 0 / 30%); }
  h2 { font-size: 17px; line-height: 1.4; font-weight: 600; }

  ${({ $light }) => $light && css`
    width: min(329px, calc(100% - 32px));
    padding: 25px 24px 22px;
    border-radius: 20px;
    background: white;
    color: var(--ink);
    box-shadow: 0 0 5px rgb(0 0 0 / 25%);
    h2 { font-size: 18px; font-weight: 500; letter-spacing: -.03em; }
  `}
`;

const Actions = styled.div<{ $light: boolean }>`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 18px;

  button {
    min-height: 44px;
    padding: 8px 10px;
    border-radius: 999px;
    background: #464646;
    font-size: 15px;
    font-weight: 600;
  }

  button:last-child { background: var(--pink); color: var(--ink); }
  button:focus-visible { outline: 2px solid white; }

  ${({ $light }) => $light && css`
    margin-top: 17px;
    button { min-height: 46px; font-size: 16px; font-weight: 500; }
    button:first-child { background: var(--gray); }
    button:focus-visible { outline-color: #ad365d; }
  `}
`;

type Notify = (message: string, kind?: 'status' | 'alert') => void;
const FeedbackContext = createContext<Notify | null>(null);

export function useToast() {
  const notify = useContext(FeedbackContext);
  if (!notify) throw new Error('FeedbackProvider is required.');
  return notify;
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; kind: 'status' | 'alert' } | null>(null);
  const notify = useCallback<Notify>((message, kind = 'status') => setToast({ message, kind }), []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!toast || !viewport) return;
    function update() {
      if (!viewport) return;
      const inset = Math.max(0, document.documentElement.clientHeight - viewport.height - viewport.offsetTop);
      document.body.style.setProperty('--toast-keyboard-inset', `${inset}px`);
    }
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      document.body.style.removeProperty('--toast-keyboard-inset');
    };
  }, [toast]);

  function showValidation(event: FormEvent<HTMLDivElement>) {
    event.preventDefault();
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) return;
    if (field.form?.querySelector(':invalid') !== field) return;
    field.focus();
    const label = field.getAttribute('aria-label') ?? field.labels?.[0]?.textContent?.replace('*', '').trim();
    notify(label ? `${label} 항목을 확인해 주세요.` : '입력 항목을 확인해 주세요.', 'alert');
  }

  return (
    <FeedbackContext.Provider value={notify}>
      <div onInvalidCapture={showValidation}>{children}</div>
      {toast && <Toast role={toast.kind} $error={toast.kind === 'alert'}>{toast.message}</Toast>}
    </FeedbackContext.Provider>
  );
}

export function ConfirmDialog({ title, confirmLabel, onCancel, onConfirm, light = false }: {
  title: string;
  confirmLabel: string;
  light?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    return () => node.close();
  }, []);

  function dismiss(action: () => void) {
    dialog.current?.close();
    action();
  }

  return (
    <Dialog $light={light} ref={dialog} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); dismiss(onCancel); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss(onCancel);
      }}>
      <h2 id={titleId}>{title}</h2>
      <Actions $light={light}>
        <button type="button" autoFocus onClick={() => dismiss(onCancel)}>취소</button>
        <button type="button" onClick={() => dismiss(onConfirm)}>{confirmLabel}</button>
      </Actions>
    </Dialog>
  );
}
