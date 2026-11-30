const params = new URLSearchParams(location.search);
const type = params.get("type") === "tv" ? "tv" : "movie";
const id = Number(params.get("id"));
const box = document.getElementById("details");

function formatRuntime(item) {
  if (type === "tv") {
    return item.number_of_seasons + (item.number_of_seasons === 1 ? " season" : " seasons");
  }
  if (!item.runtime) return "";
  return Math.floor(item.runtime / 60) + "h " + (item.runtime % 60) + "m";
}

function getCreator(item) {
  if (type === "tv") return item.created_by.map(person => person.name).join(", ");
  const director = item.credits.crew.find(person => person.job === "Director");
  return director ? director.name : "";
}

function castCard(person) {
  return `
    <div class="cast-card">
      <img src="${imageUrl(person.profile_path, "w185")}" alt="${escapeHtml(person.name)}" loading="lazy">
      <h3>${escapeHtml(person.name)}</h3>
      <p>${escapeHtml(person.character || "")}</p>
    </div>`;
}

function reviewFormHtml() {
  let options = "";
  for (let n = 10; n >= 1; n--) options += `<option value="${n}">${n}</option>`;

  return `
    <form id="review-form" class="review-form" novalidate>
      <div class="field">
        <label for="review-rating">Your rating</label>
        <select id="review-rating">
          <option value="">Choose...</option>
          ${options}
        </select>
        <small class="field-error"></small>
      </div>
      <div class="field">
        <label for="review-text">Your review</label>
        <textarea id="review-text" rows="4" placeholder="What did you think?"></textarea>
        <small class="field-error"></small>
      </div>
      <button class="btn" type="submit">Post review</button>
    </form>`;
}

function renderDetails(item) {
  const title = escapeHtml(getTitle(item));
  const creator = getCreator(item);
  const trailer = item.videos.results.find(video => video.site === "YouTube" && video.type === "Trailer");
  const cast = item.credits.cast.slice(0, 12);
  const similar = item.similar.results.slice(0, 12);
  const backdrop = item.backdrop_path
    ? `style="background-image: url('${imageUrl(item.backdrop_path, "w1280")}')"`
    : "";

  return `
    <section class="details-hero" ${backdrop}>
      <div class="container details-grid">
        <img class="details-poster" src="${imageUrl(item.poster_path, "w500")}" alt="${title} poster">
        <div class="details-info">
          <h1>${title} <span class="muted">(${getYear(item)})</span></h1>
          ${item.tagline ? `<p class="tagline">${escapeHtml(item.tagline)}</p>` : ""}
          <div class="meta">
            <span class="big-rating">★ ${formatRating(item)}/10</span>
            <span>${item.vote_count.toLocaleString()} votes</span>
            <span>${formatRuntime(item)}</span>
            <span>${type === "tv" ? "Series" : "Movie"}</span>
          </div>
          <div class="chips">
            ${item.genres.map(genre => `<span class="chip">${escapeHtml(genre.name)}</span>`).join("")}
          </div>
          <p class="overview">${escapeHtml(item.overview || "No synopsis available.")}</p>
          ${creator ? `<p><span class="muted">${type === "tv" ? "Created by" : "Directed by"}:</span> ${escapeHtml(creator)}</p>` : ""}
          <button id="watchlist-btn" class="btn">+ Add to watchlist</button>
        </div>
      </div>
    </section>

    ${trailer ? `
    <section class="container details-section">
      <h2>Trailer</h2>
      <div class="trailer">
        <iframe src="https://www.youtube.com/embed/${escapeHtml(trailer.key)}" title="${title} trailer" allowfullscreen></iframe>
      </div>
    </section>` : ""}

    ${cast.length ? `
    <section class="container details-section">
      <h2>Cast</h2>
      <div class="row">${cast.map(castCard).join("")}</div>
    </section>` : ""}

    ${similar.length ? `
    <section class="container details-section">
      <h2>More Like This</h2>
      <div class="row">${similar.map(item => posterCard(item, type)).join("")}</div>
    </section>` : ""}

    <section class="container details-section">
      <h2>User Reviews</h2>
      <div id="review-list" class="reviews"></div>
      ${getCurrentUser()
        ? reviewFormHtml()
        : `<p class="muted"><a class="link" href="${loginLink()}">Log in</a> to write a review.</p>`}
    </section>`;
}


function loginLink() {
  return "login.html?next=" + encodeURIComponent("details.html" + location.search);
}

async function loadDetails() {
  if (!id) {
    box.innerHTML = '<p class="message error">No title selected. Go back and pick a movie or series.</p>';
    return;
  }
  try {
   
    const item = await tmdb(`/${type}/${id}`, { append_to_response: "credits,videos,similar" });
    document.title = getTitle(item) + " | CineBox";
    box.innerHTML = renderDetails(item);
    
  } catch (error) {
    showError(box, error);
  }
}

loadDetails();