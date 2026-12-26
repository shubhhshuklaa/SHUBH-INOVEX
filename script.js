const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CONTACT_EMAIL = "";
const WHATSAPP_NUMBER = "";

function updateHeader() {
  const shouldBeScrolled = window.scrollY > 12;
  if (header.classList.contains("scrolled") !== shouldBeScrolled) {
    header.classList.toggle("scrolled", shouldBeScrolled);
  }
}

updateHeader();
let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    updateHeader();
    scrollFrame = 0;
  });
}, { passive: true });

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navLinks.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const revealItems = document.querySelectorAll(".reveal");
const processTrack = document.querySelector(".process-track");
if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
  if (processTrack) {
    const processObserver = new IntersectionObserver((entries, currentObserver) => {
      if (entries[0].isIntersecting) {
        processTrack.classList.add("is-visible");
        currentObserver.disconnect();
      }
    }, { threshold: 0.25 });
    processObserver.observe(processTrack);
  }
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
  processTrack?.classList.add("is-visible");
}

if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".magnetic").forEach((button) => {
    let bounds;
    let pointerX = 0;
    let pointerY = 0;
    let frame = 0;

    button.addEventListener("pointerenter", () => {
      bounds = button.getBoundingClientRect();
    });

    button.addEventListener("pointermove", (event) => {
      if (!bounds) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const offsetX = (pointerX - bounds.left - bounds.width / 2) * 0.08;
        const offsetY = (pointerY - bounds.top - bounds.height / 2) * 0.12;
        button.style.setProperty("--magnetic-x", `${offsetX}px`);
        button.style.setProperty("--magnetic-y", `${offsetY}px`);
        frame = 0;
      });
    });

    button.addEventListener("pointerleave", () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      bounds = null;
      button.style.removeProperty("--magnetic-x");
      button.style.removeProperty("--magnetic-y");
    });
  });
}

const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.dataset.state = "";

  if (!form.reportValidity()) {
    formStatus.textContent = "Please check the required fields and enter a valid email.";
    formStatus.dataset.state = "error";
    return;
  }

  if (!CONTACT_EMAIL) {
    formStatus.textContent = "Your inquiry is validated. Add a business email in script.js to enable sending.";
    return;
  }

  const details = new FormData(form);
  const subject = `Project inquiry from ${details.get("name")}`;
  const body = [
    `Name: ${details.get("name")}`,
    `Email: ${details.get("email")}`,
    `Phone: ${details.get("phone") || "Not provided"}`,
    `Project type: ${details.get("projectType")}`,
    `Budget: ${details.get("budget") || "Not provided"}`,
    "",
    "Project description:",
    details.get("description"),
  ].join("\n");
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  formStatus.textContent = "Your email app is opening with your project inquiry.";
});

document.querySelector("[data-whatsapp]").addEventListener("click", (event) => {
  if (WHATSAPP_NUMBER) {
    event.preventDefault();
    window.open(`https://wa.me/${WHATSAPP_NUMBER}`, "_blank", "noopener,noreferrer");
    return;
  }
  document.querySelector("#whatsapp-note").textContent = "WhatsApp contact details will be added when a business number is available.";
});

document.querySelector("#year").textContent = new Date().getFullYear();
