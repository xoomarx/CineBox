const tabs = document.querySelectorAll("#chart-tabs .tab");
const listBox = document.getElementById("chart-list");

let currentList = "top_rated";

function getType() {
  return document.querySelector('input[name="chart-type"]:checked').value;
}

function chartRow(item, rank, type) {
  // upcoming titles have no votes yet, so show the release date instead
  const detail = currentList === "upcoming"
    ? "Release: " + (getDate(item) || "TBA")
    : "★ " + formatRating(item);

  return `
    <a class="chart-row" href="details.html?type=${type}&id=${item.id}">
      <span class="rank">${rank}</span>
      <img src="${imageUrl(item.poster)}" alt="${escapeHtml(getTitle(item))} poster" loading="lazy">
      <div>
        <h3>${escapeHtml(getTitle(item))}</h3>
        <p class="muted">${getYear(item)} · ${detail}</p>
        <p class="chart-overview">${escapeHtml(item.overview)}</p>
      </div>
    </a>`;
}

async function loadChart() {
  const type = getType();
  try {
    const titles = await loadTitles();
    let list = titles.filter(item => item.type === type);

    if (currentList === "top_rated") {
      list = list.filter(item => !item.upcoming).sort((a, b) => b.rating - a.rating);
    } else if (currentList === "popular") {
      list = list.filter(item => !item.upcoming).sort((a, b) => b.popularity - a.popularity);
    } else {
      list = list.filter(item => item.upcoming).sort((a, b) => getDate(a).localeCompare(getDate(b)));
    }

    listBox.innerHTML = list.length
      ? list.slice(0, 20).map((item, index) => chartRow(item, index + 1, type)).join("")
      : '<p class="message">Nothing here yet.</p>';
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
