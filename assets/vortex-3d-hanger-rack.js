(() => {
  const MOBILE_MQ = window.matchMedia("(max-width: 900px)");
  const BASE_CLOTH_HEIGHT = 410;

  function initClothRack(sectionEl) {
    if (!sectionEl) return;
    const track = sectionEl.querySelector(".clothes-track");
    if (!track) return;

    const items = Array.from(track.querySelectorAll(".cloth-item"));

    function syncHookScale() {
      const sampleImg = track.querySelector(".cloth-img");
      const currentHeight = sampleImg
        ? sampleImg.getBoundingClientRect().height
        : BASE_CLOTH_HEIGHT;
      const scale = currentHeight > 0 ? currentHeight / BASE_CLOTH_HEIGHT : 1;
      track.style.setProperty("--hook-scale", scale.toFixed(3));
    }

    syncHookScale();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(syncHookScale);
      ro.observe(track);
    } else {
      window.addEventListener("resize", syncHookScale);
    }

    items.forEach((link) => {
      const frontView = link.querySelector(".front-view");

      link.addEventListener("pointerenter", () => {
        track.querySelectorAll(".cloth-item").forEach((el) => {
          el.classList.remove(
            "cloth-center-moving",
            "cloth-center-settling",
            "cloth-left-moving",
            "cloth-right-moving"
          );
        });

        link.classList.add("cloth-center-moving");
        link.previousElementSibling?.classList.add("cloth-left-moving");
        link.nextElementSibling?.classList.add("cloth-right-moving");
      });

      link.addEventListener("pointerleave", () => {
        link.classList.remove("cloth-center-moving");
        void link.offsetWidth;
        link.classList.add("cloth-center-settling");
      });

      frontView?.addEventListener("animationend", (e) => {
        if (e.animationName === "clothSwing") {
          link.classList.remove("cloth-center-moving");
        }
      });

      link.addEventListener("animationend", (e) => {
        if (e.target !== link) return;
        if (e.animationName === "centerClothSettle") {
          link.classList.remove("cloth-center-settling");
        }
        if (e.animationName === "leftClothSwing") {
          link.classList.remove("cloth-left-moving");
        }
        if (e.animationName === "rightClothSwing") {
          link.classList.remove("cloth-right-moving");
        }
      });

      // Mobile touch support: 1st tap opens front view, 2nd tap opens product link
      link.addEventListener("click", (e) => {
        if (MOBILE_MQ.matches && !link.classList.contains("active")) {
          e.preventDefault();
          track.querySelectorAll(".cloth-item").forEach((el) => el.classList.remove("active"));
          link.classList.add("active");
          link.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    });

    // Outside tap closes active item on mobile
    document.addEventListener("click", (e) => {
      if (!e.target.closest(`#${sectionEl.id} .cloth-item`)) {
        track.querySelectorAll(".cloth-item.active").forEach((el) => el.classList.remove("active"));
      }
    });

    // Shopify Theme Editor support
    if (sectionEl.dataset.sectionId) {
      document.addEventListener("shopify:block:select", (e) => {
        if (e.detail.sectionId !== sectionEl.dataset.sectionId) return;
        const target = track.querySelector(`[data-block-id="${e.detail.blockId}"]`);
        track.querySelectorAll(".cloth-item").forEach((el) => el.classList.remove("active"));
        if (target) {
          target.classList.add("active");
          target.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });

      document.addEventListener("shopify:block:deselect", (e) => {
        if (e.detail.sectionId !== sectionEl.dataset.sectionId) return;
        const target = track.querySelector(`[data-block-id="${e.detail.blockId}"]`);
        target?.classList.remove("active");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".rack-section[data-section-id]").forEach(initClothRack);
  });

  document.addEventListener("shopify:section:load", (e) => {
    const sectionEl = e.target.querySelector(".rack-section[data-section-id]");
    initClothRack(sectionEl);
  });
})();