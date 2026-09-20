// Enables mouse click-drag horizontal scrolling on overflow-x containers.
// Touch devices scroll natively and are left alone.
export function dragScroll(node: HTMLElement) {
  let startX = 0;
  let startScrollLeft = 0;
  let moved = false;

  function onPointerDown(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    startX = e.clientX;
    startScrollLeft = node.scrollLeft;
    moved = false;
    e.preventDefault(); // prevent text selection while dragging
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp, { once: true });
    window.addEventListener('pointercancel', onPointerUp, { once: true });
  }

  function onPointerMove(e: PointerEvent) {
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 5) return;
    if (!moved) {
      moved = true;
      node.style.cursor = 'grabbing';
    }
    node.scrollLeft = startScrollLeft - dx;
  }

  function onPointerUp() {
    window.removeEventListener('pointermove', onPointerMove);
    node.style.cursor = '';
  }

  // Swallow the click that follows a drag so chips aren't toggled.
  function onClickCapture(e: MouseEvent) {
    if (moved) {
      e.stopPropagation();
      e.preventDefault();
      moved = false;
    }
  }

  node.addEventListener('pointerdown', onPointerDown);
  node.addEventListener('click', onClickCapture, true);

  return {
    destroy() {
      node.removeEventListener('pointerdown', onPointerDown);
      node.removeEventListener('click', onClickCapture, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    },
  };
}
