// ======== localStorage helpers ========
const STORAGE_KEY = "diario-de-bordo-entries";

function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ======== DOM ========
const entryForm = document.getElementById("entryForm");
const titleInput = document.getElementById("title");
const descInput = document.getElementById("description");
const dateInput = document.getElementById("date");
const entriesList = document.getElementById("entriesList");
const emptyState = document.getElementById("emptyState");
const clearAllBtn = document.getElementById("clearAllBtn");

// ======== state ========
let entries = loadEntries();

// default date = today
dateInput.valueAsDate = new Date();

// ======== render ========
function renderEntries() {
  entriesList.innerHTML = "";

  if (!entries.length) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  // newest first
  const sorted = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));

  for (const entry of sorted) {
    const li = document.createElement("li");
    li.className = "entry";
    li.dataset.id = entry.id;

    li.innerHTML = `
      <div>
        <h3>${entry.title}</h3>
        <div class="date">${formatDate(entry.date)}</div>
        <p>${entry.description}</p>
      </div>
      <div class="entry-actions">
        <button class="danger-btn" aria-label="Remover entrada">Remover</button>
      </div>
    `;

    li.querySelector("button").addEventListener("click", () => removeEntry(entry.id));
    entriesList.appendChild(li);
  }
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

// ======== actions ========
function addEntry(title, description, date) {
  const newEntry = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    date
  };

  entries.push(newEntry);
  saveEntries(entries);
  renderEntries();
}

function removeEntry(id) {
  entries = entries.filter(e => e.id !== id);
  saveEntries(entries);
  renderEntries();
}

function clearAll() {
  if (!entries.length) return;
  const ok = confirm("Deseja remover todas as entradas?");
  if (!ok) return;

  entries = [];
  saveEntries(entries);
  renderEntries();
}

// ======== events ========
entryForm.addEventListener("submit", (e) => {
  e.preventDefault();

  addEntry(titleInput.value, descInput.value, dateInput.value);

  titleInput.value = "";
  descInput.value = "";
  dateInput.valueAsDate = new Date();
  titleInput.focus();
});

clearAllBtn.addEventListener("click", clearAll);

// ======== Service Worker register ========
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js")
      .catch(err => console.error("SW register failed:", err));
  });
}

// ======== Install prompt ========
let deferredPrompt;
const installBtn = document.getElementById("installBtn");

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove("hidden");
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;

  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;

  deferredPrompt = null;
  installBtn.classList.add("hidden");

  console.log("Install choice:", choice.outcome);
});

window.addEventListener("appinstalled", () => {
  installBtn.classList.add("hidden");
});

// initial render
renderEntries();
