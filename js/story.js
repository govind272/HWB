// Saari lines ko select karo
const lines = [
    document.getElementById("line1"),
    document.getElementById("line2"),
    document.getElementById("line3"),
    document.getElementById("line4"),
    document.getElementById("line5")
];

const continueBtn = document.getElementById("continueBtn");
let currentLine = 0;

// Har 3 second mein ek nayi line aayegi
function showNextLine() {
    if (currentLine < lines.length) {
        lines[currentLine].classList.add("active");
        currentLine++;
        setTimeout(showNextLine, 3000); // 3 seconds gap
    } else {
        // Jab saari lines aa jayein, toh continue button dikhao
        setTimeout(() => {
            continueBtn.classList.add("show");
        }, 1000);
    }
}

// Page load hone ke 1 second baad pehli line aayegi
setTimeout(showNextLine, 1000);


// Tap to continue par click karne pe Page 3 pe jayega
continueBtn.addEventListener("click", () => {
    window.location.href = "name-reveal.html";
});