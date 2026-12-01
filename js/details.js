const params = new URLSearchParams(location.search);
const type = params.get("type") === "tv" ? "tv" : "movie";
const id = Number(params.get("id"));
const box = document.getElementById("details");

function formatRuntime(item) {
  if (type === "tv") {
    return item.seasons + (item.seasons === 1 ? " season" : " seasons");
  }
  if (!item.runtime) return "";
  return Math.floor(item.runtime / 60) + "h " + (item.runtime % 60) + "m";
}

function castCard(person) {
  return `
    <div class="cast-card">
      <img src="${imageUrl(person.photo)}" alt="${escapeHtml(person.name)}" loading="lazy">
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

function renderDetails(item, similar) {
  const title = escapeHtml(getTitle(item));
  const creator = item.creator;
  const trailer = item.trailer; // the YouTube video id, or "" if there is none
  const cast = item.cast;
  const backdrop = item.backdrop
    ? `style="background-image: url('${item.backdrop}')"`
    : "";

  return `
    <section class="details-hero" ${backdrop}>
      <div class="container details-grid">
        <img class="details-poster" src="${imageUrl(item.poster)}" alt="${title} poster">
        <div class="details-info">
          <h1>${title} <span class="muted">(${getYear(item)})</span></h1>
          ${item.tagline ? `<p class="tagline">${escapeHtml(item.tagline)}</p>` : ""}
          <div class="meta">
            <span class="big-rating">★ ${formatRating(item)}/10</span>
            <span>${item.votes.toLocaleString()} votes</span>
            <span>${formatRuntime(item)}</span>
            <span>${type === "tv" ? "Series" : "Movie"}</span>
          </div>
          <div class="chips">
            ${item.genres.map(genre => `<span class="chip">${escapeHtml(genre)}</span>`).join("")}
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
        <iframe src="https://www.youtube.com/embed/${escapeHtml(trailer)}" title="${title} trailer" allowfullscreen></iframe>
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
      <div class="row">${similar.map(posterCard).join("")}</div>
    </section>` : ""}

    <section class="container details-section">
      <h2>User Reviews</h2>
      <div id="review-list" class="reviews"></div>
      ${getCurrentUser()
        ? reviewFormHtml()
        : `<p class="muted"><a class="link" href="${loginLink()}">Log in</a> to write a review.</p>`}
    </section>`;
}

// After logging in, come back to this same title
function loginLink() {
  return "login.html?next=" + encodeURIComponent("details.html" + location.search);
}

function setupWatchlistButton(item) {
  const button = document.getElementById("watchlist-btn");

  function refresh() {
    button.textContent = findInWatchlist(type, id) ? "✓ In your watchlist" : "+ Add to watchlist";
  }
  refresh();

  button.addEventListener("click", () => {
    if (!getCurrentUser()) {
      location.href = loginLink();
      return;
    }
    if (findInWatchlist(type, id)) {
      removeFromWatchlist(type, id);
    } else {
      addToWatchlist({
        id: id,
        type: type,
        title: getTitle(item),
        poster: item.poster,
        year: getYear(item),
        rating: item.rating,
        status: "plan",
        favorite: false
      });
    }
    refresh();
  });
}

function setupReviews() {
  const list = document.getElementById("review-list");

  function renderReviews() {
    const reviews = getReviews(type, id);
    list.innerHTML = reviews.length
      ? reviews.map(review => `
          <article class="review">
            <header>
              <strong>${escapeHtml(review.user)}</strong>
              <span class="badge">★ ${review.rating}/10</span>
              <time>${escapeHtml(review.date)}</time>
            </header>
            <p>${escapeHtml(review.text)}</p>
          </article>`).join("")
      : '<p class="muted">No reviews yet. Be the first!</p>';
  }
  renderReviews();

  const reviewForm = document.getElementById("review-form");
  if (!reviewForm) return; // not logged in, so there is no form

  reviewForm.addEventListener("submit", event => {
    event.preventDefault();
    const ratingInput = document.getElementById("review-rating");
    const textInput = document.getElementById("review-text");
    const text = textInput.value.trim();

    const okRating = setFieldError(ratingInput, ratingInput.value ? "" : "Pick a rating.");
    const okText = setFieldError(textInput, text.length < 10 ? "Write at least 10 characters." : "");
    if (!okRating || !okText) return;

    addReview(type, id, {
      user: getCurrentUser().name,
      rating: Number(ratingInput.value),
      text: text,
      date: new Date().toLocaleDateString()
    });
    reviewForm.reset();
    renderReviews();
  });
}

async function loadDetails() {
  if (!id) {
    box.innerHTML = '<p class="message error">No title selected. Go back and pick a movie or series.</p>';
    return;
  }
  try {
    const titles = await loadTitles();
    const item = titles.find(title => title.type === type && title.id === id);
    if (!item) {
      box.innerHTML = '<p class="message error">We could not find this title.</p>';
      return;
    }

    // "More Like This" = same type, shares at least one genre, best rated first
    const similar = titles
      .filter(other => other.type === type && other.id !== id &&
        other.genres.some(genre => item.genres.includes(genre)))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 12);

    document.title = getTitle(item) + " | CineBox";
    box.innerHTML = renderDetails(item, similar);
    setupWatchlistButton(item);
    setupReviews();
  } catch (error) {
    showError(box, error);
  }
}

loadDetails();
