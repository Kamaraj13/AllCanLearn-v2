// Complete Retro Games Suite with Difficulty Levels
class GameManager {
    constructor() {
        this.currentGame = null;
        this.gamesPanel = null;
        this.difficulty = 'medium';
    }

    init() {
        this.createGamesPanel();
        this.setupEventListeners();
    }

    createGamesPanel() {
        const panel = document.createElement("div");
        panel.id = "gamesPanel";
        panel.innerHTML = `
            <div class="games-header">
                <h3>🎮 Retro Games</h3>
                <button id="closeGames" class="close-btn">✕</button>
            </div>
            <div class="games-menu">
                <button class="game-btn game-btn-pink" data-game="tetris">🟦 Tetris</button>
                <button class="game-btn game-btn-blue" data-game="racing">🏎️ Racing</button>
                <button class="game-btn game-btn-green" data-game="snake">🐍 Snake</button>
                <button class="game-btn game-btn-orange" data-game="space">👾 Space</button>
                <button class="game-btn game-btn-purple" data-game="pong">🏓 Pong</button>
                <button class="game-btn game-btn-red" data-game="breakout">🧱 Bricks</button>
                <button class="game-btn game-btn-yellow" data-game="memory">🧠 Memory</button>
                <button class="game-btn game-btn-teal" data-game="frogger">🐸 Frogger</button>
            </div>
            <div class="difficulty-selector">
                <label>Difficulty:</label>
                <select id="difficultySelect">
                    <option value="easy">Easy</option>
                    <option value="medium" selected>Medium</option>
                    <option value="hard">Hard</option>
                </select>
            </div>
            <canvas id="gameCanvas" width="400" height="500"></canvas>
            <div class="game-controls">
                <div id="gameScore">Score: 0</div>
                <button id="pauseGame" class="control-btn">⏸️</button>
                <button id="restartGame" class="control-btn">🔄</button>
            </div>
        `;
        document.body.appendChild(panel);
        this.gamesPanel = panel;
    }

    setupEventListeners() {
        const closeBtn = document.getElementById("closeGames");
        if (closeBtn) {
            closeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.closeGames();
            });
        }

        document.querySelectorAll(".game-btn").forEach(btn => {
            btn.addEventListener("click", (e) => {
                this.startGame(e.target.closest('button').dataset.game);
            });
        });

        document.getElementById("difficultySelect")?.addEventListener("change", (e) => {
            this.difficulty = e.target.value;
        });

        document.getElementById("pauseGame")?.addEventListener("click", () => {
            if (this.currentGame) this.currentGame.togglePause();
        });

        document.getElementById("restartGame")?.addEventListener("click", () => {
            if (this.currentGame) this.currentGame.restart();
        });
    }

    startGame(gameType) {
        if (this.currentGame) this.currentGame.stop();
        
        const canvas = document.getElementById("gameCanvas");
        const ctx = canvas.getContext("2d");

        switch(gameType) {
            case "tetris":
                this.currentGame = new TetrisGame(canvas, ctx, this.difficulty);
                break;
            case "racing":
                this.currentGame = new RacingGame(canvas, ctx, this.difficulty);
                break;
            case "snake":
                this.currentGame = new SnakeGame(canvas, ctx, this.difficulty);
                break;
            case "space":
                this.currentGame = new SpaceGame(canvas, ctx, this.difficulty);
                break;
            case "pong":
                this.currentGame = new PongGame(canvas, ctx, this.difficulty);
                break;
            case "breakout":
                this.currentGame = new BreakoutGame(canvas, ctx, this.difficulty);
                break;
            case "memory":
                this.currentGame = new MemoryGame(canvas, ctx, this.difficulty);
                break;
            case "frogger":
                this.currentGame = new FroggerGame(canvas, ctx, this.difficulty);
                break;
        }

        if (this.currentGame) {
            this.currentGame.start();
        }
    }

    openGames() {
        this.gamesPanel.classList.add("active");
    }

    closeGames() {
        this.gamesPanel.classList.remove("active");
        if (this.currentGame) this.currentGame.stop();
    }

    updateScore(score) {
        const scoreEl = document.getElementById("gameScore");
        if (scoreEl) scoreEl.textContent = `Score: ${score}`;
    }
}

// TETRIS GAME
class TetrisGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.level = 1;
        this.dropSpeed = difficulty === 'easy' ? 400 : difficulty === 'hard' ? 150 : 250;
        this.tetrominos = [
            [[1,1,1,1]], [[1,1],[1,1]], [[1,0],[1,1],[0,1]], [[0,1],[1,1],[1,0]],
            [[1,1,1],[1,0,0]], [[1,1,1],[0,0,1]], [[1,1,1],[0,1,0]]
        ];
        this.colors = ['#FF6B9D', '#4A90E2', '#50C878', '#FFD700', '#FF9800', '#9B59B6', '#E74C3C'];
        this.grid = Array(20).fill(null).map(() => Array(10).fill(0));
        this.currentPiece = null;
        this.nextSpawn();
        this.lastDropTime = 0;
    }

    nextSpawn() {
        const random = Math.floor(Math.random() * this.tetrominos.length);
        this.currentPiece = {
            shape: this.tetrominos[random],
            color: this.colors[random],
            x: 3,
            y: 0
        };
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.level = 1;
        this.grid = Array(20).fill(null).map(() => Array(10).fill(0));
        this.nextSpawn();
        gameManager.updateScore(this.score);
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                if (!this.paused) {
                    this.update();
                    this.draw();
                }
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    update() {
        const now = Date.now();
        if (now - this.lastDropTime > this.dropSpeed) {
            if (!this.canMove(this.currentPiece.x, this.currentPiece.y + 1)) {
                this.mergePiece();
                this.clearLines();
                this.nextSpawn();
            } else {
                this.currentPiece.y++;
            }
            this.lastDropTime = now;
        }
    }

    canMove(x, y) {
        for (let row = 0; row < this.currentPiece.shape.length; row++) {
            for (let col = 0; col < this.currentPiece.shape[row].length; col++) {
                if (this.currentPiece.shape[row][col]) {
                    const newX = x + col;
                    const newY = y + row;
                    if (newX < 0 || newX >= 10 || newY >= 20) return false;
                    if (newY >= 0 && this.grid[newY][newX]) return false;
                }
            }
        }
        return true;
    }

    mergePiece() {
        for (let row = 0; row < this.currentPiece.shape.length; row++) {
            for (let col = 0; col < this.currentPiece.shape[row].length; col++) {
                if (this.currentPiece.shape[row][col]) {
                    const newY = this.currentPiece.y + row;
                    if (newY >= 0) {
                        this.grid[newY][this.currentPiece.x + col] = this.currentPiece.color;
                    }
                }
            }
        }
    }

    clearLines() {
        for (let row = this.grid.length - 1; row >= 0; row--) {
            if (this.grid[row].every(cell => cell)) {
                this.grid.splice(row, 1);
                this.grid.unshift(Array(10).fill(0));
                this.score += 100;
                gameManager.updateScore(this.score);
            }
        }
    }

    draw() {
        this.ctx.fillStyle = "#1a1f3a";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        const blockSize = 25;
        this.grid.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell) {
                    this.ctx.fillStyle = cell;
                    this.ctx.fillRect(x * blockSize, y * blockSize, blockSize - 1, blockSize - 1);
                }
            });
        });

        this.ctx.fillStyle = this.currentPiece.color;
        for (let row = 0; row < this.currentPiece.shape.length; row++) {
            for (let col = 0; col < this.currentPiece.shape[row].length; col++) {
                if (this.currentPiece.shape[row][col]) {
                    this.ctx.fillRect(
                        (this.currentPiece.x + col) * blockSize,
                        (this.currentPiece.y + row) * blockSize,
                        blockSize - 1,
                        blockSize - 1
                    );
                }
            }
        }
    }
}

// RACING GAME
class RacingGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.playerX = 175;
        this.playerY = 450;
        this.playerWidth = 50;
        this.playerHeight = 40;
        this.speed = difficulty === 'easy' ? 2 : difficulty === 'hard' ? 6 : 4;
        this.obstacles = [];
        this.spawnRate = difficulty === 'easy' ? 60 : difficulty === 'hard' ? 20 : 40;
        this.frameCount = 0;
        this.keys = {};
        document.addEventListener('keydown', (e) => this.keys[e.key] = true);
        document.addEventListener('keyup', (e) => this.keys[e.key] = false);
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.playerX = 175;
        this.obstacles = [];
        gameManager.updateScore(this.score);
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                if (!this.paused) {
                    this.update();
                    this.draw();
                }
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    update() {
        if (this.keys['ArrowLeft'] && this.playerX > 0) this.playerX -= this.speed;
        if (this.keys['ArrowRight'] && this.playerX < this.canvas.width - this.playerWidth) this.playerX += this.speed;

        this.frameCount++;
        if (this.frameCount % this.spawnRate === 0) {
            this.obstacles.push({
                x: Math.random() * (this.canvas.width - 50),
                y: -40,
                width: 50,
                height: 40
            });
        }

        this.obstacles = this.obstacles.filter(obs => {
            obs.y += this.speed + 2;
            if (this.collides(obs)) {
                this.score -= 10;
                gameManager.updateScore(this.score);
            }
            return obs.y < this.canvas.height;
        });

        this.score += 0.1;
        gameManager.updateScore(Math.floor(this.score));
    }

    collides(obs) {
        return this.playerX < obs.x + obs.width &&
               this.playerX + this.playerWidth > obs.x &&
               this.playerY < obs.y + obs.height &&
               this.playerY + this.playerHeight > obs.y;
    }

    draw() {
        this.ctx.fillStyle = "#87CEEB";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = "#333";
        for (let i = 0; i < 10; i++) {
            this.ctx.fillRect(180, (i * 50 - this.frameCount % 50), 40, 20);
        }

        this.ctx.fillStyle = "#FF0000";
        this.ctx.fillRect(this.playerX, this.playerY, this.playerWidth, this.playerHeight);

        this.ctx.fillStyle = "#FF6600";
        this.obstacles.forEach(obs => {
            this.ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        });
    }
}

// SNAKE GAME (ENHANCED)
class SnakeGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.gridSize = 20;
        this.snake = [{x: 10, y: 10}];
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.food = {x: 15, y: 15};
        this.speed = difficulty === 'easy' ? 150 : difficulty === 'hard' ? 60 : 100;
        this.lastMoveTime = 0;
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' && this.direction.y === 0) this.nextDirection = {x: 0, y: -1};
            if (e.key === 'ArrowDown' && this.direction.y === 0) this.nextDirection = {x: 0, y: 1};
            if (e.key === 'ArrowLeft' && this.direction.x === 0) this.nextDirection = {x: -1, y: 0};
            if (e.key === 'ArrowRight' && this.direction.x === 0) this.nextDirection = {x: 1, y: 0};
        });
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.snake = [{x: 10, y: 10}];
        gameManager.updateScore(this.score);
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                if (!this.paused) {
                    this.update();
                    this.draw();
                }
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    update() {
        const now = Date.now();
        if (now - this.lastMoveTime < this.speed) return;

        this.direction = {...this.nextDirection};
        const head = {x: this.snake[0].x + this.direction.x, y: this.snake[0].y + this.direction.y};

        if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 25) {
            this.restart();
            return;
        }

        for (let segment of this.snake) {
            if (segment.x === head.x && segment.y === head.y) {
                this.restart();
                return;
            }
        }

        this.snake.unshift(head);
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            gameManager.updateScore(this.score);
            this.food = {x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 25)};
        } else {
            this.snake.pop();
        }
        this.lastMoveTime = now;
    }

    draw() {
        this.ctx.fillStyle = "#1a1f3a";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = "#4CAF50";
        this.snake.forEach(segment => {
            this.ctx.fillRect(segment.x * this.gridSize, segment.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
        });
        this.ctx.fillStyle = "#FF5252";
        this.ctx.fillRect(this.food.x * this.gridSize, this.food.y * this.gridSize, this.gridSize, this.gridSize);
    }
}

// SPACE INVADERS
class SpaceGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.playerX = 175;
        this.playerWidth = 50;
        this.playerHeight = 30;
        this.bullets = [];
        this.enemies = [];
        this.fireRate = difficulty === 'easy' ? 500 : difficulty === 'hard' ? 200 : 350;
        this.lastFireTime = 0;
        this.keys = {};
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === ' ') this.shoot();
        });
        document.addEventListener('keyup', (e) => this.keys[e.key] = false);
        setInterval(() => this.spawnEnemy(), difficulty === 'easy' ? 1500 : difficulty === 'hard' ? 800 : 1000);
    }

    shoot() {
        const now = Date.now();
        if (now - this.lastFireTime < this.fireRate) return;
        this.bullets.push({x: this.playerX + 25, y: 450});
        this.lastFireTime = now;
    }

    spawnEnemy() {
        this.enemies.push({x: Math.random() * 350, y: 0, width: 40, height: 30});
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.bullets = [];
        this.enemies = [];
        gameManager.updateScore(this.score);
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                if (!this.paused) {
                    this.update();
                    this.draw();
                }
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    update() {
        if (this.keys['ArrowLeft'] && this.playerX > 0) this.playerX -= 5;
        if (this.keys['ArrowRight'] && this.playerX < 350) this.playerX += 5;

        this.bullets = this.bullets.filter(b => {
            b.y -= 8;
            return b.y > 0;
        });

        this.enemies = this.enemies.filter(e => {
            e.y += 3;
            for (let b of this.bullets) {
                if (b.x > e.x && b.x < e.x + e.width && b.y > e.y && b.y < e.y + e.height) {
                    this.bullets.splice(this.bullets.indexOf(b), 1);
                    this.score += 10;
                    gameManager.updateScore(this.score);
                    return false;
                }
            }
            if (e.y > this.canvas.height) this.score += 5;
            return e.y < this.canvas.height + 50;
        });
    }

    draw() {
        this.ctx.fillStyle = "#000033";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = "#00FF00";
        this.ctx.fillRect(this.playerX, 450, this.playerWidth, this.playerHeight);

        this.ctx.fillStyle = "#FFFF00";
        this.bullets.forEach(b => {
            this.ctx.fillRect(b.x - 2, b.y, 4, 10);
        });

        this.ctx.fillStyle = "#FF0000";
        this.enemies.forEach(e => {
            this.ctx.fillRect(e.x, e.y, e.width, e.height);
        });
    }
}

// MEMORY GAME
class MemoryGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.pairs = difficulty === 'easy' ? 6 : difficulty === 'hard' ? 12 : 8;
        this.cards = [];
        this.revealed = [];
        this.matched = [];
        this.initCards();
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
    }

    initCards() {
        let numbers = [];
        for (let i = 0; i < this.pairs; i++) {
            numbers.push(i, i);
        }
        for (let i = numbers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }
        this.cards = numbers.map(n => ({value: n, revealed: false}));
    }

    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cols = Math.ceil(Math.sqrt(this.pairs * 2));
        const cardWidth = this.canvas.width / cols;
        const cardHeight = this.canvas.height / cols;
        const col = Math.floor(x / cardWidth);
        const row = Math.floor(y / cardHeight);
        const index = row * cols + col;

        if (index < this.cards.length && !this.revealed.includes(index) && !this.matched.includes(index)) {
            this.revealed.push(index);
            if (this.revealed.length === 2) {
                if (this.cards[this.revealed[0]].value === this.cards[this.revealed[1]].value) {
                    this.matched.push(...this.revealed);
                    this.score += 10;
                    gameManager.updateScore(this.score);
                } else {
                    setTimeout(() => {
                        this.revealed = [];
                        this.draw();
                    }, 1000);
                }
                this.revealed = [];
            }
            this.draw();
        }
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.revealed = [];
        this.matched = [];
        this.initCards();
        gameManager.updateScore(this.score);
        this.draw();
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                this.draw();
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    draw() {
        this.ctx.fillStyle = "#2C3E50";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const cols = Math.ceil(Math.sqrt(this.pairs * 2));
        const cardWidth = this.canvas.width / cols;
        const cardHeight = this.canvas.height / cols;

        for (let i = 0; i < this.cards.length; i++) {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const x = col * cardWidth;
            const y = row * cardHeight;

            if (this.matched.includes(i)) {
                this.ctx.fillStyle = "#27AE60";
                this.ctx.fillRect(x, y, cardWidth - 2, cardHeight - 2);
            } else {
                this.ctx.fillStyle = this.revealed.includes(i) ? "#E74C3C" : "#3498DB";
                this.ctx.fillRect(x, y, cardWidth - 2, cardHeight - 2);
                if (this.revealed.includes(i)) {
                    this.ctx.fillStyle = "#FFF";
                    this.ctx.font = "20px Arial";
                    this.ctx.textAlign = "center";
                    this.ctx.fillText(this.cards[i].value + 1, x + cardWidth / 2, y + cardHeight / 2 + 8);
                }
            }
        }
    }
}

// PONG GAME
class PongGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.paddle = {x: 170, y: 460, width: 60, height: 10};
        this.ball = {x: 200, y: 300, radius: 6, dx: 4, dy: -4};
        this.ballSpeed = difficulty === 'easy' ? 2 : difficulty === 'hard' ? 6 : 4;
        this.keys = {};
        document.addEventListener('keydown', (e) => this.keys[e.key] = true);
        document.addEventListener('keyup', (e) => this.keys[e.key] = false);
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.ball = {x: 200, y: 300, radius: 6, dx: 4, dy: -4};
        this.paddle.x = 170;
        gameManager.updateScore(this.score);
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                if (!this.paused) {
                    this.update();
                    this.draw();
                }
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    update() {
        if (this.keys['ArrowLeft'] && this.paddle.x > 0) this.paddle.x -= 7;
        if (this.keys['ArrowRight'] && this.paddle.x < this.canvas.width - this.paddle.width) this.paddle.x += 7;

        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        if (this.ball.x + this.ball.radius > this.canvas.width || this.ball.x - this.ball.radius < 0) this.ball.dx *= -1;
        if (this.ball.y - this.ball.radius < 0) this.ball.dy *= -1;

        if (this.ball.y + this.ball.radius > this.paddle.y && this.ball.x > this.paddle.x && this.ball.x < this.paddle.x + this.paddle.width) {
            this.ball.dy = -Math.abs(this.ball.dy);
            this.score += 5;
            gameManager.updateScore(this.score);
        }

        if (this.ball.y + this.ball.radius > this.canvas.height) this.restart();
    }

    draw() {
        this.ctx.fillStyle = "#1a1f3a";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = "#4CAF50";
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
        this.ctx.fillStyle = "#fff";
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
    }
}

// BREAKOUT GAME
class BreakoutGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.paddle = {x: 170, y: 460, width: 60, height: 10};
        this.ball = {x: 200, y: 300, radius: 6, dx: 4, dy: -4};
        this.bricks = [];
        this.ballSpeed = difficulty === 'easy' ? 2 : difficulty === 'hard' ? 6 : 4;
        this.initBricks();
        this.keys = {};
        document.addEventListener('keydown', (e) => this.keys[e.key] = true);
        document.addEventListener('keyup', (e) => this.keys[e.key] = false);
    }

    initBricks() {
        const rows = this.difficulty === 'easy' ? 3 : this.difficulty === 'hard' ? 7 : 5;
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < 8; col++) {
                this.bricks.push({
                    x: col * 50 + 5, y: row * 25 + 30, width: 45, height: 20,
                    active: true, color: `hsl(${row * 36}, 70%, 50%)`
                });
            }
        }
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.ball = {x: 200, y: 300, radius: 6, dx: 4, dy: -4};
        this.paddle.x = 170;
        this.bricks = [];
        this.initBricks();
        gameManager.updateScore(this.score);
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                if (!this.paused) {
                    this.update();
                    this.draw();
                }
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    update() {
        if (this.keys['ArrowLeft'] && this.paddle.x > 0) this.paddle.x -= 7;
        if (this.keys['ArrowRight'] && this.paddle.x < this.canvas.width - this.paddle.width) this.paddle.x += 7;

        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        if (this.ball.x + this.ball.radius > this.canvas.width || this.ball.x - this.ball.radius < 0) this.ball.dx *= -1;
        if (this.ball.y - this.ball.radius < 0) this.ball.dy *= -1;

        if (this.ball.y + this.ball.radius > this.paddle.y && this.ball.x > this.paddle.x && this.ball.x < this.paddle.x + this.paddle.width) {
            this.ball.dy = -Math.abs(this.ball.dy);
            this.score += 5;
            gameManager.updateScore(this.score);
        }

        this.bricks.forEach(brick => {
            if (brick.active && this.ball.x > brick.x && this.ball.x < brick.x + brick.width &&
                this.ball.y > brick.y && this.ball.y < brick.y + brick.height) {
                brick.active = false;
                this.ball.dy *= -1;
                this.score += 10;
                gameManager.updateScore(this.score);
            }
        });

        if (this.bricks.every(b => !b.active)) this.restart();
        if (this.ball.y + this.ball.radius > this.canvas.height) this.restart();
    }

    draw() {
        this.ctx.fillStyle = "#1a1f3a";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.bricks.forEach(brick => {
            if (brick.active) {
                this.ctx.fillStyle = brick.color;
                this.ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
            }
        });

        this.ctx.fillStyle = "#4CAF50";
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);

        this.ctx.fillStyle = "#fff";
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
    }
}

// FROGGER GAME
class FroggerGame {
    constructor(canvas, ctx, difficulty) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.difficulty = difficulty;
        this.paused = false;
        this.score = 0;
        this.frog = {x: 175, y: 450, width: 30, height: 30};
        this.cars = [];
        this.logs = [];
        this.speed = difficulty === 'easy' ? 1 : difficulty === 'hard' ? 4 : 2.5;
        this.keys = {};
        document.addEventListener('keydown', (e) => this.keys[e.key] = true);
        document.addEventListener('keyup', (e) => this.keys[e.key] = false);
        setInterval(() => this.spawnCar(), 1500);
        setInterval(() => this.spawnLog(), 1800);
    }

    spawnCar() {
        this.cars.push({x: 400, y: Math.random() * 200 + 200, width: 50, height: 30});
    }

    spawnLog() {
        this.logs.push({x: -50, y: Math.random() * 150 + 50, width: 100, height: 25});
    }

    start() {
        this.gameLoop();
    }

    stop() {
        this.running = false;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    restart() {
        this.score = 0;
        this.frog = {x: 175, y: 450, width: 30, height: 30};
        gameManager.updateScore(this.score);
    }

    gameLoop() {
        if (!this.running) {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                if (!this.paused) {
                    this.update();
                    this.draw();
                }
                requestAnimationFrame(loop);
            };
            loop();
        }
    }

    update() {
        if (this.keys['ArrowUp'] && this.frog.y > 10) this.frog.y -= 5;
        if (this.keys['ArrowDown'] && this.frog.y < this.canvas.height - 30) this.frog.y += 5;
        if (this.keys['ArrowLeft'] && this.frog.x > 0) this.frog.x -= 5;
        if (this.keys['ArrowRight'] && this.frog.x < this.canvas.width - 30) this.frog.x += 5;

        this.cars = this.cars.filter(c => {
            c.x -= this.speed;
            if (this.collides(c)) this.restart();
            return c.x > -60;
        });

        this.logs = this.logs.filter(l => {
            l.x += this.speed * 0.5;
            if (this.frog.y > l.y && this.frog.y < l.y + l.height) {
                this.frog.x += this.speed * 0.5;
            }
            return l.x < 410;
        });

        if (this.frog.y < 30) {
            this.score += 100;
            gameManager.updateScore(this.score);
            this.frog.y = 450;
        }
    }

    collides(car) {
        return this.frog.x < car.x + car.width &&
               this.frog.x + this.frog.width > car.x &&
               this.frog.y < car.y + car.height &&
               this.frog.y + this.frog.height > car.y;
    }

    draw() {
        this.ctx.fillStyle = "#3498DB";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = "#FF6B6B";
        this.cars.forEach(c => this.ctx.fillRect(c.x, c.y, c.width, c.height));

        this.ctx.fillStyle = "#8B4513";
        this.logs.forEach(l => this.ctx.fillRect(l.x, l.y, l.width, l.height));

        this.ctx.fillStyle = "#00FF00";
        this.ctx.beginPath();
        this.ctx.arc(this.frog.x + 15, this.frog.y + 15, 15, 0, Math.PI * 2);
        this.ctx.fill();
    }
}

