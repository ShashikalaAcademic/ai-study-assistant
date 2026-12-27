const actionButtons = document.querySelectorAll("[data-action]");
const toolTitle = document.getElementById("toolTitle");
const inputLabel = document.getElementById("inputLabel");
const userInput = document.getElementById("userInput");
const languageSelect = document.getElementById("language");
const generateBtn = document.getElementById("generateBtn");
const resultBox = document.getElementById("result");
const loading = document.getElementById("loading");
const charCount = document.getElementById("charCount");
const copyBtn = document.getElementById("copyBtn");

let currentAction = "chat";
let latestResult = "";

const toolConfig = {
  chat: {
    title: "AI Chat",
    label: "What would you like to learn today?",
    placeholder: "Example: Explain object-oriented programming with a simple Java example."
  },
  summarize: {
    title: "Summarize Notes",
    label: "Paste your study notes",
    placeholder: "Paste your notes here and the AI will create a clear summary..."
  },
  quiz: {
    title: "Quiz Generator",
    label: "Enter a subject, topic or notes",
    placeholder: "Example: Introduction to Java programming..."
  },
  explain: {
    title: "Explain a Topic",
    label: "Which topic would you like explained?",
    placeholder: "Example: Explain inheritance in object-oriented programming..."
  },
  planner: {
    title: "Study Planner",
    label: "Enter your subjects, goals and available study time",
    placeholder: "Example: I study Java and ICT. I can study 2 hours each evening..."
  },
  flashcards: {
    title: "Flashcards",
    label: "Enter your topic or study notes",
    placeholder: "Paste key facts or enter a topic to create revision cards..."
  }
};

function selectTool(action) {
  if (!toolConfig[action]) return;
  currentAction = action;
  const config = toolConfig[action];

  toolTitle.textContent = config.title;
  inputLabel.textContent = config.label;
  userInput.placeholder = config.placeholder;

  actionButtons.forEach((button) => {
    const isSelected = button.dataset.action === action;
    button.classList.toggle("active", isSelected && button.classList.contains("nav-btn"));
    button.classList.toggle("selected", isSelected && button.classList.contains("tool-card"));
  });

  latestResult = "";
  resultBox.innerHTML = '<p class="empty-result">Enter your content and generate a new response.</p>';
}

actionButtons.forEach((button) => {
  button.addEventListener("click", () => selectTool(button.dataset.action));
});

userInput.addEventListener("input", () => {
  charCount.textContent = `${userInput.value.length.toLocaleString()} / 12,000`;
});

generateBtn.addEventListener("click", async () => {
  const input = userInput.value.trim();

  if (!input) {
    resultBox.textContent = "Please enter a question, topic or notes first.";
    userInput.focus();
    return;
  }

  generateBtn.disabled = true;
  loading.classList.remove("hidden");
  resultBox.textContent = "Generating your response...";

  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: currentAction,
        input,
        language: languageSelect.value
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "The request could not be completed.");
    }

    latestResult = data.result;
    resultBox.textContent = latestResult;
  } catch (error) {
    latestResult = "";
    resultBox.textContent = `Unable to generate a response.\n\n${error.message}\n\nCheck that the backend is running and your Gemini API configuration is correct.`;
  } finally {
    generateBtn.disabled = false;
    loading.classList.add("hidden");
  }
});

copyBtn.addEventListener("click", async () => {
  if (!latestResult) {
    copyBtn.textContent = "No result yet";
    setTimeout(() => { copyBtn.textContent = "Copy result"; }, 1400);
    return;
  }

  try {
    await navigator.clipboard.writeText(latestResult);
    copyBtn.textContent = "Copied!";
  } catch {
    copyBtn.textContent = "Copy unavailable";
  }
  setTimeout(() => { copyBtn.textContent = "Copy result"; }, 1600);
});

document.getElementById("year").textContent = new Date().getFullYear();
selectTool("chat");
