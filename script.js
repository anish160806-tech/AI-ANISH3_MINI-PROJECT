document.addEventListener('DOMContentLoaded', () => {
    // Game state variables
    let board = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let gameActive = true;
    let difficulty = 'easy'; // Default difficulty
    let playerWins = 0;
    let aiWins = 0;
    let draws = 0;
    
    // AI Performance tracking variables
    let nodesEvaluated = 0;
    let branchesPruned = 0;
    let searchDepth = 0;
    let moveScore = 0;
    let alphaBetaActive = false;
    
    // DOM elements
    const boardElement = document.getElementById('board');
    const statusElement = document.getElementById('status');
    const playerWinsElement = document.getElementById('player-wins');
    const aiWinsElement = document.getElementById('ai-wins');
    const drawsElement = document.getElementById('draws');
    const resetButton = document.getElementById('reset');
    const difficultyButtons = document.querySelectorAll('.difficulty-buttons button');
    
    // AI Performance DOM elements
    const aiMoveElement = document.getElementById('ai-move');
    const nodesEvaluatedElement = document.getElementById('nodes-evaluated');
    const branchesPrunedElement = document.getElementById('branches-pruned');
    const searchDepthElement = document.getElementById('search-depth');
    const moveScoreElement = document.getElementById('move-score');
    const alphaBetaStatusElement = document.getElementById('alpha-beta-status');
    
    // Winning combinations
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
        [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    
    // Initialize the board
    function initializeBoard() {
        boardElement.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.setAttribute('data-index', i);
            cell.addEventListener('click', () => handleCellClick(i));
            boardElement.appendChild(cell);
        }
    }
    
    // Handle cell click
    function handleCellClick(index) {
        if (!gameActive || board[index] !== '') return;
        
        // Player's move
        makeMove(index, 'X');
        
        if (checkWinner('X')) {
            endGame('player');
            return;
        }
        
        if (isBoardFull()) {
            endGame('draw');
            return;
        }
        
        // Reset AI performance tracking
        resetAIPerformance();
        
        // AI's move
        setTimeout(() => {
            if (gameActive) {
                const aiMove = getAIMove();
                updateAIMoveDisplay(aiMove);
                makeMove(aiMove, 'O');
                
                if (checkWinner('O')) {
                    endGame('ai');
                    return;
                }
                
                if (isBoardFull()) {
                    endGame('draw');
                }
            }
        }, 500);
    }
    
    // Make a move on the board
    function makeMove(index, player) {
        board[index] = player;
        const cell = document.querySelector(.cell[data-index="${index}"]);
        cell.textContent = player;
        cell.classList.add(player.toLowerCase());
        
        // Update status
        statusElement.textContent = player === 'X' ? "AI's Turn (O)" : "Your Turn (X)";
    }
    
    // Check for winner
    function checkWinner(player) {
        return winPatterns.some(pattern => {
            return pattern.every(index => board[index] === player);
        });
    }
    
    // Check if board is full
    function isBoardFull() {
        return board.every(cell => cell !== '');
    }
    
    // AI move using minimax with alpha-beta pruning
    function getAIMove() {
        if (difficulty === 'easy') {
            // For easy mode, use random moves with occasional good moves
            alphaBetaActive = false;
            alphaBetaStatusElement.textContent = "Inactive (Random)";
            searchDepthElement.textContent = "0";
            
            // 30% chance to make a strategic move even in easy mode
            if (Math.random() < 0.3) {
                const strategicMove = getStrategicMove();
                if (strategicMove !== -1) {
                    nodesEvaluatedElement.textContent = "5-10";
                    moveScoreElement.textContent = "Strategic";
                    return strategicMove;
                }
            }
            
            nodesEvaluatedElement.textContent = "1";
            moveScoreElement.textContent = "Random";
            return getRandomMove();
        } else {
            // Use minimax with alpha-beta pruning for medium and hard
            alphaBetaActive = true;
            alphaBetaStatusElement.textContent = "Active";
            const depth = difficulty === 'medium' ? 5 : 9;
            searchDepthElement.textContent = depth;
            
            const result = minimax(board, depth, -Infinity, Infinity, true);
            moveScoreElement.textContent = result.score;
            return result.index;
        }
    }
    
    // Get a random valid move (for easy difficulty)
    function getRandomMove() {
        const emptyCells = board
            .map((cell, index) => cell === '' ? index : null)
            .filter(index => index !== null);
        
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    
    // Get a strategic move (for easy difficulty with some intelligence)
    function getStrategicMove() {
        // Try to win if possible
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                if (checkWinner('O')) {
                    board[i] = '';
                    return i;
                }
                board[i] = '';
            }
        }
        
        // Block player from winning
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                if (checkWinner('X')) {
                    board[i] = '';
                    return i;
                }
                board[i] = '';
            }
        }
        
        // Take center if available
        if (board[4] === '') return 4;
        
        // Take a corner if available
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(index => board[index] === '');
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }
        
        return -1; // No strategic move found
    }
    
    // Minimax algorithm with alpha-beta pruning
    function minimax(board, depth, alpha, beta, isMaximizing) {
        nodesEvaluated++;
        nodesEvaluatedElement.textContent = nodesEvaluated;
        
        // Base cases
        if (checkWinner('O')) return { score: 10 + depth }; // Prefer faster wins
        if (checkWinner('X')) return { score: -10 - depth }; // Prefer slower losses
        if (isBoardFull() || depth === 0) return { score: 0 };
        
        if (isMaximizing) {
            let bestScore = -Infinity;
            let bestMove = null;
            
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'O';
                    let score = minimax(board, depth - 1, alpha, beta, false).score;
                    board[i] = '';
                    
                    if (score > bestScore) {
                        bestScore = score;
                        bestMove = i;
                    }
                    
                    alpha = Math.max(alpha, bestScore);
                    if (beta <= alpha) {
                        branchesPruned++;
                        branchesPrunedElement.textContent = branchesPruned;
                        break; // Alpha-beta pruning
                    }
                }
            }
            
            return { score: bestScore, index: bestMove };
        } else {
            let bestScore = Infinity;
            let bestMove = null;
            
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'X';
                    let score = minimax(board, depth - 1, alpha, beta, true).score;
                    board[i] = '';
                    
                    if (score < bestScore) {
                        bestScore = score;
                        bestMove = i;
                    }
                    
                    beta = Math.min(beta, bestScore);
                    if (beta <= alpha) {
                        branchesPruned++;
                        branchesPrunedElement.textContent = branchesPruned;
                        break; // Alpha-beta pruning
                    }
                }
            }
            
            return { score: bestScore, index: bestMove };
        }
    }
    
    // Update AI move display
    function updateAIMoveDisplay(move) {
        const row = Math.floor(move / 3) + 1;
        const col = (move % 3) + 1;
        aiMoveElement.textContent = (${row}, ${col});
    }
    
    // Reset AI performance tracking
    function resetAIPerformance() {
        nodesEvaluated = 0;
        branchesPruned = 0;
        nodesEvaluatedElement.textContent = "0";
        branchesPrunedElement.textContent = "0";
        aiMoveElement.textContent = "-";
        moveScoreElement.textContent = "-";
    }
    
    // End the game
    function endGame(winner) {
        gameActive = false;
        
        if (winner === 'player') {
            statusElement.textContent = "You Win!";
            playerWins++;
            playerWinsElement.textContent = playerWins;
        } else if (winner === 'ai') {
            statusElement.textContent = "AI Wins!";
            aiWins++;
            aiWinsElement.textContent = aiWins;
        } else {
            statusElement.textContent = "It's a Draw!";
            draws++;
            drawsElement.textContent = draws;
        }
    }
    
    // Reset the game
    function resetGame() {
        board = ['', '', '', '', '', '', '', '', ''];
        currentPlayer = 'X';
        gameActive = true;
        statusElement.textContent = "Your Turn (X)";
        
        // Clear the board UI
        document.querySelectorAll('.cell').forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o');
        });
        
        // Reset AI performance display
        resetAIPerformance();
        searchDepthElement.textContent = "-";
        alphaBetaStatusElement.textContent = "Inactive";
    }
    
    // Set difficulty
    function setDifficulty(level) {
        difficulty = level;
        
        // Update UI
        difficultyButtons.forEach(button => {
            if (button.id === level) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
        
        // Reset game when changing difficulty
        resetGame();
    }
    
    // Event listeners
    resetButton.addEventListener('click', resetGame);
    
    difficultyButtons.forEach(button => {
        button.addEventListener('click', () => {
            setDifficulty(button.id);
        });
    });
    
    // Initialize the game
    initializeBoard();
});