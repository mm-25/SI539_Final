const round = document.getElementById("round");
const roundNumber = document.getElementById("round-number");
const guessForm = document.getElementById("guess-form");
const guessInput = document.getElementById("guess");
const feedback = document.getElementById ("feedback");
const nextButton = document.getElementById("advance");
const profileButton = document.getElementById("profile-button");
const confetti = document.getElementById("confetti");
const finish = document.getElementById("finish");

let roundIndex = 0;
let score = 0;
let wrongGuesses = 0;

function updateScore() {
  document.getElementById("correct-count").textContent = score;
  document.getElementById("wrong-count").textContent = wrongGuesses;
}

function startIntro() {
  const progress = document.getElementById("intro-progress");
  const percent = document.getElementById("intro-percent");
  const start = performance.now();

  const timer = window.setInterval(function () {
    const elapsed = performance.now() - start;
    const value = Math.min(100, Math.floor(100 * elapsed / 2400));
    progress.value = value;
    percent.textContent = value + "%";

    if (value === 100) {
      window.clearInterval(timer);
      window.setTimeout(function () {
        document.getElementById("loading").hidden = true;
        document.getElementById("quiz-heading").hidden = false;
        showRound();
      }, 100);
    }
  }, 50);
}

function cleanTitle(title) {
  const lowerCaseTitle = title.toLowerCase().normalize("NFD");
  return lowerCaseTitle.replace(/[^a-z0-9]/g, "");
}

function celebrate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const pieceCount = 32;
  for (let i = 0; i < pieceCount; i++) {
    const piece = document.createElement("span");
    const start = 98 * i / (pieceCount - 1);
    let end = Math.random() * 98;
    if (i === 0) {
      end = 98;
    } else if (i === pieceCount - 1) {
      end = 0;
    }

    piece.style.left = start + "%";
    confetti.appendChild(piece);
    const sideways = (end - start) + "vw";
    const animation = piece.animate([
      { transform: "translate(0, 0) rotate(0deg)" },
      { transform: "translate(" + sideways + ", calc(100dvh + 24px)) rotate(320deg)" }
    ], {
      duration: 950 + Math.random() * 300,
      easing: "ease-in"
    });

    animation.onfinish = function () {
      piece.remove();
    };
  }
}

function showRound() {
  roundNumber.textContent = "Round " + (roundIndex + 1) + " of " + shows.length;
  document.getElementById("clue").textContent = shows[roundIndex].clue;
  guessForm.reset();
  guessForm.hidden = false;
  profileButton.hidden = true;
  feedback.textContent = "";
  feedback.classList.remove("correct");
  nextButton.textContent = "Skip this clue";
  round.hidden = false;
}

guessForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const show = shows[roundIndex];
  const answer = cleanTitle(guessInput.value);
  if (answer === "") {
    feedback.textContent = "Enter a show title to make a guess.";
    guessInput.focus();
    return;
  }

  let correct = answer === cleanTitle(show.title);
  for (const alias of show.aliases) {
    if (answer === cleanTitle(alias)) {
      correct = true;
      break;
    }
  }

  if (!correct) {
    wrongGuesses++;
    updateScore();
    feedback.textContent = "Try again. Hint: " + show.hint;
    guessInput.focus();
    guessInput.select();
    return;
  }

  score++;
  updateScore();
  feedback.textContent = "Correct! It’s " + show.title + ".";
  feedback.classList.add("correct");
  guessForm.hidden = true;
  profileButton.hidden = false;
  if (roundIndex === shows.length - 1) {
    nextButton.textContent = "Finish quiz";
  } else {
    nextButton.textContent = "Next clue";
  }
  profileButton.focus();
  celebrate();
});

nextButton.addEventListener("click", function () {
  confetti.replaceChildren();
  roundIndex++;
  if (roundIndex === shows.length) {
    round.hidden = true;
    document.getElementById("result").textContent = "You guessed " + score + " of " + shows.length + " shows. Wrong guesses: " + wrongGuesses + ".";
    finish.hidden = false;
    document.getElementById("finish-title").focus();
  } else {
    showRound();
    roundNumber.focus();
  }
});

document.getElementById("restart").addEventListener("click", function () {
  roundIndex = 0;
  score = 0;
  wrongGuesses = 0;
  updateScore();
  finish.hidden = true;
  showRound();
  roundNumber.focus();
});

const alphabeticalShows = shows.slice();
alphabeticalShows.sort(function (first, second) {
  return first.title.localeCompare(second.title);
});

const cheatSheetList = document.getElementById("titles");
for (const show of alphabeticalShows) {
  const title = document.createElement("dt");
  title.textContent = show.title;
  cheatSheetList.appendChild(title);

  const description = document.createElement("dd");
  description.textContent = show.cheat;
  cheatSheetList.appendChild(description);
}

document.getElementById("open-sheet").addEventListener("click", function () {
  document.getElementById("sheet").showModal();
});

profileButton.addEventListener("click", function () {
  const show = shows[roundIndex];
  document.getElementById("profile-title").textContent = show.title;
  document.getElementById("premise").textContent = show.premise;
  document.getElementById("expect").textContent = show.expect;
  const characters = document.getElementById("characters");
  characters.replaceChildren();
  for (const introduction of show.characters) {
    const item = document.createElement("li");
    item.textContent = introduction;
    characters.appendChild(item);
  }
  document.getElementById("source").href = show.source;
  const profile = document.getElementById("profile");
  profile.showModal();
  profile.scrollTop = 0;
});

startIntro();
