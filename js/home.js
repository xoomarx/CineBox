
const hero = document.getElementById("hero");

function showHero(movie) {
  if (movie.backdrop) {
    hero.style.backgroundImage = `url("${movie.backdrop}")`;
  }
  hero.innerHTML = `
    <div class="container hero-content">
      <span class="tag">Most popular</span>
      <h1>${escapeHtml(getTitle(movie))}</h1>
      <p class="hero-meta">★ ${formatRating(movie)} · ${getYear(movie)}</p>
      <p class="hero-overview">${escapeHtml(movie.overview)}</p>
      <a class="btn" href="details.html?type=movie&id=${movie.id}">View details</a>
    </div>`;
}

function fillRow(rowId, items) {
  document.getElementById(rowId).innerHTML = items.map(posterCard).join("");
}

async function loadHome() {
  try {
    const titles = await loadTitles();
    // upcoming titles are not out yet, so they only appear in Top Charts
    const released = titles.filter(item => !item.upcoming);

    const movies = released.filter(item => item.type === "movie")
      .sort((a, b) => b.popularity - a.popularity);
    const series = released.filter(item => item.type === "tv")
      .sort((a, b) => b.popularity - a.popularity);
    // [...movies] makes a copy, so sorting it doesn't change "movies"
    const topRated = [...movies].sort((a, b) => b.rating - a.rating);

    showHero(movies[0]);
    fillRow("trending-movies", movies.slice(0, 20));
    fillRow("trending-tv", series.slice(0, 20));
    fillRow("top-rated", topRated.slice(0, 20));
  } catch (error) {
    showError(hero.querySelector(".hero-content"), error);
  }
}

loadHome();
