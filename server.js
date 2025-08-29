<<<<<<< HEAD
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

const rooms = {}; // track players, board, turn, score

io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("joinRoom", (roomId) => {
        if (!rooms[roomId]) {
            rooms[roomId] = {
                players: [],
                board: Array(9).fill(null),
                turn: "X",
                scores: { X: 0, O: 0, draw: 0 }
            };
        }

        const room = rooms[roomId];

        if (room.players.length >= 2) {
            socket.emit("roomFull");
            return;
        }

        const symbol = room.players.length === 0 ? "X" : "O";
        room.players.push({ id: socket.id, symbol });

        socket.join(roomId);
        socket.emit("symbolAssigned", symbol);
        console.log(`${socket.id} joined ${roomId} as ${symbol}`);

        if (room.players.length === 2) {
            io.to(roomId).emit("gameStart", {
                turn: room.turn,
                scores: room.scores
            });
        }
    });

    socket.on("makeMove", ({ roomId, cellIndex }) => {
        const room = rooms[roomId];
        if (!room) return;

        const player = room.players.find(p => p.id === socket.id);
        if (!player) return;

        if (room.turn !== player.symbol) return; // not your turn
        if (room.board[cellIndex]) return; // already filled

        room.board[cellIndex] = player.symbol;

        io.to(roomId).emit("updateBoard", { cellIndex, symbol: player.symbol });

        // Check win/draw
        const winner = checkWinner(room.board);
        if (winner) {
            room.scores[winner]++;
            io.to(roomId).emit("gameOver", { winner, scores: room.scores });
            return;
        }
        if (room.board.every(cell => cell)) {
            room.scores.draw++;
            io.to(roomId).emit("gameOver", { winner: "draw", scores: room.scores });
            return;
        }

        // Switch turn
        room.turn = room.turn === "X" ? "O" : "X";
        io.to(roomId).emit("turnChange", room.turn);
    });

    socket.on("restartGame", ({ roomId }) => {
        const room = rooms[roomId];
        if (!room) return;

        room.board = Array(9).fill(null);
        room.turn = "X"; // X always starts

        io.to(roomId).emit("restartBoard", {
            turn: room.turn,
            scores: room.scores
        });
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        for (const roomId in rooms) {
            rooms[roomId].players = rooms[roomId].players.filter(p => p.id !== socket.id);
        }
    });
});

function checkWinner(board) {
    const wins = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
        [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    for (let [a, b, c] of wins) {
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

server.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://0.0.0.0:3000");
});
=======
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

const rooms = {}; // track players, board, turn, score

io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("joinRoom", (roomId) => {
        if (!rooms[roomId]) {
            rooms[roomId] = {
                players: [],
                board: Array(9).fill(null),
                turn: "X",
                scores: { X: 0, O: 0, draw: 0 }
            };
        }

        const room = rooms[roomId];

        if (room.players.length >= 2) {
            socket.emit("roomFull");
            return;
        }

        const symbol = room.players.length === 0 ? "X" : "O";
        room.players.push({ id: socket.id, symbol });

        socket.join(roomId);
        socket.emit("symbolAssigned", symbol);
        console.log(`${socket.id} joined ${roomId} as ${symbol}`);

        if (room.players.length === 2) {
            io.to(roomId).emit("gameStart", {
                turn: room.turn,
                scores: room.scores
            });
        }
    });

    socket.on("makeMove", ({ roomId, cellIndex }) => {
        const room = rooms[roomId];
        if (!room) return;

        const player = room.players.find(p => p.id === socket.id);
        if (!player) return;

        if (room.turn !== player.symbol) return; // not your turn
        if (room.board[cellIndex]) return; // already filled

        room.board[cellIndex] = player.symbol;

        io.to(roomId).emit("updateBoard", { cellIndex, symbol: player.symbol });

        // Check win/draw
        const winner = checkWinner(room.board);
        if (winner) {
            room.scores[winner]++;
            io.to(roomId).emit("gameOver", { winner, scores: room.scores });
            return;
        }
        if (room.board.every(cell => cell)) {
            room.scores.draw++;
            io.to(roomId).emit("gameOver", { winner: "draw", scores: room.scores });
            return;
        }

        // Switch turn
        room.turn = room.turn === "X" ? "O" : "X";
        io.to(roomId).emit("turnChange", room.turn);
    });

    socket.on("restartGame", ({ roomId }) => {
        const room = rooms[roomId];
        if (!room) return;

        room.board = Array(9).fill(null);
        room.turn = "X"; // X always starts

        io.to(roomId).emit("restartBoard", {
            turn: room.turn,
            scores: room.scores
        });
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        for (const roomId in rooms) {
            rooms[roomId].players = rooms[roomId].players.filter(p => p.id !== socket.id);
        }
    });
});

function checkWinner(board) {
    const wins = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
        [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    for (let [a, b, c] of wins) {
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

server.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://0.0.0.0:3000");
});
>>>>>>> 004b45d35af12dc4c27457b3297c72d0b49ab6a3
