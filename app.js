const SECRET_PASSCODE = "ouranniversary"; 

const CROSSWORD_ASCII = [
  "...................S.....",
  "............CRUMBL.E.....",
  "...............A...A.....",
  ".....Z.........RITAS.....",
  "...B.A..M..B...I...I.....",
  "...L.C..A.FOOTBALL.D.....",
  "...U.H..D..O.H.S..CELSIUS",
  "...E.H..I..N.E...........",
  "...MORRISCATHOLIC........",
  "...O.Y..O..O.F...M.......",
  "...U.A..N..N.F...R.......",
  ".C.N.N..H....I...W.......",
  ".U.T....O....C...A.......",
  "ORLANDO.T..THEHUNT.......",
  ".L.I....E........T.......",
  ".Y.N.THELANDING..........",
  ".S......................."
];

const HINTS = [
  "1. Down: Where we went to prom weekend",
  "2. Across: Where we used to do reviews of",
  "3. Down: Where I'd say we really started talking",
  "4. Down: Concert we went to together",
  "5. Across: Our favorite italian ice place",
  "6. Down: Where we went skiing",
  "7. Down: Where we went to prom",
  "8. Down: Where you live",
  "9. Across: game you'd watch me play",
  "10. Down: Where we went out to dinner the first time",
  "11. Across: Promposal theme",
  "12. Down: School we met",
  "13. Down: Your favorite physics teacher",
  "14. Down: Ice cream store I'd visit you at",
  "15. Across: Last place I saw you",
  "16. Across: Horse race we went to",
  "17. Across: Last resturant we went to together",
];

const rows = CROSSWORD_ASCII.length;
const cols = CROSSWORD_ASCII[0].length;
const gridData = Array.from({ length: rows }, () => Array(cols).fill(null));

document.getElementById("auth-btn").addEventListener("click", validatePasscode);
document.getElementById("passcode-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") validatePasscode();
});

function validatePasscode() {
  const input = document.getElementById("passcode-input").value;
  if (input === SECRET_PASSCODE) {
    document.getElementById("auth-overlay").classList.add("hidden");
    document.getElementById("app-container").classList.remove("hidden");
    initCrossword();
  } else {
    document.getElementById("auth-error").textContent = "Incorrect passcode. Try again!";
  }
}

function initCrossword() {
  const gridEl = document.getElementById("crossword-grid");
  const hintListEl = document.getElementById("hint-list");

  gridEl.style.gridTemplateColumns = `repeat(${cols}, var(--cell-size))`;

  HINTS.forEach(h => {
    const li = document.createElement("li");
    li.textContent = h;
    hintListEl.appendChild(li);
  });

  let currentNum = 1;
  const isLetter = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && CROSSWORD_ASCII[r][c] !== '.';

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = CROSSWORD_ASCII[r][c];
      if (ch === '.') continue;

      const startsAcross = isLetter(r, c + 1) && !isLetter(r, c - 1);
      const startsDown = isLetter(r + 1, c) && !isLetter(r - 1, c);
      let num = 0;
      if (startsAcross || startsDown) num = currentNum++;

      gridData[r][c] = { letter: ch, number: num, inputEl: null, cellEl: null };
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellDiv = document.createElement("div");
      cellDiv.className = "cell";

      if (!gridData[r][c]) {
        cellDiv.classList.add("empty");
      } else {
        const cellInfo = gridData[r][c];
        cellInfo.cellEl = cellDiv;

        if (cellInfo.number > 0) {
          const numSpan = document.createElement("span");
          numSpan.className = "cell-num";
          numSpan.textContent = cellInfo.number;
          cellDiv.appendChild(numSpan);
        }

        const input = document.createElement("input");
        input.maxLength = 1;
        cellInfo.inputEl = input;

        input.addEventListener("input", (e) => {
          const val = e.target.value.toUpperCase();
          e.target.value = val;
          if (val) navigateNext(r, c);
        });

        input.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !input.value) {
            navigatePrev(r, c);
          } else if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            handleArrow(r, c, e.key);
          }
        });

        cellDiv.appendChild(input);
      }
      gridEl.appendChild(cellDiv);
    }
  }

  document.getElementById("check-btn").addEventListener("click", checkAnswers);
  document.getElementById("reveal-btn").addEventListener("click", revealAnswers);
}

function focusCell(r, c) {
  if (r >= 0 && r < rows && c >= 0 && c < cols && gridData[r][c]) {
    gridData[r][c].inputEl.focus();
    gridData[r][c].inputEl.select();
  }
}

function navigateNext(r, c) {
  if (c + 1 < cols && gridData[r][c + 1]) focusCell(r, c + 1);
  else if (r + 1 < rows && gridData[r + 1][c]) focusCell(r + 1, c);
}

function navigatePrev(r, c) {
  if (c - 1 >= 0 && gridData[r][c - 1]) focusCell(r, c - 1);
  else if (r - 1 >= 0 && gridData[r - 1][c]) focusCell(r - 1, c);
}

function handleArrow(r, c, key) {
  if (key === "ArrowRight") focusCell(r, c + 1);
  if (key === "ArrowLeft") focusCell(r, c - 1);
  if (key === "ArrowDown") focusCell(r + 1, c);
  if (key === "ArrowUp") focusCell(r - 1, c);
}

function checkAnswers() {
  let correct = 0;
  let total = 0;
  const statusLabel = document.getElementById("status-label");

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = gridData[r][c];
      if (!cell) continue;
      total++;

      const val = cell.inputEl.value.trim();
      cell.cellEl.style.backgroundColor = "";

      if (!val) {
        cell.cellEl.style.backgroundColor = "var(--cell-bg-white)";
      } else if (val === cell.letter) {
        cell.cellEl.style.backgroundColor = "var(--correct-green)";
        correct++;
      } else {
        cell.cellEl.style.backgroundColor = "var(--wrong-red)";
      }
    }
  }

  if (correct === total) {
    statusLabel.textContent = "🎉 Perfect! You solved the whole puzzle!";
    statusLabel.style.color = "#2e7d32";
  } else {
    statusLabel.textContent = `Progress: ${correct} / ${total} cells correct.`;
    statusLabel.style.color = "#c62828";
  }
}

function revealAnswers() {
  const statusLabel = document.getElementById("status-label");
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = gridData[r][c];
      if (!cell) continue;
      cell.inputEl.value = cell.letter;
      cell.cellEl.style.backgroundColor = "var(--correct-green)";
    }
  }
  statusLabel.textContent = "Puzzle revealed!";
  statusLabel.style.color = "#1565c0";
}
