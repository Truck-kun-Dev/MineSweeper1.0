let rows = 9;
let cols = 9;
let mines = 10;

let board = [];
let gameOver = false;
let firstClick = true;

let flagsPlaced = 0;
let revealedCells = 0;

let timer = 0;
let timerInterval;
let explodedMine = null;



// Start a new game
function startGame() {

    board = [];
    gameOver = false;
    firstClick = true;

    flagsPlaced = 0;
    revealedCells = 0;

    clearInterval(timerInterval);

    timer = 0;

    document.querySelector(".timer").textContent = "000";
    document.querySelector(".mineCounter").textContent = mines;

    createBoard();
}



// Create the board and cells
function createBoard() {

    const gameBoard = document.querySelector(".board");

    gameBoard.style.gridTemplateColumns =
        `repeat(${cols}, 28px)`;

    gameBoard.style.gridTemplateRows =
        `repeat(${rows}, 28px)`;

    gameBoard.innerHTML = "";

    board = [];

    for (let r = 0; r < rows; r++) {

        let row = [];

        for (let c = 0; c < cols; c++) {

            row.push({
                mine: false,
                revealed: false,
                flagged: false,
                count: 0
            });

            let cell = document.createElement("div");

            cell.classList.add("cell");

            cell.dataset.row = r;
            cell.dataset.col = c;

            cell.addEventListener("click", cellClick);
            cell.addEventListener("contextmenu", rightClick);

            gameBoard.appendChild(cell);
        }

        board.push(row);
    }
}



// Place mines on the board
function placeMines(safeRow, safeCol) {

    let placed = 0;

    while (placed < mines) {

        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * cols);

        if (board[r][c].mine) continue;

        if (r === safeRow && c === safeCol) continue;

        board[r][c].mine = true;

        placed++;
    }
}



// Calculate numbers around mines
function calculateNumbers() {

    for (let r = 0; r < rows; r++) {

        for (let c = 0; c < cols; c++) {

            if (board[r][c].mine) continue;

            let count = 0;

            for (let dr = -1; dr <= 1; dr++) {

                for (let dc = -1; dc <= 1; dc++) {

                    let nr = r + dr;
                    let nc = c + dc;

                    if (
                        nr >= 0 &&
                        nr < rows &&
                        nc >= 0 &&
                        nc < cols &&
                        board[nr][nc].mine
                    ) {
                        count++;
                    }
                }
            }

            board[r][c].count = count;
        }
    }
}



// Handle left click on a cell
function cellClick() {

    if (gameOver) return;

    let row = Number(this.dataset.row);
    let col = Number(this.dataset.col);

    if (firstClick) {

        placeMines(row, col);

        calculateNumbers();

        startTimer();

        firstClick = false;
    }

    revealCell(row, col);

    checkWin();
}



// Reveal a cell
function revealCell(row, col) {

    let cell = board[row][col];

    if (cell.revealed || cell.flagged) return;

    cell.revealed = true;

    revealedCells++;

    let div = document.querySelector(
        `[data-row="${row}"][data-col="${col}"]`
    );

    div.classList.add("revealed");

    if (cell.mine) {

        explodedMine = {
            row: row,
            col: col
        };

        div.textContent = "💣";

        div.classList.add("mineHit");

        loseGame();

        return;
    }

    if (cell.count > 0) {

        div.textContent = cell.count;

        const colors = {
            1: "#0000FF",
            2: "#008000",
            3: "#FF0000",
            4: "#000080",
            5: "#800000",
            6: "#008080",
            7: "#000000",
            8: "#808080"
        };

        div.style.color = colors[cell.count];

        return;
    }

    for (let dr = -1; dr <= 1; dr++) {

        for (let dc = -1; dc <= 1; dc++) {

            let nr = row + dr;
            let nc = col + dc;

            if (
                nr >= 0 &&
                nr < rows &&
                nc >= 0 &&
                nc < cols
            ) {
                revealCell(nr, nc);
            }
        }
    }
}



// Handle right click for flags
function rightClick(e) {

    e.preventDefault();

    if (gameOver) return;

    let row = Number(this.dataset.row);
    let col = Number(this.dataset.col);

    let cell = board[row][col];

    if (cell.revealed) return;

    cell.flagged = !cell.flagged;

    if (cell.flagged) {

        this.textContent = "🚩";

        flagsPlaced++;

    } else {

        this.textContent = "";

        flagsPlaced--;
    }

    document.querySelector(".mineCounter").textContent =
        mines - flagsPlaced;
}



// Check if player has won
function checkWin() {

    let totalSafeCells = rows * cols - mines;

    if (revealedCells === totalSafeCells) {

        gameOver = true;

        clearInterval(timerInterval);

        saveScore();

        alert("You Win!");
    }
}



// Handle losing the game
function loseGame() {

    gameOver = true;

    clearInterval(timerInterval);

    for (let r = 0; r < rows; r++) {

        for (let c = 0; c < cols; c++) {

            let cell = board[r][c];

            let div = document.querySelector(
                `[data-row="${r}"][data-col="${c}"]`
            );

            if (cell.mine) {

                div.textContent = "💣";

                if (
                    explodedMine &&
                    explodedMine.row === r &&
                    explodedMine.col === c
                ) {

                    div.classList.add("mineHit");

                } else {

                    div.classList.add("mineReveal");
                }
            }

            if (cell.flagged && !cell.mine) {

                div.textContent = "❌";

                div.classList.add("wrongFlag");
            }

            if(cell.flagged && cell.mine){

                div.textContent = "🚩";

                div.classList.add("correctFlag");
            }
        }
    }

    alert("Game Over");
}



// Start the game timer
function startTimer() {

    timerInterval = setInterval(() => {

        timer++;

        document.querySelector(".timer").textContent =
            String(timer).padStart(3, "0");

    }, 1000);
}



// Stop the timer
function stopTimer() {

    clearInterval(timerInterval);
}



// Save a winning score
function saveScore() {

    let scores =
        JSON.parse(localStorage.getItem("scores")) || [];

    scores.push(timer);

    scores.sort((a, b) => a - b);

    scores = scores.slice(0, 5);

    localStorage.setItem(
        "scores",
        JSON.stringify(scores)
    );

    updateLeaderboard();
}



// Update leaderboard table
function updateLeaderboard() {

    let scores =
        JSON.parse(localStorage.getItem("scores")) || [];

    let body =
        document.querySelector(".leaderboardBody");

    if (!body) return;

    body.innerHTML = "";

    scores.forEach((score, index) => {

        body.innerHTML += `
            <tr>
                <td>#${index + 1}</td>
                <td>${score}s</td>
                <td>${new Date().toLocaleDateString()}</td>
            </tr>
        `;
    });
}



// Save selected theme
function saveTheme(theme) {

    localStorage.setItem("theme", theme);

    document.body.dataset.theme = theme;
}



// Load saved theme
function loadTheme() {

    let theme =
        localStorage.getItem("theme") || "classic";

    document.body.dataset.theme = theme;
}



// Initialize the application
function initializeApp() {

    loadTheme();

    updateLeaderboard();

    startGame();
}



// Open windows from desktop icons
document.querySelectorAll(".icon").forEach(icon => {

    icon.addEventListener("dblclick", () => {

        const windowId = icon.dataset.window;
        const windowEl = document.getElementById(windowId);

        if (!windowEl) return;

        windowEl.classList.remove("hidden");

    });

});



// Close windows
document.querySelectorAll(".closeBtn").forEach(btn => {

    btn.addEventListener("click", () => {

        btn.closest(".window")
            .classList
            .add("hidden");

    });

});



// Make windows draggable
document.querySelectorAll(".window").forEach(windowEl => {

    const titleBar = windowEl.querySelector(".titleBar");

    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    titleBar.addEventListener("mousedown", (e) => {

        isDragging = true;

        offsetX = e.clientX - windowEl.offsetLeft;
        offsetY = e.clientY - windowEl.offsetTop;

        windowEl.style.zIndex = Date.now();

    });

    document.addEventListener("mousemove", (e) => {

        if (!isDragging) return;

        windowEl.style.left =
            `${e.clientX - offsetX}px`;

        windowEl.style.top =
            `${e.clientY - offsetY}px`;

    });

    document.addEventListener("mouseup", () => {

        isDragging = false;

    });

});



// Change difficulty
document.getElementById("difficulty")
    .addEventListener("change", function () {

        if (this.selectedIndex === 0) {

            rows = 9;
            cols = 9;
            mines = 10;

        } else if (this.selectedIndex === 1) {

            rows = 16;
            cols = 16;
            mines = 40;

        } else {

            rows = 16;
            cols = 30;
            mines = 99;

        }

        startGame();

    });

// Delete all leaderboard scores
function clearLeaderboard() {

    const confirmDelete = confirm(
        "Delete all leaderboard scores?"
    );

    if (!confirmDelete) return;

    localStorage.removeItem("scores");

    updateLeaderboard();
}



// Reset button
document.getElementById("resetBtn")
    .addEventListener("click", startGame);



// New button
document.getElementById("newBtn")
    .addEventListener("click", startGame);



// Smiley face button
document.querySelector(".face")
    .addEventListener("click", startGame);



window.addEventListener("load", initializeApp);

// Clear leaderboard button
document.getElementById("clearLeaderboardBtn")
    .addEventListener("click", clearLeaderboard);

