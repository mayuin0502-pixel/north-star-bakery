const products = ["Breads", "Pastries", "Cakes"];
const validationFields = ["name", "email", "request", "details"];

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem("bakeryFavorites") || "[]");
    return Array.isArray(saved) ? products.filter(item => saved.includes(item)) : [];
  } catch (error) {
    return [];
  }
}

let favorites = readFavorites();

function renderFavorites() {
  document.querySelectorAll("[data-favorite]").forEach(button => {
    const item = button.dataset.favorite;
    const saved = favorites.includes(item);
    button.textContent = (saved ? "Remove " : "Save ") + item;
    button.setAttribute("aria-pressed", String(saved));
  });
  const message = favorites.length ? "Saved favorites: " + favorites.join(", ") : "No favorites saved yet.";
  document.querySelectorAll("#favorites-summary, #saved-favorites").forEach(element => {
    element.textContent = message;
  });
}

function toggleFavorite(item) {
  if (favorites.includes(item)) {
    favorites = favorites.filter(value => value !== item);
  } else {
    favorites.push(item);
  }
  localStorage.setItem("bakeryFavorites", JSON.stringify(favorites));
  renderFavorites();
}

document.querySelectorAll("[data-favorite]").forEach(button => {
  button.addEventListener("click", () => toggleFavorite(button.dataset.favorite));
});
renderFavorites();

const form = document.getElementById("request-form");

function validateField(id) {
  const field = document.getElementById(id);
  const value = field.value.trim();
  let message = "";
  if (!value) {
    message = {
      name: "Please enter your name.",
      email: "Please enter your email.",
      request: "Please choose a request type.",
      details: "Please enter your request details."
    }[id];
  } else if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = "Please enter a valid email address.";
  } else if (id === "details" && value.length < 5) {
    message = "Please enter at least 5 characters.";
  }
  document.getElementById(id + "-error").textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

function restoreRequest() {
  const request = document.getElementById("request");
  const saved = localStorage.getItem("bakeryRequestType");
  if (saved === "preorder" || saved === "question") request.value = saved;
  request.addEventListener("change", () => {
    localStorage.setItem("bakeryRequestType", request.value);
  });
}

if (form) {
  // Show inline messages instead of the browser's default validation popups.
  form.noValidate = true;
  restoreRequest();
  validationFields.forEach(id => {
    const field = document.getElementById(id);
    field.addEventListener("input", () => {
      document.getElementById("form-status").textContent = "";
      if (field.getAttribute("aria-invalid") === "true") validateField(id);
    });
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const results = validationFields.map(validateField);
    const status = document.getElementById("form-status");
    if (results.includes(false)) {
      status.textContent = "Please correct the marked fields.";
      document.getElementById(validationFields[results.indexOf(false)]).focus();
    } else {
      status.textContent = "Your request is ready. This demo does not send it.";
    }
  });
}
