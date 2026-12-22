
"use strict";

const form = document.getElementById("authForm");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const nameField = document.getElementById("nameField");
const nameInput = document.getElementById("name");
const submitBtn = document.getElementById("submitBtn");
const message = document.getElementById("authMessage");

let mode = "login";

if (localStorage.getItem("neuro_token")) {
  window.location.href = "/chat.html";
}

function setMode(nextMode) {
  mode = nextMode;

  loginTab.classList.toggle("active", mode === "login");
  registerTab.classList.toggle("active", mode === "register");
  nameField.classList.toggle("hidden", mode === "login");
  nameInput.required = mode === "register";

  submitBtn.textContent = mode === "login"
    ? "Entrar no NEURO AI"
    : "Criar a minha conta";

  message.textContent = "";
}

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));

form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "A processar...";
  submitBtn.disabled = true;

  const payload = {
    name: nameInput.value.trim(),
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value
  };

  try {
    const response = await fetch(
      mode === "login" ? "/api/auth/login" : "/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ocorreu um erro.");
    }

    localStorage.setItem("neuro_token", data.token);
    localStorage.setItem("neuro_user", JSON.stringify(data.user));

    window.location.href = "/chat.html";
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitBtn.disabled = false;
  }
});
