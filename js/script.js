// ================================
// CONFIG
// ================================
const correctPassword = "moonlight";

const passwordInput = document.getElementById("passwordInput");
const unlockBtn = document.getElementById("unlockBtn");
const errorMessage = document.getElementById("errorMessage");


// ================================
// UNLOCK LOGIC
// ================================
function unlockWebsite() {
    const enteredPassword = passwordInput.value.trim();

    if (enteredPassword === "") {
        showError("First, enter the secret ✨");
        return;
    }

    if (enteredPassword !== correctPassword) {
        showError("Hmm... the stars don't recognize you yet. ✨");
        passwordInput.classList.add("shake");

        // Mobile Vibration (Galat Password)
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

        setTimeout(() => passwordInput.classList.remove("shake"), 400);
        return;
    }

    // Password Sahi
    errorMessage.classList.remove("show");

    // Success Vibration
    if (navigator.vibrate) navigator.vibrate(200);

    // Button Success State
    unlockBtn.innerHTML = "Unlocked ✓";
    unlockBtn.style.background = "#a3e6b3";
    unlockBtn.style.color = "#000";
    
    // Start the continuous background music (after user gesture = unlock)
    if (window.BirthdayMusic && window.BirthdayMusic.start) {
      window.BirthdayMusic.start().catch(() => {});
    }

    // 1. Naya Black Curtain create karo aur body mein daalo
    const curtain = document.createElement('div');
    curtain.classList.add('transition-curtain');
    document.body.appendChild(curtain);

    // 2. Thodi der (50ms) baad usko active karo taaki woh fade-in ho
    setTimeout(() => {
        curtain.classList.add('active');
    }, 50);

    // 3. Jab curtain pura black ho jaye (1 second baad), tab Page 2 kholo
    setTimeout(() => {
        window.location.href = "story.html";
    }, 1100); // 1.1 second

    /* 1 second baad Page 2 pe redirect
    setTimeout(() => {
        window.location.href = "story.html";
    }, 1000);*/
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add("show");
}

unlockBtn.addEventListener("click", unlockWebsite);
passwordInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") unlockWebsite();
});


// ================================
// TOUCH RIPPLE EFFECT (Mobile Magic)
// ================================
document.addEventListener('touchstart', function (e) {
    const ripple = document.createElement('div');
    ripple.classList.add('ripple-effect');
    ripple.style.left = (e.touches[0].clientX - 25) + 'px';
    ripple.style.top = (e.touches[0].clientY - 25) + 'px';
    ripple.style.width = '50px';
    ripple.style.height = '50px';
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
});