/**
 * Reports when an element comes on screen and when it leaves. `share` is how much of it has to show,
 * from 0 to 1. A browser too old to tell is treated as showing it, so nothing waits for ever.
 */
export function onScreen(el: Element, share: number, tell: (visible: boolean) => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    tell(true);
    return () => undefined;
  }
  const watcher = new IntersectionObserver((changes) => tell(changes[changes.length - 1]?.isIntersecting ?? false), { threshold: share });
  watcher.observe(el);
  return () => watcher.disconnect();
}
