
const form = document.getElementById("filters");
const queryInput = document.getElementById("query");
const genreSelect = document.getElementById("genre");
const grid = document.getElementById("grid");
const info = document.getElementById("results-info");
const loadMoreBtn = document.getElementById("load-more");

const PAGE_SIZE = 24; // how many cards we show before "Load more"
let allTitles = [];   // filled once from data/titles.json
let results = [];     // the titles that match the current filters
let shown = 0;        // how many of "results" are on the screen

// Start with values from the link, e.g. browse.html?q=batman or browse.html?type=tv
const urlParams = new URLSearchParams(location.search);
queryInput.value = urlParams.get("q") || "";
if (urlParams.get("type") === "tv") form.elements.type.value = "tv";

function getFilters() {
  return {
    type: form.elements.type.value,
    query: queryInput.value.trim().toLowerCase(),
    genre: genreSelect.value,
    year: document.getElementById("year").value,
    rating: document.getElementById("rating").value,
    sort: document.getElementById("sort").value
  };
}

// Builds the genre list from the titles we have (a Set removes duplicates).
function fillGenres(type) {
  const genres = new Set();
  allTitles.filter(item => item.type === type).forEach(item => {
    item.genres.forEach(genre => genres.add(genre));
  });
  genreSelect.innerHTML = '<option value="">All genres</option>' +
    [...genres].sort().map(genre => `<option value="${escapeHtml(genre)}">${escapeHtml(genre)}</option>`).join("");
}

function getResults(filters) {
  const list = allTitles.filter(item =>
    item.type === filters.type &&
    !item.upcoming &&
    (!filters.query || item.title.toLowerCase().includes(filters.query)) &&
    (!filters.genre || item.genres.includes(filters.genre)) &&
    (!filters.year || String(item.year) === filters.year) &&
    (!filters.rating || item.rating >= Number(filters.rating))
  );

  if (filters.sort === "popularity") list.sort((a, b) => b.popularity - a.popularity);
  if (filters.sort === "rating") list.sort((a, b) => b.rating - a.rating);
  if (filters.sort === "newest") list.sort((a, b) => getDate(b).localeCompare(getDate(a)));
  if (filters.sort === "title") list.sort((a, b) => getTitle(a).localeCompare(getTitle(b)));
  return list;
}

// Shows the next PAGE_SIZE cards under the ones already on screen.
function showMore() {
  const next = results.slice(shown, shown + PAGE_SIZE);
  grid.insertAdjacentHTML("beforeend", next.map(posterCard).join(""));
  shown += next.length;
  loadMoreBtn.hidden = shown >= results.length;
}

// Runs every time a filter changes: start again from the first card.
function showResults() {
  const filters = getFilters();
  results = getResults(filters);
  shown = 0;
  grid.innerHTML = "";
  info.textContent = results.length + " titles found";
  if (results.length === 0) {
    grid.innerHTML = '<p class="message">No titles match your filters.</p>';
  }
  showMore();
}

// ----- Events -----
// "input" fires on every key typed and every select/radio change
form.addEventListener("input", event => {
  if (event.target.name === "type") fillGenres(form.elements.type.value);
  showResults();
});

form.addEventListener("submit", event => {
  event.preventDefault(); // pressing Enter should not reload the page
  showResults();
});

form.addEventListener("reset", () => {
  // the browser clears the inputs right AFTER this event, so we wait one tick
  setTimeout(() => {
    fillGenres(form.elements.type.value);
    showResults();
  });
});

loadMoreBtn.addEventListener("click", showMore);

async function init() {
  try {
    allTitles = await loadTitles();
  } catch (error) {
    showError(grid, error);
    return;
  }
  fillGenres(form.elements.type.value);
  showResults();
}

init();
