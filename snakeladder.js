class SnakeLadder {
    constructor() {
        this.boardSize = 100;
        this.currentPlayer = 1;
        this.playerNames = { 1: 'Player 1', 2: 'Player 2' };
        this.gameMode = 'player';
        this.pcTurnDelay = 900;
        this.stepDelay = 120;
        this.jumpDelay = 420;
        this.positions = { 1: 0, 2: 0 };
        this.gameOver = false;
        
        this.snakes = {
            16: 6,
            47: 26,
            49: 11,
            56: 53,
            62: 19,
            64: 60,
            87: 24,
            93: 73,
            95: 75,
            98: 78
        };
        
        this.ladders = {
            1: 38,
            4: 14,
            9: 31,
            21: 42,
            28: 84,
            36: 44,
            51: 67,
            71: 91,
            80: 100
        };

        this.initializeBoard();
        this.setupEventListeners();
        window.addEventListener('resize', () => {
            this.updatePlayerPositions();
            this.drawPathVisuals();
        });
    }

    initializeBoard() {
        const board = document.getElementById('board');
        board.innerHTML = '';
        
        for (let row = 9; row >= 0; row--) {
            const rowNumbers = Array.from({ length: 10 }, (_, col) => row * 10 + col + 1);
            if (row % 2 === 1) {
                rowNumbers.reverse();
            }

            rowNumbers.forEach((number) => {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.position = number;
                const numberLabel = document.createElement('span');
                numberLabel.textContent = number;
                cell.appendChild(numberLabel);

                if (this.snakes[number]) {
                    cell.classList.add('snake');
                    cell.title = `Villain trap to ${this.snakes[number]}`;
                    cell.appendChild(this.createJumpLabel(`to ${this.snakes[number]}`, 'trap'));
                }
                if (this.ladders[number]) {
                    cell.classList.add('ladder');
                    cell.title = `Grapnel boost to ${this.ladders[number]}`;
                    cell.appendChild(this.createJumpLabel(`to ${this.ladders[number]}`, 'boost'));
                }

                board.appendChild(cell);
            });
        }

        this.updatePlayerPositions();
        this.drawPathVisuals();
    }

    createJumpLabel(text, type) {
        const label = document.createElement('small');
        label.className = `jump-label ${type}`;
        label.textContent = text;
        return label;
    }

    rollDice() {
        return Math.floor(Math.random() * 6) + 1;
    }

    updatePlayerPositions() {
        const player1 = document.getElementById('player1');
        const player2 = document.getElementById('player2');
        const boardRect = document.getElementById('board').getBoundingClientRect();
        const cellWidth = boardRect.width / 10;
        const cellHeight = boardRect.height / 10;

        // Calculate positions for both players
        [player1, player2].forEach((playerElem, index) => {
            const playerNum = index + 1;
            const position = this.positions[playerNum];
            if (position === 0) {
                playerElem.style.left = `${index * (playerElem.offsetWidth + 8) + 8}px`;
                playerElem.style.top = `${boardRect.height + 10}px`;
                return;
            }
            const logicalRow = Math.floor((position - 1) / 10);
            const row = 9 - logicalRow;
            const col = logicalRow % 2 === 0 ?
                (position - 1) % 10 :
                9 - ((position - 1) % 10);

            playerElem.style.left = `${col * cellWidth + cellWidth/2 - playerElem.offsetWidth/2}px`;
            playerElem.style.top = `${row * cellHeight + cellHeight/2 - playerElem.offsetHeight/2}px`;
        });
    }

    getBoardPoint(position) {
        const boardRect = document.getElementById('board').getBoundingClientRect();
        const cellWidth = boardRect.width / 10;
        const cellHeight = boardRect.height / 10;
        const logicalRow = Math.floor((position - 1) / 10);
        const row = 9 - logicalRow;
        const col = logicalRow % 2 === 0 ?
            (position - 1) % 10 :
            9 - ((position - 1) % 10);

        return {
            x: col * cellWidth + cellWidth / 2,
            y: row * cellHeight + cellHeight / 2
        };
    }

    drawPathVisuals() {
        const overlay = document.getElementById('pathOverlay');
        const board = document.getElementById('board');
        const boardContainer = document.querySelector('.board-container');
        const boardRect = board.getBoundingClientRect();
        const containerRect = boardContainer.getBoundingClientRect();
        const svgNS = 'http://www.w3.org/2000/svg';

        overlay.innerHTML = '';
        overlay.setAttribute('width', boardRect.width);
        overlay.setAttribute('height', boardRect.height);
        overlay.style.left = `${boardRect.left - containerRect.left}px`;
        overlay.style.top = `${boardRect.top - containerRect.top}px`;

        const defs = document.createElementNS(svgNS, 'defs');
        defs.innerHTML = `
            <marker id="boostArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#f6c343"></path>
            </marker>
            <marker id="trapArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#ff5a72"></path>
            </marker>
        `;
        overlay.appendChild(defs);

        Object.entries(this.ladders).forEach(([start, end]) => {
            this.drawConnector(Number(start), end, 'boost');
        });

        Object.entries(this.snakes).forEach(([start, end]) => {
            this.drawConnector(Number(start), end, 'trap');
        });
    }

    drawConnector(start, end, type) {
        const overlay = document.getElementById('pathOverlay');
        const svgNS = 'http://www.w3.org/2000/svg';
        const startPoint = this.getBoardPoint(Number(start));
        const endPoint = this.getBoardPoint(Number(end));
        const path = document.createElementNS(svgNS, 'path');
        const curve = type === 'boost' ? -26 : 26;
        const controlX = (startPoint.x + endPoint.x) / 2 + curve;
        const controlY = (startPoint.y + endPoint.y) / 2;

        path.setAttribute('d', `M ${startPoint.x} ${startPoint.y} Q ${controlX} ${controlY} ${endPoint.x} ${endPoint.y}`);
        path.setAttribute('class', `connector ${type}`);
        path.dataset.start = start;
        path.dataset.end = end;
        path.setAttribute('marker-end', `url(#${type === 'boost' ? 'boostArrow' : 'trapArrow'})`);
        overlay.appendChild(path);
    }

    sleep(duration) {
        return new Promise(resolve => setTimeout(resolve, duration));
    }

    async animateMove(playerNum, fromPosition, toPosition) {
        const playerElem = document.getElementById(`player${playerNum}`);
        playerElem.classList.add('moving');

        for (let position = fromPosition + 1; position <= toPosition; position++) {
            this.positions[playerNum] = position;
            this.updatePlayerPositions();
            await this.sleep(this.stepDelay);
        }

        playerElem.classList.remove('moving');
    }

    async animateJump(playerNum, fromPosition, toPosition, type) {
        const playerElem = document.getElementById(`player${playerNum}`);
        const cell = document.querySelector(`[data-position="${fromPosition}"]`);
        const connector = document.querySelector(`.connector[data-start="${fromPosition}"]`);

        cell?.classList.add('jump-active');
        connector?.classList.add('jump-active');
        playerElem.classList.add('jumping');
        await this.sleep(this.jumpDelay);

        this.positions[playerNum] = toPosition;
        this.updatePlayerPositions();
        this.showMessage(type === 'boost' ?
            `Grapnel boost! Climbing to ${toPosition}` :
            `Villain trap! Dropping back to ${toPosition}`);

        await this.sleep(this.jumpDelay);
        cell?.classList.remove('jump-active');
        connector?.classList.remove('jump-active');
        playerElem.classList.remove('jumping');
    }

    checkSnakeOrLadder(position) {
        if (this.snakes[position]) {
            this.showMessage(`Villain trap! Dropping back to ${this.snakes[position]}`);
            return this.snakes[position];
        }
        if (this.ladders[position]) {
            this.showMessage(`Grapnel boost! Climbing to ${this.ladders[position]}`);
            return this.ladders[position];
        }
        return position;
    }

    showMessage(text) {
        const messageElement = document.getElementById('message');
        messageElement.textContent = text;
    }

    updateTurnDisplay() {
        const turnBadge = document.querySelector('.turn-badge');
        const turnText = document.getElementById('playerTurn');
        turnText.textContent = this.playerNames[this.currentPlayer];
        turnBadge.classList.remove('p1-turn', 'p2-turn');
        turnBadge.classList.add(this.currentPlayer === 1 ? 'p1-turn' : 'p2-turn');
    }

    setupEventListeners() {
        const rollButton = document.getElementById('rollDice');
        const newGameButton = document.getElementById('newGame');
        const showRulesButton = document.getElementById('showRules');
        const closeRulesButton = document.getElementById('closeRules');
        const rulesModal = document.getElementById('rulesModal');
        const gameModeSelect = document.getElementById('gameMode');

        rollButton.addEventListener('click', () => this.playTurn());
        newGameButton.addEventListener('click', () => this.resetGame());
        gameModeSelect.addEventListener('change', () => this.resetGame());
        
        showRulesButton.addEventListener('click', () => {
            rulesModal.style.display = 'flex';
            rulesModal.setAttribute('aria-hidden', 'false');
            closeRulesButton.focus();
        });
        
        const closeRules = () => {
            rulesModal.style.display = 'none';
            rulesModal.setAttribute('aria-hidden', 'true');
            showRulesButton.focus();
        };

        closeRulesButton.addEventListener('click', closeRules);
        rulesModal.addEventListener('click', (event) => {
            if (event.target === rulesModal) closeRules();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && rulesModal.style.display === 'flex') closeRules();
        });
    }

    async playTurn() {
        if (this.gameOver) return;

        const rollButton = document.getElementById('rollDice');
        rollButton.disabled = true;
        
        const roll = this.rollDice();
        const diceElement = document.getElementById('dice');
        diceElement.style.animation = 'shake 0.5s ease';
        
        await new Promise(resolve => setTimeout(resolve, 500));
        diceElement.textContent = roll;
        diceElement.style.animation = '';
        
        this.showMessage(`${this.playerNames[this.currentPlayer]} rolled a ${roll}`);
        
        const startPosition = this.positions[this.currentPlayer];
        let newPosition = startPosition + roll;
        
        if (newPosition > 100) {
            this.showMessage("Hold position. You need the exact roll to reach 100.");
        } else {
            await this.animateMove(this.currentPlayer, startPosition, newPosition);

            if (this.snakes[newPosition]) {
                const trapEnd = this.snakes[newPosition];
                await this.animateJump(this.currentPlayer, newPosition, trapEnd, 'trap');
                newPosition = trapEnd;
            } else if (this.ladders[newPosition]) {
                const boostEnd = this.ladders[newPosition];
                await this.animateJump(this.currentPlayer, newPosition, boostEnd, 'boost');
                newPosition = boostEnd;
            }
            
            if (newPosition === 100) {
                this.gameOver = true;
                this.showMessage(`${this.playerNames[this.currentPlayer]} reaches the Bat-Signal and wins!`);
                return;
            }
        }
        
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.updateTurnDisplay();
        if (this.gameMode === 'pc' && this.currentPlayer === 2 && !this.gameOver) {
            this.showMessage("PC is thinking...");
            setTimeout(() => this.playTurn(), this.pcTurnDelay);
            return;
        }

        rollButton.disabled = false;
    }

    resetGame() {
        this.gameMode = document.getElementById('gameMode').value;
        this.playerNames[2] = this.gameMode === 'pc' ? 'PC' : 'Player 2';
        document.getElementById('player2').textContent = this.gameMode === 'pc' ? 'PC' : 'P2';
        document.getElementById('player2').title = this.playerNames[2];
        this.positions = { 1: 0, 2: 0 };
        this.currentPlayer = 1;
        this.gameOver = false;
        this.updateTurnDisplay();
        document.getElementById('dice').textContent = '?';
        document.getElementById('message').textContent = '';
        document.getElementById('rollDice').disabled = false;
        this.updatePlayerPositions();
    }
}

// Start the game when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new SnakeLadder();
});
