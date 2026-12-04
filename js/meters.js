// The two password meters being compared in the study.
//   Version A = a normal strength bar like most sites use
//   Version B = "attacker view": crack time, why it's weak, and breach check

// ---------------- shared ----------------

// Which attack we show crack time for: an offline attack on a stolen
// database with slow hashing (10,000 guesses per second). This is the
// middle-of-the-road scenario zxcvbn gives.
const ATTACK = "offline_slow_hashing_1e4_per_second";

// ---------------- Version A ----------------

const LABELS = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];
const COLORS = ["#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#15803d"];

function setupMeterA(container) {
  container.innerHTML = `
    <div class="bar-track"><div class="bar-fill" id="barFill"></div></div>
    <div class="bar-label" id="barLabel"></div>`;
}

function updateMeterA(result) {
  const fill = document.getElementById("barFill");
  const label = document.getElementById("barLabel");
  if (!result) {
    fill.style.width = "0";
    label.textContent = "";
    return;
  }
  fill.style.width = (result.score + 1) * 20 + "%";
  fill.style.background = COLORS[result.score];
  label.textContent = LABELS[result.score];
  label.style.color = COLORS[result.score];
}

// ---------------- Version B ----------------

function setupMeterB(container) {
  container.innerHTML = `
    <div class="attacker">
      <div class="small">ATTACKER VIEW &middot; 10,000 guesses per second</div>
      <div class="crack-time" id="crackTime">Start typing...</div>
      <div class="crack-track"><div class="crack-fill" id="crackFill"></div></div>
      <div class="cracked-stamp" id="stamp">CRACKED</div>
      <ul class="reasons" id="reasons"></ul>
      <div class="breach wait" id="breach">Breach check will run as you type.</div>
    </div>`;
}

// how far along the "attack" bar should be.
// Under a day = 100% (cracked). After that it shrinks on a log scale
// down to almost nothing at ~300 years (10^10 seconds).
function attackProgress(seconds) {
  const DAY = Math.log10(86400);
  if (seconds < 86400) return 100;
  const pct = 100 - ((Math.log10(seconds) - DAY) / (10 - DAY)) * 97;
  return Math.max(3, Math.min(100, pct));
}

function crackColor(seconds) {
  if (seconds < 3600) return "#ef4444"; // under an hour
  if (seconds < 86400 * 30) return "#f97316"; // under a month
  if (seconds < 86400 * 365 * 100) return "#eab308"; // under 100 years
  return "#22c55e";
}

function updateMeterB(result, password) {
  const timeEl = document.getElementById("crackTime");
  const fill = document.getElementById("crackFill");
  const stamp = document.getElementById("stamp");
  const reasonsEl = document.getElementById("reasons");

  if (!result) {
    timeEl.textContent = "Start typing...";
    timeEl.style.color = "";
    fill.style.width = "0";
    stamp.classList.remove("show");
    reasonsEl.innerHTML = "";
    return;
  }

  const seconds = result.crack_times_seconds[ATTACK];
  const display = result.crack_times_display[ATTACK];
  const color = crackColor(seconds);

  timeEl.textContent = "Cracked in: " + display;
  timeEl.style.color = color;
  fill.style.width = attackProgress(seconds) + "%";
  fill.style.background = color;

  // show the CRACKED stamp if it would fall in under a day
  if (seconds < 86400) {
    if (!stamp.classList.contains("show")) stamp.classList.add("show");
  } else {
    stamp.classList.remove("show");
  }

  reasonsEl.innerHTML = "";
  for (const r of reasonsFor(result, password)) {
    const li = document.createElement("li");
    li.textContent = r;
    reasonsEl.appendChild(li);
  }
}

function showBreach(count) {
  const el = document.getElementById("breach");
  if (!el) return;
  if (count === "idle") {
    el.className = "breach wait";
    el.textContent = "Breach check will run as you type.";
  } else if (count === "checking") {
    el.className = "breach wait";
    el.textContent = "Checking known data breaches...";
  } else if (count === null) {
    el.className = "breach wait";
    el.textContent = "Breach check unavailable right now.";
  } else if (count > 0) {
    el.className = "breach bad";
    el.textContent = `Found in data breaches ${count.toLocaleString()} times. Attackers try these first.`;
  } else {
    el.className = "breach good";
    el.textContent = "Not found in any known data breaches.";
  }
}

// Turn zxcvbn's analysis into plain-English reasons.
function reasonsFor(result, password) {
  const reasons = [];

  for (const m of result.sequence) {
    const token = `"${m.token}"`;
    if (m.pattern === "dictionary") {
      if (m.dictionary_name === "passwords") reasons.push(`${token} is one of the most common passwords`);
      else if (/names|surnames/.test(m.dictionary_name)) reasons.push(`${token} is a common name`);
      else reasons.push(`${token} is a common word`);
      if (m.l33t) reasons.push(`Swapping letters for symbols (like @ for a) doesn't fool cracking tools`);
      if (m.reversed) reasons.push(`Spelling a word backwards doesn't fool cracking tools`);
    } else if (m.pattern === "spatial") {
      reasons.push(`${token} is a keyboard pattern`);
    } else if (m.pattern === "repeat") {
      reasons.push(`${token} is a repeated pattern`);
    } else if (m.pattern === "sequence") {
      reasons.push(`${token} is a simple sequence like abc or 123`);
    } else if (m.pattern === "date" || m.pattern === "regex") {
      reasons.push(`${token} looks like a date or year`);
    }
  }

  // things zxcvbn doesn't flag on its own
  if (/(19|20)\d\d[^0-9]*$/.test(password) && !reasons.some((r) => r.includes("date or year"))) {
    reasons.push("Ends with a year, which is one of the first things attackers try");
  }
  if (/^[A-Z][^A-Z]*$/.test(password)) {
    reasons.push("Only the first letter is capitalized, which is the most common spot");
  }
  if (/[!1?.]$/.test(password) && password.length > 1) {
    reasons.push(`Ending with "${password.slice(-1)}" is very common`);
  }
  if (password.length < 12) {
    reasons.push("Shorter than 12 characters. Length helps more than anything else");
  }

  if (reasons.length === 0) return ["No obvious patterns an attacker would try first"];

  // no duplicates, and keep it readable
  return [...new Set(reasons)].slice(0, 5);
}
