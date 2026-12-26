const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const WHATSAPP_URL = "https://wa.me/918924946351";
const DEFAULT_WHATSAPP_MESSAGE = `Hello SHUBH INOVEX TECHNOLOGIES,

I am interested in your software development services. I would like to discuss a project with your team.

Please share more details.

Thank you.`;

document.querySelectorAll("[data-whatsapp], [data-whatsapp-message]").forEach((link) => {
  const service = link.dataset.whatsappMessage;
  const message = service
    ? `Hello SHUBH INOVEX TECHNOLOGIES,\n\nI am interested in your ${service} services. I would like to discuss a project with your team.\n\nPlease share more details.\n\nThank you.`
    : DEFAULT_WHATSAPP_MESSAGE;
  link.href = `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
});

const floatingWhatsapp = document.querySelector(".floating-whatsapp");
const contactSection = document.querySelector("#contact");
if ("IntersectionObserver" in window) {
  const contactObserver = new IntersectionObserver(([entry]) => {
    floatingWhatsapp.classList.toggle("is-hidden", entry.isIntersecting);
  }, { threshold: 0.01 });
  contactObserver.observe(contactSection);
}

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
const submitButton = form.querySelector('button[type="submit"]');
const submitLabel = form.querySelector(".submit-label");
const originalSubmitLabel = submitLabel.textContent;
let isSubmitting = false;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isSubmitting || form.dataset.submitted === "true") return;

  formStatus.textContent = "";
  formStatus.dataset.state = "";

  if (!form.reportValidity()) {
    formStatus.textContent = "Please check the required fields and enter a valid email.";
    formStatus.dataset.state = "error";
    return;
  }

  if (form.elements.namedItem("_honey").value) {
    formStatus.textContent = "We couldn’t submit this inquiry. Please reload the page and try again.";
    formStatus.dataset.state = "error";
    return;
  }

  const submissionDateTime = document.querySelector("#submission-date-time");
  submissionDateTime.value = new Date().toISOString();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 20000);
  isSubmitting = true;
  submitButton.disabled = true;
  form.setAttribute("aria-busy", "true");
  submitLabel.textContent = "Sending…";
  formStatus.textContent = "Sending your inquiry…";

  try {
    const response = await fetch("https://formsubmit.co/ajax/shubhinovex@gmail.com", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();

    if (!response.ok || (result.success !== true && result.success !== "true")) {
      throw new Error(result.message || "The email service could not accept this inquiry.");
    }

    form.reset();
    form.dataset.submitted = "true";
    submitLabel.textContent = "Inquiry sent";
    formStatus.textContent = "Thank you — your inquiry was accepted by our email service for delivery to the team.";
    formStatus.dataset.state = "success";
  } catch (error) {
    console.error("Inquiry submission failed:", error);
    formStatus.textContent = error.name === "AbortError"
      ? "The email service took too long to respond. Please try again or email shubhinovex@gmail.com."
      : "We couldn’t send your inquiry right now. Please try again or email shubhinovex@gmail.com.";
    formStatus.dataset.state = "error";
    submitButton.disabled = false;
    submitLabel.textContent = originalSubmitLabel;
  } finally {
    window.clearTimeout(timeoutId);
    isSubmitting = false;
    form.setAttribute("aria-busy", "false");
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
