# Study Script: Watch Your Password Get Cracked

HCI 491 Final Project, Diego Uriarte

## Goal

Find out whether showing people an attacker's view of their password (crack time, reasons it's weak, breach count) leads to stronger passwords than a normal strength bar, and how people feel about it.

- **Version A:** standard red-to-green strength bar
- **Version B:** attacker view (live crack time, plain-English reasons, breach check)

Participants are assigned A, B, A, B... in order, so the groups stay even.

## What gets measured

| Measure | Where it comes from |
| --- | --- |
| Password strength (zxcvbn score 0-4 and log10 guesses) | Logged automatically |
| Estimated crack time | Logged automatically |
| Whether the password appears in known breaches | Logged automatically |
| Time to create the password, keystrokes, deletions | Logged automatically |
| Helpful / annoying / understood / would change real habits (1-5) | Survey page |
| Reactions and reasoning | Interview (my notes) |

The password itself is never saved or sent to the server.

## Before each session

- [ ] `index.html` open in Chrome on your laptop, previous session's tab closed
- [ ] Laptop online (needed for the breach check)
- [ ] Notes doc open with the participant template below
- [ ] Phone or timer ready (sessions are about 10 minutes)

## Recruiting

Aim for 10 to 12 people (5 to 6 per version). Friends, classmates, coworkers are fine. They don't need any tech background.

Message to send:

> Hey, I'm doing a quick study for my HCI class. You'd make an account on a test signup page and answer a few questions. Takes about 10 min. Down to help sometime this week?

## Script (read out loud)

> Thanks for helping out. This is for my HCI class at UNM. I'm testing a signup page, not you, so there are no wrong answers.
>
> You'll make an account on this test site, answer four quick questions, and then we'll talk for a few minutes.
>
> One important thing: **please make up a brand new password**, not one you actually use anywhere. The site never saves your password. It only records things like how strong it was and how long it took.
>
> You can stop anytime. Any questions before we start?

Then have them check the box and hit Start. **Don't help or comment while they make the password.** If they ask what to do, say "Just do whatever you'd normally do when signing up for something."

## Interview questions (after the survey)

Ask these in order. Skip ones that don't fit. Write down quotes when you can.

1. How did you come up with that password? Is that how you usually make passwords?
2. What did you notice about the meter while you were typing?
3. Did the meter change what you typed? What made you change it (or not)?
4. **(Version B)** What did you think when you saw the crack time? Did the reasons make sense?
5. **(Version B)** How did you feel about the breach check?
6. **(Version A)** If the page told you it could be cracked in [X time], would that change anything?
7. Was anything confusing or annoying?
8. Will this change how you make passwords for real accounts? Why or why not?

**Show-and-tell for Version A people (at the very end, after notes are done):** show them Version B with a sample password like `Lobos2026!` and ask for a quick reaction. That gives extra feedback on B without affecting their data.

## Notes template (one per participant)

```
Participant: P__    Version: A / B    Date:
Observed while typing (hesitations, retries, comments out loud):

Q1:
Q2:
Q3:
Q4/6:
Q5:
Q7:
Q8:
Other quotes:
```

## After all sessions

1. Open `results.html` for the summary by version.
2. Click **Download CSV** for the raw data.
3. Compare A vs B: average score, average log10 guesses, % in breaches, time to create, survey answers.
4. Group interview notes into themes (affinity diagram).
