/*
 * Section reveal: a Svelte action that fades and lifts an element the first
 * time it scrolls into view. Elements already on screen at load, and every
 * element when the reader prefers reduced motion, are left alone, so nothing
 * hides content or moves the layout. Only opacity and transform change.
 */
export function reveal(node: HTMLElement) {
  if (
    typeof IntersectionObserver === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    node.getBoundingClientRect().top < window.innerHeight
  ) {
    return;
  }
  node.classList.add('reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        node.classList.add('in');
        observer.disconnect();
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
}
