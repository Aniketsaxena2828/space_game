const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreUI = document.getElementById("score");
const livesUI = document.getElementById("lives");
const levelUI = document.getElementById("level");
const resetBtn = document.getElementById("resetBtn");

const gameOverScreen = document.getElementById("gameOverScreen");
const finalScoreUI = document.getElementById("finalScore");
const finalLevelUI = document.getElementById("finalLevel");
const playAgain = document.getElementById("playAgain");

const levelPopup = document.getElementById("levelPopup");
const damageOverlay = document.getElementById("damageOverlay");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;

// ⭐ SOUND EFFECTS
const blockSound = new Audio("sounds/block.mp3");
const damageSound = new Audio("sounds/damage.mp3");
const levelSound = new Audio("sounds/levelup.mp3");
const gameOverSound = new Audio("sounds/gameover.mp3");
const ambientSound = new Audio("sounds/ambient.mp3");

ambientSound.loop = true;
ambientSound.volume = 0.3;

// ⭐ unlock audio on first click or key
function unlockAudio(){
    ambientSound.play().catch(()=>{});
    document.removeEventListener("click", unlockAudio);
    document.removeEventListener("keydown", unlockAudio);
}

document.addEventListener("click", unlockAudio);
document.addEventListener("keydown", unlockAudio);

// start ambient after first key
document.addEventListener("keydown", () => {
    ambientSound.play();
}, { once: true });

let shieldAngle = 0;
let asteroids = [];
let stars = [];
let score = 0;
let lives = 3;
let level = 1;
let defended = 0;
let asteroidSpeed = 1.2;
let spawnRate = 1500;
let lastSpawn = 0;
let gameOver = false;

const PLANET_RADIUS = 45;
const SHIELD_RADIUS = 85;
const ASTEROID_SIZE = 16;

// ⭐ Stars
for (let i = 0; i < 120; i++) {
    stars.push({ x: Math.random()*canvas.width, y: Math.random()*canvas.height, size: Math.random()*2 });
}

function drawStars(){
    ctx.fillStyle="white";
    stars.forEach(s=>ctx.fillRect(s.x,s.y,s.size,s.size));
}

function drawPlanet(){
    ctx.beginPath();
    ctx.shadowBlur=30;
    ctx.shadowColor="blue";
    ctx.arc(centerX,centerY,PLANET_RADIUS,0,Math.PI*2);
    ctx.fillStyle="#003d73";
    ctx.fill();
    ctx.shadowBlur=0;
}

function drawShield(){
    ctx.beginPath();
    ctx.shadowBlur=15;
    ctx.shadowColor="cyan";
    ctx.arc(centerX,centerY,SHIELD_RADIUS,shieldAngle,shieldAngle+Math.PI/3);
    ctx.strokeStyle="cyan";
    ctx.lineWidth=10;
    ctx.stroke();
    ctx.shadowBlur=0;
}

function drawAsteroid(a){
    ctx.save();
    ctx.translate(a.x,a.y);
    ctx.rotate(a.rot+=0.01);

    ctx.beginPath();
    for(let i=0;i<8;i++){
        let ang=(i/8)*Math.PI*2;
        let r=ASTEROID_SIZE + Math.random()*6;
        ctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);
    }
    ctx.closePath();

    ctx.fillStyle="#111";
    ctx.shadowBlur=12;
    ctx.shadowColor="orange";
    ctx.fill();

    ctx.strokeStyle="orange";
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(-5,-3);
    ctx.lineTo(4,2);
    ctx.moveTo(3,-4);
    ctx.lineTo(-2,5);
    ctx.stroke();

    ctx.restore();
}

function createAsteroid(){
    let angle=Math.random()*Math.PI*2;
    let x=centerX+Math.cos(angle)*500;
    let y=centerY+Math.sin(angle)*500;
    asteroids.push({x,y,angle,rot:Math.random()*Math.PI});
}

function updateLivesUI(){ livesUI.innerText="Lives: "+"❤️".repeat(lives); }
function updateLevelUI(){ levelUI.innerText="Level: "+level; }

function showLevelPopup(){
    levelPopup.innerText="LEVEL "+level;
    levelPopup.classList.add("show");
    setTimeout(()=> levelPopup.classList.remove("show"),1500);
}

function levelUp(){
    if(defended>=10){
        defended=0;
        level++;
        lives=3;
        updateLivesUI();
        asteroidSpeed+=0.4;
        spawnRate=Math.max(400,1500-level*120);
        updateLevelUI();
        levelSound.play();
        showLevelPopup();
    }
}

function moveAsteroids(){
    asteroids.forEach((a,i)=>{
        a.x -= Math.cos(a.angle)*asteroidSpeed;
        a.y -= Math.sin(a.angle)*asteroidSpeed;

        let dx=a.x-centerX;
        let dy=a.y-centerY;
        let dist=Math.sqrt(dx*dx+dy*dy);

        if(dist<PLANET_RADIUS){
            asteroids.splice(i,1);
            lives--;
            damageSound.play();
            updateLivesUI();
            damageOverlay.classList.add("show");
            setTimeout(()=>damageOverlay.classList.remove("show"),150);
            if(lives<=0) endGame();
            return;
        }

        let asteroidAngle = Math.atan2(dy, dx);
        let normAsteroid = (asteroidAngle + Math.PI*2) % (Math.PI*2);
        let normShieldStart = (shieldAngle + Math.PI*2) % (Math.PI*2);
        let normShieldEnd = (shieldAngle + Math.PI/3 + Math.PI*2) % (Math.PI*2);

        let inArc;
        if(normShieldStart < normShieldEnd){
            inArc = normAsteroid >= normShieldStart && normAsteroid <= normShieldEnd;
        } else {
            inArc = normAsteroid >= normShieldStart || normAsteroid <= normShieldEnd;
        }

        if(dist < SHIELD_RADIUS+10 && inArc){
            asteroids.splice(i,1);
            score++;
            defended++;
            blockSound.play();
            scoreUI.innerText="Score: "+score;
            levelUp();
        }

        drawAsteroid(a);
    });
}

document.addEventListener("keydown",e=>{
    if(e.key==="ArrowLeft") shieldAngle-=0.3;
    if(e.key==="ArrowRight") shieldAngle+=0.3;
});

function endGame(){
    gameOver=true;
    gameOverSound.play();
    finalScoreUI.innerText="Final Score: "+score;
    finalLevelUI.innerText="Level Reached: "+level;
    gameOverScreen.classList.add("show");
}

function resetGame(){
    asteroids=[];
    score=0;
    lives=3;
    level=1;
    defended=0;
    asteroidSpeed=1.2;
    spawnRate=1500;
    shieldAngle=0;
    gameOver=false;
    scoreUI.innerText="Score: 0";
    updateLivesUI();
    updateLevelUI();
    gameOverScreen.classList.remove("show");
    gameLoop();
}

resetBtn.onclick=resetGame;
playAgain.onclick=resetGame;

function gameLoop(timestamp){
    if(gameOver) return;

    ctx.clearRect(0,0,canvas.width,canvas.height);
    drawStars();
    drawPlanet();
    drawShield();
    moveAsteroids();

    if(timestamp-lastSpawn>spawnRate){
        createAsteroid();
        lastSpawn=timestamp;
    }

    requestAnimationFrame(gameLoop);
}

updateLivesUI();
updateLevelUI();
gameLoop();