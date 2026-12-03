const btn = document.getElementById("btn");
const scoreText = document.getElementById("score");
const targetText = document.getElementById("target-score");
const levelText = document.getElementById("level");

const gameMessage = document.getElementById("game-message");
const messageTitle = document.getElementById("message-title");
const messageSub = document.getElementById("message-sub");
const restartBtn = document.getElementById("restart-btn");

let score = 0;
let currentLevel = 1;
let spawnInterval;
let isMusicPlaying = false;

// פונקציה שמחשבת את מטרת הניקוד (20, 40, 60, 80...)
function getTargetScore(level) {
    return level * 20; 
}

// מוזיקת רקע
let music = new Audio('mixkit-stadium-chaotic-loud-applause-drums-and-chants-363.wav');
music.volume = 0.5;
music.loop = true;

function addScore() {
    score++;
    scoreText.textContent = score;

    if (!isMusicPlaying) {
        music.play()
            .then(() => { isMusicPlaying = true; })
            .catch(err => console.log("שגיאת מוזיקה:", err));
    }

    const target = getTargetScore(currentLevel);
    if (score >= target) {
        checkGameStatus(true);
    }
}

btn.addEventListener("click", addScore);

function spawnBomb() {
    const bomb = document.createElement('div');
    bomb.classList.add('bomb');

    const randomX = Math.floor(Math.random() * (window.innerWidth - 60));
    bomb.style.left = randomX + 'px';

    // קצב נפילה מטורף ואקסטרימי ככל שעולים בשלבים!
    let speed = Math.max(0.8, 3.5 - (currentLevel * 0.4)); 
    bomb.style.animation = `fallDown ${speed}s linear forwards`;

    document.body.appendChild(bomb);

    bomb.addEventListener('click', (e) => {
        e.stopPropagation();

        bomb.style.backgroundImage = "url('shalom.jpg')"; 
        bomb.style.pointerEvents = "none"; 

        // אפקט זעזוע מסך אדום אגרסיבי בהפסד
        document.body.style.backgroundColor = "darkred";
        document.body.style.transform = "scale(1.03)";
        setTimeout(() => {
            document.body.style.backgroundColor = ""; 
            document.body.style.transform = "scale(1)";
        }, 200);

        score = 0;
        scoreText.textContent = score;
        
        checkGameStatus(false);

        setTimeout(() => {
            bomb.remove();
        }, 500);
    });

    setTimeout(() => {
        bomb.remove();
    }, speed * 1000);
}

// ניהול מעבר שלבים, הפסד או ניצחון מוחלט באקסטרים
function checkGameStatus(isWin) {
    clearInterval(spawnInterval);
    document.querySelectorAll('.bomb').forEach(b => b.remove());

    const currentTarget = getTargetScore(currentLevel);

    if (isWin) {
        if (currentTarget >= 200) {
            // !!! ניצחון מוחלט במשחק (הגיע ל-200) !!!
            messageTitle.textContent = "🏆 אלוף העולם! ניצחון מוחלט! 🏆";
            messageTitle.style.color = "#00ffcc";
            messageSub.innerHTML = "הפגנת ביצועים מטורפים והגעת ליעד הסופי של <b style='color:#fff; font-size:30px;'>200</b> נקודות!<br>השמדת את המשחק!";
            restartBtn.textContent = "לשחק שוב מהתחלה 🔥";
            
            restartBtn.onclick = () => {
                currentLevel = 1;
                levelText.textContent = currentLevel;
                startNewGame();
            };
        } else {
            // מעבר שלב אקסטרימי (20 -> 40 -> 60...)
            messageTitle.textContent = "LEVEL COMPLETED! 🔥";
            messageTitle.style.color = "#ffaa00";
            messageSub.innerHTML = `ריסוק מטורף! השגת את היעד של <b>${currentTarget}</b> נקודות.<br>השלב הבא הולך להיות מהיר ומסוכן פי 2!`;
            restartBtn.textContent = `אלמנט אקסטרים לשלב ${currentLevel + 1} ⚡`;
            
            restartBtn.onclick = () => {
                currentLevel++;
                levelText.textContent = currentLevel;
                startNewGame();
            };
        }
    } else {
        // מסך הפסד קשוח
        messageTitle.textContent = "💥 בום! חטפת פצצה לפנים 💥";
        messageTitle.style.color = "#ff3333";
        messageSub.innerHTML = `הניקוד התאפס באכזריות!<br>חזור לנסות שוב את שלב <b>${currentLevel}</b> (יעד: ${currentTarget})`;
        restartBtn.textContent = "לקום מהקרשים ולנסות שוב ⚔️";
        
        restartBtn.onclick = () => {
            startNewGame();
        };
    }

    // הוספת אפקט הבהוב מטורף לרקע של מסך ההודעה
    gameMessage.style.background = "linear-gradient(135deg, rgba(10,10,20,0.95), rgba(30,10,10,0.95))";
    gameMessage.style.display = "flex";
}

// אתחול שלב חדש
function startNewGame() {
    score = 0;
    scoreText.textContent = score;
    
    targetText.textContent = getTargetScore(currentLevel);
    gameMessage.style.display = "none";
    clearInterval(spawnInterval);
    
    // קצב יצירת פצצות רצחני – בכל שלב המשחק הופך לצפוף ומהיר יותר
    let spawnSpeed = Math.max(300, 1000 - (currentLevel * 120));
    spawnInterval = setInterval(spawnBomb, spawnSpeed); 
}

// הפעלה ראשונית
startNewGame();

// פונקציה שמציגה את מסך החוקים בהתחלה
function showRulesScreen() {
    // עצירת המשחק והפצצות ליתר ביטחון
    clearInterval(spawnInterval);
    
    // כותרת ותיאור חוקי המשחק
    messageTitle.textContent = "⚽ חוקי המשחק ⚽";
    messageTitle.style.color = "#ffaa00";
    
    messageSub.innerHTML = `
        1. לחץ על הכדור כדי לצבור נקודות 🎯<br>
        2. <b>אל תיגע בפצצות!</b> לחיצה על פצצות תאפס את הניקוד ותכשיל אותך 💥<br>
        3. הגע למטרת הניקוד כדי לעבור לשלבים האקסטרימיים הבאים (עד 200 נקודות!)<br>
        <br>
        <span style="color: #00ffcc; font-size: 18px;">מוכן לאתגר? המהירות עולה בכל שלב!</span>
    `;
    
    restartBtn.textContent = "התחל משחק! 🚀";
    
    // ברגע שלוחצים על התחל: מפעילים מוזיקה ומתחילים את השלב הראשון
    restartBtn.onclick = () => {
        if (!isMusicPlaying) {
            music.play()
                .then(() => { isMusicPlaying = true; })
                .catch(err => console.log("שגיאת מוזיקה:", err));
        }
        startNewGame(); // מפעיל את הטיימר והפצצות
    };

    // מציג את המסך
    gameMessage.style.background = "linear-gradient(135deg, rgba(10,10,25,0.98), rgba(15,25,15,0.98))";
    gameMessage.style.display = "flex";
}

// מפעיל את מסך החוקים מיד כשהמשחק נטען (במקום להפעיל את המשחק ישר)
showRulesScreen();