const tabs = document.querySelectorAll("#chart-tabs .tab");
const upcomingTab = document.getElementById("upcoming-tab");
const listBox = document.getElementById("chart-list");

let currentList = "top_rated";
let latestRequest = 0;

function getType() {
  return document.querySelector('input[name="chart-type"]:checked').value;
}

function chartRow(item, rank, type) {

  const detail = currentList === "upcoming"
    ? "Release: " + (getDate(item) || "TBA")
    : "★ " + formatRating(item);

  return `
    <a class="chart-row" href="details.html?type=${type}&id=${item.id}">
      <span class="rank">${rank}</span>
      <img src="${imageUrl(item.poster_path, "w92")}" alt="${escapeHtml(getTitle(item))} poster" loading="lazy">
      <div>
        <h3>${escapeHtml(getTitle(item))}</h3>
        <p class="muted">${getYear(item)} · ${detail}</p>
        <p class="chart-overview">${escapeHtml(item.overview)}</p>
      </div>
    </a>`;
}
async function loadChart() {
  const type = getType();
  upcomingTab.textContent = type === "tv" ? "On The Air" : "Upcoming";
  const list = type === "tv" && currentList === "upcoming" ? "on_the_air" : currentList;

  const thisRequest = ++latestRequest;
  listBox.innerHTML = '<p class="message">Loading...</p>';
  try {
    const data = await tmdb(`/${type}/${list}`);
    if (thisRequest !== latestRequest) return; 
    listBox.innerHTML = data.results.map((item, index) => chartRow(item, index + 1, type)).join("");
  } catch (error) {
    showError(listBox, error);
  }
}
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    currentList = tab.dataset.list;
    loadChart();
  });
});

document.querySelectorAll('input[name="chart-type"]').forEach(radio => {
  radio.addEventListener("change", loadChart);
});

loadChart();