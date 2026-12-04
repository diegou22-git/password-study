// Breach check using the Have I Been Pwned "Pwned Passwords" range API.
// k-anonymity: we hash the password with SHA-1 and only send the first
// 5 characters of the hash. The API sends back every hash that starts with
// those 5 characters and we look for ours locally. The password itself
// never leaves the browser.

async function sha1Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-1", bytes);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

// returns how many times the password showed up in breaches,
// 0 if never, or null if the check couldn't run
async function breachCount(password) {
  if (!window.crypto || !crypto.subtle) return null; // needs https or localhost
  try {
    const hash = await sha1Hex(password);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    const res = await fetch("https://api.pwnedpasswords.com/range/" + prefix, {
      headers: { "Add-Padding": "true" }, // padding hides how many results came back
    });
    if (!res.ok) return null;

    const lines = (await res.text()).split("\n");
    for (const line of lines) {
      const [s, count] = line.trim().split(":");
      if (s === suffix) return parseInt(count, 10);
    }
    return 0;
  } catch (e) {
    return null;
  }
}
