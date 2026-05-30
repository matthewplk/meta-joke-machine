const API_URL =
  "https://official-joke-api.appspot.com/random_joke";

const state = {
  joke: null,
  viewed: Number(localStorage.getItem("viewedCount") || 0),
  favorites: JSON.parse(
    localStorage.getItem("favorites") || "[]"
  ),
  screen: "home",
  revealed: false,
  focusIndex: 0,
  favoriteFocus: 0
};

const viewCountEl = document.getElementById("viewCount");

const homeScreen =
  document.getElementById("homeScreen");

const favoritesScreen =
  document.getElementById("favoritesScreen");

const loadingScreen =
  document.getElementById("loadingScreen");

const setupEl =
  document.getElementById("setup");

const punchlineEl =
  document.getElementById("punchline");

const buttons =
  [...document.querySelectorAll(".button")];

const favoriteList =
  document.getElementById("favoriteList");

const favoriteDetail =
  document.getElementById("favoriteDetail");

function saveState() {
  localStorage.setItem(
    "favorites",
    JSON.stringify(state.favorites)
  );

  localStorage.setItem(
    "viewedCount",
    state.viewed
  );
}

function updateCounter() {
  viewCountEl.textContent = state.viewed;
}

function setLoading(show) {
  loadingScreen.classList.toggle(
    "hidden",
    !show
  );
}

async function fetchJoke() {
  try {
    setLoading(true);

    const response =
      await fetch(API_URL);

    const joke =
      await response.json();

    state.joke = joke;
    state.revealed = false;

    setupEl.textContent =
      joke.setup;

    punchlineEl.textContent =
      joke.punchline;

    punchlineEl.classList.remove(
      "visible"
    );

    state.viewed++;
    updateCounter();
    saveState();
  } catch (e) {
    setupEl.textContent =
      "Unable to load joke.";
  } finally {
    setLoading(false);
  }
}

function revealPunchline() {
  if (state.revealed) return;

  state.revealed = true;

  punchlineEl.classList.add(
    "visible"
  );
}

function addFavorite() {
  if (!state.joke) return;

  const exists =
    state.favorites.some(
      f => f.id === state.joke.id
    );

  if (!exists) {
    state.favorites.push(state.joke);
    saveState();
    renderFavorites();
  }
}

function renderFavorites() {
  favoriteList.innerHTML = "";

  if (!state.favorites.length) {
    favoriteList.innerHTML =
      "<div>No favorites yet</div>";
    return;
  }

  state.favorites.forEach(
    (joke, index) => {

      const item =
        document.createElement("div");

      item.className =
        "favorite-item";

      item.textContent =
        joke.setup;

      if (
        index === state.favoriteFocus
      ) {
        item.classList.add(
          "focused"
        );

        favoriteDetail.innerHTML =
          `
          <strong>${joke.setup}</strong>
          <br><br>
          ${joke.punchline}
        `;
      }

      favoriteList.appendChild(item);
    }
  );
}

function switchScreen(name) {
  state.screen = name;

  homeScreen.classList.remove(
    "active"
  );

  favoritesScreen.classList.remove(
    "active"
  );

  if (name === "home") {
    homeScreen.classList.add(
      "active"
    );
    updateFocus();
  }

  if (name === "favorites") {
    favoritesScreen.classList.add(
      "active"
    );
    renderFavorites();
  }
}

function updateFocus() {
  buttons.forEach(
    b => b.classList.remove("focused")
  );

  buttons[
    state.focusIndex
  ].classList.add(
    "focused"
  );
}

function activateHomeAction() {
  switch (state.focusIndex) {

    case 0:
      revealPunchline();
      break;

    case 1:
      fetchJoke();
      break;

    case 2:
      addFavorite();
      break;

    case 3:
      switchScreen(
        "favorites"
      );
      break;
  }
}

function handleHomeKeys(key) {

  if (
    key === "ArrowRight"
  ) {
    state.focusIndex =
      (state.focusIndex + 1)
      % buttons.length;

    updateFocus();
  }

  if (
    key === "ArrowLeft"
  ) {
    state.focusIndex =
      (state.focusIndex - 1 +
        buttons.length)
      % buttons.length;

    updateFocus();
  }

  if (key === "Enter") {
    activateHomeAction();
  }
}

function handleFavoritesKeys(
  key
) {
  if (
    !state.favorites.length
  ) {
    if (key === "Enter") {
      switchScreen("home");
    }
    return;
  }

  if (
    key === "ArrowDown"
  ) {
    state.favoriteFocus =
      Math.min(
        state.favoriteFocus + 1,
        state.favorites.length - 1
      );

    renderFavorites();
  }

  if (
    key === "ArrowUp"
  ) {
    state.favoriteFocus =
      Math.max(
        state.favoriteFocus - 1,
        0
      );

    renderFavorites();
  }

  if (
    key === "ArrowLeft"
  ) {
    switchScreen("home");
  }

  if (key === "Enter") {
    switchScreen("home");
  }
}

document.addEventListener(
  "keydown",
  e => {

    if (
      state.screen === "home"
    ) {
      handleHomeKeys(
        e.key
      );
    } else {
      handleFavoritesKeys(
        e.key
      );
    }
  }
);

updateCounter();
updateFocus();
renderFavorites();
fetchJoke();
