
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const livesText = document.getElementById("lives");
const levelText = document.getElementById("level");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const startBtn = document.getElementById("startBtn");

const W = canvas.width;
const H = canvas.height;

const keys = {};

let gameState = "menu";
let currentLevel = 0;
let score = 0;
let lives = 3;
let timeLeft = 60;
let lastTime = 0;
let timerAccumulator = 0;
let animationTime = 0;

const gravity = 0.55;
const moveSpeed = 4;
const jumpPower = -11.5;

const player = {
    x: 45,
    y: 350,
    width: 25,
    height: 36,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    invincible: 0
};

const levels = [
    {
        name: "The Canopy Trail",
        required: 5,
        time: 60,
        platforms: [
            { x: 0, y: 455, w: 170 },
            { x: 220, y: 390, w: 135 },
            { x: 400, y: 315, w: 145 },
            { x: 590, y: 385, w: 130 },
            { x: 760, y: 455, w: 140 }
        ],
        seeds: [
            { x: 95, y: 420 },
            { x: 270, y: 355 },
            { x: 450, y: 280 },
            { x: 640, y: 350 },
            { x: 820, y: 420 }
        ],
        hazards: []
    },
    {
        name: "The Dangerous Wilds",
        required: 7,
        time: 70,
        platforms: [
            { x: 0, y: 455, w: 140 },
            { x: 180, y: 375, w: 125 },
            { x: 345, y: 290, w: 125 },
            { x: 510, y: 370, w: 120 },
            { x: 670, y: 285, w: 125 },
            { x: 810, y: 420, w: 90 }
        ],
        seeds: [
            { x: 65, y: 420 },
            { x: 220, y: 340 },
            { x: 390, y: 255 },
            { x: 550, y: 335 },
            { x: 710, y: 250 },
            { x: 850, y: 385 },
            { x: 460, y: 245 }
        ],
        hazards: [
            { x: 245, y: 347, min: 185, max: 290, speed: 1.8, r: 12 },
            { x: 555, y: 342, min: 515, max: 610, speed: 2.3, r: 12 },
            { x: 720, y: 257, min: 675, max: 770, speed: 2, r: 12 }
        ]
    }
];

function getLevel() {
    return levels[currentLevel];
}

function resetPlayer() {
    player.x = 45;
    player.y = 400;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.invincible = 1.5;
}

function updateHUD() {
    const level = getLevel();

    levelText.textContent = String(currentLevel + 1).padStart(2, "0");
    scoreText.textContent = `${score} / ${level.required}`;
    timerText.textContent = Math.ceil(timeLeft);
    livesText.textContent = "♥ ".repeat(lives).trim() || "0";
}

function showOverlay(title, message, buttonText) {
    overlayTitle.innerHTML = title;
    overlayMessage.innerHTML = message;
    startBtn.textContent = buttonText;
    overlay.classList.remove("hidden");
}

function startGame() {
    currentLevel = 0;
    lives = 3;
    score = 0;
    loadLevel();
}

function loadLevel() {
    const level = getLevel();

    score = 0;
    timeLeft = level.time;
    timerAccumulator = 0;

    level.seeds.forEach(seed => {
        seed.collected = false;
    });

    level.hazards.forEach(hazard => {
        hazard.direction = 1;
    });

    resetPlayer();
    updateHUD();

    gameState = "playing";
    overlay.classList.add("hidden");
}

function restartGame() {
    if (gameState === "playing") {
        startGame();
    } else {
        startGame();
    }
}

function jump() {
    if (gameState !== "playing") return;

    if (player.grounded) {
        player.vy = jumpPower;
        player.grounded = false;
    }
}

function takeDamage() {
    if (player.invincible > 0) return;

    lives--;
    updateHUD();

    if (lives <= 0) {
        gameState = "lost";
        showOverlay(
            "EXPEDITION<br>FAILED",
            "The wilderness has claimed your journey.<br>Try again, frontier explorer.",
            "TRY AGAIN"
        );
    } else {
        resetPlayer();
    }
}

// Keyboard controls
window.addEventListener("keydown", (e) => {
    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)
    ) {
        e.preventDefault();
    }

    keys[e.code] = true;

    if (
        !e.repeat &&
        ["Space", "ArrowUp", "KeyW"].includes(e.code)
    ) {
        jump();
    }

    if (e.code === "KeyR") {
        restartGame();
    }
});

window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
});

// Drawing background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);

    gradient.addColorStop(0, "#172d24");
    gradient.addColorStop(0.55, "#35543a");
    gradient.addColorStop(1, "#17251a");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Distant mountains
    ctx.fillStyle = "#263e2c";

    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(120, 115);
    ctx.lineTo(240, 250);
    ctx.lineTo(380, 105);
    ctx.lineTo(530, 250);
    ctx.lineTo(690, 130);
    ctx.lineTo(900, 250);
    ctx.lineTo(900, H);
    ctx.lineTo(0, H);
    ctx.fill();

    // Distant jungle trees
    for (let i = 0; i < 17; i++) {
        let x = i * 58;

        ctx.fillStyle = "#15271c";
        ctx.fillRect(x + 20, 170, 12, 300);

        ctx.beginPath();
        ctx.arc(x + 25, 175, 65, 0, Math.PI * 2);
        ctx.fill();
    }

    // Foreground atmospheric mist
    const mist = ctx.createLinearGradient(0, 300, 0, H);
    mist.addColorStop(0, "rgba(179,190,126,0)");
    mist.addColorStop(1, "rgba(164,174,111,0.13)");

    ctx.fillStyle = mist;
    ctx.fillRect(0, 280, W, 240);

    // Hanging vines
    for (let i = 0; i < 12; i++) {
        let x = i * 85 + 20;

        ctx.strokeStyle = "#263b20";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.quadraticCurveTo(
            x + Math.sin(animationTime + i) * 20,
            65,
            x + 15,
            135 + (i % 3) * 20
        );
        ctx.stroke();
    }

    // Jungle canopy leaves
    for (let i = 0; i < 22; i++) {
        let x = (i * 47) % W;
        let y = 15 + (i % 3) * 18;

        ctx.fillStyle = i % 2 ? "#213c24" : "#304b28";

        ctx.beginPath();
        ctx.ellipse(x, y, 45, 13, Math.sin(i) * 0.3, 0, Math.PI * 2);
        ctx.fill();
    }

    // Fireflies
    for (let i = 0; i < 20; i++) {
        const x = (i * 137 + animationTime * (8 + i % 4)) % W;
        const y = 90 + (i * 67) % 320;

        ctx.fillStyle = `rgba(255, 215, 110, ${0.3 + Math.sin(animationTime * 3 + i) * 0.3})`;

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Wooden canopy platforms
function drawPlatforms() {
    const level = getLevel();

    level.platforms.forEach(p => {
        // Shadow
        ctx.fillStyle = "#12170f";
        ctx.fillRect(p.x, p.y + 8, p.w, 12);

        // Wood base
        ctx.fillStyle = "#67432a";
        ctx.fillRect(p.x, p.y, p.w, 13);

        // Top moss
        ctx.fillStyle = "#52653a";
        ctx.fillRect(p.x, p.y - 5, p.w, 7);

        // Wood details
        ctx.strokeStyle = "#382719";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 7);
        ctx.lineTo(p.x + p.w, p.y + 7);
        ctx.stroke();

        for (let i = 15; i < p.w; i += 35) {
            ctx.fillStyle = "#a37a46";
            ctx.fillRect(p.x + i, p.y + 3, 3, 4);
        }

        // Small hanging roots
        ctx.strokeStyle = "#51402a";
        ctx.lineWidth = 2;

        for (let i = 15; i < p.w; i += 45) {
            ctx.beginPath();
            ctx.moveTo(p.x + i, p.y + 12);
            ctx.lineTo(p.x + i + 5, p.y + 23);
            ctx.stroke();
        }
    });
}

// Golden seeds
function drawSeeds() {
    const level = getLevel();

    level.seeds.forEach(seed => {
        if (seed.collected) return;

        const pulse = Math.sin(animationTime * 4 + seed.x) * 2;

        ctx.save();

        ctx.shadowBlur = 18;
        ctx.shadowColor = "#ffd65a";

        ctx.fillStyle = "#f5c54e";
        ctx.beginPath();
        ctx.arc(seed.x, seed.y + pulse, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff2b2";
        ctx.beginPath();
        ctx.arc(seed.x - 2, seed.y - 3 + pulse, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Seed stem
        ctx.strokeStyle = "#8ba34d";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(seed.x, seed.y - 7 + pulse);
        ctx.lineTo(seed.x + 3, seed.y - 13 + pulse);
        ctx.stroke();
    });
}

// Moving hazards
function drawHazards() {
    const level = getLevel();

    level.hazards.forEach(h => {
        ctx.save();

        ctx.shadowBlur = 12;
        ctx.shadowColor = "#d44b22";

        // Dangerous thorn orb
        ctx.fillStyle = "#8c3521";
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#d77a42";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Spikes
        for (let i = 0; i < 8; i++) {
            const angle = i * Math.PI / 4;

            ctx.strokeStyle = "#db8950";
            ctx.lineWidth = 3;

            ctx.beginPath();
            ctx.moveTo(
                h.x + Math.cos(angle) * h.r,
                h.y + Math.sin(angle) * h.r
            );
            ctx.lineTo(
                h.x + Math.cos(angle) * (h.r + 7),
                h.y + Math.sin(angle) * (h.r + 7)
            );
            ctx.stroke();
        }

        ctx.restore();
    });
}

// Player character
function drawPlayer() {
    if (
        player.invincible > 0 &&
        Math.floor(animationTime * 12) % 2 === 0
    ) return;

    const x = player.x;
    const y = player.y;

    ctx.save();

    // Boots
    ctx.fillStyle = "#35231a";
    ctx.fillRect(x + 2, y + 29, 9, 7);
    ctx.fillRect(x + 14, y + 29, 9, 7);

    // Legs
    ctx.fillStyle = "#58412c";
    ctx.fillRect(x + 4, y + 20, 7, 12);
    ctx.fillRect(x + 15, y + 20, 7, 12);

    // Body / jacket
    ctx.fillStyle = "#79502e";
    ctx.fillRect(x + 3, y + 11, 19, 14);

    // Belt
    ctx.fillStyle = "#c09a57";
    ctx.fillRect(x + 3, y + 21, 19, 3);

    // Head
    ctx.fillStyle = "#bd865b";
    ctx.beginPath();
    ctx.arc(x + 13, y + 8, 7, 0, Math.PI * 2);
    ctx.fill();

    // Cowboy hat
    ctx.fillStyle = "#49301c";
    ctx.fillRect(x + 3, y + 2, 20, 4);
    ctx.fillRect(x + 7, y - 3, 12, 7);

    // Hat band
    ctx.fillStyle = "#c19a54";
    ctx.fillRect(x + 7, y + 1, 12, 2);

    // Scarf
    ctx.fillStyle = "#a33b29";
    ctx.fillRect(x + 5, y + 12, 15, 3);

    // Eye
    ctx.fillStyle = "#21170e";
    ctx.fillRect(
        player.facing === 1 ? x + 17 : x + 7,
        y + 7,
        2,
        2
    );

    ctx.restore();
}

// Physics and collision
function updatePlayer(dt) {
    const left = keys["ArrowLeft"] || keys["KeyA"];
    const right = keys["ArrowRight"] || keys["KeyD"];

    player.vx = 0;

    if (left) {
        player.vx = -moveSpeed;
        player.facing = -1;
    }

    if (right) {
        player.vx = moveSpeed;
        player.facing = 1;
    }

    player.x += player.vx * dt;

    // Keep player within the screen
    player.x = Math.max(0, Math.min(W - player.width, player.x));

    const previousBottom = player.y + player.height;

    player.vy += gravity * dt;
    player.y += player.vy * dt;

    player.grounded = false;

    const level = getLevel();

    // Platform landing detection
    if (player.vy >= 0) {
        level.platforms.forEach(p => {
            const newBottom = player.y + player.height;

            if (
                previousBottom <= p.y + 3 &&
                newBottom >= p.y &&
                player.x + player.width > p.x + 3 &&
                player.x < p.x + p.w - 3
            ) {
                player.y = p.y - player.height;
                player.vy = 0;
                player.grounded = true;
            }
        });
    }

    // Falling out of the arena
    if (player.y > H + 30) {
        takeDamage();
    }

    // Collect seeds
    level.seeds.forEach(seed => {
        if (seed.collected) return;

        const dx = player.x + player.width / 2 - seed.x;
        const dy = player.y + player.height / 2 - seed.y;

        if (Math.hypot(dx, dy) < 23) {
            seed.collected = true;
            score++;
            updateHUD();
        }
    });

    // Damage cooldown
    if (player.invincible > 0) {
        player.invincible -= dt / 60;
    }

    // Check if all seeds have been collected
    if (score >= level.required) {
        if (currentLevel === 0) {
            currentLevel = 1;

            showOverlay(
                "CHAPTER II<br>THE WILD FRONTIER",
                "You've mastered the canopy trail.<br>But the deeper jungle holds greater dangers.",
                "ENTER CHAPTER II"
            );

            gameState = "levelComplete";
        } else {
            gameState = "won";

            showOverlay(
                "LEGENDARY<br>EXPLORER",
                "Every golden seed has been recovered.<br>You have conquered the rainforest canopy!",
                "PLAY AGAIN"
            );
        }
    }
}

// Hazard movement and collision
function updateHazards(dt) {
    const level = getLevel();

    level.hazards.forEach(h => {
        h.x += h.speed * h.direction * dt;

        if (h.x >= h.max || h.x <= h.min) {
            h.direction *= -1;
        }

        const closestX = Math.max(
            player.x,
            Math.min(h.x, player.x + player.width)
        );

        const closestY = Math.max(
            player.y,
            Math.min(h.y, player.y + player.height)
        );

        const dx = h.x - closestX;
        const dy = h.y - closestY;

        if (Math.hypot(dx, dy) < h.r + 2) {
            takeDamage();
        }
    });
}

// Timer
function updateTimer(dt) {
    timerAccumulator += dt / 60;

    if (timerAccumulator >= 1) {
        timerAccumulator -= 1;
        timeLeft--;

        updateHUD();

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameState = "lost";

            showOverlay(
                "TIME<br>EXPIRED",
                "The jungle has swallowed the expedition.<br>Try a faster route.",
                "TRY AGAIN"
            );
        }
    }
}

// Main update
function update(dt) {
    if (gameState !== "playing") return;

    updatePlayer(dt);

    if (gameState !== "playing") return;

    updateHazards(dt);

    if (gameState !== "playing") return;

    updateTimer(dt);
}

// Render game
function draw() {
    drawBackground();
    drawPlatforms();
    drawSeeds();
    drawHazards();
    drawPlayer();

    // Level title
    ctx.fillStyle = "rgba(12, 17, 11, 0.55)";
    ctx.fillRect(15, 15, 235, 34);

    ctx.fillStyle = "#e0c18b";
    ctx.font = "13px Georgia";
    ctx.fillText(getLevel().name.toUpperCase(), 26, 37);
}

// Main game loop
function gameLoop(timestamp) {
    const dt = lastTime
        ? Math.min((timestamp - lastTime) / 16.667, 2)
        : 1;

    lastTime = timestamp;
    animationTime += dt / 60;

    update(dt);
    draw();

    requestAnimationFrame(gameLoop);
}

// Buttons
startBtn.addEventListener("click", () => {
    if (gameState === "levelComplete") {
        loadLevel();
    } else {
        startGame();
    }
});

document.getElementById("restartBtn").addEventListener("click", restartGame);

// Initial setup
updateHUD();
requestAnimationFrame(gameLoop);
