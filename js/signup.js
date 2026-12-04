// Signup page logic. Shows meter A or B depending on the participant's
// assigned version, tracks timing/edits, and logs the results on submit.

const { id, condition } = getSession();
if (!id) location.href = "index.html"; // didn't go through the start page

const pwInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm");
const userInput = document.getElementById("username");
const errEl = document.getElementById("err");
const meterEl = document.getElementById("meter");

if (condition === "B") setupMeterB(meterEl);
else setupMeterA(meterEl);

// stuff we measure
let firstKeyTime = null;
let keystrokes = 0;
let deletions = 0;
let breachTimer = null;
let lastBreachCount = null;

pwInput.addEventListener("input", (e) => {
  if (firstKeyTime === null) firstKeyTime = Date.now();
  keystrokes++;
  if (e.inputType && e.inputType.startsWith("delete")) deletions++;

  const pw = pwInput.value;
  const result = pw ? zxcvbn(pw, [userInput.value]) : null;

  if (condition === "B") {
    updateMeterB(result, pw);

    // wait until they stop typing for a bit before hitting the breach API
    clearTimeout(breachTimer);
    if (!pw) {
      showBreach("idle");
      return;
    }
    showBreach("checking");
    breachTimer = setTimeout(async () => {
      const count = await breachCount(pw);
      if (pwInput.value === pw) { // ignore old results if they kept typing
        lastBreachCount = count;
        showBreach(count);
      }
    }, 500);
  } else {
    updateMeterA(result);
  }
});

document.getElementById("signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  errEl.textContent = "";
  const pw = pwInput.value;

  if (!userInput.value.trim()) return (errEl.textContent = "Please enter a username.");
  if (pw.length < 8) return (errEl.textContent = "Password must be at least 8 characters.");
  if (pw !== confirmInput.value) return (errEl.textContent = "Passwords don't match.");

  document.getElementById("submitBtn").disabled = true;

  const result = zxcvbn(pw, [userInput.value]);
  // version A never saw the breach check, but we still record it for the analysis
  const breaches = condition === "B" && lastBreachCount !== null ? lastBreachCount : await breachCount(pw);

  // only numbers about the password get saved, never the password itself
  const payload = {
    score: result.score,
    guessesLog10: Number(result.guesses_log10.toFixed(2)),
    crackTime: result.crack_times_display[ATTACK],
    length: pw.length,
    secondsToCreate: Number(((Date.now() - firstKeyTime) / 1000).toFixed(1)),
    keystrokes,
    deletions,
    breachCount: breaches,
  };

  try {
    logResult("signup", payload);
    location.href = "survey.html";
  } catch (err) {
    errEl.textContent = "Something went wrong saving. Let the researcher know.";
    document.getElementById("submitBtn").disabled = false;
  }
});
