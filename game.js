class ChainReactionGame {
    constructor(rows = 6, cols = 8) {
        this.rows = rows;
        this.cols = cols;
        this.board = [];
        this.currentPlayer = 'black';
        this.players = ['black', 'white'];
        this.movesCount = 0;
        this.animationDelay = 500; // ms between chain reactions
        this.isAnimating = false;

        this.init();
    }

    init() {
        this.createBoard();
        this.renderBoard();
        this.updatePlayerDisplay();
    }

    createBoard() {
        this.board = [];
        for (let row = 0; row < this.rows; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.cols; col++) {
                this.board[row][col] = {
                    count: 0,
                    color: null
                };
            }
        }
    }

    getMaxCapacity(row, col) {
        const isCorner = (row === 0 || row === this.rows - 1) &&
                        (col === 0 || col === this.cols - 1);
        const isEdge = row === 0 || row === this.rows - 1 ||
                      col === 0 || col === this.cols - 1;

        if (isCorner) return 2;
        if (isEdge) return 3;
        return 4;
    }

    getNeighbors(row, col) {
        const neighbors = [];
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1] // up, down, left, right
        ];

        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (newRow >= 0 && newRow < this.rows &&
                newCol >= 0 && newCol < this.cols) {
                neighbors.push([newRow, newCol]);
            }
        }

        return neighbors;
    }

    canPlaceDisc(row, col) {
        const cell = this.board[row][col];
        return cell.count === 0 || cell.color === this.currentPlayer;
    }

    async placeDisc(row, col) {
        if (this.isAnimating) return;
        if (!this.canPlaceDisc(row, col)) return;

        this.isAnimating = true;
        const cell = this.board[row][col];
        cell.count++;
        cell.color = this.currentPlayer;
        this.movesCount++;

        this.renderBoard();

        // Check for overflow and trigger chain reaction
        await this.checkAndHandleOverflows();

        // Check win condition (only after the first move for each player)
        if (this.movesCount > this.players.length) {
            const winner = this.checkWinner();
            if (winner) {
                this.showWinner(winner);
                this.isAnimating = false;
                return;
            }
        }

        // Switch player
        this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
        this.updatePlayerDisplay();
        this.isAnimating = false;
    }

    async checkAndHandleOverflows() {
        let hasOverflow = true;

        while (hasOverflow) {
            hasOverflow = false;
            const overflows = [];

            // Find all cells that need to overflow
            for (let row = 0; row < this.rows; row++) {
                for (let col = 0; col < this.cols; col++) {
                    const cell = this.board[row][col];
                    const maxCapacity = this.getMaxCapacity(row, col);

                    if (cell.count > maxCapacity) {
                        overflows.push([row, col]);
                        hasOverflow = true;
                    }
                }
            }

            if (hasOverflow) {
                // Animate overflow
                this.animateOverflow(overflows);
                await this.sleep(this.animationDelay);

                // Process all overflows
                for (const [row, col] of overflows) {
                    await this.handleOverflow(row, col);
                }

                this.renderBoard();
                await this.sleep(this.animationDelay);
            }
        }
    }

    async handleOverflow(row, col) {
        const cell = this.board[row][col];
        const color = cell.color;
        const neighbors = this.getNeighbors(row, col);

        // Empty the current cell (it keeps 1 disc)
        cell.count = 1;

        // Distribute to neighbors
        for (const [nRow, nCol] of neighbors) {
            const neighbor = this.board[nRow][nCol];
            neighbor.count++;
            neighbor.color = color; // Change color to the overflowing color
        }
    }

    animateOverflow(cells) {
        for (const [row, col] of cells) {
            const cellId = `cell-${row}-${col}`;
            const cellElement = document.getElementById(cellId);
            if (cellElement) {
                cellElement.classList.add('overflowing');
                setTimeout(() => {
                    cellElement.classList.remove('overflowing');
                }, 500);
            }
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    checkWinner() {
        const colors = new Set();

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = this.board[row][col];
                if (cell.count > 0 && cell.color) {
                    colors.add(cell.color);
                }
            }
        }

        // If only one color remains, that player wins
        if (colors.size === 1) {
            return Array.from(colors)[0];
        }

        return null;
    }

    showWinner(winner) {
        const modal = document.getElementById('winnerModal');
        const indicator = document.getElementById('winnerIndicator');
        const text = document.getElementById('winnerText');

        indicator.className = `winner-indicator ${winner}`;
        text.textContent = `${winner === 'black' ? 'Zwart' : 'Wit'} heeft gewonnen!`;
        modal.classList.add('show');
    }

    renderBoard() {
        const boardElement = document.getElementById('board');
        boardElement.style.gridTemplateColumns = `repeat(${this.cols}, 60px)`;
        boardElement.style.gridTemplateRows = `repeat(${this.rows}, 60px)`;
        boardElement.innerHTML = '';

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = this.board[row][col];
                const cellElement = document.createElement('div');
                cellElement.className = 'cell';
                cellElement.id = `cell-${row}-${col}`;

                // Add disabled class if cell cannot be clicked
                if (!this.canPlaceDisc(row, col)) {
                    cellElement.classList.add('disabled');
                }

                // Add click handler
                cellElement.onclick = () => this.placeDisc(row, col);

                // Render discs
                if (cell.count > 0) {
                    const discsContainer = document.createElement('div');
                    discsContainer.className = `discs-container count-${cell.count}`;

                    for (let i = 0; i < cell.count; i++) {
                        const disc = document.createElement('div');
                        disc.className = `disc ${cell.color}`;
                        discsContainer.appendChild(disc);
                    }

                    cellElement.appendChild(discsContainer);
                }

                boardElement.appendChild(cellElement);
            }
        }
    }

    updatePlayerDisplay() {
        const indicator = document.getElementById('playerIndicator');
        const name = document.getElementById('playerName');

        indicator.className = `player-indicator ${this.currentPlayer}`;
        name.textContent = this.currentPlayer === 'black' ? 'Zwart' : 'Wit';
    }

    reset() {
        // Hide winner modal
        const modal = document.getElementById('winnerModal');
        modal.classList.remove('show');

        // Reset game state
        this.currentPlayer = 'black';
        this.movesCount = 0;
        this.isAnimating = false;

        this.createBoard();
        this.renderBoard();
        this.updatePlayerDisplay();
    }
}

// Initialize the game when the page loads
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new ChainReactionGame(6, 8);
});
