const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const colors = [
  { name: "Apricot", hex: "#F4B183", description: "A warm, soft orange inspired by the fruit." },
  { name: "Amethyst", hex: "#A88BC7", description: "A gentle purple named for a violet gemstone." },
  { name: "Aqua", hex: "#75C9C5", description: "A fresh blue-green like clear tropical water." },
  { name: "Azure", hex: "#70AEE5", description: "A bright, open blue inspired by a clear sky." },
  { name: "Almond", hex: "#C8AA87", description: "A soft, nutty beige with a hint of warmth." },
  { name: "Aster", hex: "#A7A0D5", description: "A calm lavender inspired by aster flowers." },
  { name: "Apple Green", hex: "#91B86C", description: "A lively leaf green with a crisp feel." },
  { name: "Antique Rose", hex: "#CD929D", description: "A muted rosy pink with a vintage softness." },
  { name: "Auburn", hex: "#A9674F", description: "A rich reddish brown like autumn leaves." },
  { name: "Arctic Blue", hex: "#9CCDE0", description: "A cool, pale blue inspired by glacial ice." },
  { name: "Avocado", hex: "#A5AD65", description: "A mellow yellow-green inspired by ripe avocado." },
  { name: "Ash Grey", hex: "#A6A6A0", description: "A quiet, balanced grey with a soft warmth." },
  { name: "Amber", hex: "#F4C66A", description: "A golden honey shade inspired by amber resin." }
];
const field = document.querySelector("#letter-field");
const board = document.querySelector("#board");
const line = document.querySelector("#connection-line");
const nextLetterLabel = document.querySelector("#next-letter");
const progressLabel = document.querySelector("#progress-label");
const progressBar = document.querySelector(".progress-track");
const progressFill = document.querySelector("#progress-fill");
const timerLabel = document.querySelector("#timer");
const hint = document.querySelector("#game-hint");
const completion = document.querySelector("#completion");
const finalTime = document.querySelector("#final-time");
const tiles = new Map();
let selected = [];
let seconds = 0;
let timerId = null;
let driftId = null;
let finished = false;
let hintTimeout = null;

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

function setPosition(tile, x, y) {
  tile.dataset.x = String(x);
  tile.dataset.y = String(y);
  tile.style.left = `${x}%`;
  tile.style.top = `${y}%`;
}

function drawConnections() {
  const points = selected.map((letter) => {
    const tile = tiles.get(letter);
    return `${tile.dataset.x},${tile.dataset.y}`;
  });
  line.setAttribute("points", points.join(" "));
}

function setNextLetter() {
  if (selected.length >= letters.length) return;
  const nextLetter = letters[selected.length];
  nextLetterLabel.textContent = nextLetter;
  tiles.forEach((tile, letter) => tile.classList.toggle("is-next", letter === nextLetter));
}

function showWrong(tile, letter) {
  tile.classList.remove("is-wrong");
  void tile.offsetWidth;
  tile.classList.add("is-wrong");
  hint.textContent = `${letter} can wait — find ${letters[selected.length]}.`;
  hint.classList.add("is-wrong");
  clearTimeout(hintTimeout);
  hintTimeout = setTimeout(() => {
    hint.classList.remove("is-wrong");
    hint.textContent = `Find ${letters[selected.length]} next.`;
  }, 950);
}

function completeGame() {
  finished = true;
  clearInterval(timerId);
  clearInterval(driftId);
  timerId = null;
  driftId = null;
  finalTime.textContent = formatTime(seconds);
  completion.hidden = false;
  document.querySelector("#play-again").focus();
}

function chooseLetter(letter, tile) {
  if (finished) return;
  if (letter !== letters[selected.length]) {
    showWrong(tile, letter);
    return;
  }
  if (selected.length === 0) {
    timerId = setInterval(() => {
      seconds += 1;
      timerLabel.textContent = formatTime(seconds);
    }, 1000);
    hint.textContent = "Nice start. Keep following the alphabet.";
  }
  selected.push(letter);
  tile.classList.add("is-correct");
  tile.setAttribute("aria-pressed", "true");
  progressLabel.textContent = `${selected.length} / 26`;
  progressBar.setAttribute("aria-valuenow", String(selected.length));
  progressFill.style.width = `${(selected.length / letters.length) * 100}%`;
  drawConnections();
  if (selected.length === letters.length) {
    nextLetterLabel.textContent = "✓";
    hint.textContent = "Every letter connected!";
    completeGame();
  } else {
    setNextLetter();
  }
}

function placeTiles() {
  const boardWidth = board.clientWidth;
  const boardHeight = board.clientHeight;
  const tileSize = Math.min(48, Math.max(38, boardWidth * .11));
  const padX = (tileSize / boardWidth) * 100;
  const padY = (tileSize / boardHeight) * 100;
  shuffle(letters).forEach((letter, index) => {
    let x;
    let y;
    if (!tiles.has(letter)) {
      const column = index % 7;
      const row = Math.floor(index / 7);
      x = padX + Math.random() * Math.max(1, 100 - padX * 2);
      y = padY + Math.random() * Math.max(1, 100 - padY * 2);
      x = padX + (column / 6) * (100 - padX * 2) + (Math.random() - .5) * 5;
      y = padY + (row / 3) * (100 - padY * 2) + (Math.random() - .5) * 7;
    } else {
      x = padX + Math.random() * (100 - padX * 2);
      y = padY + Math.random() * (100 - padY * 2);
    }
    setPosition(tiles.get(letter), Math.min(100 - padX, Math.max(padX, x)), Math.min(100 - padY, Math.max(padY, y)));
  });
  drawConnections();
}

function wander() {
  if (finished) return;
  const pad = 8;
  tiles.forEach((tile) => {
    if (tile.classList.contains("is-correct")) return;
    setPosition(tile, pad + Math.random() * (100 - pad * 2), pad + Math.random() * (100 - pad * 2));
  });
  drawConnections();
}

function colorTint(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16));
  const light = channels.map((channel) => Math.round(channel + (255 - channel) * .92));
  return `#${light.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function selectColor(color, button, announce = true) {
  document.documentElement.style.setProperty("--theme-color", color.hex);
  document.documentElement.style.setProperty("--theme-tint", colorTint(color.hex));
  document.documentElement.style.setProperty("--theme-ink", color.hex);
  document.querySelectorAll(".color-choice").forEach((choice) => {
    const isSelected = choice === button;
    choice.setAttribute("aria-pressed", String(isSelected));
  });
  document.querySelector("#color-name").textContent = color.name;
  document.querySelector("#color-description").textContent = color.description;
  document.querySelector("#color-hex").textContent = color.hex;
  const announcement = document.querySelector("#color-current");
  announcement.textContent = `A is for ${color.name}!`;
  if (announce) {
    announcement.classList.remove("is-announcing");
    void announcement.offsetWidth;
    announcement.classList.add("is-announcing");
  }
}

function buildPalette() {
  const palette = document.querySelector("#color-palette");
  colors.forEach((color, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "color-choice";
    button.setAttribute("aria-label", `${color.name}, ${color.hex}`);
    button.setAttribute("aria-pressed", "false");
    button.style.setProperty("--swatch", color.hex);
    button.style.setProperty("--swatch-check", index === 1 || index === 2 || index === 3 || index === 6 || index === 8 || index === 12 ? "#fff" : "#343434");
    const swatch = document.createElement("span");
    swatch.className = "color-swatch";
    swatch.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.className = "color-short";
    label.textContent = color.name;
    button.append(swatch, label);
    button.addEventListener("click", () => selectColor(color, button));
    palette.append(button);
    if (index === 0) selectColor(color, button, false);
  });
}

function startGame() {
  clearInterval(timerId);
  clearInterval(driftId);
  clearTimeout(hintTimeout);
  selected = [];
  seconds = 0;
  finished = false;
  timerId = null;
  completion.hidden = true;
  field.replaceChildren();
  tiles.clear();
  timerLabel.textContent = "0:00";
  progressLabel.textContent = "0 / 26";
  progressBar.setAttribute("aria-valuenow", "0");
  progressFill.style.width = "0%";
  hint.textContent = "Tap or click A to begin.";
  hint.classList.remove("is-wrong");
  line.setAttribute("points", "");
  shuffle(letters).forEach((letter) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "letter-tile";
    tile.textContent = letter;
    tile.setAttribute("aria-label", `Letter ${letter}`);
    tile.setAttribute("aria-pressed", "false");
    tile.addEventListener("click", () => chooseLetter(letter, tile));
    field.append(tile);
    tiles.set(letter, tile);
  });
  placeTiles();
  setNextLetter();
  driftId = setInterval(wander, 2300);
}

document.querySelector("#play-again").addEventListener("click", startGame);
window.addEventListener("resize", placeTiles);
buildPalette();
startGame();
