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
