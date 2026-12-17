/* Runs work once the page has loaded and the browser is free. Returns a cancel function. */
export function whenIdle(fn: () => void, timeout = 1500) {
  let stop = () => {};
  const queue = () => {
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(fn, { timeout });
      stop = () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(fn, 200);
      stop = () => clearTimeout(id);
    }
  };
  if (document.readyState === 'complete') queue();
  else {
    window.addEventListener('load', queue, { once: true });
    stop = () => window.removeEventListener('load', queue);
  }
  return () => stop();
}
