// N-Queens Game Implementation
class NQueensGame {
    constructor() {
        this.boardSize = 8;
        this.queens = [];
        this.timer = 0;
        this.timerInterval = null;
        this.isActive = false;
        this.moveHistory = [];
        this.hintsUsed = 0;
        this.hintPosition = null;
        this.hintTimeout = null;
        this.bestTime = localStorage.getItem('nqueens-best-time') || null;
        
        this.initializeDOM();
        this.setupEventListeners();
        this.renderBoard();
        this.updateDisplay();
        this.loadTheme();
    }

    initializeDOM() {
        // Get all DOM elements
        this.elements = {
            gameBoard: document.getElementById('gameBoard'),
            boardSize: document.getElementById('boardSize'),
            timer: document.getElementById('timer'),
            undoBtn: document.getElementById('undoBtn'),
            hintBtn: document.getElementById('hintBtn'),
            resetBtn: document.getElementById('resetBtn'),
            themeToggle: document.getElementById('themeToggle'),
            gameStatus: document.getElementById('gameStatus'),
            queensPlaced: document.getElementById('queensPlaced'),
            moveCount: document.getElementById('moveCount'),
            hintsUsed: document.getElementById('hintsUsed'),
            bestTime: document.getElementById('bestTime'),
            winModal: document.getElementById('winModal'),
            finalTime: document.getElementById('finalTime'),
            finalMoves: document.getElementById('finalMoves'),
            playAgainBtn: document.getElementById('playAgainBtn'),
            newSizeBtn: document.getElementById('newSizeBtn')
        };
    }

    setupEventListeners() {
        // Board size change
        this.elements.boardSize.addEventListener('change', (e) => {
            this.changeBoardSize(parseInt(e.target.value));
        });

        // Control buttons
        this.elements.undoBtn.addEventListener('click', () => this.undoMove());
        this.elements.hintBtn.addEventListener('click', () => this.generateHint());
        this.elements.resetBtn.addEventListener('click', () => this.resetGame());

        // Theme toggle
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Win modal buttons
        this.elements.playAgainBtn.addEventListener('click', () => {
            this.hideWinModal();
            this.resetGame();
        });
        this.elements.newSizeBtn.addEventListener('click', () => {
            this.hideWinModal();
            this.resetGame();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
            
            switch (e.key.toLowerCase()) {
                case 'h':
                    e.preventDefault();
                    this.generateHint();
                    break;
                case 'u':
                    e.preventDefault();
                    this.undoMove();
                    break;
                case 'r':
                    e.preventDefault();
                    this.resetGame();
                    break;
            }
        });
    }

   renderBoard() {
    // Clear the board
    this.elements.gameBoard.innerHTML = '';

    // Set up grid columns using template literal
    this.elements.gameBoard.style.gridTemplateColumns = `repeat(${this.boardSize}, 1fr)`;

    // Loop through rows and columns to create squares
    for (let row = 0; row < this.boardSize; row++) {
        for (let col = 0; col < this.boardSize; col++) {
            const square = document.createElement('div');
            square.className = 'chess-square';
            square.dataset.row = row;
            square.dataset.col = col;
            square.dataset.testid = `square-${row}-${col}`;

            // Add light/dark class based on position
            const isLight = (row + col) % 2 === 0;
            square.classList.add(isLight ? 'light' : 'dark');

            // Attach click handler
            square.addEventListener('click', () => this.handleSquareClick(row, col));

            // Add square to the board
            this.elements.gameBoard.appendChild(square);
        }
    }

    // Update board display (e.g., pieces, highlights)
    this.updateBoardDisplay();
}

    updateBoardDisplay() {
        const squares = this.elements.gameBoard.children;
        
        for (let i = 0; i < squares.length; i++) {
            const square = squares[i];
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            
            // Clear previous state
            square.classList.remove('hint', 'invalid');
            square.innerHTML = '';

            // Check if this position has a queen
            const hasQueen = this.hasQueen(row, col);
            if (hasQueen) {
                const queenElement = document.createElement('span');
                queenElement.className = 'queen-piece';
                queenElement.textContent = '♛';
                square.appendChild(queenElement);
            }

            // Show hint
            if (this.hintPosition && this.hintPosition.row === row && this.hintPosition.col === col) {
                square.classList.add('hint');
            }

            // Show attack indicators
            if (!hasQueen && this.isPositionUnderAttack(row, col) && this.queens.length > 0) {
                const attackIndicator = document.createElement('div');
                attackIndicator.className = 'attack-indicator';
                square.appendChild(attackIndicator);
            }
        }
    }

    handleSquareClick(row, col) {
        const existingQueenIndex = this.queens.findIndex(q => q.row === row && q.col === col);
        
        if (existingQueenIndex !== -1) {
            // Remove existing queen
            this.queens.splice(existingQueenIndex, 1);
            this.moveHistory.push({ action: 'remove', position: { row, col } });
            this.clearHint();
        } else {
            // Check if position is valid
            if (this.isPositionUnderAttack(row, col)) {
                this.showInvalidMove(row, col);
                return;
            }

            // Place new queen
            this.queens.push({ row, col });
            this.moveHistory.push({ action: 'place', position: { row, col } });
            this.startTimer();
            this.clearHint();
        }

        this.updateBoardDisplay();
        this.updateDisplay();
        this.checkWinCondition();
    }

   showInvalidMove(row, col) {
       // const square = document.querySelector([data-row="${row}"][data-col="${col}"]);
        const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (square) {
            square.classList.add('invalid');
            setTimeout(() => {
                square.classList.remove('invalid');
            }, 300);
        }
    }

    hasQueen(row, col) {
        return this.queens.some(queen => queen.row === row && queen.col === col);
    }

    isPositionUnderAttack(row, col) {
        return this.queens.some(queen => {
            // Same row or column
            if (queen.row === row || queen.col === col) return true;
            
            // Same diagonal
            if (Math.abs(queen.row - row) === Math.abs(queen.col - col)) return true;
            
            return false;
        });
    }

    undoMove() {
        if (this.moveHistory.length === 0) return;

        const lastMove = this.moveHistory.pop();
        
        if (lastMove.action === 'place') {
            // Remove the queen that was placed
            this.queens = this.queens.filter(
                q => !(q.row === lastMove.position.row && q.col === lastMove.position.col)
            );
        } else {
            // Add back the queen that was removed
            this.queens.push(lastMove.position);
        }

        this.clearHint();
        this.updateBoardDisplay();
        this.updateDisplay();
    }

    generateHint() {
        if (this.queens.length >= this.boardSize) return;

        const hintPosition = this.findValidPosition(this.queens);
        
        if (hintPosition) {
            this.hintPosition = hintPosition;
            this.hintsUsed++;
            this.updateBoardDisplay();
            this.updateDisplay();

            // Clear hint after 3 seconds
            if (this.hintTimeout) {
                clearTimeout(this.hintTimeout);
            }
            this.hintTimeout = setTimeout(() => {
                this.clearHint();
            }, 3000);
        }
    }

    findValidPosition(queens) {
        // Try to find a position for the next queen using backtracking approach
        const usedRows = new Set(queens.map(q => q.row));
        
        for (let row = 0; row < this.boardSize; row++) {
            if (usedRows.has(row)) continue;
            
            for (let col = 0; col < this.boardSize; col++) {
                if (!this.isPositionUnderAttackForQueens(row, col, queens)) {
                    return { row, col };
                }
            }
        }
        
        return null;
    }

    isPositionUnderAttackForQueens(row, col, queens) {
        return queens.some(queen => {
            // Same row or column
            if (queen.row === row || queen.col === col) return true;
            
            // Same diagonal
            if (Math.abs(queen.row - row) === Math.abs(queen.col - col)) return true;
            
            return false;
        });
    }

    clearHint() {
        this.hintPosition = null;
        if (this.hintTimeout) {
            clearTimeout(this.hintTimeout);
            this.hintTimeout = null;
        }
        this.updateBoardDisplay();
    }

    resetGame() {
        this.queens = [];
        this.moveHistory = [];
        this.hintsUsed = 0;
        this.timer = 0;
        this.isActive = false;
        this.stopTimer();
        this.clearHint();
        this.updateBoardDisplay();
        this.updateDisplay();
    }

    changeBoardSize(newSize) {
        this.boardSize = newSize;
        this.resetGame();
        this.renderBoard();
    }

    startTimer() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimerDisplay();
        }, 1000);
    }

    stopTimer() {
        this.isActive = false;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

   updateTimerDisplay() {
    const minutes = Math.floor(this.timer / 60);
    const seconds = this.timer % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    this.elements.timer.textContent = timeString;
}

  updateDisplay() {
    // Update game status
    const remaining = this.boardSize - this.queens.length;
    this.elements.gameStatus.textContent = `${this.queens.length} queens placed • ${remaining} remaining`;

    // Update statistics
    this.elements.queensPlaced.textContent = this.queens.length;
    this.elements.moveCount.textContent = this.moveHistory.length;
    this.elements.hintsUsed.textContent = this.hintsUsed;
    
    // Update best time
    if (this.bestTime) {
        const minutes = Math.floor(this.bestTime / 60);
        const seconds = this.bestTime % 60;
        this.elements.bestTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
        this.elements.bestTime.textContent = '--:--';
    }

    // Update undo button state
    this.elements.undoBtn.disabled = this.moveHistory.length === 0;

    // Update timer display
    this.updateTimerDisplay();
}

    checkWinCondition() {
        if (this.queens.length === this.boardSize) {
            this.stopTimer();
            this.saveProgress();
            setTimeout(() => {
                this.showWinModal();
            }, 500);
        }
    }

    saveProgress() {
        // Save best time if this is better
        if (!this.bestTime || this.timer < this.bestTime) {
            this.bestTime = this.timer;
            localStorage.setItem('nqueens-best-time', this.bestTime.toString());
            this.updateDisplay();
        }
    }

    showWinModal() {
    const minutes = Math.floor(this.timer / 60);
    const seconds = this.timer % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    this.elements.finalTime.textContent = timeString;
    this.elements.finalMoves.textContent = this.moveHistory.length;
    
    this.elements.winModal.classList.add('show');
}

    hideWinModal() {
        this.elements.winModal.classList.remove('show');
    }

    toggleTheme() {
        const body = document.body;
        const isDark = body.classList.contains('dark-theme');
        
        if (isDark) {
            body.classList.remove('dark-theme');
            this.elements.themeToggle.innerHTML = '<span class="theme-icon">🌙</span>';
            localStorage.setItem('nqueens-theme', 'light');
        } else {
            body.classList.add('dark-theme');
            this.elements.themeToggle.innerHTML = '<span class="theme-icon">☀</span>';
            localStorage.setItem('nqueens-theme', 'dark');
        }
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('nqueens-theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.body.classList.add('dark-theme');
            this.elements.themeToggle.innerHTML = '<span class="theme-icon">☀</span>';
        } else {
            document.body.classList.remove('dark-theme');
            this.elements.themeToggle.innerHTML = '<span class="theme-icon">🌙</span>';
        }
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NQueensGame();
});

// Handle modal clicks (close when clicking outside)
document.addEventListener('click', (e) => {
    const winModal = document.getElementById('winModal');
    if (e.target === winModal) {
        winModal.classList.remove('show');
    }
});

// Handle escape key for modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const winModal = document.getElementById('winModal');
        if (winModal.classList.contains('show')) {
            winModal.classList.remove('show');
        }
    }
});