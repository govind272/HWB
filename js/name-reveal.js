const nameToReveal = window.BIRTHDAY_CONFIG?.name || "Beautiful";
const nameElement = document.getElementById("birthdayName");

// Moon aur opening text ko pehle appear hone ka time dein.
window.setTimeout(() => {
  let i = 0;
  function typeLetter() {
    if (!nameElement || i >= nameToReveal.length) return;
    const span = document.createElement("span");
    span.classList.add("letter");
    span.textContent = nameToReveal[i] === " " ? "\u00A0" : nameToReveal[i];
    nameElement.appendChild(span);
    i++;
    window.setTimeout(typeLetter, 300);
  }
  typeLetter();
}, 5500);

document.getElementById("wishContinue")?.addEventListener("click", () => {
  window.location.href = "wish.html";
});
