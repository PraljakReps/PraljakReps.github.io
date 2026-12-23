document.addEventListener("DOMContentLoaded", () => {
  const section = document.querySelector(".home-featured");
  const track = section?.querySelector(".featured-grid");
  const controls = section?.querySelector(".featured-carousel-controls");
  const cards = track ? Array.from(track.querySelectorAll(".featured-card")) : [];

  if (!section || !track || !controls || cards.length === 0) return;

  const previous = controls.querySelector("[data-carousel-prev]");
  const next = controls.querySelector("[data-carousel-next]");
  const current = controls.querySelector("[data-carousel-current]");
  const total = controls.querySelector("[data-carousel-total]");
  const progress = controls.querySelector(".featured-carousel-progress");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 0;
  let frame = 0;

  const formatIndex = (value) => String(value).padStart(2, "0");

  const cardLeft = (card) => {
    const trackBox = track.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    return track.scrollLeft + cardBox.left - trackBox.left;
  };

  const update = () => {
    frame = 0;
    activeIndex = cards.reduce((closest, card, idx) => {
      const closestDist = Math.abs(cardLeft(cards[closest]) - track.scrollLeft);
      const dist = Math.abs(cardLeft(card) - track.scrollLeft);
      return dist < closestDist ? idx : closest;
    }, 0);

    current.textContent = formatIndex(activeIndex + 1);
    total.textContent = formatIndex(cards.length);
    previous.disabled = activeIndex === 0;
    next.disabled = activeIndex === cards.length - 1;
    progress.style.setProperty("--carousel-progress", (activeIndex + 1) / cards.length);
  };

  const requestUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  const goTo = (index) => {
    const dest = Math.max(0, Math.min(index, cards.length - 1));
    track.scrollTo({
      left: cardLeft(cards[dest]),
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
  };

  previous.addEventListener("click", () => goTo(activeIndex - 1));
  next.addEventListener("click", () => goTo(activeIndex + 1));
  track.addEventListener("scroll", requestUpdate, { passive: true });
  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  });

  controls.hidden = false;
  update();
});
