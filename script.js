const QUESTIONS = [
  {
    prompt: "Before I read your palm, let your eyes settle on the velvet. Take one thing into your hand—tell me what drew you in.",
    options: [
      { value: 1, text: "The quartz necklace... it looks pretty." },
      { value: 2, text: "The tarnished key. Idk, maybe it actually goes to something." },
      { value: 3, text: "The half-burned candle. Wait—is this what's making it smell so good in here?" },
      { value: 4, text: "Uhh I don't know, honestly this stuff could be haunted..." }
    ]
  },
  {
    prompt: "Interesting grip. Now tell me—when the room goes dead quiet and your thoughts finally belong to you, what actually sits in your head?",
    options: [
      { value: 1, text: "Stuff I'm looking forward to... speaking of, do I get to see the cards soon?" },
      { value: 2, text: "I overthink a lot, honestly. Probably just analyzing everything... yeah, maybe." },
      { value: 3, text: "Random shit, yk? Like baking. Oh—I actually went on a ski trip Thursday." },
      { value: 4, text: "Umm I paid for a fortune, not to answer a personality quiz..." }
    ]
  },
  {
    prompt: "One last thing before we look at your hand. Picture two roads crossing in the dark—one loud and clear, the other quiet and dim. Where are you turning?",
    options: [
      { value: 1, text: "The clear one, obviously. Hopefully that gets me a pretty card." },
      { value: 2, text: "The dim one. I mean, honestly, what could be hiding in there?" },
      { value: 3, text: "I'd turn right around if I crossed two random mysterious paths in the middle of nowhere." },
      { value: 4, text: "Is calling an Uber an option?" }
    ]
  },
  {
    prompt: "Almost finished. Suppose a stranger slips a sealed envelope into your coat with no name on it. What do you do?",
    options: [
      { value: 1, text: "Open it just a peek—could be a ball invitation." },
      { value: 2, text: "Why would I touch some random envelope..." },
      { value: 3, text: "Keep it closed... no, I'd open it—or what if it's a trap? I don't want it." },
      { value: 4, text: "Is the mysterious person Mads Mikkelsen? Asking for a friend." }
    ]
  }
];

const PALM_LINES = {
  heart: {
    label: "Heart Line",
    reading: "Steady pulse, sharp instincts... you notice the shine on things before anyone else does."
  },
  head: {
    label: "Head Line",
    reading: "Your mind never really sits still, does it? Half strategy, half static."
  },
  fate: {
    label: "Fate Line",
    reading: "A crooked little break right in the middle—you don't follow directions well, even from fate."
  }
};

const CARD_DECK = [
  { name: "The Moon", glyph: "☾", slot: "Shadow" },
  { name: "The Hermit", glyph: "🕯", slot: "Solitude" },
  { name: "The Star", glyph: "✦", slot: "Guidance" },
  { name: "The Tower", glyph: "⚡", slot: "Shift" },
  { name: "Temperance", glyph: "⚖", slot: "Balance" },
  { name: "The Fool", glyph: "☀", slot: "Detour" },
  { name: "High Priestess", glyph: "☽", slot: "Intuition" },
  { name: "Judgement", glyph: "✧", slot: "Awakening" }
];

const ENDINGS = {
  1: {
    badge: "PATH I • DOMINANT 1",
    title: "THE CHARMED EYE",
    crystal: "Rose Quartz & Citrine",
    crystalDesc: "Keeps your energy magnetic while blocking people who try to dull your shine.",
    readerComment: "You chase beauty and good omens—and honestly, half the time, the universe lets you have them.",
    summary: "Trust your taste, enjoy the good luck heading your way, and don't apologize for wanting things to look good."
  },
  2: {
    badge: "PATH II • DOMINANT 2",
    title: "THE QUIET ARCHITECT",
    crystal: "Black Obsidian & Fluorite",
    crystalDesc: "Grounds a racing, analytical mind and keeps overthinking from turning into stress.",
    readerComment: "You don't take anything at face value. You want to know how the lock works before you ever turn the key.",
    summary: "Your curiosity will open the right doors—just remember you don't have to solve every mystery tonight."
  },
  3: {
    badge: "PATH III • DOMINANT 3",
    title: "THE WILDCARD",
    crystal: "Labradorite & Amethyst",
    crystalDesc: "Steadies scattered energy while keeping your natural spark and spontaneity intact.",
    readerComment: "I have no idea what you're going to do next, and frankly, neither do you. The cards love a wildcard.",
    summary: "Your best moments happen off-script. Keep following random detours—they're leading somewhere good."
  },
  4: {
    badge: "PATH IV • DOMINANT 4",
    title: "THE SKEPTIC",
    crystal: "Black Tourmaline & Clear Quartz",
    crystalDesc: "A low-maintenance shield that clears bad vibes without asking you to believe in magic.",
    readerComment: "Impatient, unbothered, and halfway out the door already. Fair enough—keep your guard up, it suits you.",
    summary: "You don't need a crystal ball to handle your own life—just take what resonates and leave the rest."
  },
  tie: {
    badge: "PATH V • SPLIT SIGNAL",
    title: "THE UNREADABLE",
    crystal: "Moonstone",
    crystalDesc: "Balances shifting moods and keeps you centered when you're pulled in every direction.",
    readerComment: "Your answers pull in more than one direction at once. You keep everyone guessing—even me.",
    summary: "You refuse to fit inside one box. Stay unpredictable."
  }
};

// State
let currentQuestionIndex = 0;
let answers = [];
let tracedLines = new Set();
let drawnCards = [];

// DOM Elements
const sparkleField = document.getElementById("sparkle-field");
const entryScreen = document.getElementById("entry-screen");
const loadingScreen = document.getElementById("loading-screen");
const gameScreen = document.getElementById("game-screen");
const enterBtn = document.getElementById("enter-btn");

const questionStage = document.getElementById("question-stage");
const palmStage = document.getElementById("palm-stage");
const finaleStage = document.getElementById("finale-stage");

const questionCounter = document.getElementById("question-counter");
const choicesStack = document.getElementById("choices-stack");
const dialogueText = document.getElementById("dialogue-text");
const dialogueIndicator = document.getElementById("dialogue-indicator");

const toCardsBtn = document.getElementById("to-cards-btn");
const cardChipBar = document.getElementById("card-chip-bar");
const chipList = document.getElementById("chip-list");
const copyToast = document.getElementById("copy-toast");
const cardsSpread = document.getElementById("cards-spread");

const archetypeBadge = document.getElementById("archetype-badge");
const archetypeTitle = document.getElementById("archetype-title");
const crystalName = document.getElementById("crystal-name");
const crystalDesc = document.getElementById("crystal-desc");
const summaryNote = document.getElementById("summary-note");
const replayBtn = document.getElementById("replay-btn");

function spawnSparkles(count = 26) {
  if (!sparkleField) return;
  const glyphs = ["✦", "✧", "⋆", "·"];
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.className = "sparkle-dot";
    dot.textContent = glyphs[i % glyphs.length];
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 100}%`;
    dot.style.fontSize = `${10 + Math.random() * 10}px`;
    dot.style.setProperty("--dur", `${2.4 + Math.random() * 3.2}s`);
    dot.style.setProperty("--delay", `${Math.random() * 3}s`);
    dot.style.setProperty("--peak", `${0.4 + Math.random() * 0.5}`);
    sparkleField.appendChild(dot);
  }
}

function setDialogue(text, showArrow = false) {
  dialogueText.textContent = text;
  dialogueIndicator.style.visibility = showArrow ? "visible" : "hidden";
}

function showScreen(targetScreen) {
  [entryScreen, loadingScreen, gameScreen].forEach((s) => s.classList.remove("active"));
  targetScreen.classList.add("active");
}

function startGame() {
  currentQuestionIndex = 0;
  answers = [];
  tracedLines.clear();
  drawnCards = [];

  questionStage.classList.remove("hidden");
  palmStage.classList.add("hidden");
  finaleStage.classList.add("hidden");
  cardChipBar.classList.add("hidden");
  toCardsBtn.classList.add("hidden");
  copyToast.textContent = "";

  ["heart", "head", "fate"].forEach((key) => {
    document.getElementById(`line-${key}`).classList.remove("traced");
    const pill = document.getElementById(`status-${key}`);
    pill.classList.remove("done");
    pill.textContent = `◇ ${PALM_LINES[key].label}`;
  });

  renderQuestion();
}

function renderQuestion() {
  const q = QUESTIONS[currentQuestionIndex];
  questionCounter.textContent = `INQUIRY ${currentQuestionIndex + 1} / ${QUESTIONS.length}`;
  setDialogue(q.prompt, false);

  choicesStack.innerHTML = "";
  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gloss-btn choice-btn";
    btn.innerHTML = `<span class="choice-num">${opt.value}.</span>${opt.text}`;
    btn.addEventListener("click", () => handleAnswer(opt.value));
    choicesStack.appendChild(btn);
  });
}

function handleAnswer(val) {
  answers.push(val);
  currentQuestionIndex += 1;

  if (currentQuestionIndex < QUESTIONS.length) {
    renderQuestion();
  } else {
    enterPalmStage();
  }
}

function enterPalmStage() {
  questionStage.classList.add("hidden");
  palmStage.classList.remove("hidden");
  setDialogue("Hold your hand steady... trace the Heart, Head, and Fate lines so I can read them.", true);
}

function tracePalmLine(lineKey) {
  if (!PALM_LINES[lineKey]) return;

  tracedLines.add(lineKey);
  document.getElementById(`line-${lineKey}`).classList.add("traced");

  const pill = document.getElementById(`status-${lineKey}`);
  pill.classList.add("done");
  pill.textContent = `✦ ${PALM_LINES[lineKey].label}`;

  setDialogue(PALM_LINES[lineKey].reading, true);

  if (tracedLines.size === 3) {
    toCardsBtn.classList.remove("hidden");
  }
}

function resolveEndingKey() {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  answers.forEach((num) => {
    counts[num] = (counts[num] || 0) + 1;
  });

  const maxCount = Math.max(...Object.values(counts));
  const topKeys = Object.keys(counts)
    .filter((k) => counts[k] === maxCount)
    .map(Number);

  if (topKeys.length === 1) {
    return topKeys[0];
  }
  return "tie";
}

function pickThreeCards() {
  const pool = [...CARD_DECK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

function enterFinaleStage() {
  palmStage.classList.add("hidden");
  finaleStage.classList.remove("hidden");
  cardChipBar.classList.remove("hidden");

  drawnCards = pickThreeCards();

  chipList.innerHTML = "";
  drawnCards.forEach((card) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "card-chip";
    chip.textContent = `${card.name} 📋`;
    chip.title = `Copy "${card.name}"`;
    chip.addEventListener("click", () => copyCardName(card.name));
    chipList.appendChild(chip);
  });

  cardsSpread.innerHTML = "";
  drawnCards.forEach((card) => {
    const cardEl = document.createElement("div");
    cardEl.className = "tarot-card";
    cardEl.innerHTML = `
      <span class="card-slot">${card.slot}</span>
      <div class="card-glyph">${card.glyph}</div>
      <div class="card-name">${card.name}</div>
    `;
    cardsSpread.appendChild(cardEl);
  });

  const endingKey = resolveEndingKey();
  const ending = ENDINGS[endingKey];

  archetypeBadge.textContent = ending.badge;
  archetypeTitle.textContent = ending.title;
  crystalName.textContent = ending.crystal;
  crystalDesc.textContent = ending.crystalDesc;
  summaryNote.textContent = ending.summary;

  setDialogue(ending.readerComment, false);
}

async function copyCardName(name) {
  try {
    await navigator.clipboard.writeText(name);
    copyToast.textContent = `Copied "${name}"!`;
  } catch {
    copyToast.textContent = `Card: ${name}`;
  }
  setTimeout(() => {
    copyToast.textContent = "";
  }, 1800);
}

// Init
spawnSparkles(26);

enterBtn.addEventListener("click", () => {
  showScreen(loadingScreen);
  setTimeout(() => {
    showScreen(gameScreen);
    startGame();
  }, 1300);
});

document.querySelectorAll(".palm-node").forEach((node) => {
  const lineKey = node.getAttribute("data-line");
  node.addEventListener("click", () => tracePalmLine(lineKey));
  node.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      tracePalmLine(lineKey);
    }
  });
});

toCardsBtn.addEventListener("click", enterFinaleStage);
replayBtn.addEventListener("click", startGame);