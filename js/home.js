const hero = document.getElementById("hero");

function showHero(movie) {
  if (movie.backdrop_path) {
    hero.style.backgroundImage = `url("${imageUrl(movie.backdrop_path, "original")}")`;
  }
  hero.innerHTML = `
    <div class="container hero-content">
      <span class="tag">Trending this week</span>
      <h1>${escapeHtml(getTitle(movie))}</h1>
      <p class="hero-meta">★ ${formatRating(movie)} · ${getYear(movie)}</p>
      <p class="hero-overview">${escapeHtml(movie.overview)}</p>
      <a class="btn" href="details.html?type=movie&id=${movie.id}">View details</a>
    </div>`;
}

function fillRow(rowId, items, type) {
  document.getElementById(rowId).innerHTML = items.map(item => posterCard(item, type)).join("");
}

async function loadHome() {
  try {
    // ask TMDB for the 3 lists at the same time instead of one after another
    const [movies, series, topRated] = await Promise.all([
      tmdb("/trending/movie/week"),
      tmdb("/trending/tv/week"),
      tmdb("/movie/top_rated")
    ]);

    showHero(movies.results[0]);
    fillRow("trending-movies", movies.results, "movie");
    fillRow("trending-tv", series.results, "tv");
    fillRow("top-rated", topRated.results, "movie");
  } catch (error) {
    showError(hero.querySelector(".hero-content"), error);
  }
}

loadHome();