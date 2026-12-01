/* =========================================
   GHAITSA PORTFOLIO — JAVASCRIPT
   ========================================= */

const CONTACT_EMAIL = "kesyafaghaitsa@gmail.com";
const THEME_STORAGE_KEY = "ghaitsa-theme";

// KONFIGURASI EMAILJS (Ganti dengan Template ID & Public Key dari dashboard EmailJS kamu)
const EMAILJS_PUBLIC_KEY = "GANTI_DENGAN_PUBLIC_KEY_KAMU";
const EMAILJS_SERVICE_ID = "service_wm5gcbs";
const EMAILJS_TEMPLATE_ID = "GANTI_DENGAN_TEMPLATE_ID_KAMU";

/* =========================================
   ELEMENT REFERENCES
   ========================================= */

const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav-link");

const copyEmailButton = document.getElementById("copyEmail");
const copyFeedback = document.getElementById("copyFeedback");

const contactForm = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");

const currentYear = document.getElementById("currentYear");
const contactEmailDisplay = document.getElementById("contactEmailDisplay");

/* =========================================
   THEME MANAGEMENT
   ========================================= */

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch (error) {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    // Website tetap berjalan jika penyimpanan browser tidak tersedia.
  }
}

function updateThemeButton(theme) {
  if (!themeToggle) return;

  const icon = themeToggle.querySelector("i");
  const isDark = theme === "dark";

  if (icon) {
    icon.className = isDark ? "ri-sun-line" : "ri-moon-line";
  }

  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap",
  );

  themeToggle.setAttribute(
    "title",
    isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap",
  );
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  updateThemeButton(theme);
}

function initializeTheme() {
  const savedTheme = getSavedTheme();
  const initialTheme = savedTheme === "dark" ? "dark" : "light";

  applyTheme(initialTheme);

  if (!themeToggle) return;

  themeToggle.addEventListener("click", () => {
    const currentTheme =
      document.documentElement.getAttribute("data-theme") || "light";

    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);
    saveTheme(nextTheme);
  });
}

/* =========================================
   MOBILE NAVIGATION
   ========================================= */

function closeMobileMenu() {
  if (!navMenu || !menuToggle) return;

  navMenu.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Buka menu navigasi");

  const icon = menuToggle.querySelector("i");

  if (icon) {
    icon.className = "ri-menu-3-line";
  }
}

function initializeNavigation() {
  if (!menuToggle || !navMenu) return;

  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Tutup menu navigasi" : "Buka menu navigasi",
    );

    const icon = menuToggle.querySelector("i");

    if (icon) {
      icon.className = isOpen ? "ri-close-line" : "ri-menu-3-line";
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      closeMobileMenu();
    }
  });
}

/* =========================================
   COPY EMAIL
   ========================================= */

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const temporaryInput = document.createElement("textarea");

  temporaryInput.value = text;
  temporaryInput.style.position = "fixed";
  temporaryInput.style.opacity = "0";

  document.body.appendChild(temporaryInput);
  temporaryInput.select();

  const successful = document.execCommand("copy");
  temporaryInput.remove();

  return successful;
}

function initializeCopyEmail() {
  if (contactEmailDisplay) {
    contactEmailDisplay.textContent = CONTACT_EMAIL;
  }

  if (!copyEmailButton || !copyFeedback) return;

  copyEmailButton.addEventListener("click", async () => {
    try {
      const successful = await copyText(CONTACT_EMAIL);

      copyFeedback.textContent = successful
        ? "Alamat email berhasil disalin."
        : "Email belum dapat disalin.";
    } catch (error) {
      copyFeedback.textContent =
        "Gagal menyalin email. Silakan salin secara manual.";
    }
  });
}

/* =========================================
   FORM VALIDATION & EMAILJS SUBMIT
   ========================================= */

function showFieldError(input, message) {
  if (!input) return;

  const formGroup = input.closest(".form-group");
  const errorElement = formGroup
    ? formGroup.querySelector(".field-error")
    : null;

  input.classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));

  if (errorElement) {
    errorElement.textContent = message;
  }
}

function validateName() {
  if (!fullNameInput) return false;

  const value = fullNameInput.value.trim();

  if (value.length < 2) {
    showFieldError(
      fullNameInput,
      "Nama harus terdiri dari minimal 2 karakter.",
    );
    return false;
  }

  showFieldError(fullNameInput, "");
  return true;
}

function validateEmail() {
  if (!emailInput) return false;

  const value = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(value)) {
    showFieldError(emailInput, "Masukkan alamat email yang valid.");
    return false;
  }

  showFieldError(emailInput, "");
  return true;
}

function validateMessage() {
  if (!messageInput) return false;

  const value = messageInput.value.trim();

  if (value.length < 10) {
    showFieldError(messageInput, "Pesan minimal terdiri dari 10 karakter.");
    return false;
  }

  showFieldError(messageInput, "");
  return true;
}

function initializeForm() {
  if (!contactForm) return;

  if (typeof emailjs !== "undefined") {
    emailjs.init({
      publicKey: EMAILJS_PUBLIC_KEY,
    });
  }

  const fields = [fullNameInput, emailInput, messageInput];

  fields.forEach((field) => {
    if (!field) return;

    field.addEventListener("blur", () => {
      if (field === fullNameInput) validateName();
      if (field === emailInput) validateEmail();
      if (field === messageInput) validateMessage();
    });

    field.addEventListener("input", () => {
      if (!field.classList.contains("invalid")) return;

      if (field === fullNameInput) validateName();
      if (field === emailInput) validateEmail();
      if (field === messageInput) validateMessage();
    });
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (formFeedback) {
      formFeedback.textContent = "";
    }

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMessageValid = validateMessage();

    if (!isNameValid || !isEmailValid || !isMessageValid) {
      if (formFeedback) {
        formFeedback.textContent = "Periksa kembali data yang Anda masukkan.";
      }
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton ? submitButton.innerHTML : "Kirim Pesan";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Mengirim pesan...";
    }

    if (formFeedback) {
      formFeedback.textContent = "Sedang mengirim pesan...";
    }

    const templateParams = {
      from_name: fullNameInput.value.trim(),
      from_email: emailInput.value.trim(),
      message: messageInput.value.trim(),
    };

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams
      );

      if (formFeedback) {
        formFeedback.textContent = "Pesan berhasil terkirim! Terima kasih telah menghubungi.";
      }
      contactForm.reset();
    } catch (error) {
      console.error("EmailJS Error:", error);
      if (formFeedback) {
        formFeedback.textContent = "Gagal mengirim pesan. Silakan coba lagi beberapa saat.";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonText;
      }
    }
  });
}

/* =========================================
   SCROLL REVEAL
   ========================================= */

function initializeScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!revealElements.length) return;

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
    return;
  }

  document.documentElement.classList.add("reveal-ready");

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px",},
);
revealElements.forEach((element) => {
observer.observe(element);
});
}
/* =========================================
ACTIVE NAVIGATION
========================================= */
function initializeActiveNavigation() {
const sections = document.querySelectorAll("main section[id]");
if (!sections.length || !("IntersectionObserver" in window)) {
return;
}
const sectionObserver = new IntersectionObserver(
(entries) => {
entries.forEach((entry) => {
if (!entry.isIntersecting) return;
const activeId = entry.target.id;
navLinks.forEach((link) => {
const isActive = link.getAttribute("href") === `#${activeId}`;

link.classList.toggle("active", isActive);
if (isActive) {
link.setAttribute("aria-current", "page");
} else {
link.removeAttribute("aria-current");
}
});
});
},
{
rootMargin: "-35% 0px -55% 0px",
},
);
sections.forEach((section) => {
sectionObserver.observe(section);
});
}
/* =========================================
FOOTER YEAR
========================================= */
function initializeFooterYear() {
if (currentYear) {
currentYear.textContent = new Date().getFullYear();
}
}
/* =========================================
INITIALIZE WEBSITE
========================================= */
function initializeWebsite() {
initializeTheme();
initializeNavigation();
initializeCopyEmail();
initializeForm();
initializeScrollReveal();
initializeActiveNavigation();
initializeFooterYear();
}
initializeWebsite();