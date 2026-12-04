function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getTitle(item) {
  return item.title || "Untitled";
}

function getDate(item) {
  return item.releaseDate || "";
}

function getYear(item) {
  return item.year || "N/A";
}

function formatRating(item) {
  return item.rating ? item.rating.toFixed(1) : "–";
}

// One poster card. Used on Home, Browse and the "More Like This" row.
function posterCard(item) {
  return `
    <a class="card" href="details.html?type=${item.type}&id=${item.id}">
      <img src="${imageUrl(item.poster)}" alt="${escapeHtml(getTitle(item))} poster" loading="lazy">
      <span class="card-rating">★ ${formatRating(item)}</span>
      <div class="card-info">
        <h3>${escapeHtml(getTitle(item))}</h3>
        <p>${getYear(item)}</p>
      </div>
    </a>`;
}

function showError(container, error) {
  container.innerHTML = `<p class="message error">${escapeHtml(error.message)}</p>`;
}
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


function setFieldError(input, message) {
  const error = input.closest(".field").querySelector(".field-error");
  error.textContent = message;
  input.classList.toggle("invalid", message !== "");
  return message === "";
}


document.addEventListener("input", event => {
  if (event.target.classList.contains("invalid")) setFieldError(event.target, "");
});

function setupNavbar() {
  // highlight the link of the page we are on
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(link => {
    if (link.getAttribute("href") === page) link.classList.add("active");
  });

  
  const user = getCurrentUser();
  if (user) {
    const account = document.getElementById("nav-account");
    account.innerHTML = `<span>Hi, ${escapeHtml(user.name)}</span>
      <button id="logout-btn" class="btn btn-small btn-ghost">Logout</button>`;
    document.getElementById("logout-btn").addEventListener("click", () => {
      logout();
      location.href = "index.html";
    });
  }

  
  document.getElementById("menu-toggle").addEventListener("click", () => {
    document.querySelector(".navbar").classList.toggle("open");
  });

  // keep the searched words in the navbar search box
  const query = new URLSearchParams(location.search).get("q");
  if (query) document.querySelector(".nav-search input").value = query;
}

setupNavbar();
