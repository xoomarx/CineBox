function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getTitle(item) {
  return item.title || item.name || "Untitled";
}

function getDate(item) {
  return item.release_date || item.first_air_date || "";
}

function getYear(item) {
  return getDate(item).slice(0, 4) || "N/A";
}

function formatRating(item) {
  return item.vote_average ? item.vote_average.toFixed(1) : "–";
}


function posterCard(item, type) {
  const mediaType = item.media_type || type;
  return `
    <a class="card" href="details.html?type=${mediaType}&id=${item.id}">
      <img src="${imageUrl(item.poster_path)}" alt="${escapeHtml(getTitle(item))} poster" loading="lazy">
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
