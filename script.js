// --- Элементы UI ---
const display = document.getElementById('display');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const soundButtons = document.querySelectorAll('.sound');
const progressCircle = document.getElementById('progressCircle');
const timerCard = document.querySelector('.timer-card');

// --- Настройки таймера ---
const DEFAULT_TIME = 25 * 60; // 25 минут в секундах
let remaining = DEFAULT_TIME;
let intervalId = null;
let endTime = null;

// Настройка круга прогресса
let circumference = null;
if (progressCircle) {
    const r = progressCircle.r.baseVal.value;
    circumference = 2 * Math.PI * r;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = `${circumference}`;
}

// --- Функции ---

function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function updateDisplay() {
    display.textContent = formatTime(remaining);
}

function updateProgress() {
    if (!progressCircle || circumference === null) return;
    const offset = circumference * (remaining / DEFAULT_TIME);
    const dash = Math.max(0, Math.min(circumference, offset));
    progressCircle.style.strokeDashoffset = `${dash}`;
}

function startTimer() {
    console.log('startTimer invoked', { remaining, intervalId });
    if (intervalId) return; // уже запущен
    
    if (remaining <= 0) {
        remaining = DEFAULT_TIME;
        updateDisplay();
        updateProgress();
    }
    
    endTime = Date.now() + remaining * 1000;
    
    // Запускаем тик сразу и потом интервал
    tickFromClock();
    intervalId = setInterval(tickFromClock, 200);
    
    startBtn.disabled = true;
    startBtn.classList.add('running');
    startBtn.textContent = 'Running';
    if (progressCircle) progressCircle.classList.add('running');
}

function pauseTimer() {
    console.log('pauseTimer invoked', { remaining, intervalId });
    if (!intervalId) return;
    
    // Сохраняем текущее время перед паузой
    const ms = endTime - Date.now();
    remaining = Math.max(0, Math.ceil(ms / 1000));
    
    clearInterval(intervalId);
    intervalId = null;
    endTime = null;
    
    startBtn.disabled = false;
    startBtn.classList.remove('running');
    startBtn.textContent = 'Resume';
}

// ВОТ ЭТОЙ ФУНКЦИИ НЕ БЫЛО — ПОЭТОМУ НЕ РАБОТАЛО
function resetTimer() {
    console.log('resetTimer invoked');
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    endTime = null;
    remaining = DEFAULT_TIME;
    
    updateDisplay();
    updateProgress();
    
    startBtn.disabled = false;
    startBtn.classList.remove('running');
    startBtn.textContent = 'Start';
    if (progressCircle) progressCircle.classList.remove('running');
    if (timerCard) timerCard.classList.remove('done');
}

function tickFromClock() {
    if (!endTime) return;
    
    const ms = endTime - Date.now();
    remaining = Math.max(0, Math.ceil(ms / 1000));
    
    updateDisplay();
    updateProgress();
    
    if (remaining <= 0) {
        clearInterval(intervalId);
        intervalId = null;
        endTime = null;
        
        if (progressCircle) progressCircle.classList.remove('running');
        startBtn.classList.remove('running');
        startBtn.disabled = false;
        startBtn.textContent = 'Start';
        
        if (timerCard) {
            timerCard.classList.add('done');
            setTimeout(() => timerCard.classList.remove('done'), 1600);
        }
        
        // Звуковой сигнал конца (писк)
        beep(); 
    }
}

// Простой генератор звука (писк) без внешних файлов
function beep() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.2);
        o.stop(ctx.currentTime + 0.2);
    } catch (e) {}
}

// --- Обработчики событий ---
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

// --- Звуки природы (файлы) ---
const audioFiles = {
    rain: 'rain.mp3',
    fire: 'fire.mp3',
    white: 'white-noise.mp3'
};
const audioObjects = {};

// Предзагрузка аудио
for (const key of Object.keys(audioFiles)) {
    const a = new Audio(audioFiles[key]);
    a.loop = true;
    audioObjects[key] = a;
}

soundButtons.forEach(btn => {
    const key = btn.dataset.sound;
    btn.addEventListener('click', () => {
        console.log('sound button clicked', key);
        btn.classList.toggle('active');
        const audio = audioObjects[key];
        
        if (btn.classList.contains('active')) {
            console.log('playing sound', key);
            audio.play().catch(e => console.log("Файл не найден или автоплей запрещен:", e));
        } else {
            audio.pause();
            audio.currentTime = 0;
        }
    });
});

// Инициализация при загрузке
updateDisplay();
updateProgress();
