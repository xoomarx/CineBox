
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const tabs = document.querySelectorAll(".form-card .tab");

// Already logged in? Nothing to do here.
if (getCurrentUser()) location.replace("watchlist.html");

function showForm(name) {
  loginForm.hidden = name !== "login";
  registerForm.hidden = name !== "register";
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.form === name));
}

tabs.forEach(tab => tab.addEventListener("click", () => showForm(tab.dataset.form)));
if (new URLSearchParams(location.search).get("mode") === "register") showForm("register");

// Go back to the page that sent us here, but only to one of OUR pages (never another website).
function goNext() {
  const next = new URLSearchParams(location.search).get("next");
  const isSafe = next && /^[a-z]+\.html(\?[\w=&-]*)?$/.test(next);
  location.href = isSafe ? next : "index.html";
}

registerForm.addEventListener("submit", event => {
  event.preventDefault();
  const nameInput = document.getElementById("reg-name");
  const emailInput = document.getElementById("reg-email");
  const passwordInput = document.getElementById("reg-password");
  const confirmInput = document.getElementById("reg-confirm");

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  // Check every field (no early return) so all the errors show at once.
  const okName = setFieldError(nameInput, name.length < 2 ? "Name must be at least 2 characters." : "");

  let emailMessage = "";
  if (!EMAIL_PATTERN.test(email)) emailMessage = "Enter a valid email address.";
  else if (getUsers().some(user => user.email === email)) emailMessage = "An account with this email already exists.";
  const okEmail = setFieldError(emailInput, emailMessage);

  let passwordMessage = "";
  if (password.length < 8) passwordMessage = "Password must be at least 8 characters.";
  else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) passwordMessage = "Use at least one letter and one number.";
  const okPassword = setFieldError(passwordInput, passwordMessage);

  const okConfirm = setFieldError(confirmInput, confirmInput.value !== password ? "Passwords do not match." : "");

  if (!okName || !okEmail || !okPassword || !okConfirm) return;

  const users = getUsers();
  // shortcut: password saved as plain text because there is no server; a real site hashes it on the backend.
  users.push({ name: name, email: email, password: password });
  save("cinebox_users", users);
  setCurrentUser(email);
  goNext();
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const loginError = document.getElementById("login-error");

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  const okEmail = setFieldError(emailInput, EMAIL_PATTERN.test(email) ? "" : "Enter a valid email address.");
  const okPassword = setFieldError(passwordInput, password ? "" : "Enter your password.");
  if (!okEmail || !okPassword) return;

  const user = getUsers().find(u => u.email === email && u.password === password);
  if (!user) {
    // same message for both cases, so nobody can find out which emails are registered
    loginError.textContent = "Wrong email or password.";
    return;
  }
  setCurrentUser(email);
  goNext();
});
