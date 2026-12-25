const reaction = document.getElementById("reaction");

// Playful answer buttons
for (const button of document.querySelectorAll(".answer-buttons button")) {
  button.addEventListener("click", () => {
    reaction.textContent = button.dataset.reply;
    button.classList.add("chosen");
    document.querySelectorAll(".answer-buttons button").forEach((item) => {
      if (item !== button) item.classList.remove("chosen");
    });
  });
}

// Reveal the little secret message
const secretButton = document.getElementById("secretButton");
const secretMessage = document.getElementById("secretMessage");
secretButton.addEventListener("click", () => {
  const isHidden = secretMessage.hidden;
  secretMessage.hidden = !isHidden;
  secretButton.textContent = isHidden ? "Okay okay, that's enough blushing 🙈" : "Psst... there's a secret message 🎁";
  if (isHidden) celebrateConfetti(32);
});

// Small lightweight confetti burst (no external library)
function celebrateConfetti(count = 55) {
  const layer = document.getElementById("confettiLayer");
  const symbols = ["✦", "♡", "•", "✧"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.color = ["#f4d97a", "#f3a9c7", "#c9b9ff", "#ffffff"][i % 4];
    piece.style.animationDelay = `${Math.random() * .7}s`;
    piece.style.fontSize = `${10 + Math.random() * 10}px`;
    layer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 3400);
  }
}

document.getElementById("nextButton").addEventListener("click", () => {
  celebrateConfetti();
  window.setTimeout(() => {
    window.location.href = "birthday-welcome.html";
  }, 650);
});
