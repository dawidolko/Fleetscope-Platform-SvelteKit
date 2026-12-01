/*
 * Keyboard access for tables that scroll sideways (WCAG 2.1.1). While a
 * table is wider than its wrapper, the wrapper becomes a focusable, named
 * group, so the arrow keys can scroll it; while the table fits, no tab stop
 * is added. The table's caption names the group, or the given label when the
 * table has no caption.
 */
export function scrollRegion(node: HTMLElement, label: string) {
  let fallback = label;

  const update = () => {
    if (node.scrollWidth > node.clientWidth) {
      node.tabIndex = 0;
      node.setAttribute('role', 'group');
      node.setAttribute(
        'aria-label',
        node.querySelector('caption')?.textContent?.trim() || fallback,
      );
    } else {
      for (const name of ['tabindex', 'role', 'aria-label']) node.removeAttribute(name);
    }
  };

  const observer = new ResizeObserver(update);
  observer.observe(node);
  const table = node.querySelector('table');
  if (table) observer.observe(table);

  return {
    update(next: string) {
      fallback = next;
      update();
    },
    destroy() {
      observer.disconnect();
    },
  };
}
