
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let width;
let height;
let dpr;

const rockets = [];
const particles = [];

const MAX_PARTICLES = 1200;

const colors = [
    "#ffcf70",
    "#ff4fa3",
    "#b66cff",
    "#55aaff",
    "#ffffff",
    "#ff7b45"
];


// ==================================
// MP3 AUDIO SYSTEM
// ==================================

let soundEnabled = true;
let celebrationStarted = false;

const continueButton = document.getElementById("continue-btn");

// Explosion MP3 path
const FIREWORK_SOUND = "assets/sounds/firework.mp3";

function playExplosionSound() {

    if (!soundEnabled) return;

    const sound = new Audio(FIREWORK_SOUND);

    sound.volume = 0.55;

    sound.play().catch(error => {
        console.log("MP3 playback error:", error);
    });
}


// Sound toggle

function toggleSound() {

    soundEnabled = !soundEnabled;

const soundButton = document.getElementById("sound-btn");

    soundButton.textContent = soundEnabled ? "🔊" : "🔇";
}


// ==================================
// CANVAS SETUP
// ==================================

function resizeCanvas() {

    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


// ==================================
// PARTICLE CLASS
// ==================================

class Particle {

    constructor(x, y, vx, vy, color, options = {}) {

        this.x = x;
        this.y = y;

        this.vx = vx;
        this.vy = vy;

        this.color = color;

        this.alpha = 1;
        this.age = 0;

        this.life = options.life ?? (100 + Math.random() * 65);

        this.friction = options.friction ?? 0.985;
        this.gravity = options.gravity ?? 0.055;

        this.decay = options.decay ??
            (0.006 + Math.random() * 0.005);

        this.size = options.size ??
            (1.2 + Math.random() * 1.8);

        this.twinkle = Math.random() > 0.7;
    }

    update() {

        this.age++;

        this.vx *= this.friction;
        this.vy *= this.friction;

        this.vy += this.gravity;

        this.x += this.vx;
        this.y += this.vy;

        this.alpha -= this.decay;

        // Fade before reaching bottom

        const fadeStart = height * 0.65;
        const fadeEnd = height * 0.82;

        if (this.y > fadeStart) {

            const progress = Math.min(
                1,
                (this.y - fadeStart) /
                (fadeEnd - fadeStart)
            );

            this.alpha = Math.min(
                this.alpha,
                1 - progress
            );
        }

        // Natural particle lifetime

        const lifeProgress = this.age / this.life;

        this.alpha = Math.min(
            this.alpha,
            1 - lifeProgress
        );
    }

    draw() {

        if (this.alpha <= 0) return;

        ctx.globalAlpha = Math.max(0, this.alpha);

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = this.color;

        ctx.shadowBlur = this.twinkle ? 12 : 5;
        ctx.shadowColor = this.color;

        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
}


// ==================================
// ADD PARTICLES
// ==================================

function addParticle(x, y, vx, vy, color, options = {}) {

    if (particles.length < MAX_PARTICLES) {

        particles.push(
            new Particle(x, y, vx, vy, color, options)
        );
    }
}


// ==================================
// CIRCULAR FIREWORK
// ==================================

function circularBurst(x, y, color) {

    const count = 110;

    for (let i = 0; i < count; i++) {

        const angle = Math.PI * 2 * i / count;

        const speed = 2 + Math.random() * 5;

        addParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            color
        );
    }
}


// ==================================
// CHRYSANTHEMUM FIREWORK
// ==================================

function chrysanthemum(x, y, color) {

    const count = 160;

    for (let i = 0; i < count; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed = 1.5 + Math.random() * 6;

        addParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            color,
            {
                gravity: 0.07,
                decay: 0.006,
                life: 140
            }
        );
    }
}


// ==================================
// HEART FIREWORK
// ==================================

function heartBurst(x, y) {

    const count = 180;

    for (let i = 0; i < count; i++) {

        const t = Math.PI * 2 * i / count;

        const hx = 16 * Math.pow(Math.sin(t), 3);

        const hy = -(
            13 * Math.cos(t)
            - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t)
            - Math.cos(4 * t)
        );

        const spread = 0.42;

        addParticle(
            x,
            y,
            hx * spread + (Math.random() - 0.5) * 0.5,
            hy * spread + (Math.random() - 0.5) * 0.5,
            "#ff4fa3",
            {
                gravity: 0.025,
                decay: 0.008,
                friction: 0.99,
                life: 125
            }
        );
    }
}


// ==================================
// STAR FIREWORK
// ==================================

function starBurst(x, y, color) {

    const count = 150;
    const rays = 8;

    for (let i = 0; i < count; i++) {

        const ray = i % rays;

        const angle =
            (Math.PI * 2 * ray / rays)
            + (Math.random() - 0.5) * 0.12;

        const speed = 2 + Math.random() * 6;

        addParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            color
        );
    }
}


// ==================================
// GOLDEN WILLOW FIREWORK
// ==================================

function willowBurst(x, y) {

    const count = 130;

    for (let i = 0; i < count; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed = 2 + Math.random() * 4;

        addParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            "#ffcf70",
            {
                gravity: 0.12,
                decay: 0.004,
                friction: 0.99,
                size: 1.5,
                life: 150
            }
        );
    }
}


// ==================================
// EXPLOSION CONTROLLER
// ==================================

function createExplosion(x, y, pattern, color) {

    switch (pattern) {

        case "heart":
            heartBurst(x, y);
            break;

        case "star":
            starBurst(x, y, color);
            break;

        case "willow":
            willowBurst(x, y);
            break;

        case "chrysanthemum":
            chrysanthemum(x, y, color);
            break;

        default:
            circularBurst(x, y, color);
    }
}


// ==================================
// ROCKET CLASS
// ==================================

class Rocket {

    constructor(x, targetY, pattern) {

        this.x = x;

        this.y = height + 10;

        this.targetY = targetY;

        this.pattern = pattern;

        this.speed = 7 + Math.random() * 2;

        this.color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        this.exploded = false;

        this.trail = [];
    }

    update() {

        this.trail.push({
            x: this.x,
            y: this.y
        });

        if (this.trail.length > 8) {
            this.trail.shift();
        }

        this.y -= this.speed;

        if (this.y <= this.targetY) {

            createExplosion(
                this.x,
                this.y,
                this.pattern,
                this.color
            );

            // Play explosion MP3

            playExplosionSound();

            this.exploded = true;

            // Next rocket launch delay

            nextLaunchTime = performance.now() + 1200;
        }
    }

    draw() {

        // Rocket trail

        ctx.beginPath();

        for (let i = 0; i < this.trail.length; i++) {

            const point = this.trail[i];

            if (i === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        }

        ctx.strokeStyle = this.color;

        ctx.lineWidth = 2;

        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        ctx.stroke();

        // Rocket head

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            3,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffffff";

        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;

        ctx.fill();

        ctx.shadowBlur = 0;
    }
}


// ==================================
// FIREWORK LAUNCH
// ==================================

function launchFirework(pattern) {

    // Left and right side positions

    const side = Math.random() < 0.5 ? "left" : "right";

    const x = side === "left"
        ? width * (0.08 + Math.random() * 0.16)
        : width * (0.76 + Math.random() * 0.16);

    // Upper sky explosion positions

    const targetY = height * (
        0.12 + Math.random() * 0.20
    );

    rockets.push(
        new Rocket(x, targetY, pattern)
    );
}


// ==================================
// SEQUENTIAL FIREWORK SCHEDULER
// ==================================

const patterns = [
    "circular",
    "chrysanthemum",
    "heart",
    "star",
    "willow"
];

let previousPattern = "";

let nextLaunchTime = 0;


function getNextPattern() {

    let pattern;

    do {

        pattern = patterns[
            Math.floor(Math.random() * patterns.length)
        ];

    } while (pattern === previousPattern);

    previousPattern = pattern;

    return pattern;
}


function scheduleNextFirework() {

    if (rockets.length > 0) return;

    const pattern = getNextPattern();

    launchFirework(pattern);
}


// ==================================
// MAIN ANIMATION LOOP
// ==================================

let lastFrame = 0;

const frameInterval = 1000 / 45;


function animate(timestamp) {

    requestAnimationFrame(animate);

    if (document.hidden) return;

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) return;

    if (timestamp - lastFrame < frameInterval) return;

    lastFrame = timestamp;

    // Transparent trail effect

    ctx.globalCompositeOperation = "destination-out";

    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";

    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = "lighter";


    // Update Rockets

    for (let i = rockets.length - 1; i >= 0; i--) {

        const rocket = rockets[i];

        rocket.update();

        rocket.draw();

        if (rocket.exploded) {

            rockets.splice(i, 1);
        }
    }


    // Update Particles

    for (let i = particles.length - 1; i >= 0; i--) {

        const particle = particles[i];

        particle.update();

        particle.draw();

        if (particle.alpha <= 0) {

            particles.splice(i, 1);
        }
    }


    // Sequential launch control

    if (
        celebrationStarted &&
        rockets.length === 0 &&
        timestamp >= nextLaunchTime
    ) {

        scheduleNextFirework();
    }

    ctx.globalCompositeOperation = "source-over";
}


// ==================================
// CELEBRATION START
// ==================================

const startScreen = document.getElementById("start-screen");

const startButton = document.getElementById("start-btn");

const soundButton = document.getElementById("sound-btn");


// Initially hide sound button

soundButton.style.display = "none";


startButton.addEventListener("click", async () => {

    if (celebrationStarted) return;

    celebrationStarted = true;

    startScreen.style.display = "none";

    soundButton.style.display = "block";

    // Reveal the Continue button only after the celebration has started
    continueButton.classList.add("visible");

    nextLaunchTime = performance.now() + 500;
});

// Navigate to the next page (no automatic redirect)
continueButton.addEventListener("click", () => {
    window.location.href = "birthday-wish.html";
});


// Mute / Unmute

soundButton.addEventListener("click", toggleSound);


// Start animation loop

requestAnimationFrame(animate);
