function load(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    return fallback; // broken data or storage blocked: use the default
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUsers() {
  return load("cinebox_users", []);
}

function getCurrentUser() {
  const email = load("cinebox_current_user", null);
  return getUsers().find(user => user.email === email) || null;
}

function setCurrentUser(email) {
  save("cinebox_current_user", email);
}

function logout() {
  localStorage.removeItem("cinebox_current_user");
}

function watchlistKey() {
  const user = getCurrentUser();
  return user ? "cinebox_watchlist_" + user.email : null;
}

function getWatchlist() {
  const key = watchlistKey();
  return key ? load(key, []) : [];
}

function saveWatchlist(list) {
  save(watchlistKey(), list);
}

function findInWatchlist(type, id) {
  return getWatchlist().find(item => item.type === type && item.id === id);
}

function addToWatchlist(item) {
  const list = getWatchlist();
  list.unshift(item); // newest at the top
  saveWatchlist(list);
}

function removeFromWatchlist(type, id) {
  const list = getWatchlist().filter(item => !(item.type === type && item.id === id));
  saveWatchlist(list);
}

function updateWatchlistItem(type, id, changes) {
  const list = getWatchlist();
  const item = list.find(i => i.type === type && i.id === id);
  if (item) Object.assign(item, changes);
  saveWatchlist(list);
}

function getReviews(type, id) {
  const all = load("cinebox_reviews", {});
  return all[type + "-" + id] || [];
}

function addReview(type, id, review) {
  const all = load("cinebox_reviews", {});
  const key = type + "-" + id;
  if (!all[key]) all[key] = [];
  all[key].unshift(review);
  save("cinebox_reviews", all);
}