const headerLinksByLevel = {
  root: [
    { id: "work", label: "Work", href: "#home" },
    { id: "wedding", label: "Wedding", href: "html/wedding.html" },
    {
      id: "brand",
      label: "Brand / Commercial",
      href: "html/branding.html",
    },
    { id: "about", label: "About", href: "html/about.html" },
    { id: "contact", label: "Contact", href: "#contact" },
  ],
  inner: [
    { id: "work", label: "Work", href: "../index.html" },
    { id: "wedding", label: "Wedding", href: "wedding.html" },
    {
      id: "brand",
      label: "Brand / Commercial",
      href: "branding.html",
    },
    { id: "about", label: "About", href: "about.html" },
    { id: "contact", label: "Contact", href: "#contact" },
  ],
};

const headerRoot = document.querySelector("[data-site-header]");

if (headerRoot) {
  const level = headerRoot.dataset.navLevel === "inner" ? "inner" : "root";
  const activePage = headerRoot.dataset.activePage || "";
  const links = headerLinksByLevel[level];
  const backendHref = level === "inner" ? "login.html" : "html/login.html";
  const menuMarkup = links
    .map(({ id, label, href }) => {
      const activeClass = id === activePage ? ' class="active"' : "";
      return `<li><a${activeClass} href="${href}">${label}</a></li>`;
    })
    .join("");

  headerRoot.innerHTML = `
    <div class="brand">
      <h1 class="brand-mark">Josh Rumbold</h1>
      <a class="brand-backend-link" href="${backendHref}">View Backend</a>
    </div>
    <nav class="main-nav" aria-label="Main navigation">
      <ul class="menu-list">
        ${menuMarkup}
      </ul>
    </nav>
  `;
}

const stickyHeaderEnterOffset = 48;
const stickyHeaderExitOffset = 8;

const syncStickyHeader = () => {
  const isScrolled = document.body.classList.contains("is-scrolled");
  const currentOffset = window.scrollY;

  if (!isScrolled && currentOffset > stickyHeaderEnterOffset) {
    document.body.classList.add("is-scrolled");
    return;
  }

  if (isScrolled && currentOffset < stickyHeaderExitOffset) {
    document.body.classList.remove("is-scrolled");
  }
};

window.addEventListener("scroll", syncStickyHeader, { passive: true });
syncStickyHeader();

let contactModal = document.getElementById("contactModal");

if (!contactModal) {
  document.body.insertAdjacentHTML(
    "beforeend",
    `
      <div class="contact-modal" id="contactModal">
        <div class="contact-modal-content">
          <button class="close-btn" id="closeContactModal">&times;</button>
          <section class="contact-social">
            <p class="contact-social-label">Social Media</p>
            <div class="contact-social-links" aria-label="Instagram links">
              <a
                class="contact-social-link"
                href="#"
                aria-label="Personal Instagram"
              >
                <span class="contact-social-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                    <path
                      d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2.2A2.8 2.8 0 0 0 4.2 7v10A2.8 2.8 0 0 0 7 19.8h10a2.8 2.8 0 0 0 2.8-2.8V7A2.8 2.8 0 0 0 17 4.2Zm10.35 1.65a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.2A2.8 2.8 0 1 0 12 14.8 2.8 2.8 0 0 0 12 9.2Z"
                    />
                  </svg>
                </span>
                <span class="contact-social-text">Personal</span>
              </a>
              <a
                class="contact-social-link"
                href="#"
                aria-label="Wedding Instagram"
              >
                <span class="contact-social-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                    <path
                      d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2.2A2.8 2.8 0 0 0 4.2 7v10A2.8 2.8 0 0 0 7 19.8h10a2.8 2.8 0 0 0 2.8-2.8V7A2.8 2.8 0 0 0 17 4.2Zm10.35 1.65a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.2A2.8 2.8 0 1 0 12 14.8 2.8 2.8 0 0 0 12 9.2Z"
                    />
                  </svg>
                </span>
                <span class="contact-social-text">Wedding</span>
              </a>
              <a
                class="contact-social-link"
                href="#"
                aria-label="Commercial / Branding Instagram"
              >
                <span class="contact-social-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                    <path
                      d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2.2A2.8 2.8 0 0 0 4.2 7v10A2.8 2.8 0 0 0 7 19.8h10a2.8 2.8 0 0 0 2.8-2.8V7A2.8 2.8 0 0 0 17 4.2Zm10.35 1.65a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.2A2.8 2.8 0 1 0 12 14.8 2.8 2.8 0 0 0 12 9.2Z"
                    />
                  </svg>
                </span>
                <span class="contact-social-text">Branding</span>
              </a>
            </div>
          </section>
          <h2>Contact Us</h2>
          <form class="contact-form">
            <div class="input-group">
              <label for="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Your name"
                required
              />
            </div>
            <div class="input-group">
              <label for="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Your email"
                required
              />
            </div>
            <div class="input-group">
              <label for="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows="5"
                placeholder="Your message"
                required
              ></textarea>
            </div>
            <button type="submit" class="send-btn">Send Message</button>
          </form>
        </div>
      </div>
    `,
  );

  contactModal = document.getElementById("contactModal");
}

const closeContactModal = document.getElementById("closeContactModal");

document.addEventListener("click", (event) => {
  const trigger = event.target.closest(
    '.campaign-cta, a[href="#contact"], .gallery-contact-link',
  );

  if (trigger && contactModal) {
    event.preventDefault();
    contactModal.style.display = "flex";
  }
});

window.addEventListener("load", () => {
  if (window.location.hash === "#contact" && contactModal) {
    contactModal.style.display = "flex";
  }
});

if (closeContactModal) {
  closeContactModal.addEventListener("click", () => {
    contactModal.style.display = "none";
  });
}

window.addEventListener("click", (event) => {
  if (event.target === contactModal) {
    contactModal.style.display = "none";
  }
});

document.addEventListener("contextmenu", (event) => {
  if (event.target.closest("img, video")) {
    event.preventDefault();
  }
});

document.addEventListener("dragstart", (event) => {
  if (event.target.closest("img, video")) {
    event.preventDefault();
  }
});
