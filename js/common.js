// Shared helpers for all the study pages.
// Everything is saved in this browser's localStorage, so there's no server.
// Run every session on the same laptop + browser and the data stays together.

const STORE_KEY = "pwStudyData";

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || { participants: [] };
  } catch (e) {
    return { participants: [] };
  }
}

function saveData(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

// Give the next participant an ID and alternate A, B, A, B...
// so the two groups stay even with a small sample.
function assignParticipant(forced) {
  const data = loadData();
  // drop anyone who hit Start but never finished the signup page,
  // so IDs don't skip and the A/B split stays even
  data.participants = data.participants.filter((p) => p.signup);
  const num = data.participants.length + 1;
  const id = "P" + String(num).padStart(2, "0");
  let condition = num % 2 === 1 ? "A" : "B";
  if (forced === "A" || forced === "B") condition = forced; // ?v=A or ?v=B for testing

  data.participants.push({ id, condition, startedAt: new Date().toISOString() });
  saveData(data);

  sessionStorage.setItem("pid", id);
  sessionStorage.setItem("condition", condition);
  return { id, condition };
}

function getSession() {
  return {
    id: sessionStorage.getItem("pid"),
    condition: sessionStorage.getItem("condition"),
  };
}

// save signup results or survey answers (never the password!)
function logResult(type, payload) {
  if ("password" in payload) throw new Error("passwords are not stored");
  const { id } = getSession();
  const data = loadData();
  const p = data.participants.find((x) => x.id === id);
  if (!p) throw new Error("unknown participant");
  p[type] = { ...payload, savedAt: new Date().toISOString() };
  saveData(data);
}
