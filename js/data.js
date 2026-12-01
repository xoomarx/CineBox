async function loadTitles() {
  let response;
  try {
    response = await fetch("data/titles.json");
  } catch (error) {
    
    throw new Error("Could not load data/titles.json. Open the site with Live Server.");
  }
  if (!response.ok) {
    throw new Error("Could not load data/titles.json (error " + response.status + ").");
  }
  return response.json();
}


function imageUrl(url) {
  return url || "img/no-poster.svg";
}
