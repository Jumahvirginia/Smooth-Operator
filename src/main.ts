import { generatePickupLine, PickupLineResponse, Vibe } from "./lib/gemini";

declare const feather: any;

// --- State ---
let currentVibe: Vibe = "A";
let isLoading = false;
let sessionHistory: (PickupLineResponse & { vibeName: string })[] = JSON.parse(localStorage.getItem("smooth_operator_history") || "[]");

// --- DOM Elements ---
const topicInput = document.getElementById("topic-input") as HTMLInputElement;
const vibeSelect = document.getElementById("vibe-select") as HTMLDivElement;
const generateBtn = document.getElementById("generate-btn") as HTMLButtonElement;
const resultContainer = document.getElementById("result-container") as HTMLDivElement;
const historyContainer = document.getElementById("history-items") as HTMLDivElement;
const clearHistoryBtn = document.getElementById("clear-history-btn") as HTMLButtonElement;

// --- Functions ---
function initFeather() {
  if (typeof (window as any).feather !== 'undefined') {
    (window as any).feather.replace();
  }
}

function updateLocalStorage() {
  localStorage.setItem("smooth_operator_history", JSON.stringify(sessionHistory));
  renderHistoryItems();
}

function renderHistoryItems() {
  if (!historyContainer) return;
  if (sessionHistory.length === 0) {
    historyContainer.innerHTML = '<div style="text-align: center; opacity: 0.5; padding: 40px; font-style: italic; font-size: 0.8rem;">Your romantic history is clear. Begin your journey.</div>';
    return;
  }
  
  historyContainer.innerHTML = sessionHistory.slice().reverse().map(item => `
    <div class="history-item">
      <p>"${item.line}"</p>
      <div class="history-item-meta">${item.vibeName} • ${item.smoothness}/10 SMOOTH</div>
    </div>
  `).join("");
}

function renderGeneratedResult(result: PickupLineResponse) {
  if (!resultContainer) return;
  const currentBtn = vibeSelect.querySelector('[data-vibe="' + currentVibe + '"]');
  const vibeTitle = currentBtn?.querySelector('span')?.textContent || currentVibe;
  
  resultContainer.innerHTML = `
    <div class="result-card">
      <div class="result-meta">
        <span class="badge">${vibeTitle}</span>
        <span class="smoothness-score">${result.smoothness}/10 SMOOTH</span>
      </div>

      <p class="result-line">"${result.line}"</p>

      <div class="result-detail">
        <div class="detail-item">
          <i data-feather="message-circle"></i>
          <div class="detail-content">
            <span class="detail-label">The Ideal Reply</span>
            <p class="detail-text">${result.idealReply}</p>
          </div>
        </div>
        
        <div class="detail-item">
          <i data-feather="book-open"></i>
          <div class="detail-content">
            <span class="detail-label">The Strategy</span>
            <p class="detail-text">${result.funFact}</p>
          </div>
        </div>
      </div>

      <button id="copy-btn" class="generate-btn" style="margin-top: 2rem; width: 100%;">
        <i data-feather="copy"></i>
        <span>Copy Masterpiece</span>
      </button>
    </div>
  `;

  initFeather();

  const copyBtn = document.getElementById("copy-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(result.line).then(() => {
        const span = copyBtn.querySelector('span');
        if (span) span.innerText = "Masterpiece Copied";
        copyBtn.style.backgroundColor = "white";
        copyBtn.style.color = "black";
        setTimeout(() => {
          if (span) span.innerText = "Copy Masterpiece";
          copyBtn.style.backgroundColor = "";
          copyBtn.style.color = "";
        }, 2000);
      });
    });
  }
}

async function startGeneration() {
  const topicValue = topicInput.value.trim();
  if (!topicValue || isLoading) {
    if (!topicValue) {
      topicInput.style.borderColor = "var(--accent-primary)";
      setTimeout(() => topicInput.style.borderColor = "", 1000);
    }
    return;
  }

  isLoading = true;
  generateBtn.disabled = true;
  generateBtn.innerHTML = '<i data-feather="loader"></i><span>Consulting Muse...</span>';
  initFeather();
  
  resultContainer.innerHTML = '<div style="text-align: center; padding: 60px; opacity: 0.5; font-style: italic;">Weaving a unique line for you...</div>';

  try {
    const response = await generatePickupLine(topicValue, currentVibe);
    const currentBtn = vibeSelect.querySelector('[data-vibe="' + currentVibe + '"]');
    const vibeTitle = currentBtn?.querySelector('span')?.textContent || currentVibe;
    
    sessionHistory.push({ ...response, vibeName: vibeTitle as string });
    updateLocalStorage();
    renderGeneratedResult(response);
    topicInput.value = ""; 
  } catch (error) {
    resultContainer.innerHTML = '<div style="color: #ff4444; text-align: center; padding: 40px; border: 1px solid rgba(255,68,68,0.2); border-radius: 20px;">The AI is lost for words. Please try again.</div>';
  } finally {
    isLoading = false;
    generateBtn.disabled = false;
    generateBtn.innerHTML = '<span>Craft Smoothness</span><i data-feather="arrow-right"></i>';
    initFeather();
  }
}

vibeSelect?.querySelectorAll("button").forEach(btn => {
  btn.addEventListener("click", () => {
    currentVibe = (btn as HTMLElement).dataset.vibe as Vibe;
    vibeSelect.querySelectorAll("button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

generateBtn?.addEventListener("click", startGeneration);
topicInput?.addEventListener("keypress", (e) => { if (e.key === "Enter") startGeneration(); });

clearHistoryBtn?.addEventListener("click", () => {
  if (confirm("Clear your records?")) {
    sessionHistory = [];
    updateLocalStorage();
  }
});

// --- Initial Render ---
window.addEventListener("DOMContentLoaded", () => {
  renderHistoryItems();
  initFeather();
});

// Also run once just in case DOMContentLoaded already fired
initFeather();
