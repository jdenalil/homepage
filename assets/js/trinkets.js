// Drag a trinket sideways to spin it. Let go mid-flick and it coasts
// to a stop wherever it lands.
(() => {
  const SENSITIVITY = 0.8; // degrees per pixel dragged
  const FRICTION = 0.96;   // velocity kept per frame while coasting
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function makeSpinnable(el) {
    let angle = 0, velocity = 0;
    let dragging = false, lastX = 0, lastT = 0, raf = 0;

    const render = () => { el.style.transform = `rotateY(${angle}deg)`; };

    el.addEventListener("pointerdown", (e) => {
      dragging = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("grabbing");
      cancelAnimationFrame(raf);
      velocity = 0;
      lastX = e.clientX;
      lastT = performance.now();
    });

    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const now = performance.now();
      const delta = (e.clientX - lastX) * SENSITIVITY;
      angle += delta;
      velocity = delta * (16 / Math.max(1, now - lastT)); // degrees per ~frame
      lastX = e.clientX;
      lastT = now;
      render();
    });

    const release = () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("grabbing");
      // Held still before letting go, or reduced motion: stop right here.
      if (performance.now() - lastT > 80 || reducedMotion.matches) return;
      raf = requestAnimationFrame(coast);
    };
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);

    function coast() {
      velocity *= FRICTION;
      angle += velocity;
      render();
      if (Math.abs(velocity) > 0.05) raf = requestAnimationFrame(coast);
    }
  }

  document.querySelectorAll(".trinket").forEach(makeSpinnable);
})();
