const birthdayStarName = window.BIRTHDAY_CONFIG?.name || "Beautiful";
const nameElement = document.getElementById("birthdayName");
const celebrateButton = document.getElementById("celebrateButton");

if (nameElement) {
  nameElement.textContent = birthdayStarName;
}

celebrateButton?.addEventListener("click", () => {
  // The next page will be added in the cake-celebration milestone.
  document.body.classList.add("leaving");
  window.setTimeout(() => {
    window.location.href = "birthday-celebration.html";
  }, 750);
});
