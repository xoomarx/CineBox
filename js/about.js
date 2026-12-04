const contactForm = document.getElementById("contact-form");
const nameInput = document.getElementById("contact-name");
const emailInput = document.getElementById("contact-email");
const subjectInput = document.getElementById("contact-subject");
const messageInput = document.getElementById("contact-message");
const successText = document.getElementById("contact-success");

const user = getCurrentUser();
if (user) {
  nameInput.value = user.name;
  emailInput.value = user.email;
}

contactForm.addEventListener("submit", event => {
  event.preventDefault();
  successText.textContent = "";

  const okName = setFieldError(nameInput, nameInput.value.trim().length < 2 ? "Please enter your name." : "");
  const okEmail = setFieldError(emailInput, EMAIL_PATTERN.test(emailInput.value.trim()) ? "" : "Enter a valid email address.");
  const okSubject = setFieldError(subjectInput, subjectInput.value ? "" : "Choose a subject.");
  const okMessage = setFieldError(messageInput, messageInput.value.trim().length < 20 ? "Message must be at least 20 characters." : "");
  if (!okName || !okEmail || !okSubject || !okMessage) return;

  
  const messages = load("cinebox_messages", []);
  messages.push({
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    subject: subjectInput.value,
    message: messageInput.value.trim(),
    date: new Date().toISOString()
  });
  save("cinebox_messages", messages);

  contactForm.reset();
  successText.textContent = "Thanks! Your message was sent.";
});