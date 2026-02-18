// --- CONFIG PUZZLE ---
// Ganti dengan nama foto spesial kamu
const photoName = 'foto_spesial.jpg'; 
const rows = 4;
const cols = 4;
const boardSize = 300; 
const pieceSize = boardSize / rows; 
let placedCount = 0;

// --- CONFIG CALCULATOR ---
let userNum = 0; let randNum = 0; let correctAnswer = 0;
let timerInterval; let timeLeft = 5;

// --- CONFIG WORD GAME ---
let startChar = ''; let endChar = ''; let wordTimerInterval; let wordTimeLeft = 10;

// --- CONFIG FIND WORD (NEW) ---
let findScore = 0;
// 50 Kata Acak Bahasa Indonesia
const wordPool = [
    "Sayang", "Cinta", "Kangen", "Imup", "Cantik", "Manis", "Lucu", "Bucin", 
    "Seblak", "Bakso", "Tidur", "Makan", "Jalan", "Nonton", "Halu", "Jodoh",
    "Nikah", "Besok", "Lusa", "Pagi", "Malam", "Rindu", "Peluk", "Cium",
    "Gemas", "Kesal", "Marah", "Senyum", "Tawa", "Nangis", "Capek", "Semangat",
    "Kuat", "Hebat", "Pintar", "Cerdas", "Rajin", "Malas", "Mandi", "Wangi",
    "Bau", "Asem", "Manja", "Galak", "Baik", "Jahat", "Setia", "Dusta", "Janji", "Palsu"
];

// --- CONFIG HAPPY GAME ---
let yesScale = 1;

// === MUSIC CONTROLLER (SIMPLE) ===
function playMusic(id) {
    document.querySelectorAll('audio').forEach(a => {
        a.pause();
        a.currentTime = 0;
    });
    const audio = document.getElementById(id);
    if(audio) {
        audio.volume = 0.5; 
        audio.play().catch(e => {
            console.log("Audio failed to play: ", e);
        });
    }
}

// === EVENT LISTENERS ===
document.addEventListener("DOMContentLoaded", () => {
    const inputs = [
        {id: "input-imup", func: lockAndRoll},
        {id: "input-answer", func: checkAnswer},
        {id: "start-char", func: lockChar},
        {id: "input-word", func: checkWordResult}
    ];
    inputs.forEach(item => {
        const el = document.getElementById(item.id);
        if(el) el.addEventListener("keypress", (e) => {
            if (e.key === "Enter") { e.preventDefault(); item.func(); }
        });
    });
});

// === LEVEL FLOW ===
function startGame() {
    playMusic('bgm-game'); 
    document.getElementById('landing-page').classList.add('hidden');
    document.getElementById('game-page').classList.remove('hidden');
    initPuzzle();
}

function goToLevel1() { startGame(); }

function goToLevel2() {
    document.getElementById('game-page').classList.add('hidden');
    document.getElementById('calc-game').classList.remove('hidden');
    setTimeout(() => document.getElementById('input-imup').focus(), 500);
}

function goToLevel3() {
    document.getElementById('calc-game').classList.add('hidden');
    document.getElementById('word-game').classList.remove('hidden');
    setTimeout(() => document.getElementById('start-char').focus(), 500);
}

function goToLevel4() {
    // Masuk ke Game Cari Kata
    playMusic('bgm-happy'); 
    clearInterval(wordTimerInterval); 
    document.getElementById('word-game').classList.add('hidden');
    document.getElementById('find-word-game').classList.remove('hidden');
    initFindWordGame();
}

function goToLevel5() {
    document.getElementById('find-word-game').classList.add('hidden');
    document.getElementById('happy-game').classList.remove('hidden');
}

// === CLOSURE LOGIC ===
const lyrics = [
    "You're the coffee that I need in the morning... ☕️",
    "You're my sunshine in the rain when it's pouring... 🌦️",
    "Vir, hank you for always being by my side, through every little moment",
    "Seeing you happy is what makes my heart the happiest. 🥰",
    "I hope I can always be your reason to smile, your reason to feel loved.❤️"
];

function startClosure() {
    playMusic('bgm-closure'); 
    document.getElementById('happy-game').classList.add('hidden');
    const closurePage = document.getElementById('closure-page');
    closurePage.classList.remove('hidden');

    const lyricBox = document.getElementById('lyric-box');
    let index = 0;

    function showLyric() {
        if (index < lyrics.length) {
            lyricBox.style.opacity = 0; 
            setTimeout(() => {
                lyricBox.innerHTML = lyrics[index];
                lyricBox.style.opacity = 1; 
                index++;
                setTimeout(showLyric, 4000); 
            }, 1000); 
        } else {
            lyricBox.style.opacity = 0;
            setTimeout(() => {
                lyricBox.classList.add('hidden');
                document.getElementById('envelope-area').classList.remove('hidden');
            }, 1000);
        }
    }
    setTimeout(showLyric, 500);
}

function openEnvelope() {
    const envArea = document.getElementById('envelope-area');
    envArea.classList.add('open-anim'); 
    document.querySelector('.click-hint').style.display = 'none';
}

// === GAME 1: PUZZLE ===
function initPuzzle() {
    const board = document.getElementById('puzzle-board');
    const container = document.getElementById('pieces-container');
    board.innerHTML = ''; container.innerHTML = '';
    for (let i = 0; i < rows * cols; i++) {
        let zone = document.createElement('div');
        zone.classList.add('drop-zone');
        zone.dataset.index = i;
        board.appendChild(zone);
    }
    for (let i = 0; i < rows * cols; i++) {
        let piece = document.createElement('div');
        piece.classList.add('puzzle-piece');
        piece.style.backgroundImage = `url('${photoName}')`;
        let r = Math.floor(i / cols); let c = i % cols;
        piece.style.backgroundPosition = `-${c * pieceSize}px -${r * pieceSize}px`;
        piece.dataset.index = i; 
        piece.style.width = pieceSize + 'px'; piece.style.height = pieceSize + 'px';
        let maxTop = container.clientHeight - pieceSize - 10;
        let maxLeft = container.clientWidth - pieceSize - 10;
        if(maxTop < 0) maxTop = 0;
        piece.style.top = (Math.random() * maxTop) + 'px';
        piece.style.left = (Math.random() * maxLeft) + 'px';
        container.appendChild(piece);
        makeDraggable(piece);
    }
}
function makeDraggable(element) {
    let startX, startY, initLeft, initTop;
    element.addEventListener('mousedown', dragStart);
    element.addEventListener('touchstart', dragStart, {passive: false});
    function dragStart(e) {
        if (element.classList.contains('snapped')) return;
        e.preventDefault(); 
        let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        let clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        startX = clientX; startY = clientY;
        let rect = element.getBoundingClientRect();
        initLeft = rect.left; initTop = rect.top;
        document.body.appendChild(element);
        element.style.position = 'absolute';
        element.style.left = rect.left + 'px'; element.style.top = rect.top + 'px';
        element.style.zIndex = 1000;
        element.style.width = pieceSize + 'px'; element.style.height = pieceSize + 'px';
        document.addEventListener('mousemove', dragMove);
        document.addEventListener('touchmove', dragMove, {passive: false});
        document.addEventListener('mouseup', dragEnd);
        document.addEventListener('touchend', dragEnd);
    }
    function dragMove(e) {
        e.preventDefault();
        let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        let clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
        element.style.left = `${initLeft + (clientX - startX)}px`;
        element.style.top = `${initTop + (clientY - startY)}px`;
    }
    function dragEnd() {
        document.removeEventListener('mousemove', dragMove);
        document.removeEventListener('touchmove', dragMove);
        document.removeEventListener('mouseup', dragEnd);
        document.removeEventListener('touchend', dragEnd);
        element.style.zIndex = 10;
        checkDrop(element);
    }
}
function checkDrop(piece) {
    const zones = document.getElementsByClassName('drop-zone');
    const targetZone = zones[parseInt(piece.dataset.index)];
    const pieceRect = piece.getBoundingClientRect();
    const targetRect = targetZone.getBoundingClientRect();
    if (Math.hypot(pieceRect.x - targetRect.x, pieceRect.y - targetRect.y) < 50) { 
        targetZone.appendChild(piece);
        piece.style.position = 'relative'; piece.style.top = 'auto'; piece.style.left = 'auto';
        piece.style.width = pieceSize + 'px'; piece.style.height = pieceSize + 'px';
        piece.classList.add('snapped');
        placedCount++;
        if (placedCount === (rows * cols)) {
            document.getElementById('puzzle-board').style.border = "5px solid #ff1493";
            document.querySelectorAll('.drop-zone').forEach(z => z.style.border = 'none');
            setTimeout(() => { goToLevel2(); }, 1000);
        }
    } 
}

// === GAME 2: CALCULATOR ===
function lockAndRoll() {
    const inputImup = document.getElementById('input-imup');
    const val = parseInt(inputImup.value);
    if (isNaN(val) || val < 10 || val > 99) { alert("Isi 2 angka dulu yaaa! Contoh: 12"); return; }
    userNum = val;
    inputImup.disabled = true; inputImup.style.background = "#ddd";
    randNum = Math.floor(Math.random() * 90) + 10;
    document.getElementById('box-random').innerText = randNum;
    correctAnswer = userNum + randNum;
    const inputAns = document.getElementById('input-answer');
    inputAns.disabled = false; inputAns.value = ""; inputAns.focus(); 
    document.getElementById('btn-start-math').classList.add('hidden');
    document.getElementById('btn-submit-math').classList.remove('hidden');
    document.getElementById('game-instruction').innerText = "Cepat hitung!! 😱";
    startTimer();
}
function startTimer() {
    timeLeft = 5;
    document.getElementById('timer-bar').classList.remove('hidden');
    document.getElementById('timer-text').innerText = timeLeft;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timer-text').innerText = timeLeft;
        if (timeLeft <= 0) { clearInterval(timerInterval); resetLevelCalc("Waktu Habis! 🐢"); }
    }, 1000);
}
function checkAnswer() {
    const ans = parseInt(document.getElementById('input-answer').value);
    if (ans === correctAnswer) {
        clearInterval(timerInterval);
        goToLevel3(); 
    } else {
        clearInterval(timerInterval);
        resetLevelCalc("Salah hitung! 🤪");
    }
}
function resetLevelCalc(msg) {
    alert(msg + "\nUlang dari awal ya! 😝");
    const inputImup = document.getElementById('input-imup');
    const inputAns = document.getElementById('input-answer');
    inputImup.value = ""; inputImup.disabled = false; inputImup.style.background = "#fff0f5"; inputImup.focus();
    document.getElementById('box-random').innerText = "?";
    inputAns.value = ""; inputAns.disabled = true;
    document.getElementById('btn-start-math').classList.remove('hidden');
    document.getElementById('btn-submit-math').classList.add('hidden');
    document.getElementById('timer-bar').classList.add('hidden');
    document.getElementById('game-instruction').innerText = "Isi kotak kiri dulu ya!";
}

// === GAME 3: WORD CHAIN ===
function lockChar() {
    const startInput = document.getElementById('start-char');
    const val = startInput.value.trim().toUpperCase();
    if (!/^[A-Z]$/.test(val)) { alert("Isi 1 huruf aja ya sayang (A-Z)!"); return; }
    startChar = val;
    startInput.disabled = true; startInput.style.background = "#ddd";
    document.getElementById('btn-lock-char').classList.add('hidden');
    const easyEndings = "AAIIUUEEOOKKNNRRSSLLMMDDGGPPBB"; 
    endChar = easyEndings.charAt(Math.floor(Math.random() * easyEndings.length));
    document.getElementById('end-char').innerText = endChar;
    document.getElementById('full-word-area').classList.remove('hidden');
    document.getElementById('word-msg').innerText = `Cari kata dari ${startChar} ke ${endChar}!`;
    document.getElementById('input-word').focus();
    startWordTimer();
}
function startWordTimer() {
    wordTimeLeft = 10; 
    document.getElementById('word-timer-bar').classList.remove('hidden');
    document.getElementById('word-timer-text').innerText = wordTimeLeft;
    clearInterval(wordTimerInterval);
    wordTimerInterval = setInterval(() => {
        wordTimeLeft--;
        document.getElementById('word-timer-text').innerText = wordTimeLeft;
        if (wordTimeLeft <= 0) {
            clearInterval(wordTimerInterval);
            alert("Waktu habis! Hurufnya diganti ya! 😝");
            resetWordGame();
        }
    }, 1000);
}
function resetWordGame() {
    const startInput = document.getElementById('start-char');
    startInput.value = ""; startInput.disabled = false; startInput.style.background = "#fff";
    startInput.focus();
    document.getElementById('end-char').innerText = "?";
    document.getElementById('input-word').value = "";
    document.getElementById('full-word-area').classList.add('hidden');
    document.getElementById('btn-lock-char').classList.remove('hidden');
    document.getElementById('word-timer-bar').classList.add('hidden');
    document.getElementById('word-msg').innerText = "Pilih huruf awal dulu ya!";
}
function checkWordResult() {
    const wordInput = document.getElementById('input-word');
    const word = wordInput.value.trim().toUpperCase();
    if (word.length === 0) return;
    if (word.charAt(0) !== startChar) { alert(`Salah! Katanya harus berawalan huruf ${startChar} 😤`); wordInput.value = ""; return; }
    if (word.charAt(word.length - 1) !== endChar) { alert(`Salah! Katanya harus berakhiran huruf ${endChar} 🥺`); wordInput.value = ""; return; }
    if (word.length < 3) { alert("Katanya kependekan! Minimal 3 huruf dong 😜"); return; }
    goToLevel4();
}

// === GAME 4: FIND WORD (FIXED COMPACT) ===
function initFindWordGame() {
    const cloudArea = document.getElementById('word-cloud-area');
    cloudArea.innerHTML = ''; 
    
    // 1. Pilih Target Kata
    const targetIndex = Math.floor(Math.random() * wordPool.length);
    const targetWord = wordPool[targetIndex];
    document.getElementById('target-word').innerText = targetWord;

    // 2. Siapkan list kata
    let wordsDisplay = [targetWord];
    while (wordsDisplay.length < 25) {
        const rand = wordPool[Math.floor(Math.random() * wordPool.length)];
        if (rand !== targetWord) wordsDisplay.push(rand);
    }
    wordsDisplay.sort(() => Math.random() - 0.5);

    // 3. Render ke layar (Versi Compact)
    wordsDisplay.forEach(word => {
        const el = document.createElement('div');
        el.innerText = word;
        el.classList.add('scattered-word');
        
        // Font lebih kecil: 10px - 16px
        const size = Math.floor(Math.random() * 6) + 10; 
        const color = `hsl(${Math.random() * 360}, 70%, 45%)`; 
        
        // Rotasi lebih halus: -15 sampai 15 derajat
        const rotation = Math.floor(Math.random() * 30) - 15;
        const marginH = Math.floor(Math.random() * 5); 
        
        el.style.fontSize = `${size}px`;
        el.style.color = color;
        el.style.transform = `rotate(${rotation}deg)`;
        el.style.margin = `2px ${marginH}px`; 

        el.onclick = () => checkFindWord(word, el, targetWord);
        cloudArea.appendChild(el);
    });
}

function checkFindWord(clickedWord, element, targetWord) {
    const msg = document.getElementById('find-word-msg');
    
    if (clickedWord === targetWord) {
        findScore++;
        document.getElementById('find-score').innerText = findScore;
        element.style.background = "#32cd32";
        element.style.color = "white";
        element.style.transform = "scale(1.5)";
        
        if (findScore >= 3) {
            setTimeout(() => {
                alert("HEBAT! Mata kamu setajam silet! 🦅✨\nLanjut pertanyaan terakhir ya...");
                goToLevel5(); 
            }, 300);
        } else {
            setTimeout(() => {
                alert(`Ketemu! ${3 - findScore} lagi ya! Semangat! 🔥`);
                initFindWordGame(); 
            }, 300);
        }
    } else {
        element.classList.add('shake-anim');
        const ledekan = ["Bukan wlee! 🤣", "Siwer ya? 🤪", "Salah! 😜", "Fokus sayang! 😘", "Pake kacamata! 🤓"];
        msg.innerText = ledekan[Math.floor(Math.random() * ledekan.length)];
        msg.style.color = "red";
        setTimeout(() => element.classList.remove('shake-anim'), 500);
    }
}

// === GAME 5: HAPPY QUESTION ===
function makeYesBigger() {
    yesScale += 0.8;
    const btnYes = document.getElementById('btn-yes');
    btnYes.style.transform = `scale(${yesScale})`;
    if (yesScale > 3.5) {
        btnYes.style.position = "fixed"; btnYes.style.top = "0"; btnYes.style.left = "0";
        btnYes.style.width = "100vw"; btnYes.style.height = "100vh";
        btnYes.style.borderRadius = "0"; btnYes.style.zIndex = "9999";
        btnYes.style.display = "flex"; btnYes.style.justifyContent = "center";
        btnYes.style.alignItems = "center"; btnYes.style.fontSize = "5rem";
        btnYes.innerText = "MAKSA NIH! 🤣❤️";
        btnYes.style.transform = "none";
        document.querySelector('.alert-box').style.opacity = "0.5";
    }
}