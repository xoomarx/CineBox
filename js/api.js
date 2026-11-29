const API_KEY = "4ffc3093c359d5cdbfb4cd27d84eedc1";
const API_BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/";

async function tmdb(path, params = {}) {
  if (API_KEY === "PASTE_YOUR_TMDB_KEY_HERE") {
    throw new Error("Missing TMDB API key. Open js/api.js and paste your key.");
  }

   const url = new URL(API_BASE + path);
  url.searchParams.set("api_key", API_KEY);
  for (const key in params) {
    if (params[key] !== "" && params[key] !== undefined) {
      url.searchParams.set(key, params[key]);
    }
}

 const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not load data from TMDB (error " + response.status + ").");
  }
  return response.json();
}

function imageUrl(path, size = "w342") {
  return path ? IMG_BASE + size + path : "img/no-poster.svg";
}
