// Audio Context für Plop-Geräusch
let audioContext;
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playPlop(frequency = 800) {
    initAudio();
    const now = audioContext.currentTime;
    const startFrequency = Math.max(180, Math.min(frequency, 1200));
    const endFrequency = Math.max(80, startFrequency * 0.18);
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(startFrequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + 0.09);
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.6, now + 0.006);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.13);

    const sampleCount = Math.floor(audioContext.sampleRate * 0.035);
    const buffer = audioContext.createBuffer(1, sampleCount, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const noise = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const noiseGain = audioContext.createGain();
    noise.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.setValueAtTime(0.7, now);
    noiseGain.gain.setValueAtTime(0.18, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioContext.destination);
    noise.start(now);
    noise.stop(now + 0.04);
}

// Spielzustand
let gridState = [];
let currentMode = 'free'; // 'free', 'guess', 'quiz'
let targetSum = 0;
let quizQuestion = null;

// Initialisiere Grid (10x10)
function initGrid() {
    const grid = document.getElementById('popitGrid');
    grid.innerHTML = '';
    gridState = [];
    
    for (let row = 0; row < 10; row++) {
        gridState[row] = [];
        for (let col = 0; col < 10; col++) {
            const cell = document.createElement('div');
            cell.className = `popit-cell col-${col}`;
            
            // Werte berechnen
            let value;
            if (row === 0 && col === 0) {
                value = 'X';
                cell.classList.add('header');
            } else if (row === 0) {
                value = col;
                cell.classList.add('header');
            } else if (col === 0) {
                value = row;
                cell.classList.add('header');
            } else {
                value = row * col;
                cell.classList.add('up');
            }
            
            cell.textContent = value;
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.dataset.value = value;
            
            if (row > 0 && col > 0) {
                cell.onclick = () => toggleCell(row, col);
                gridState[row][col] = { value: row * col, pressed: false, element: cell };
            }
            
            grid.appendChild(cell);
        }
    }
}

function toggleCell(row, col) {
    const cell = gridState[row][col];
    cell.pressed = !cell.pressed;
    
    if (cell.pressed) {
        cell.element.classList.remove('up');
        cell.element.classList.add('down');
        playPlop(800 + row * 50 + col * 30);
        if (currentMode === 'quiz') {
            document.getElementById('quizAnswer').value = cell.value;
            checkQuizAnswer();
        }
    } else {
        cell.element.classList.remove('down');
        cell.element.classList.add('up');
        playPlop(600);
    }
    
    updateStats();
    checkGuessMode();
}

function formatProduct(product) {
    const digits = product.toString();
    if (digits.length <= 6) {
        return digits;
    }
    const exponent = digits.length - 1;
    const fraction = digits.slice(1, 4).replace(/0+$/, '');
    const mantissa = fraction ? `${digits[0]},${fraction}` : digits[0];
    return `${mantissa} · 10^${exponent}`;
}

function updateStats() {
    let sum = 0;
    let product = 1n;

    for (let row = 1; row < 10; row++) {
        for (let col = 1; col < 10; col++) {
            const cell = gridState[row][col];
            if (cell.pressed) {
                sum += cell.value;
                product *= BigInt(cell.value);
            }
        }
    }

    // Quersumme der Summe
    let digitSum = 0;
    if (sum > 0) {
        digitSum = sum.toString().split('').reduce((acc, d) => acc + parseInt(d), 0);
    }

    document.getElementById('sumValue').textContent = sum;
    const productElement = document.getElementById('productValue');
    const productDigits = product.toString();
    productElement.textContent = formatProduct(product);
    productElement.title = productDigits.length > 6 ? productDigits : '';
    document.getElementById('digitSumValue').textContent = digitSum;

    if (currentMode === 'guess') {
        document.getElementById('currentSum').textContent = sum;
    }
}

function resetAll() {
    // Animation: Felder nacheinander zurücksetzen
    const cellsToReset = [];
    for (let row = 1; row < 10; row++) {
        for (let col = 1; col < 10; col++) {
            if (gridState[row][col].pressed) {
                cellsToReset.push({ row, col });
            }
        }
    }
    
    cellsToReset.forEach((cell, index) => {
        setTimeout(() => {
            gridState[cell.row][cell.col].pressed = false;
            gridState[cell.row][cell.col].element.classList.remove('down');
            gridState[cell.row][cell.col].element.classList.add('up');
            playPlop(400 + index * 20);
            updateStats();
        }, index * 50);
    });
}

// Zahlenraten-Spiel
function toggleMode(mode) {
    currentMode = mode;
    document.getElementById('guessModePanel').classList.toggle('active', mode === 'guess');
    document.getElementById('quizModePanel').classList.toggle('active', mode === 'quiz');
    document.getElementById('guessModeBtn').classList.toggle('active', mode === 'guess');
    document.getElementById('quizModeBtn').classList.toggle('active', mode === 'quiz');
    
    if (mode === 'guess') {
        newGuessGame();
    } else if (mode === 'quiz') {
        newQuizQuestion();
    }
}

function newGuessGame() {
    targetSum = Math.floor(Math.random() * 200) + 50; // 50-250
    document.getElementById('targetSum').textContent = targetSum;
    document.getElementById('guessFeedback').textContent = '';
    document.getElementById('guessFeedback').className = 'feedback';
}

function checkGuessMode() {
    if (currentMode !== 'guess') return;
    
    let sum = 0;
    for (let row = 1; row < 10; row++) {
        for (let col = 1; col < 10; col++) {
            if (gridState[row][col].pressed) {
                sum += gridState[row][col].value;
            }
        }
    }
    
    const feedback = document.getElementById('guessFeedback');
    if (sum === targetSum) {
        feedback.textContent = '🎉 Richtig! Zielsumme erreicht!';
        feedback.className = 'feedback success';
        playPlop(1000);
        setTimeout(() => playPlop(1200), 150);
    } else if (sum > targetSum) {
        feedback.textContent = `Zu hoch! (${sum} > ${targetSum})`;
        feedback.className = 'feedback error';
    } else {
        feedback.textContent = '';
        feedback.className = 'feedback';
    }
}

// Multiplikations-Quiz
function newQuizQuestion() {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    const result = a * b;
    
    quizQuestion = { a, b, result };
    document.getElementById('quizQuestion').textContent = `Wie viel ist ${a} × ${b}?`;
    document.getElementById('quizAnswer').value = '';
    document.getElementById('quizFeedback').textContent = '';
    document.getElementById('quizFeedback').className = 'feedback';
}

function checkQuizAnswer() {
    const answer = parseInt(document.getElementById('quizAnswer').value);
    const feedback = document.getElementById('quizFeedback');
    
    if (answer === quizQuestion.result) {
        feedback.textContent = '✅ Richtig!';
        feedback.className = 'feedback success';
        playPlop(1000);
        setTimeout(() => playPlop(1200), 150);
        setTimeout(() => newQuizQuestion(), 1500);
    } else {
        feedback.textContent = `❌ Falsch! Richtig wäre ${quizQuestion.result}`;
        feedback.className = 'feedback error';
        playPlop(300);
    }
}

// Initialisierung
initGrid();
updateStats();
