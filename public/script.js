const chat = document.getElementById("chat");
const input = document.getElementById("input");
const button = document.getElementById("send");
const mascot = document.getElementById("mascot");
const speechBubble = document.getElementById("speech-bubble");

// One id per page load = one chat. Refreshing the page starts a new chat.
const sessionId = crypto.randomUUID();

const mascotQuips = [
  "Boop! Ready to help you study.",
  "Warm coffee, cozy notes, sharp mind!",
  "Curious about something? Ask below!",
  "Pip approves this study session.",
  "Tap anytime for a quick morale boost!"
];

let quipIndex = 0;
let happyTimer = null;

function reactMascot() {
  if (mascot.classList.contains("is-thinking")) return;

  speechBubble.textContent = mascotQuips[quipIndex];
  quipIndex = (quipIndex + 1) % mascotQuips.length;

  mascot.classList.remove("is-happy");
  void mascot.offsetWidth;
  mascot.classList.add("is-happy");

  clearTimeout(happyTimer);
  happyTimer = setTimeout(() => {
    mascot.classList.remove("is-happy");
  }, 650);
}

function renderFormattedText(element, text) {
  const safeText = String(text ?? "");
  element.textContent = "";
  const fragment = document.createDocumentFragment();
  const pattern = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(safeText)) !== null) {
    if (match.index > lastIndex) {
      fragment.appendChild(document.createTextNode(safeText.slice(lastIndex, match.index)));
    }
    const strong = document.createElement("strong");
    strong.textContent = match[1];
    fragment.appendChild(strong);
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < safeText.length) {
    fragment.appendChild(document.createTextNode(safeText.slice(lastIndex)));
  }

  element.appendChild(fragment);
}

function addMessage(text, who) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

async function send() {
  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";
  button.disabled = true;

  mascot.classList.remove("is-happy");
  mascot.classList.add("is-thinking");
  speechBubble.textContent = "Hmm, let me think...";

  const reply = addMessage("Thinking...", "bot");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message, session_id: sessionId })
    });
    if (!response.ok) throw new Error("Server error " + response.status);
    const data = await response.json();
    renderFormattedText(reply, data.answer);
    speechBubble.textContent = "Here you go! Ask another anytime.";
  } catch (error) {
    reply.textContent = "Error: " + error.message;
    speechBubble.textContent = "Oops, something went wrong.";
  }

  mascot.classList.remove("is-thinking");
  button.disabled = false;
  input.focus();
}

mascot.addEventListener("click", reactMascot);
button.addEventListener("click", send);
input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
