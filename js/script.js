const imageDatabaseName = "rumboldMedia";
const imageStoreName = "collections";
const brandWorkStyleLayoutStorageKey = "rumboldBrandWorkStyleLayout";
const weddingWorkStyleLayoutStorageKey = "rumboldWeddingWorkStyleLayout";
const heroConfig = {
  storageKey: "rumboldHeroCarouselImages",
  carousel: document.getElementById("hero-carousel"),
  pagination: document.getElementById("hero-pagination"),
};
const styleDefinitions = {
  slider: {
    label: "Slider",
    legacyKey: "rumboldEcomCarouselImages",
  },
  editorial: {
    label: "Style 1",
    legacyKey: "rumboldEditorialGridImages",
  },
  campaign: {
    label: "Style 2",
    legacyKey: "rumboldCampaignGridImages",
  },
  layered: {
    label: "Style 3",
    legacyKey: "rumboldLayeredCollageImages",
  },
  style5: {
    label: "Style 4",
    legacyKey: "rumboldStyle5Images",
  },
};
const brandWorkSection = document.getElementById("brand-work-section");
const brandWorkStyleStackRoot = document.getElementById(
  "brand-work-style-stack-root",
);
const weddingWorkSection = document.getElementById("wedding-work-section");
const weddingWorkStyleStackRoot = document.getElementById(
  "wedding-work-style-stack-root",
);
const sectionVisibleCount = {
  brandWork: 3,
  weddingWork: 3,
};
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

    request.addEventListener("success", () => {
      resolve(request.result || null);
    });
    request.addEventListener("error", () => reject(request.error));
  });
};

const writeCollectionToDatabase = async (storageKey, images) => {
  const database = await openImageDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(imageStoreName, "readwrite");
    const store = transaction.objectStore(imageStoreName);
    const request = store.put({ name: storageKey, images });

    request.addEventListener("success", () => resolve());
    request.addEventListener("error", () => reject(request.error));
  });
};

const normalizeImages = (images) =>
  Array.isArray(images)
    ? images
        .filter(
          (image) =>
            image && typeof image.src === "string" && image.src.trim() !== "",
        )
        .map((image) => ({
          src: image.src,
          alt: image.alt || "",
          type:
            image.type === "video" || image.type === "image"
              ? image.type
              : "image",
        }))
    : [];

const migrateLocalStorageCollection = async (storageKey) => {
  const localValue = localStorage.getItem(storageKey);

  if (!localValue) {
    return;
  }

  const existingImages = normalizeImages(
    await readCollectionFromDatabase(storageKey),
  );

  if (existingImages.length > 0) {
    return;
  }

  try {
    const parsedValue = JSON.parse(localValue);
    const normalizedImages = normalizeImages(parsedValue);

    if (normalizedImages.length > 0) {
      await writeCollectionToDatabase(storageKey, normalizedImages);
    }
  } catch (error) {
    console.error(`Failed to migrate ${storageKey} from localStorage.`, error);
  }
};

const readStoredImages = async (storageKey) => {
  await migrateLocalStorageCollection(storageKey);
  return normalizeImages(await readCollectionFromDatabase(storageKey));
};

const createBrandWorkBlockStorageKey = (blockId) =>
  `rumboldBrandWorkStyleBlock:${blockId}`;
const createWeddingWorkBlockStorageKey = (blockId) =>
  `rumboldWeddingWorkStyleBlock:${blockId}`;
const readLayout = async (storageKey) => {
  const entry = await readCollectionEntryFromDatabase(storageKey);

  if (!entry) {
    return null;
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

const renderCarousel = ({ carousel, pagination }, images) => {
  if (images.length === 0) {
    carousel.innerHTML = "";
    if (pagination) {
      pagination.innerHTML = "";
    }
    return;
  }

  carousel.innerHTML = images
    .map(
      (image, index) => `
              <div class="hero-slide${index === 0 ? " is-active" : ""}">
                ${
                  image.type === "video"
                    ? `
                      <video
                        class="hero-image"
                        src="${image.src}"
                        aria-label="${image.alt || `Hero slide ${index + 1}`}"
                        autoplay
                        muted
                        loop
                        playsinline
                        preload="metadata"
                      ></video>
                    `
                    : `
                      <img
                        class="hero-image"
                        src="${image.src}"
                        alt="${image.alt || `Hero slide ${index + 1}`}"
                      />
                    `
                }
              </div>
            `,
    )
    .join("");

  pagination.innerHTML = images
    .map(
      (_, index) =>
        `<span class="hero-dot${index === 0 ? " is-active" : ""}" aria-hidden="true"></span>`,
    )
    .join("");

  if (images.length <= 1) {
    return;
  }

  const slides = [...carousel.querySelectorAll(".hero-slide")];
  const dots = [...pagination.querySelectorAll(".hero-dot")];
  let activeIndex = 0;

  window.setInterval(() => {
    slides[activeIndex].classList.remove("is-active");
    dots[activeIndex].classList.remove("is-active");
    activeIndex = (activeIndex + 1) % slides.length;
    slides[activeIndex].classList.add("is-active");
    dots[activeIndex].classList.add("is-active");
  }, 4000);
};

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

  let sectionMarkup = "";

  if (block.type === "slider") {
    sectionMarkup = buildSliderMarkup(block.id, images);
  }
  if (block.type === "editorial") {
    sectionMarkup = buildEditorialMarkup(images);
  }
  if (block.type === "campaign") {
    sectionMarkup = buildCampaignMarkup(images);
  }
  if (block.type === "layered") {
    sectionMarkup = buildLayeredMarkup(images);
  }
  if (block.type === "style5") {
    sectionMarkup = buildStyleFiveMarkup(images);
  }

  return sectionMarkup
    ? `<div class="section-style-block">${sectionMarkup}</div>`
    : "";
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

const renderSectionStack = (section, stackRoot, markupParts, sectionKey) => {
  const visibleCount = Math.min(
    sectionVisibleCount[sectionKey] || 3,
    markupParts.length,
  );
  const visibleMarkup = markupParts.slice(0, visibleCount);

  stackRoot.innerHTML = visibleMarkup.join("");

  section.querySelector("[data-see-more-button]")?.remove();

  if (markupParts.length > 3) {
    if (visibleCount < markupParts.length) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "section-see-more";
      button.setAttribute("data-see-more-button", "");
      button.textContent = "See More";
      button.onclick = () => {
        sectionVisibleCount[sectionKey] = Math.min(
          markupParts.length,
          visibleCount + 3,
        );
        renderSectionStack(section, stackRoot, markupParts, sectionKey);
        bindSliderControls(stackRoot);
      };
      section.appendChild(button);
    } else {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "section-see-more";
      button.setAttribute("data-see-more-button", "");
      button.textContent = "See Less";
      button.onclick = () => {
        sectionVisibleCount[sectionKey] = 3;
        renderSectionStack(section, stackRoot, markupParts, sectionKey);
        bindSliderControls(stackRoot);
      };
      section.appendChild(button);
    }
  }
};

const renderPage = async () => {
  const heroImages = await readStoredImages(heroConfig.storageKey);
  renderCarousel(heroConfig, heroImages);

  const brandWorkLayout = (await readLayout(brandWorkStyleLayoutStorageKey)) || [];
  const brandWorkMarkupParts = [];

  for (const block of brandWorkLayout) {
    const images = await readStoredImages(
      createBrandWorkBlockStorageKey(block.id),
    );
    const markup = buildStyleMarkup(block, images);

    if (markup) {
      brandWorkMarkupParts.push(markup);
    }
  }

  renderSectionStack(
    brandWorkSection,
    brandWorkStyleStackRoot,
    brandWorkMarkupParts,
    "brandWork",
  );
  brandWorkSection.hidden = brandWorkMarkupParts.length === 0;
  bindSliderControls(brandWorkStyleStackRoot);

  const weddingWorkLayout =
    (await readLayout(weddingWorkStyleLayoutStorageKey)) || [];
  const weddingWorkMarkupParts = [];

  for (const block of weddingWorkLayout) {
    const images = await readStoredImages(
      createWeddingWorkBlockStorageKey(block.id),
    );
    const markup = buildStyleMarkup(block, images);

    if (markup) {
      weddingWorkMarkupParts.push(markup);
    }
  }

  renderSectionStack(
    weddingWorkSection,
    weddingWorkStyleStackRoot,
    weddingWorkMarkupParts,
    "weddingWork",
  );
  weddingWorkSection.hidden = weddingWorkMarkupParts.length === 0;
  bindSliderControls(weddingWorkStyleStackRoot);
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
      console.error("Failed to refresh gallery content.", error);
    });
  }
});

window.addEventListener("focus", () => {
  renderPage().catch((error) => {
    console.error("Failed to refresh gallery content.", error);
  });
});

renderPage().catch((error) => {
  console.error("Failed to initialize gallery content.", error);
});
