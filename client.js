const socket = io();
let roomId;
let mySymbol = null;
let currentTurn = null;

document.getElementById("joinBtn").onclick = () => {
    roomId = document.getElementById("roomInput").value;
    socket.emit("joinRoom", roomId);
};

const cells = document.querySelectorAll(".cell");
const playAgainBtn = document.getElementById("playAgain");
const infoDiv = document.getElementById("info");

function updateScores(scores) {
    document.getElementById("scoreX").textContent = scores.X;
    document.getElementById("scoreO").textContent = scores.O;
    document.getElementById("scoreDraw").textContent = scores.draw;
    document.getElementById("scoreboard").style.display = "block";
}

cells.forEach(cell => {
    cell.addEventListener("click", () => {
        if (mySymbol && currentTurn === mySymbol && cell.textContent === "") {
            socket.emit("makeMove", { roomId, cellIndex: cell.dataset.index });
        }
    });
});

playAgainBtn.onclick = () => {
    socket.emit("restartGame", { roomId });
    playAgainBtn.style.display = "none";
};

socket.on("symbolAssigned", (symbol) => {
    mySymbol = symbol;
    infoDiv.textContent = "You are " + symbol;
});

socket.on("gameStart", (data) => {
    currentTurn = data.turn;
    infoDiv.textContent = "Game started! " + currentTurn + "'s turn";
    updateScores(data.scores);
});

socket.on("updateBoard", (data) => {
    cells[data.cellIndex].textContent = data.symbol;
});

socket.on("turnChange", (turn) => {
    currentTurn = turn;
    infoDiv.textContent = "It's " + turn + "'s turn";
});

socket.on("gameOver", ({ winner, scores }) => {
    if (winner === "draw") {
        infoDiv.textContent = "Game Draw!";
    } else if (winner === mySymbol) {
        infoDiv.textContent = "You Win!";
    } else {
        infoDiv.textContent = "You Lose!";
    }
    playAgainBtn.style.display = "block";
    updateScores(scores);
});

socket.on("restartBoard", ({ turn, scores }) => {
    cells.forEach(cell => cell.textContent = "");
    currentTurn = turn;
    infoDiv.textContent = "New Game! " + turn + "'s turn";
    updateScores(scores);
});

socket.on("roomFull", () => {
    alert("Room is already full!");
});
