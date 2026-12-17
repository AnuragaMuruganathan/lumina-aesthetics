import { createRelight, type Relight } from './relight';

/* Each message names a Relight method and its arguments; `init` carries the canvas. */
let ready: Promise<Relight | null> | null = null;

self.onmessage = ({ data: [name, ...args] }: MessageEvent) => {
  if (name === 'init') {
    ready = createRelight(...(args as Parameters<typeof createRelight>)).catch(() => null);
    return;
  }
  void ready?.then((r) => {
    if (!r) return;
    (r[name as keyof Relight] as (...a: unknown[]) => void)(...args);
    if (name === 'size') self.postMessage('drawn');
  });
};
