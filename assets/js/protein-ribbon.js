(() => {
  const COLS = 6;
  const ROWS = 6;
  const FRAMES = COLS * ROWS;

  const initStage = (shell) => {
    const sprite = shell.querySelector(".protein-turntable");
    if (!sprite) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let targetAngle = 0;
    let currentAngle = 0;
    let manualOffset = 0;
    let drag = null;
    let rafId = 0;

    const paint = (angle) => {
      const normalized = ((angle % 1) + 1) % 1;
      const frame = Math.floor(normalized * FRAMES) % FRAMES;
      const col = frame % COLS;
      const row = Math.floor(frame / COLS);
      const posX = (col / (COLS - 1)) * 100;
      const posY = (row / (ROWS - 1)) * 100;
      sprite.style.backgroundPosition = `${posX}% ${posY}%`;
    };

    const tick = () => {
      rafId = 0;
      const diff = targetAngle - currentAngle;
      if (Math.abs(diff) < 0.0005 || reducedMotion.matches) {
        currentAngle = targetAngle;
        paint(currentAngle);
        return;
      }
      currentAngle += diff * 0.16;
      paint(currentAngle);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const computeScrollAngle = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / maxScroll;
      return scrollRatio * 1.25 + manualOffset;
    };

    const onScroll = () => {
      if (drag || reducedMotion.matches) return;
      targetAngle = computeScrollAngle();
      schedule();
    };

    sprite.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      drag = {
        id: event.pointerId,
        startX: event.clientX,
        startAngle: currentAngle,
      };
      sprite.classList.add("is-dragging");
      sprite.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    sprite.addEventListener("pointermove", (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const deltaAngle = (event.clientX - drag.startX) / 260;
      const next = drag.startAngle + deltaAngle;
      manualOffset += next - targetAngle;
      targetAngle = next;
      currentAngle = next;
      paint(currentAngle);
    });

    const endDrag = (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      drag = null;
      sprite.classList.remove("is-dragging");
    };

    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
      sprite.addEventListener(name, endDrag);
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    const src = sprite.dataset.spriteSrc || "/assets/img/2vkn_turntable.webp";
    sprite.style.backgroundImage = `url("${src}")`;

    const preload = new Image();
    preload.onload = () => {
      targetAngle = reducedMotion.matches ? 0 : computeScrollAngle();
      currentAngle = targetAngle;
      paint(currentAngle);
      shell.classList.add("is-ready");
      shell.setAttribute("aria-busy", "false");
    };
    preload.src = src;
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-protein-stage]").forEach(initStage);
  });
})();
