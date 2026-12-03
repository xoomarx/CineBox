
const watchGrid = document.getElementById("watch-grid");
const filterTabs = document.querySelectorAll(".watchlist-tabs .tab");
let currentFilter = "all";

function matchesFilter(item) {
  if (currentFilter === "all") return true;
  if (currentFilter === "favorites") return item.favorite;
  return item.status === currentFilter; // "plan" or "watched"
}

function watchCard(item) {
  return `
    <div class="card watch-card" data-type="${item.type}" data-id="${item.id}">
      <a href="details.html?type=${item.type}&id=${item.id}">
        <img src="${imageUrl(item.poster)}" alt="${escapeHtml(item.title)} poster" loading="lazy">
      </a>
      <span class="card-rating">★ ${item.rating ? item.rating.toFixed(1) : "–"}</span>
      <div class="card-info">
        <h3>${escapeHtml(item.title)}</h3>
        <p>${item.year} · ${item.type === "tv" ? "Series" : "Movie"}</p>
        <select class="status-select" aria-label="Status">
          <option value="plan" ${item.status === "plan" ? "selected" : ""}>Plan to watch</option>
          <option value="watched" ${item.status === "watched" ? "selected" : ""}>Watched</option>
        </select>
        <div class="watch-actions">
          <button class="fav-btn ${item.favorite ? "on" : ""}" aria-label="Toggle favorite">${item.favorite ? "♥" : "♡"}</button>
          <button class="remove-btn">Remove</button>
        </div>
      </div>
    </div>`;
}

function render() {
  const list = getWatchlist();

  document.getElementById("count-all").textContent = list.length;
  document.getElementById("count-plan").textContent = list.filter(i => i.status === "plan").length;
  document.getElementById("count-watched").textContent = list.filter(i => i.status === "watched").length;
  document.getElementById("count-favorites").textContent = list.filter(i => i.favorite).length;

  const shown = list.filter(matchesFilter);
  watchGrid.innerHTML = shown.length
    ? shown.map(watchCard).join("")
    : `<div class="empty-state">
         <p>Nothing here yet.</p>
         <a class="btn" href="browse.html">Browse titles</a>
       </div>`;
}

// One listener on the whole grid handles every card ("event delegation"),
// so we don't need to add listeners again each time we re-render.
watchGrid.addEventListener("click", event => {
  const card = event.target.closest(".watch-card");
  if (!card) return;
  const type = card.dataset.type;
  const id = Number(card.dataset.id);

  if (event.target.classList.contains("fav-btn")) {
    updateWatchlistItem(type, id, { favorite: !findInWatchlist(type, id).favorite });
    render();
  }
  if (event.target.classList.contains("remove-btn")) {
    removeFromWatchlist(type, id);
    render();
  }
});

watchGrid.addEventListener("change", event => {
  if (!event.target.classList.contains("status-select")) return;
  const card = event.target.closest(".watch-card");
  updateWatchlistItem(card.dataset.type, Number(card.dataset.id), { status: event.target.value });
  render();
});

filterTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    filterTabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    currentFilter = tab.dataset.filter;
    render();
  });
});

if (getCurrentUser()) {
  document.getElementById("watchlist-content").hidden = false;
  render();
} else {
  document.getElementById("login-prompt").hidden = false;
}
