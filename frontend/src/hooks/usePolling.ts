import { useEffect, useRef } from 'react';

/**
 * Repeatedly calls `fn` every `intervalMs` while `active` is true.
 * Automatically stops when `active` becomes false or on unmount.
 */
export function usePolling(
  fn: () => void,
  intervalMs: number,
  active: boolean,
): void {
  const saved = useRef(fn);
  saved.current = fn;

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => saved.current(), intervalMs);
    return () => window.clearInterval(id);
  }, [active, intervalMs]);
}
