const imageDatabaseName = "rumboldMedia";
const imageStoreName = "collections";
const weddingStyleLayoutStorageKey = "rumboldWeddingStyleLayout";
const styleDefinitions = {
  slider: { label: "Slider" },
  editorial: { label: "Style 1" },
  campaign: { label: "Style 2" },
  layered: { label: "Style 3" },
  style5: { label: "Style 4" },
};
const weddingSection = document.getElementById("wedding-section");
const weddingStyleStackRoot = document.getElementById(
  "wedding-style-stack-root",
);
const siteUpdateChannel =
  typeof BroadcastChannel === "function"
    ? new BroadcastChannel("rumbold-site-updates")
    : null;

const openImageDatabase = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(imageDatabaseName, 1);

    request.addEventListener("upgradeneeded", () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(imageStoreName)) {
        database.createObjectStore(imageStoreName, { keyPath: "name" });
      }
    });

    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });

const readCollectionFromDatabase = async (storageKey) => {
  const database = await openImageDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(imageStoreName, "readonly");
    const store = transaction.objectStore(imageStoreName);
    const request = store.get(storageKey);

    request.addEventListener("success", () => {
      resolve(request.result?.images || []);
    });
    request.addEventListener("error", () => reject(request.error));
  });
};

const readCollectionEntryFromDatabase = async (storageKey) => {
  const database = await openImageDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(imageStoreName, "readonly");
    const store = transaction.objectStore(imageStoreName);
    const request = store.get(storageKey);

    request.addEventListener("success", () => resolve(request.result || null));
    request.addEventListener("error", () => reject(request.error));
  });
};

const normalizeImages = (images) =>
  Array.isArray(images)
    ? images.filter(
        (image) =>
          image && typeof image.src === "string" && image.src.trim() !== "",
      )
    : [];

const readStoredImages = async (storageKey) =>
  normalizeImages(await readCollectionFromDatabase(storageKey));

const readLayout = async () => {
  const entry = await readCollectionEntryFromDatabase(
    weddingStyleLayoutStorageKey,
  );

  if (!entry) {
    return [];
  }

  const layout = Array.isArray(entry.images) ? entry.images : [];
  return layout.filter(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.type === "string" &&
      styleDefinitions[item.type],
  );
};

const createWeddingBlockStorageKey = (blockId) =>
  `rumboldWeddingStyleBlock:${blockId}`;

const buildSliderMarkup = (blockId, images) => `
        <section class="gallery-carousel-section" data-style-block="${blockId}">
          <div class="gallery-carousel-header is-controls-only">
            <div class="slider-controls" aria-label="Slider controls">
              <button
                class="slider-arrow"
                type="button"
                data-slider-prev="${blockId}"
                aria-label="Show previous slider images"
              >
                &larr;
              </button>
              <button
                class="slider-arrow"
                type="button"
                data-slider-next="${blockId}"
                aria-label="Show next slider images"
              >
                &rarr;
              </button>
            </div>
          </div>
          <div class="slider-viewport">
            <div class="slider-track" data-slider-track="${blockId}" data-index="0">
              ${images
                .map(
                  (image, index) => `
                    <article class="slider-slide">
                      ${
                        image.type === "video"
                          ? `
                            <video
                              class="slider-slide-image"
                              src="${image.src}"
                              autoplay
                              loop
                              muted
                              playsinline
                              preload="metadata"
                            ></video>
                          `
                          : `
                            <img
                              class="slider-slide-image"
                              src="${image.src}"
                              alt="${image.alt || `Slider image ${index + 1}`}"
                              data-lightbox-image
                            />
                          `
                      }
                    </article>
                  `,
                )
                .join("")}
            </div>
          </div>
        </section>
      `;

const buildEditorialMarkup = (images) => `
        <section class="editorial-grid-section" aria-label="Style 1 image collage section">
          <div class="editorial-grid" aria-label="Style 1 image collage">
            ${images
              .map(
                (image, index) => `
                  <article class="editorial-card editorial-card--${(index % 6) + 1}">
                    ${
                      image.type === "video"
                        ? `
                          <video
                            class="editorial-card-image"
                            src="${image.src}"
                            autoplay
                            loop
                            muted
                            playsinline
                            preload="metadata"
                          ></video>
                        `
                        : `
                          <img
                            class="editorial-card-image"
                            src="${image.src}"
                            alt="${image.alt || `Style 1 image ${index + 1}`}"
                            data-lightbox-image
                          />
                        `
                    }
                  </article>
                `,
              )
              .join("")}
          </div>
        </section>
      `;

const buildCampaignMarkup = (images) => `
        <section class="campaign-grid-section" aria-label="Style 2 image collage section">
          <div class="campaign-grid" aria-label="Style 2 image collage">
            ${images
              .map(
                (image, index) => `
                  <article class="campaign-card campaign-card--${(index % 9) + 1}">
                    ${
                      image.type === "video"
                        ? `
                          <video
                            class="campaign-card-image"
                            src="${image.src}"
                            autoplay
                            loop
                            muted
                            playsinline
                            preload="metadata"
                          ></video>
                        `
                        : `
                          <img
                            class="campaign-card-image"
                            src="${image.src}"
                            alt="${image.alt || `Style 2 image ${index + 1}`}"
                            data-lightbox-image
                          />
                        `
                    }
                  </article>
                `,
              )
              .join("")}
          </div>
          <a class="campaign-cta" href="#contact">Send me a message</a>
        </section>
      `;

const buildLayeredMarkup = (images) => `
        <section class="layered-collage-section" aria-label="Style 3 image collage section">
          <div class="layered-collage" aria-label="Style 3 image collage">
            ${images
              .map(
                (image, index) => `
                  <article class="layered-card layered-card--${(index % 11) + 1}">
                    ${
                      image.type === "video"
                        ? `
                          <video
                            class="layered-card-image"
                            src="${image.src}"
                            autoplay
                            loop
                            muted
                            playsinline
                            preload="metadata"
                          ></video>
                        `
                        : `
                          <img
                            class="layered-card-image"
                            src="${image.src}"
                            alt="${image.alt || `Style 3 image ${index + 1}`}"
                            data-lightbox-image
                          />
                        `
                    }
                  </article>
                `,
              )
              .join("")}
          </div>
        </section>
      `;

const buildStyleFiveMarkup = (images) => `
        <section class="style-five-section" aria-label="Style 4 image section">
          <div class="style-five-collage" aria-label="Style 4 image collage">
            ${images
              .slice(0, 3)
              .map(
                (image, index) => `
                  <article class="style-five-card style-five-card--${index + 1}">
                    ${
                      image.type === "video"
                        ? `
                          <video
                            class="style-five-card-image"
                            src="${image.src}"
                            autoplay
                            loop
                            muted
                            playsinline
                            preload="metadata"
                          ></video>
                        `
                        : `
                          <img
                            class="style-five-card-image"
                            src="${image.src}"
                            alt="${image.alt || `Style 4 image ${index + 1}`}"
                            data-lightbox-image
                          />
                        `
                    }
                  </article>
                `,
              )
              .join("")}
          </div>
        </section>
      `;

const buildStyleMarkup = (block, images) => {
  if (images.length === 0) {
    return "";
  }

  if (block.type === "slider") {
    return buildSliderMarkup(block.id, images);
  }
  if (block.type === "editorial") {
    return buildEditorialMarkup(images);
  }
  if (block.type === "campaign") {
    return buildCampaignMarkup(images);
  }
  if (block.type === "layered") {
    return buildLayeredMarkup(images);
  }
  if (block.type === "style5") {
    return buildStyleFiveMarkup(images);
  }

  return "";
};

const bindSliderControls = (root) => {
  root.querySelectorAll("[data-slider-track]").forEach((carousel) => {
    const blockId = carousel.dataset.sliderTrack;
    const prevButton = root.querySelector(`[data-slider-prev="${blockId}"]`);
    const nextButton = root.querySelector(`[data-slider-next="${blockId}"]`);

    if (!prevButton || !nextButton) {
      return;
    }

    const getSlides = () => [...carousel.querySelectorAll(".slider-slide")];
    const getStep = () => {
      const slides = getSlides();
      if (!slides.length) {
        return 0;
      }

      const gap = Number.parseFloat(window.getComputedStyle(carousel).gap) || 0;
      return slides[0].getBoundingClientRect().width + gap;
    };

    const getMaxIndex = () => {
      const step = getStep();
      if (!step) {
        return 0;
      }

      const viewport = carousel.parentElement;
      return Math.max(
        0,
        Math.ceil((carousel.scrollWidth - viewport.clientWidth) / step),
      );
    };

    const updateTrackPosition = () => {
      const currentIndex = Number.parseInt(carousel.dataset.index || "0", 10);
      carousel.style.transform = `translateX(${-currentIndex * getStep()}px)`;
    };

    prevButton.onclick = () => {
      const currentIndex = Number.parseInt(carousel.dataset.index || "0", 10);
      carousel.dataset.index = String(Math.max(0, currentIndex - 1));
      updateTrackPosition();
    };

    nextButton.onclick = () => {
      const currentIndex = Number.parseInt(carousel.dataset.index || "0", 10);
      carousel.dataset.index = String(
        Math.min(getMaxIndex(), currentIndex + 1),
      );
      updateTrackPosition();
    };

    window.addEventListener("resize", updateTrackPosition);
  });
};

const renderPage = async () => {
  const layout = await readLayout();
  const markupParts = [];

  for (const block of layout) {
    const images = await readStoredImages(
      createWeddingBlockStorageKey(block.id),
    );
    const markup = buildStyleMarkup(block, images);

    if (markup) {
      markupParts.push(markup);
    }
  }

  weddingStyleStackRoot.innerHTML = markupParts.join("");
  weddingSection.hidden = markupParts.length === 0;
  bindSliderControls(weddingStyleStackRoot);
};

const lightbox = document.getElementById("image-lightbox");
const lightboxImage = document.getElementById("image-lightbox-image");
const lightboxCloseButton = document.getElementById("image-lightbox-close");

const openLightbox = (sourceImage) => {
  lightboxImage.src = sourceImage.src;
  lightboxImage.alt = sourceImage.alt || "";
  lightbox.classList.remove("is-closing");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  window.requestAnimationFrame(() => {
    lightbox.classList.add("is-open");
  });
};

const closeLightbox = () => {
  if (!lightbox.classList.contains("is-open")) {
    return;
  }

  lightbox.classList.add("is-closing");
  lightbox.classList.remove("is-open");
  window.setTimeout(() => {
    lightbox.classList.remove("is-closing");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
    document.body.classList.remove("lightbox-open");
  }, 500);
};

document.addEventListener("click", (event) => {
  const targetImage = event.target.closest("[data-lightbox-image]");

  if (targetImage) {
    openLightbox(targetImage);
    return;
  }

  if (
    event.target.closest("[data-lightbox-close]") ||
    event.target === lightboxCloseButton
  ) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }
});

siteUpdateChannel?.addEventListener("message", (event) => {
  if (event.data?.type === "site-updated") {
    renderPage().catch((error) => {
      console.error("Failed to refresh wedding content.", error);
    });
  }
});

window.addEventListener("focus", () => {
  renderPage().catch((error) => {
    console.error("Failed to refresh wedding content.", error);
  });
});

renderPage().catch((error) => {
  console.error("Failed to initialize wedding content.", error);
});
