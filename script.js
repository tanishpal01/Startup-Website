/* ---------- Dark / light theme ---------- */
const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);                       // CSS variables swap colours
  themeBtn.textContent = theme === "dark" ? "Light" : "Dark";
  themeBtn.setAttribute("aria-label", "Switch to " + (theme === "dark" ? "light" : "dark") + " theme");
}

let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
applyTheme(saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) {}      // choice is saved
});

/* ---------- Highlight the nav link of the section in view ---------- */
const links = document.querySelectorAll(".nav-links a");
const sections = [...links].map(a => document.querySelector(a.getAttribute("href")));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });
sections.forEach(s => s && observer.observe(s));

/* ---------- Contact form ---------- */
/* 1) Create a free form at https://formspree.io and paste your endpoint here */
const FORMSPREE_URL = "https://formspree.io/f/xeakqknz"

const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
const submitBtn = form.querySelector('button[type="submit"]');

/* Remember which plan was clicked and prefill the message */
let selectedPlan = "";
let autoMessage = "";
document.querySelectorAll("[data-plan]").forEach(btn => {
  btn.addEventListener("click", () => {
    selectedPlan = btn.dataset.plan;
    const current = form.message.value.trim();
    if (!current || current === autoMessage) {      // don't overwrite text the user typed
      autoMessage = "Hi, I'd like to get the " + selectedPlan + " plan.";
      form.message.value = autoMessage;
    }
  });
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const fields = [form.name, form.email, form.message];
  let firstError = null;

  fields.forEach(f => {
    const empty = !f.value.trim();
    const badEmail = f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value);
    const bad = empty || badEmail;
    f.classList.toggle("invalid", bad);
    if (bad && !firstError) firstError = f;
  });

  if (firstError) {
    status.className = "form-status error";
    status.textContent = firstError.type === "email" && firstError.value.trim()
      ? "Enter a valid email address."
      : "Fill in your " + firstError.name + ".";
    firstError.focus();
    return;
  }

  status.className = "form-status";
  status.textContent = "Sending...";
  submitBtn.disabled = true;

  try {
    const res = await fetch(FORMSPREE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        message: form.message.value.trim(),
        plan: selectedPlan || "Not selected",
        submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dataStyle: "medium", timeStyle: "short"
        }) + " IST",
        _gotcha: form._gotcha.value        // spam trap, must stay empty
      })
    });
    if (!res.ok) throw new Error("Request failed");
    status.className = "form-status ok";
    status.textContent = "Thanks, " + form.name.value.trim() + "! We'll reply within one working day.";
    form.reset();
    selectedPlan = "";
    autoMessage = "";
  } catch (err) {
    status.className = "form-status error";
    status.textContent = "Something went wrong. Please try again or email us directly.";
  } finally {
    submitBtn.disabled = false;
  }
});

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();