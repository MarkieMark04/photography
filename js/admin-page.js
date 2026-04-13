const imageDatabaseName = "rumboldMedia";
const imageStoreName = "collections";
const adminSessionKey = "rumboldAdminSession";
const styleLayoutStorageKey = "rumboldStyleLayout";
const brandWorkStyleLayoutStorageKey = "rumboldBrandWorkStyleLayout";
const weddingWorkStyleLayoutStorageKey = "rumboldWeddingWorkStyleLayout";
const weddingStyleLayoutStorageKey = "rumboldWeddingStyleLayout";
const tabs = document.querySelectorAll(".admin-tab");
const panels = document.querySelectorAll(".admin-panel");
const adminLogoutButton = document.getElementById("admin-logout-button");

try {
  if (!localStorage.getItem(adminSessionKey)) {
    window.location.replace("./login.html");
  }
} catch (error) {
  window.location.replace("./login.html");
}

adminLogoutButton?.addEventListener("click", () => {
  try {
    localStorage.removeItem(adminSessionKey);
  } catch (error) {
    // Ignore storage access errors and continue redirecting home.
  }

  window.location.href = "../index.html";
});

const siteUpdateChannel =
  typeof BroadcastChannel === "function"
    ? new BroadcastChannel("rumbold-site-updates")
    : null;

const heroConfig = {
  list: document.getElementById("carousel-image-list"),
  input: document.getElementById("carousel-image-input"),
  storageKey: "rumboldHeroCarouselImages",
  cropRatio: "2 / 1",
  cropWidth: "640px",
  exportWidth: 1600,
  exportHeight: 800,
  addLabel: "Add another hero carousel media item",
  removeLabel: "Remove last hero carousel media item",
  replaceLabel: "Replace hero carousel media item",
};

const styleDefinitions = {
  slider: {
    label: "Slider",
    legacyKey: "rumboldEcomCarouselImages",
    cropRatio: "3 / 4",
    cropWidth: "360px",
    exportWidth: 900,
    exportHeight: 1200,
    addLabel: "Add another slider image",
    removeLabel: "Remove last slider image",
    replaceLabel: "Replace slider image",
  },
  editorial: {
    label: "Style 1",
    legacyKey: "rumboldEditorialGridImages",
    maxImages: 9,
    cropRatio: "4 / 5",
    cropWidth: "420px",
    exportWidth: 1200,
    exportHeight: 1500,
    addLabel: "Add another Style 1 image",
    removeLabel: "Remove last Style 1 image",
    replaceLabel: "Replace Style 1 image",
  },
  campaign: {
    label: "Style 2",
    legacyKey: "rumboldCampaignGridImages",
    maxImages: 9,
    cropRatio: "4 / 5",
    cropWidth: "420px",
    exportWidth: 1200,
    exportHeight: 1500,
    addLabel: "Add another Style 2 image",
    removeLabel: "Remove last Style 2 image",
    replaceLabel: "Replace Style 2 image",
  },
  layered: {
    label: "Style 3",
    legacyKey: "rumboldLayeredCollageImages",
    maxImages: 11,
    cropRatio: "4 / 5",
    cropWidth: "420px",
    exportWidth: 1200,
    exportHeight: 1500,
    addLabel: "Add another Style 3 image",
    removeLabel: "Remove last Style 3 image",
    replaceLabel: "Replace Style 3 image",
  },
  style5: {
    label: "Style 4",
    legacyKey: "rumboldStyle5Images",
    maxImages: 3,
    cropRatio: "4 / 5",
    cropWidth: "420px",
    exportWidth: 1200,
    exportHeight: 1500,
    addLabel: "Add another Style 4 image",
    removeLabel: "Remove last Style 4 image",
    replaceLabel: "Replace Style 4 image",
  },
};

const builders = {
  style: {
    collection: "style",
    layoutStorageKey: styleLayoutStorageKey,
    layoutList: document.getElementById("style-block-list"),
    select: document.getElementById("style-block-select"),
    addButton: document.getElementById("add-style-block-button"),
    input: document.getElementById("style-block-image-input"),
  },
  brandWork: {
    collection: "brandWork",
    layoutStorageKey: brandWorkStyleLayoutStorageKey,
    layoutList: document.getElementById("brand-work-style-block-list"),
    select: document.getElementById("brand-work-style-block-select"),
    addButton: document.getElementById("add-brand-work-style-block-button"),
    input: document.getElementById("brand-work-style-block-image-input"),
  },
  weddingWork: {
    collection: "weddingWork",
    layoutStorageKey: weddingWorkStyleLayoutStorageKey,
    layoutList: document.getElementById("wedding-work-style-block-list"),
    select: document.getElementById("wedding-work-style-block-select"),
    addButton: document.getElementById("add-wedding-work-style-block-button"),
    input: document.getElementById("wedding-work-style-block-image-input"),
  },
  wedding: {
    collection: "wedding",
    layoutStorageKey: weddingStyleLayoutStorageKey,
    layoutList: document.getElementById("wedding-style-block-list"),
    select: document.getElementById("wedding-style-block-select"),
    addButton: document.getElementById("add-wedding-style-block-button"),
    input: document.getElementById("wedding-style-block-image-input"),
  },
};

const carouselModal = document.getElementById("carousel-reposition-modal");
const carouselCropStage = document.getElementById("carousel-crop-stage");
const carouselCropImage = document.getElementById("carousel-crop-image");
const carouselCancelButton = document.getElementById("carousel-cancel-button");
const carouselSaveButton = document.getElementById("carousel-save-button");
const carouselSaveButtonLabel = carouselSaveButton?.querySelector(
  ".admin-modal-button-label",
);
const styleRemoveModal = document.getElementById("style-remove-modal");
const styleRemoveCancelButton = document.getElementById(
  "style-remove-cancel-button",
);
const styleRemoveConfirmButton = document.getElementById(
  "style-remove-confirm-button",
);
const uploadIndicator = document.getElementById("admin-upload-indicator");
const uploadIndicatorText = document.getElementById("admin-upload-indicator-text");

const cropState = {
  fileName: "",
  naturalWidth: 0,
  naturalHeight: 0,
  renderedWidth: 0,
  renderedHeight: 0,
  offsetX: 0,
  offsetY: 0,
  dragging: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  startOffsetX: 0,
  startOffsetY: 0,
};

const state = {
  heroImages: [],
  styleLayout: [],
  styleImagesByBlock: {},
  brandWorkLayout: [],
  brandWorkImagesByBlock: {},
  weddingWorkLayout: [],
  weddingWorkImagesByBlock: {},
  weddingLayout: [],
  weddingImagesByBlock: {},
};

let activeTarget = { scope: "hero" };
let pendingReplaceIndex = null;
let pendingRemoveTarget = null;
let pendingScrollTarget = null;
let cropModalCloseTimeout = null;
let pendingUploadQueue = [];
let dragState = null;

const showUploadIndicator = (message = "Processing upload...") => {
  if (uploadIndicatorText) {
    uploadIndicatorText.textContent = message;
  }

  uploadIndicator?.removeAttribute("hidden");
};

const hideUploadIndicator = () => {
  uploadIndicator?.setAttribute("hidden", "");
};

const notifySiteUpdate = () => {
  siteUpdateChannel?.postMessage({ type: "site-updated", time: Date.now() });
};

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

const normalizeImages = (images) =>
  Array.isArray(images)
    ? images.filter(
        (image) =>
          image &&
          typeof image.src === "string" &&
          image.src.trim() !== "",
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

const deleteCollectionFromDatabase = async (storageKey) => {
  const database = await openImageDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(imageStoreName, "readwrite");
    const store = transaction.objectStore(imageStoreName);
    const request = store.delete(storageKey);

    request.addEventListener("success", () => resolve());
    request.addEventListener("error", () => reject(request.error));
  });
};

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

const createBlockStorageKey = (collection, blockId) =>
  collection === "brandWork"
    ? `rumboldBrandWorkStyleBlock:${blockId}`
    : collection === "weddingWork"
    ? `rumboldWeddingWorkStyleBlock:${blockId}`
    : collection === "wedding"
    ? `rumboldWeddingStyleBlock:${blockId}`
    : `rumboldStyleBlock:${blockId}`;

const getStyleDefinition = (type) => styleDefinitions[type];
const createBlockId = (type) =>
  `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const getLayoutStateKey = (collection) =>
  collection === "brandWork"
    ? "brandWorkLayout"
    : collection === "weddingWork"
    ? "weddingWorkLayout"
    : collection === "wedding"
    ? "weddingLayout"
    : "styleLayout";
const getImagesStateKey = (collection) =>
  collection === "brandWork"
    ? "brandWorkImagesByBlock"
    : collection === "weddingWork"
    ? "weddingWorkImagesByBlock"
    : collection === "wedding"
    ? "weddingImagesByBlock"
    : "styleImagesByBlock";

const getBuilderLayout = (collection) => state[getLayoutStateKey(collection)];
const setBuilderLayout = (collection, layout) => {
  state[getLayoutStateKey(collection)] = layout;
};
const getBuilderImagesMap = (collection) => state[getImagesStateKey(collection)];

const getActiveConfig = () => {
  if (activeTarget.scope === "hero") {
    return heroConfig;
  }

  return getStyleDefinition(activeTarget.type);
};

const getActiveImages = () => {
  if (activeTarget.scope === "hero") {
    return state.heroImages;
  }

  return getBuilderImagesMap(activeTarget.collection)[activeTarget.blockId] || [];
};

const setActiveImages = (images) => {
  if (activeTarget.scope === "hero") {
    state.heroImages = normalizeImages(images);
    return;
  }

  getBuilderImagesMap(activeTarget.collection)[activeTarget.blockId] =
    normalizeImages(images);
};

const saveActiveImages = async () => {
  const normalizedImages = normalizeImages(
    getActiveImages().map((image) => ({
      src: image.src,
      alt: image.alt,
      type: image.type,
    })),
  );

  if (activeTarget.scope === "hero") {
    await writeCollectionToDatabase(heroConfig.storageKey, normalizedImages);
    return;
  }

  await writeCollectionToDatabase(
    createBlockStorageKey(activeTarget.collection, activeTarget.blockId),
    normalizedImages,
  );
};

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
      getStyleDefinition(item.type),
  );
};

const saveLayout = async (collection) => {
  const builder = builders[collection];
  await writeCollectionToDatabase(
    builder.layoutStorageKey,
    getBuilderLayout(collection),
  );
};

const migrateLegacyStyleBlocks = async () => {
  const existingLayout = await readLayout(styleLayoutStorageKey);

  if (existingLayout !== null) {
    return existingLayout;
  }

  const migratedLayout = [];

  for (const [type, definition] of Object.entries(styleDefinitions)) {
    const legacyImages = await readStoredImages(definition.legacyKey);

    if (legacyImages.length === 0) {
      continue;
    }

    const blockId = createBlockId(type);
    migratedLayout.push({ id: blockId, type });
    await writeCollectionToDatabase(
      createBlockStorageKey("style", blockId),
      legacyImages,
    );
  }

  if (migratedLayout.length > 0) {
    await writeCollectionToDatabase(styleLayoutStorageKey, migratedLayout);
  }

  return migratedLayout;
};

const openCropModal = () => {
  const activeConfig = getActiveConfig();
  window.clearTimeout(cropModalCloseTimeout);
  document.body.style.setProperty("--admin-slider-ratio", activeConfig.cropRatio);
  document.body.style.setProperty("--admin-crop-width", activeConfig.cropWidth);
  carouselModal.classList.remove("is-closing");
  carouselSaveButton.disabled = false;
  carouselSaveButton.classList.remove("is-saving", "is-saved");
  if (carouselSaveButtonLabel) {
    carouselSaveButtonLabel.textContent = "Save Image";
  }
  carouselModal.classList.add("is-open");
  document.body.style.overflow = "hidden";
};

const closeCropModal = () => {
  carouselModal.classList.remove("is-open");
  carouselModal.classList.add("is-closing");
  document.body.style.overflow = "";
  carouselCropStage.classList.remove("is-dragging");
  cropState.dragging = false;
  cropState.pointerId = null;
  pendingReplaceIndex = null;
  window.clearTimeout(cropModalCloseTimeout);
  cropModalCloseTimeout = window.setTimeout(() => {
    carouselModal.classList.remove("is-closing");
    carouselCropImage.removeAttribute("src");
  }, 340);
};

const openRemoveStyleModal = (target) => {
  pendingRemoveTarget = target;
  styleRemoveModal.classList.add("is-open");
  document.body.style.overflow = "hidden";
};

const closeRemoveStyleModal = () => {
  styleRemoveModal.classList.remove("is-open");
  document.body.style.overflow = "";
  pendingRemoveTarget = null;
};

const clampCropOffsets = () => {
  const minOffsetX = Math.min(
    0,
    carouselCropStage.clientWidth - cropState.renderedWidth,
  );
  const minOffsetY = Math.min(
    0,
    carouselCropStage.clientHeight - cropState.renderedHeight,
  );

  cropState.offsetX = Math.min(0, Math.max(minOffsetX, cropState.offsetX));
  cropState.offsetY = Math.min(0, Math.max(minOffsetY, cropState.offsetY));
};

const applyCropImagePosition = () => {
  carouselCropImage.style.width = `${cropState.renderedWidth}px`;
  carouselCropImage.style.height = `${cropState.renderedHeight}px`;
  carouselCropImage.style.transform = `translate(${cropState.offsetX}px, ${cropState.offsetY}px)`;
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });

const readBlobAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(blob);
  });

const getMediaType = (file) =>
  typeof file?.type === "string" && file.type.startsWith("video/")
    ? "video"
    : "image";

const getSupportedWebmMimeType = () => {
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];

  return (
    candidates.find((type) => MediaRecorder.isTypeSupported(type)) ||
    "video/webm"
  );
};

const convertVideoToWebm = (file) =>
  new Promise((resolve, reject) => {
    if (
      typeof MediaRecorder === "undefined" ||
      typeof HTMLCanvasElement.prototype.captureStream !== "function"
    ) {
      reject(new Error("This browser does not support in-browser video conversion."));
      return;
    }

    const video = document.createElement("video");
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const sourceUrl = URL.createObjectURL(file);
    const mimeType = getSupportedWebmMimeType();
    const cleanupCallbacks = [];
    let animationFrameId = 0;
    let stream = null;
    let recorder = null;
    let finished = false;

    const cleanup = () => {
      window.cancelAnimationFrame(animationFrameId);
      cleanupCallbacks.forEach((callback) => callback());
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (video.src) {
        video.pause();
        video.removeAttribute("src");
      }
      URL.revokeObjectURL(sourceUrl);
    };

    const fail = (error) => {
      if (finished) {
        return;
      }

      finished = true;
      cleanup();
      reject(error);
    };

    const succeed = async (blob) => {
      if (finished) {
        return;
      }

      finished = true;
      cleanup();
      resolve(await readBlobAsDataUrl(blob));
    };

    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.src = sourceUrl;

    cleanupCallbacks.push(() => {
      video.onloadedmetadata = null;
      video.onerror = null;
      video.onended = null;
      video.onpause = null;
    });

    video.onerror = () => {
      fail(new Error("The uploaded video could not be read."));
    };

    video.onloadedmetadata = async () => {
      if (!context || !video.videoWidth || !video.videoHeight) {
        fail(new Error("The uploaded video could not be processed."));
        return;
      }

      const maxWidth = 1280;
      const scale = Math.min(1, maxWidth / video.videoWidth);
      canvas.width = Math.max(2, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(2, Math.round(video.videoHeight * scale));
      stream = canvas.captureStream(24);

      try {
        recorder = new MediaRecorder(stream, {
          mimeType,
          videoBitsPerSecond: 2_500_000,
        });
      } catch (error) {
        fail(error);
        return;
      }

      const chunks = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onerror = (event) => {
        fail(event.error || new Error("Video conversion failed."));
      };

      recorder.onstop = async () => {
        if (!chunks.length) {
          fail(new Error("Converted video output was empty."));
          return;
        }

        await succeed(new Blob(chunks, { type: mimeType }));
      };

      const drawFrame = () => {
        if (video.paused || video.ended) {
          return;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        animationFrameId = window.requestAnimationFrame(drawFrame);
      };

      video.onended = () => {
        if (recorder?.state === "recording") {
          recorder.stop();
        }
      };

      try {
        recorder.start(250);
        await video.play();
        drawFrame();
      } catch (error) {
        fail(error);
      }
    };
  });

const clearInputValues = () => {
  heroConfig.input.value = "";
  builders.style.input.value = "";
  builders.brandWork.input.value = "";
  builders.weddingWork.input.value = "";
  builders.wedding.input.value = "";
};

const loadCropPreview = (src, fileName) => {
  const image = new Image();
  image.addEventListener("load", () => {
    cropState.fileName = fileName;
    cropState.naturalWidth = image.naturalWidth;
    cropState.naturalHeight = image.naturalHeight;
    carouselCropImage.src = src;
    openCropModal();

    window.requestAnimationFrame(() => {
      const stageWidth = carouselCropStage.clientWidth;
      const stageHeight = carouselCropStage.clientHeight;
      const scale = Math.max(
        stageWidth / image.naturalWidth,
        stageHeight / image.naturalHeight,
      );

      cropState.renderedWidth = image.naturalWidth * scale;
      cropState.renderedHeight = image.naturalHeight * scale;
      cropState.offsetX = (stageWidth - cropState.renderedWidth) / 2;
      cropState.offsetY = (stageHeight - cropState.renderedHeight) / 2;

      clampCropOffsets();
      applyCropImagePosition();
      hideUploadIndicator();
    });
  });
  image.src = src;
};

const startQueuedUpload = async (queue, target) => {
  pendingUploadQueue = queue;
  activeTarget = target;

  const nextUpload = pendingUploadQueue.shift();

  if (!nextUpload) {
    pendingReplaceIndex = null;
    hideUploadIndicator();
    return;
  }

  if (nextUpload.mediaType === "video") {
    showUploadIndicator("Uploading video...");
    const activeImages = getActiveImages();
    let convertedVideoSrc;

    try {
      showUploadIndicator("Converting video...");
      convertedVideoSrc = await convertVideoToWebm(nextUpload.file);
    } catch (error) {
      console.error("Failed to convert uploaded video to WebM.", error);
      hideUploadIndicator();
      window.alert(
        "That video could not be converted in the browser. Try a shorter or lighter file.",
      );
      pendingUploadQueue = [];
      pendingReplaceIndex = null;
      clearInputValues();
      return;
    }

    showUploadIndicator("Saving video...");
    const nextMedia = {
      src: convertedVideoSrc,
      alt:
        nextUpload.file.name ||
        `${getActiveConfig().replaceLabel} ${activeImages.length + 1}`,
      type: "video",
    };

    if (
      nextUpload.replaceIndex !== null &&
      nextUpload.replaceIndex >= 0 &&
      nextUpload.replaceIndex < activeImages.length
    ) {
      setActiveImages(
        activeImages.map((image, index) =>
          index === nextUpload.replaceIndex ? nextMedia : image,
        ),
      );
    } else {
      setActiveImages([...activeImages, nextMedia]);
      pendingScrollTarget =
        target.scope === "hero"
          ? { scope: "hero" }
          : {
              scope: "block",
              collection: target.collection,
              blockId: target.blockId,
            };
    }

    await saveActiveImages();
    notifySiteUpdate();
    renderAdmin();
    hideUploadIndicator();

    if (pendingUploadQueue.length > 0) {
      await startQueuedUpload(pendingUploadQueue, target);
      return;
    }

    pendingReplaceIndex = null;
    clearInputValues();
    return;
  }

  showUploadIndicator("Preparing image...");
  pendingReplaceIndex = nextUpload.replaceIndex;
  const imageSrc = await readFileAsDataUrl(nextUpload.file);
  loadCropPreview(nextUpload.src || imageSrc, nextUpload.file.name || "Image");
};

const exportCroppedImage = () => {
  const stageWidth = carouselCropStage.clientWidth;
  const stageHeight = carouselCropStage.clientHeight;
  const scaleX = cropState.naturalWidth / cropState.renderedWidth;
  const scaleY = cropState.naturalHeight / cropState.renderedHeight;
  const sourceX = Math.max(0, -cropState.offsetX * scaleX);
  const sourceY = Math.max(0, -cropState.offsetY * scaleY);
  const sourceWidth = Math.min(cropState.naturalWidth, stageWidth * scaleX);
  const sourceHeight = Math.min(cropState.naturalHeight, stageHeight * scaleY);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const activeConfig = getActiveConfig();

  canvas.width = activeConfig.exportWidth;
  canvas.height = activeConfig.exportHeight;

  context.drawImage(
    carouselCropImage,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  return canvas.toDataURL("image/webp", 0.9);
};

const renderHeroBuilder = () => {
  const previewMarkup = state.heroImages.length
    ? state.heroImages
        .map(
          (image, index) => `
            <article class="admin-carousel-item" data-image-index="${index}">
              ${
                image.type === "video"
                  ? `
                    <button
                      class="admin-carousel-thumb admin-carousel-thumb-button"
                      type="button"
                      data-edit-hero-image="${index}"
                      aria-label="${heroConfig.replaceLabel} ${index + 1}"
                    >
                      <video
                        class="admin-carousel-thumb admin-carousel-thumb-media"
                        src="${image.src}"
                        autoplay
                        loop
                        muted
                        playsinline
                        preload="metadata"
                        aria-hidden="true"
                      ></video>
                      <span class="admin-carousel-thumb-badge">Video</span>
                    </button>
                  `
                  : `
                    <img
                      class="admin-carousel-thumb"
                      src="${image.src}"
                      alt="${image.alt || `Hero image ${index + 1}`}"
                      data-edit-hero-image="${index}"
                      tabindex="0"
                      role="button"
                      aria-label="${heroConfig.replaceLabel} ${index + 1}"
                    />
                  `
              }
            </article>
          `,
        )
        .join("")
    : '<div class="admin-carousel-empty">No images</div>';

  heroConfig.list.innerHTML = `
    <div class="admin-carousel-thumbs">${previewMarkup}</div>
    <button
      class="admin-carousel-control admin-upload-button"
      type="button"
      data-add-hero-image
      aria-label="${heroConfig.addLabel}"
    >
      +
    </button>
    <button
      class="admin-carousel-control"
      type="button"
      data-remove-hero-image
      aria-label="${heroConfig.removeLabel}"
      ${state.heroImages.length === 0 ? "hidden" : ""}
    >
      X
    </button>
  `;
};

const renderBuilderBlocks = (collection) => {
  const builder = builders[collection];
  const layout = getBuilderLayout(collection);
  const imagesByBlock = getBuilderImagesMap(collection);

  if (layout.length === 0) {
    builder.layoutList.innerHTML =
      '<div class="admin-carousel-empty admin-style-empty">No styles added</div>';
    return;
  }

  builder.layoutList.innerHTML = layout
    .map((block) => {
      const definition = getStyleDefinition(block.type);
      const images = imagesByBlock[block.id] || [];
      const isAtLimit =
        typeof definition.maxImages === "number" &&
        images.length >= definition.maxImages;
      const capNote =
        typeof definition.maxImages === "number"
          ? `<p class="admin-style-cap-note">Max ${definition.maxImages} images.</p>`
          : `<p class="admin-style-cap-note">No image cap.</p>`;
      const limitMessage = isAtLimit
        ? `<p class="admin-style-limit-error">Max ${definition.maxImages} images reached.</p>`
        : "";
      const previewMarkup = images.length
        ? images
            .map(
              (image, index) => `
                <article class="admin-carousel-item" data-image-index="${index}">
                  ${
                    image.type === "video"
                      ? `
                        <button
                          class="admin-carousel-thumb admin-carousel-thumb-button"
                          type="button"
                          data-edit-block-image="${block.id}"
                          data-block-collection="${collection}"
                          data-edit-index="${index}"
                          aria-label="${definition.replaceLabel} ${index + 1}"
                        >
                          <video
                            class="admin-carousel-thumb admin-carousel-thumb-media"
                            src="${image.src}"
                            autoplay
                            loop
                            muted
                            playsinline
                            preload="metadata"
                            aria-hidden="true"
                          ></video>
                          <span class="admin-carousel-thumb-badge">Video</span>
                        </button>
                      `
                      : `
                        <img
                          class="admin-carousel-thumb"
                          src="${image.src}"
                          alt="${image.alt || `${definition.label} image ${index + 1}`}"
                          data-edit-block-image="${block.id}"
                          data-block-collection="${collection}"
                          data-edit-index="${index}"
                          tabindex="0"
                          role="button"
                          aria-label="${definition.replaceLabel} ${index + 1}"
                        />
                      `
                  }
                </article>
              `,
            )
            .join("")
        : '<div class="admin-carousel-empty">No images</div>';

      return `
        <section
          class="admin-carousel-builder admin-style-block"
          data-style-block-id="${block.id}"
          data-style-collection="${collection}"
          draggable="true"
        >
          <div class="admin-style-block-header">
            <div>
              <div class="admin-style-title-row">
                <span class="admin-style-drag-handle" aria-hidden="true">⋮⋮</span>
                <h2>${definition.label}</h2>
              </div>
              <p>Add images for ${definition.label}</p>
              <p class="admin-style-upload-note">Upload one or multiple images at a time.</p>
              ${capNote}
            </div>
            <button
              class="admin-style-remove"
              type="button"
              data-remove-style-block="${block.id}"
              data-style-collection="${collection}"
              aria-label="Remove ${definition.label} section"
            >
              Remove Style
            </button>
          </div>
          <div class="admin-carousel-list">
            <div class="admin-carousel-thumbs">${previewMarkup}</div>
            <button
              class="admin-carousel-control admin-upload-button"
              type="button"
              data-add-block-image="${block.id}"
              data-block-collection="${collection}"
              aria-label="${definition.addLabel}"
              ${isAtLimit ? "disabled" : ""}
            >
              +
            </button>
            <button
              class="admin-carousel-control"
              type="button"
              data-remove-block-image="${block.id}"
              data-block-collection="${collection}"
              aria-label="${definition.removeLabel}"
              ${images.length === 0 ? "hidden" : ""}
            >
              X
            </button>
          </div>
          ${limitMessage}
        </section>
      `;
    })
    .join("");
};

const bindHeroControls = () => {
  document.querySelector("[data-add-hero-image]")?.addEventListener("click", () => {
    activeTarget = { scope: "hero" };
    pendingReplaceIndex = null;
    heroConfig.input.multiple = true;
    heroConfig.input.click();
  });

  document
    .querySelector("[data-remove-hero-image]")
    ?.addEventListener("click", async () => {
      if (state.heroImages.length === 0) {
        return;
      }

      state.heroImages = state.heroImages.slice(0, -1);
      activeTarget = { scope: "hero" };
      await saveActiveImages();
      notifySiteUpdate();
      renderAdmin();
    });

  document.querySelectorAll("[data-edit-hero-image]").forEach((image) => {
    const openReplacePicker = () => {
      activeTarget = { scope: "hero" };
      pendingReplaceIndex = Number(image.dataset.editHeroImage);
      heroConfig.input.multiple = false;
      heroConfig.input.click();
    };

    image.addEventListener("click", openReplacePicker);
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openReplacePicker();
      }
    });
  });
};

const bindBuilderControls = (collection) => {
  const builder = builders[collection];
  const layout = getBuilderLayout(collection);
  const imagesByBlock = getBuilderImagesMap(collection);

  builder.layoutList.querySelectorAll(".admin-style-block").forEach((blockElement) => {
    if (blockElement.dataset.styleCollection !== collection) {
      return;
    }

    blockElement.addEventListener("dragstart", (event) => {
      dragState = {
        collection,
        blockId: blockElement.dataset.styleBlockId,
      };
      blockElement.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", blockElement.dataset.styleBlockId);
    });

    blockElement.addEventListener("dragend", () => {
      dragState = null;
      builder.layoutList
        .querySelectorAll(".admin-style-block")
        .forEach((element) => element.classList.remove("is-dragging", "is-drag-over"));
    });

    blockElement.addEventListener("dragover", (event) => {
      if (!dragState || dragState.collection !== collection) {
        return;
      }

      event.preventDefault();

      if (dragState.blockId !== blockElement.dataset.styleBlockId) {
        blockElement.classList.add("is-drag-over");
      }
    });

    blockElement.addEventListener("dragleave", () => {
      blockElement.classList.remove("is-drag-over");
    });

    blockElement.addEventListener("drop", async (event) => {
      if (!dragState || dragState.collection !== collection) {
        return;
      }

      event.preventDefault();
      blockElement.classList.remove("is-drag-over");

      const sourceId = dragState.blockId;
      const targetId = blockElement.dataset.styleBlockId;

      if (!sourceId || !targetId || sourceId === targetId) {
        return;
      }

      const currentLayout = [...getBuilderLayout(collection)];
      const sourceIndex = currentLayout.findIndex((item) => item.id === sourceId);
      const targetIndex = currentLayout.findIndex((item) => item.id === targetId);

      if (sourceIndex < 0 || targetIndex < 0) {
        return;
      }

      const [movedBlock] = currentLayout.splice(sourceIndex, 1);
      currentLayout.splice(targetIndex, 0, movedBlock);
      setBuilderLayout(collection, currentLayout);
      await saveLayout(collection);
      notifySiteUpdate();
      renderAdmin();
    });
  });

  document.querySelectorAll("[data-add-block-image]").forEach((button) => {
    if (button.dataset.blockCollection !== collection) {
      return;
    }

    button.addEventListener("click", () => {
      const blockId = button.dataset.addBlockImage;
      const block = layout.find((item) => item.id === blockId);

      if (!block) {
        return;
      }

      const definition = getStyleDefinition(block.type);
      const images = imagesByBlock[blockId] || [];

      if (
        typeof definition.maxImages === "number" &&
        images.length >= definition.maxImages
      ) {
        return;
      }

      activeTarget = { scope: "block", collection, blockId, type: block.type };
      pendingReplaceIndex = null;
      const remainingSlots =
        typeof definition.maxImages === "number"
          ? Math.max(0, definition.maxImages - images.length)
          : 99;
      builder.input.multiple = remainingSlots > 1;
      builder.input.click();
    });
  });

  document.querySelectorAll("[data-edit-block-image]").forEach((image) => {
    if (image.dataset.blockCollection !== collection) {
      return;
    }

    const openReplacePicker = () => {
      const blockId = image.dataset.editBlockImage;
      const block = layout.find((item) => item.id === blockId);

      if (!block) {
        return;
      }

      activeTarget = { scope: "block", collection, blockId, type: block.type };
      pendingReplaceIndex = Number(image.dataset.editIndex);
      builder.input.multiple = false;
      builder.input.click();
    };

    image.addEventListener("click", openReplacePicker);
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openReplacePicker();
      }
    });
  });

  document.querySelectorAll("[data-remove-block-image]").forEach((button) => {
    if (button.dataset.blockCollection !== collection) {
      return;
    }

    button.addEventListener("click", async () => {
      const blockId = button.dataset.removeBlockImage;
      const block = layout.find((item) => item.id === blockId);

      if (!block) {
        return;
      }

      const images = imagesByBlock[blockId] || [];

      if (images.length === 0) {
        return;
      }

      activeTarget = { scope: "block", collection, blockId, type: block.type };
      setActiveImages(images.slice(0, -1));
      await saveActiveImages();
      notifySiteUpdate();
      renderAdmin();
    });
  });

  document.querySelectorAll("[data-remove-style-block]").forEach((button) => {
    if (button.dataset.styleCollection !== collection) {
      return;
    }

    button.addEventListener("click", () => {
      openRemoveStyleModal({
        collection,
        blockId: button.dataset.removeStyleBlock,
      });
    });
  });
};

const renderAdmin = () => {
  renderHeroBuilder();
  renderBuilderBlocks("style");
  renderBuilderBlocks("brandWork");
  renderBuilderBlocks("weddingWork");
  renderBuilderBlocks("wedding");
  bindHeroControls();
  bindBuilderControls("style");
  bindBuilderControls("brandWork");
  bindBuilderControls("weddingWork");
  bindBuilderControls("wedding");

  if (pendingScrollTarget) {
    const thumbs =
      pendingScrollTarget.scope === "hero"
        ? heroConfig.list.querySelector(".admin-carousel-thumbs")
        : builders[pendingScrollTarget.collection].layoutList.querySelector(
            `[data-style-block-id="${pendingScrollTarget.blockId}"] .admin-carousel-thumbs`,
          );

    if (thumbs) {
      thumbs.scrollTo({ left: thumbs.scrollWidth, behavior: "smooth" });
    }

    pendingScrollTarget = null;
  }
};

carouselCropStage.addEventListener("pointerdown", (event) => {
  if (!carouselCropImage.getAttribute("src")) {
    return;
  }

  cropState.dragging = true;
  cropState.pointerId = event.pointerId;
  cropState.startX = event.clientX;
  cropState.startY = event.clientY;
  cropState.startOffsetX = cropState.offsetX;
  cropState.startOffsetY = cropState.offsetY;
  carouselCropStage.classList.add("is-dragging");
  carouselCropStage.setPointerCapture(event.pointerId);
});

carouselCropStage.addEventListener("pointermove", (event) => {
  if (!cropState.dragging || event.pointerId !== cropState.pointerId) {
    return;
  }

  cropState.offsetX = cropState.startOffsetX + (event.clientX - cropState.startX);
  cropState.offsetY = cropState.startOffsetY + (event.clientY - cropState.startY);
  clampCropOffsets();
  applyCropImagePosition();
});

const stopCropDrag = (event) => {
  if (event.pointerId !== cropState.pointerId) {
    return;
  }

  cropState.dragging = false;
  cropState.pointerId = null;
  carouselCropStage.classList.remove("is-dragging");

  if (carouselCropStage.hasPointerCapture(event.pointerId)) {
    carouselCropStage.releasePointerCapture(event.pointerId);
  }
};

carouselCropStage.addEventListener("pointerup", stopCropDrag);
carouselCropStage.addEventListener("pointercancel", stopCropDrag);

carouselCancelButton.addEventListener("click", () => {
  pendingUploadQueue = [];
  closeCropModal();
  clearInputValues();
});

styleRemoveCancelButton.addEventListener("click", () => {
  closeRemoveStyleModal();
});

styleRemoveConfirmButton.addEventListener("click", async () => {
  if (!pendingRemoveTarget) {
    return;
  }

  const { collection, blockId } = pendingRemoveTarget;
  setBuilderLayout(
    collection,
    getBuilderLayout(collection).filter((block) => block.id !== blockId),
  );
  delete getBuilderImagesMap(collection)[blockId];
  await saveLayout(collection);
  await deleteCollectionFromDatabase(createBlockStorageKey(collection, blockId));
  notifySiteUpdate();
  closeRemoveStyleModal();
  renderAdmin();
});

carouselSaveButton.addEventListener("click", async () => {
  if (!carouselCropImage.getAttribute("src")) {
    return;
  }

  carouselSaveButton.disabled = true;
  carouselSaveButton.classList.remove("is-saved");
  carouselSaveButton.classList.add("is-saving");
  const isAppendingImage = pendingReplaceIndex === null;

  const activeImages = getActiveImages();
  const nextImage = {
    src: exportCroppedImage(),
    alt:
      cropState.fileName ||
      `${getActiveConfig().replaceLabel} ${activeImages.length + 1}`,
  };

  if (
    pendingReplaceIndex !== null &&
    pendingReplaceIndex >= 0 &&
    pendingReplaceIndex < activeImages.length
  ) {
    setActiveImages(
      activeImages.map((image, index) =>
        index === pendingReplaceIndex ? nextImage : image,
      ),
    );
  } else {
    setActiveImages([...activeImages, nextImage]);
  }

  try {
    await saveActiveImages();
    notifySiteUpdate();
    if (isAppendingImage) {
      pendingScrollTarget =
        activeTarget.scope === "hero"
          ? { scope: "hero" }
          : {
              scope: "block",
              collection: activeTarget.collection,
              blockId: activeTarget.blockId,
            };
    }
    renderAdmin();
    carouselSaveButton.classList.remove("is-saving");
    carouselSaveButton.classList.add("is-saved");
    await new Promise((resolve) => window.setTimeout(resolve, 550));

    if (pendingUploadQueue.length > 0) {
      carouselSaveButton.disabled = false;
      carouselSaveButton.classList.remove("is-saving", "is-saved");
      await startQueuedUpload(
        [...pendingUploadQueue],
        activeTarget.scope === "hero"
          ? { scope: "hero" }
          : {
              scope: "block",
              collection: activeTarget.collection,
              blockId: activeTarget.blockId,
              type: activeTarget.type,
            },
      );
      return;
    }

    closeCropModal();
    clearInputValues();
  } catch (error) {
    carouselSaveButton.classList.remove("is-saving");
    carouselSaveButton.disabled = false;
    console.error("Failed to save images to IndexedDB.", error);
  }
});

heroConfig.input.addEventListener("change", async () => {
  const files = [...heroConfig.input.files];

  if (!files.length) {
    return;
  }

  const replaceIndex = pendingReplaceIndex;
  const queuedFiles = replaceIndex !== null ? [files[0]] : files;

  await startQueuedUpload(
    queuedFiles.map((file, index) => ({
      file,
      replaceIndex: index === 0 ? replaceIndex : null,
      mediaType: getMediaType(file),
    })),
    { scope: "hero" },
  );
});

const handleBuilderInputChange = async (collection) => {
  const builder = builders[collection];
  const files = [...builder.input.files];

  if (!files.length || activeTarget.scope !== "block" || activeTarget.collection !== collection) {
    return;
  }

  const definition = getStyleDefinition(activeTarget.type);
  const images = getActiveImages();
  const remainingSlots =
    typeof definition.maxImages === "number"
      ? Math.max(
          0,
          definition.maxImages -
            images.length -
            (pendingReplaceIndex !== null ? -1 : 0),
        )
      : files.length;

  if (
    pendingReplaceIndex === null &&
    typeof definition.maxImages === "number" &&
    images.length >= definition.maxImages
  ) {
    builder.input.value = "";
    return;
  }

  const queuedFiles =
    pendingReplaceIndex !== null
      ? [files[0]]
      : typeof definition.maxImages === "number"
        ? files.slice(0, remainingSlots)
        : files;

  if (!queuedFiles.length) {
    builder.input.value = "";
    return;
  }

  const queue = queuedFiles.map((file, index) => ({
    file,
    replaceIndex: index === 0 ? pendingReplaceIndex : null,
    mediaType: getMediaType(file),
  }));

  await startQueuedUpload(queue, {
    scope: "block",
    collection,
    blockId: activeTarget.blockId,
    type: activeTarget.type,
  });
};

builders.style.input.addEventListener("change", async () => {
  await handleBuilderInputChange("style");
});

builders.brandWork.input.addEventListener("change", async () => {
  await handleBuilderInputChange("brandWork");
});

builders.weddingWork.input.addEventListener("change", async () => {
  await handleBuilderInputChange("weddingWork");
});

builders.wedding.input.addEventListener("change", async () => {
  await handleBuilderInputChange("wedding");
});

builders.style.addButton.addEventListener("click", async () => {
  const type = builders.style.select.value;

  if (!getStyleDefinition(type)) {
    return;
  }

  const blockId = createBlockId(type);
  state.styleLayout = [...state.styleLayout, { id: blockId, type }];
  state.styleImagesByBlock[blockId] = [];
  await saveLayout("style");
  notifySiteUpdate();
  renderAdmin();
});

builders.brandWork.addButton.addEventListener("click", async () => {
  const type = builders.brandWork.select.value;

  if (!getStyleDefinition(type)) {
    return;
  }

  const blockId = createBlockId(type);
  state.brandWorkLayout = [...state.brandWorkLayout, { id: blockId, type }];
  state.brandWorkImagesByBlock[blockId] = [];
  await saveLayout("brandWork");
  notifySiteUpdate();
  renderAdmin();
});

builders.weddingWork.addButton.addEventListener("click", async () => {
  const type = builders.weddingWork.select.value;

  if (!getStyleDefinition(type)) {
    return;
  }

  const blockId = createBlockId(type);
  state.weddingWorkLayout = [...state.weddingWorkLayout, { id: blockId, type }];
  state.weddingWorkImagesByBlock[blockId] = [];
  await saveLayout("weddingWork");
  notifySiteUpdate();
  renderAdmin();
});

builders.wedding.addButton.addEventListener("click", async () => {
  const type = builders.wedding.select.value;

  if (!getStyleDefinition(type)) {
    return;
  }

  const blockId = createBlockId(type);
  state.weddingLayout = [...state.weddingLayout, { id: blockId, type }];
  state.weddingImagesByBlock[blockId] = [];
  await saveLayout("wedding");
  notifySiteUpdate();
  renderAdmin();
});

styleRemoveModal.addEventListener("click", (event) => {
  if (event.target === styleRemoveModal) {
    closeRemoveStyleModal();
  }
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetId = tab.dataset.tabTarget;

    tabs.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });

    panels.forEach((panel) => {
      panel.classList.remove("active");
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    document.getElementById(targetId).classList.add("active");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  if (styleRemoveModal.classList.contains("is-open")) {
    closeRemoveStyleModal();
  }
});

const initializeAdmin = async () => {
  hideUploadIndicator();
  state.heroImages = await readStoredImages(heroConfig.storageKey);
  state.styleLayout = (await migrateLegacyStyleBlocks()) || [];
  state.brandWorkLayout =
    (await readLayout(brandWorkStyleLayoutStorageKey)) || [];
  state.weddingWorkLayout =
    (await readLayout(weddingWorkStyleLayoutStorageKey)) || [];
  state.weddingLayout =
    (await readLayout(weddingStyleLayoutStorageKey)) || [];

  for (const block of state.styleLayout) {
    state.styleImagesByBlock[block.id] = await readStoredImages(
      createBlockStorageKey("style", block.id),
    );
  }

  for (const block of state.brandWorkLayout) {
    state.brandWorkImagesByBlock[block.id] = await readStoredImages(
      createBlockStorageKey("brandWork", block.id),
    );
  }

  for (const block of state.weddingWorkLayout) {
    state.weddingWorkImagesByBlock[block.id] = await readStoredImages(
      createBlockStorageKey("weddingWork", block.id),
    );
  }

  for (const block of state.weddingLayout) {
    state.weddingImagesByBlock[block.id] = await readStoredImages(
      createBlockStorageKey("wedding", block.id),
    );
  }

  renderAdmin();
};

initializeAdmin().catch((error) => {
  console.error("Failed to initialize admin galleries.", error);
});
