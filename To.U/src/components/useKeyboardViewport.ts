import { useEffect, type RefObject } from 'react';

function isKeyboardField(element: Element | null) {
  if (!element || element.getAttribute('inputmode') === 'none') return false;
  if (element instanceof HTMLInputElement) {
    return !element.readOnly && !element.disabled &&
      ['text', 'search', 'url', 'tel', 'email', 'password', 'number'].includes(element.type);
  }
  if (element instanceof HTMLTextAreaElement) return !element.readOnly && !element.disabled;
  return element instanceof HTMLElement && element.isContentEditable;
}

export function useKeyboardViewport(frameRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const viewport = window.visualViewport;
    const keyboardThreshold = 100;
    const touchDevice = navigator.maxTouchPoints > 0;
    let restingHeight = viewport?.height ?? window.innerHeight;
    let viewportWidth = window.innerWidth;
    let keyboardOpen = false;
    let animation = 0;

    function update(revealField: boolean) {
      if (!frame) return;
      const height = viewport?.height ?? window.innerHeight;
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + height;
      const layoutHeight = document.documentElement.clientHeight;
      const active = document.activeElement;
      const editing = frame.contains(active) && isKeyboardField(active);
      const normalScale = Math.abs((viewport?.scale ?? 1) - 1) < 0.02;

      if (viewportWidth !== window.innerWidth) {
        viewportWidth = window.innerWidth;
        restingHeight = height;
      }
      // Some browsers resize both viewports. Remember the resting height to detect that case.
      const heightLoss = (touchDevice ? Math.max(layoutHeight, restingHeight) : layoutHeight) - height;
      keyboardOpen = normalScale && heightLoss >= keyboardThreshold && (editing || keyboardOpen);
      if (normalScale && !editing && !keyboardOpen) restingHeight = height;

      frame.toggleAttribute('data-keyboard-open', keyboardOpen);
      frame.style.setProperty('--keyboard-inset', `${keyboardOpen ? Math.max(0, layoutHeight - bottom) : 0}px`);
      frame.style.setProperty('--keyboard-scroll-space', `${keyboardOpen ? Math.max(0, layoutHeight - height) : 0}px`);

      if (keyboardOpen && revealField && editing && active) {
        const action = frame.querySelector('[data-form-footer] > *');
        const limit = (action?.getBoundingClientRect().top ?? bottom) - 12;
        const overlap = active.getBoundingClientRect().bottom - limit;
        if (overlap > 0) window.scrollBy(0, Math.ceil(overlap));
      }
    }

    function schedule(revealField: boolean) {
      cancelAnimationFrame(animation);
      animation = requestAnimationFrame(() => update(revealField));
    }

    const onResize = () => schedule(true);
    // Tracking offset changes keeps the action in place while the browser pans to a field.
    const onScroll = () => update(false);
    viewport?.addEventListener('resize', onResize);
    viewport?.addEventListener('scroll', onScroll);
    window.addEventListener('resize', onResize);
    frame.addEventListener('focusin', onResize);
    frame.addEventListener('focusout', onResize);
    onResize();

    return () => {
      cancelAnimationFrame(animation);
      viewport?.removeEventListener('resize', onResize);
      viewport?.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      frame.removeEventListener('focusin', onResize);
      frame.removeEventListener('focusout', onResize);
    };
  }, [frameRef]);
}
