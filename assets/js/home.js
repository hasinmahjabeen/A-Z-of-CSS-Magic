// Keep the catalogue in this one list so names, descriptions and status stay together.
const games = [
  ["A", "Alphabet Connect", "Catch each letter in order before it wanders away.", "ready"], ["B", "Bounce", "Keep a bright little ball in motion."],
  ["C", "Color", "Play with color, contrast and quick choices."], ["D", "Dash", "Make a dash through a playful challenge."],
  ["E", "Echo", "Listen, remember and repeat a pattern."], ["F", "Flip", "Turn things around with a nimble little flip."],
  ["G", "Glow", "Guide a soft glow through the dark."], ["H", "Hop", "Hop between small floating stepping stones."],
  ["I", "Invert", "Switch the scene and see it differently."], ["J", "Juggle", "Keep a few things happily in the air."],
  ["K", "Kaleidoscope", "Make shifting patterns from simple shapes."], ["L", "Loop", "Find a satisfying rhythm that comes around."],
  ["M", "Match", "Spot pairs hiding in a cheerful set."], ["N", "Nudge", "Nudge each piece into the right place."],
  ["O", "Orbit", "Set little planets gently spinning."], ["P", "Pulse", "Tap along with a growing pulse."],
  ["Q", "Quirk", "A small surprise with a curious twist."], ["R", "Ripple", "Send soft ripples across a quiet pond."],
  ["S", "Slide", "Slide pieces into a satisfying pattern."], ["T", "Tilt", "Tilt the world to guide your way."],
  ["U", "Unwind", "Untangle a line one turn at a time."], ["V", "Vanish", "Make shapes disappear with a clever move."],
  ["W", "Wiggle", "Give a wobbly shape room to move."], ["X", "X marks it", "Find the mark in a little visual puzzle."],
  ["Y", "Yoyo", "Keep a yoyo going with good timing."], ["Z", "Zoom", "Look closer and find what changed."]
].map(([letter, name, description, status = "upcoming"]) => ({ letter, name, description, status }));

const gameGrid = document.querySelector("#game-grid");
const searchInput = document.querySelector("#game-search");
const emptyState = document.querySelector("#empty-state");
const countLabel = document.querySelector("#collection-count");
const readyCount = document.querySelector("#ready-count");
const upcomingCount = document.querySelector("#upcoming-count");
const filterButtons = [...document.querySelectorAll(".filter-button")];
let activeFilter = "all";

function renderGames() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visibleGames = games.filter((game) => {
    const matchesQuery = `${game.letter} ${game.name} ${game.description}`.toLocaleLowerCase().includes(query);
    const matchesFilter = activeFilter === "all" || game.status === activeFilter;
    return matchesQuery && matchesFilter;
  });

  gameGrid.replaceChildren(...visibleGames.map((game) => {
    const card = document.createElement("a");
    card.className = "game-card";
    card.href = `games/${game.letter}/index.html`;
    card.setAttribute("aria-label", `${game.letter}: ${game.name}. ${game.status === "ready" ? "Play" : "Coming soon"}`);

    const top = document.createElement("span");
    top.className = "card-top";
    const letter = document.createElement("span");
    letter.className = "game-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = game.letter;
    const status = document.createElement("span");
    status.className = `status${game.status === "ready" ? " ready" : ""}`;
    status.textContent = game.status === "ready" ? "Ready" : "Coming soon";
    top.append(letter, status);

    const name = document.createElement("span");
    name.className = "game-name";
    name.textContent = game.name;
    const description = document.createElement("span");
    description.className = "game-description";
    description.textContent = game.description;
    const action = document.createElement("span");
    action.className = "card-action";
    action.innerHTML = game.status === "ready" ? 'Play <span aria-hidden="true">→</span>' : 'Coming soon <span aria-hidden="true">·</span>';
    card.append(top, name, description, action);
    return card;
  }));
  emptyState.hidden = visibleGames.length > 0;
  countLabel.textContent = `Showing ${visibleGames.length} of ${games.length} games`;
}

readyCount.textContent = games.filter((game) => game.status === "ready").length;
upcomingCount.textContent = games.filter((game) => game.status === "upcoming").length;
searchInput.addEventListener("input", renderGames);
filterButtons.forEach((button) => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  filterButtons.forEach((item) => {
    const selected = item === button;
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  renderGames();
}));
renderGames();

