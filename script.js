const raceTrack = document.getElementById("raceTrack");
const statusText = document.getElementById("statusText");
const historyList = document.getElementById("historyList");
const trackSizeInput = document.getElementById("trackSize");
const applyConfigButton = document.getElementById("applyConfig");
const resetButton = document.getElementById("resetBtn");
const undoButton = document.getElementById("undoBtn");
const suitButtons = document.querySelectorAll(".suit-btn");

const winnerModal = document.getElementById("winnerModal");
const winnerMessage = document.getElementById("winnerMessage");
const winnerBettorsList = document.getElementById("winnerBettorsList");
const closeWinnerModalButton = document.getElementById("closeWinnerModal");
const casinoChips = document.getElementById("casinoChips");
const confettiArea = document.getElementById("confettiArea");

const betForm = document.getElementById("betForm");
const bettorNameInput = document.getElementById("bettorName");
const betSuitInput = document.getElementById("betSuit");
const betAmountInput = document.getElementById("betAmount");
const clearBetsButton = document.getElementById("clearBetsBtn");
const betsTableBody = document.getElementById("betsTableBody");

const totalPoolText = document.getElementById("totalPool");

const totalEspadasText = document.getElementById("totalEspadas");
const totalOurosText = document.getElementById("totalOuros");
const totalBastosText = document.getElementById("totalBastos");
const totalCopasText = document.getElementById("totalCopas");

const oddEspadasText = document.getElementById("oddEspadas");
const oddOurosText = document.getElementById("oddOuros");
const oddBastosText = document.getElementById("oddBastos");
const oddCopasText = document.getElementById("oddCopas");

let trackSize = 12;
let gameOver = false;
let history = [];
let bets = [];

const soundFiles = {
  advance: "sounds/cavalo-avanca.wav",
  win: "sounds/vitoria.wav",
  bet: "sounds/aposta.wav",
  undo: "sounds/desfazer.wav",
  reset: "sounds/reiniciar.wav",
  click: "sounds/click.wav",
  error: "sounds/erro.wav",
};

const soundVolumes = {
  advance: 0.7,
  win: 0.85,
  bet: 0.7,
  undo: 0.65,
  reset: 0.65,
  click: 0.55,
  error: 0.6,
};

const soundEffects = {};

function loadSoundEffects() {
  Object.keys(soundFiles).forEach((soundName) => {
    const audio = new Audio(soundFiles[soundName]);
    audio.preload = "auto";
    audio.volume = soundVolumes[soundName] ?? 0.7;
    soundEffects[soundName] = audio;
  });
}

function playSound(soundName) {
  const audio = soundEffects[soundName];

  if (!audio) return;

  const sound = audio.cloneNode();
  sound.volume = audio.volume;
  sound.currentTime = 0;

  sound.play().catch(() => {
    // Alguns navegadores bloqueiam áudio antes do primeiro clique do usuário.
  });
}

document.addEventListener(
  "pointerdown",
  () => {
    Object.values(soundEffects).forEach((audio) => audio.load());
  },
  { once: true },
);

const horses = {
  espadas: {
    name: "Espadas",
    icon: "⚔️",
    image: "cavaloespada.png",
    position: 0,
  },
  ouros: {
    name: "Ouros",
    icon: "🪙",
    image: "cavaloouro.png",
    position: 0,
  },
  bastos: {
    name: "Paus",
    icon: "🪵",
    image: "cavalopau.png",
    position: 0,
  },
  copas: {
    name: "Copas",
    icon: "🏺",
    image: "cavalocopas.png",
    position: 0,
  },
};

function normalizeName(name) {
  return name.trim().toLowerCase();
}

function formatCP(value) {
  const formattedValue = Number(value).toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return `${formattedValue} CP`;
}

function createHoofprints() {
  const hoofprints = document.createElement("div");
  hoofprints.classList.add("hoofprints");

  const print1 = document.createElement("div");
  print1.classList.add("hoofprint", "print-1");

  const print2 = document.createElement("div");
  print2.classList.add("hoofprint", "print-2");

  const print3 = document.createElement("div");
  print3.classList.add("hoofprint", "print-3");

  const print4 = document.createElement("div");
  print4.classList.add("hoofprint", "print-4");

  hoofprints.appendChild(print1);
  hoofprints.appendChild(print2);
  hoofprints.appendChild(print3);
  hoofprints.appendChild(print4);

  return hoofprints;
}

function createRaceTrack() {
  raceTrack.innerHTML = "";

  Object.keys(horses).forEach((suit) => {
    const horse = horses[suit];

    const lane = document.createElement("div");
    lane.classList.add("lane");

    const laneHeader = document.createElement("div");
    laneHeader.classList.add("lane-header");

    laneHeader.innerHTML = `
      <span>${horse.icon} ${horse.name}</span>
      <span>Casa ${horse.position}/${trackSize}</span>
    `;

    const trackRow = document.createElement("div");
    trackRow.classList.add("track-row");
    trackRow.style.gridTemplateColumns = `repeat(${trackSize + 1}, 1fr)`;

    for (let i = 0; i <= trackSize; i++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");

      if (i === 0) {
        cell.classList.add("start");
      }

      if (i === trackSize) {
        cell.classList.add("finish");
      }

      if (i > 0 && i < horse.position) {
        cell.classList.add("trail");

        if (i % 2 === 0) {
          cell.classList.add("trail-alt");
        }

        cell.appendChild(createHoofprints());
      }

      if (i === horse.position) {
        const horseElement = document.createElement("img");
        horseElement.classList.add("horse");

        if (horse.position >= trackSize) {
          horseElement.classList.add("winner");
        }

        horseElement.src = horse.image;
        horseElement.alt = `Cavalo de ${horse.name}`;

        cell.appendChild(horseElement);
      }

      trackRow.appendChild(cell);
    }

    lane.appendChild(laneHeader);
    lane.appendChild(trackRow);
    raceTrack.appendChild(lane);
  });
}

function moveHorse(suit) {
  if (gameOver) {
    playSound("error");
    statusText.textContent = "A corrida acabou. Reinicie para jogar novamente.";
    return;
  }

  const horse = horses[suit];

  if (!horse) return;

  horse.position++;
  playSound("advance");

  if (horse.position > trackSize) {
    horse.position = trackSize;
  }

  history.push(suit);

  updateHistory();

  if (horse.position >= trackSize) {
    gameOver = true;
    statusText.innerHTML = `🏆 O vencedor foi <strong>${horse.icon} ${horse.name}</strong>!`;
    disableSuitButtons(true);
    createRaceTrack();
    playSound("win");
    showWinnerCelebration(suit, horse);
    return;
  }

  statusText.innerHTML = `${horse.icon} ${horse.name} avançou para a casa ${horse.position}.`;
  createRaceTrack();
}

function updateHistory() {
  historyList.innerHTML = "";

  history.forEach((suit, index) => {
    const horse = horses[suit];

    const item = document.createElement("li");
    item.textContent = `${index + 1}ª carta: ${horse.icon} ${horse.name}`;
    historyList.appendChild(item);
  });
}

function undoLastMove() {
  if (history.length === 0) {
    playSound("error");
    statusText.textContent = "Não há jogadas para desfazer.";
    return;
  }

  playSound("undo");

  const lastSuit = history.pop();

  if (horses[lastSuit].position > 0) {
    horses[lastSuit].position--;
  }

  gameOver = false;
  disableSuitButtons(false);
  hideWinnerCelebration();

  statusText.innerHTML = `Última jogada desfeita: ${horses[lastSuit].icon} ${horses[lastSuit].name}.`;

  updateHistory();
  createRaceTrack();
}

function resetRace(shouldPlaySound = true) {
  if (shouldPlaySound) {
    playSound("reset");
  }

  Object.keys(horses).forEach((suit) => {
    horses[suit].position = 0;
  });

  history = [];
  gameOver = false;

  disableSuitButtons(false);
  hideWinnerCelebration();

  statusText.textContent =
    "Corrida reiniciada. Clique em um naipe para começar.";
  historyList.innerHTML = "";

  createRaceTrack();
}

function applyConfig() {
  const newSize = Number(trackSizeInput.value);

  if (newSize < 5 || newSize > 30) {
    playSound("error");
    statusText.textContent = "Escolha uma quantidade de casas entre 5 e 30.";
    return;
  }

  trackSize = newSize;
  resetRace(false);
  playSound("reset");

  statusText.textContent = `Nova pista aplicada com ${trackSize} casas.`;
}

function disableSuitButtons(disabled) {
  suitButtons.forEach((button) => {
    button.disabled = disabled;
  });
}

function showWinnerCelebration(winningSuit, horse) {
  winnerMessage.innerHTML = `
    Parabéns, <strong>${horse.icon} ${horse.name}</strong> venceu a corrida!
  `;

  updateWinnerBettorsList(winningSuit);

  winnerModal.classList.add("active");

  createCasinoChips();
  createConfettiBurst();
}

function updateWinnerBettorsList(winningSuit) {
  const odds = calculateOdds();
  const winningBets = bets.filter((bet) => bet.suit === winningSuit);

  winnerBettorsList.innerHTML = "";

  if (winningBets.length === 0) {
    winnerBettorsList.innerHTML = `
      <p class="no-winners">
        Ninguém apostou no naipe vencedor.
      </p>
    `;
    return;
  }

  winningBets.forEach((bet) => {
    const payout = bet.amount * odds[winningSuit];

    const item = document.createElement("div");
    item.classList.add("winner-bettor-item");

    item.innerHTML = `
      <strong>${bet.name}</strong>
      <span>Ganhou ${formatCP(payout)}</span>
    `;

    winnerBettorsList.appendChild(item);
  });
}

function hideWinnerCelebration() {
  winnerModal.classList.remove("active");
  casinoChips.innerHTML = "";
  confettiArea.innerHTML = "";
}

function createCasinoChips() {
  casinoChips.innerHTML = "";

  const chipClasses = ["", "red-chip", "blue-chip", "green-chip"];

  for (let i = 0; i < 45; i++) {
    const chip = document.createElement("div");
    chip.classList.add("casino-chip");

    const randomClass =
      chipClasses[Math.floor(Math.random() * chipClasses.length)];

    if (randomClass) {
      chip.classList.add(randomClass);
    }

    chip.style.left = `${Math.random() * 100}vw`;
    chip.style.animationDuration = `${2.8 + Math.random() * 2.5}s`;
    chip.style.animationDelay = `${Math.random() * 1.5}s`;
    chip.style.transform = `scale(${0.7 + Math.random() * 0.7})`;

    casinoChips.appendChild(chip);
  }
}

function createConfettiBurst() {
  confettiArea.innerHTML = "";

  const colors = [
    "#f0c000",
    "#ff1f1f",
    "#1e73d8",
    "#2f8f2f",
    "#ffffff",
    "#ff00aa",
  ];

  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement("div");
    confetti.classList.add("confetti");

    const angle = Math.random() * Math.PI * 2;
    const distance = 120 + Math.random() * 420;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    confetti.style.background =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.setProperty("--x", `${x}px`);
    confetti.style.setProperty("--y", `${y}px`);
    confetti.style.animationDuration = `${1.2 + Math.random() * 1.2}s`;
    confetti.style.animationDelay = `${Math.random() * 0.25}s`;

    if (Math.random() > 0.5) {
      confetti.style.borderRadius = "50%";
    }

    confettiArea.appendChild(confetti);
  }
}

function getBetTotals() {
  const totals = {
    espadas: 0,
    ouros: 0,
    bastos: 0,
    copas: 0,
  };

  bets.forEach((bet) => {
    totals[bet.suit] += bet.amount;
  });

  return totals;
}

function getTotalPool() {
  return bets.reduce((sum, bet) => sum + bet.amount, 0);
}

function calculateOdds() {
  const totals = getBetTotals();
  const totalPool = getTotalPool();

  const odds = {
    espadas: totals.espadas > 0 ? totalPool / totals.espadas : 0,
    ouros: totals.ouros > 0 ? totalPool / totals.ouros : 0,
    bastos: totals.bastos > 0 ? totalPool / totals.bastos : 0,
    copas: totals.copas > 0 ? totalPool / totals.copas : 0,
  };

  return odds;
}

function updateBettingDisplay() {
  const totals = getBetTotals();
  const odds = calculateOdds();
  const totalPool = getTotalPool();

  totalPoolText.textContent = formatCP(totalPool);

  totalEspadasText.textContent = formatCP(totals.espadas);
  totalOurosText.textContent = formatCP(totals.ouros);
  totalBastosText.textContent = formatCP(totals.bastos);
  totalCopasText.textContent = formatCP(totals.copas);

  oddEspadasText.textContent = `${odds.espadas.toFixed(2)}x`;
  oddOurosText.textContent = `${odds.ouros.toFixed(2)}x`;
  oddBastosText.textContent = `${odds.bastos.toFixed(2)}x`;
  oddCopasText.textContent = `${odds.copas.toFixed(2)}x`;

  updateBetsTable();
}

function updateBetsTable() {
  const odds = calculateOdds();

  betsTableBody.innerHTML = "";

  if (bets.length === 0) {
    betsTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-bets">Nenhuma aposta adicionada ainda.</td>
      </tr>
    `;
    return;
  }

  bets.forEach((bet, index) => {
    const horse = horses[bet.suit];
    const possibleReturn = bet.amount * odds[bet.suit];

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${bet.name}</td>
      <td>${horse.icon} ${horse.name}</td>
      <td>${formatCP(bet.amount)}</td>
      <td>${formatCP(possibleReturn)}</td>
      <td>
        <button class="remove-bet-btn" data-index="${index}">Remover</button>
      </td>
    `;

    betsTableBody.appendChild(row);
  });

  document.querySelectorAll(".remove-bet-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      removeBet(index);
    });
  });
}

function addBet(event) {
  event.preventDefault();

  const name = bettorNameInput.value.trim();
  const normalizedName = normalizeName(name);
  const suit = betSuitInput.value;
  const amount = Number(betAmountInput.value);

  if (!name) {
    playSound("error");
    alert("Digite o nome do apostador.");
    return;
  }

  if (!horses[suit]) {
    playSound("error");
    alert("Escolha um naipe válido.");
    return;
  }

  if (!amount || amount <= 0) {
    playSound("error");
    alert("Digite um valor de aposta maior que zero.");
    return;
  }

  const existingBet = bets.find((bet) => {
    return normalizeName(bet.name) === normalizedName && bet.suit === suit;
  });

  if (existingBet) {
    existingBet.amount += amount;
  } else {
    bets.push({
      name,
      suit,
      amount,
    });
  }

  bettorNameInput.value = "";
  betAmountInput.value = "";
  bettorNameInput.focus();

  playSound("bet");
  updateBettingDisplay();
}

function removeBet(index) {
  playSound("undo");
  bets.splice(index, 1);
  updateBettingDisplay();
}

function clearBets() {
  if (bets.length === 0) {
    playSound("error");
    return;
  }

  const confirmClear = confirm(
    "Tem certeza que deseja apagar todas as apostas?",
  );

  if (!confirmClear) {
    playSound("click");
    return;
  }

  playSound("reset");
  bets = [];
  updateBettingDisplay();
}

suitButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const suit = button.dataset.suit;
    moveHorse(suit);
  });
});

resetButton.addEventListener("click", resetRace);
undoButton.addEventListener("click", undoLastMove);
applyConfigButton.addEventListener("click", applyConfig);

closeWinnerModalButton.addEventListener("click", () => {
  playSound("click");
  hideWinnerCelebration();
});

winnerModal.addEventListener("click", (event) => {
  if (event.target === winnerModal) {
    hideWinnerCelebration();
  }
});

betForm.addEventListener("submit", addBet);
clearBetsButton.addEventListener("click", clearBets);

loadSoundEffects();
createRaceTrack();
updateBettingDisplay();
