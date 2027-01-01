# ESE 123 web check-in and help line

Students scan a QR code to check in, tick off lab steps, and ask for help. The TA board shows who is here, who is missing, who is waiting, and how long. Records are saved in a Google Sheet.

**Status: first draft for feedback.** It passed a browser test and a test with simulated Google services. It has not run on a real Google account or in a real lab yet.

![Student phone and TA board with sample names](screenshot.png)

## Try it in two minutes

1. On this page, switch to the `web-check-in` branch if needed, then choose **Code → Download ZIP** and extract it.
2. Open `05_Web_Check_In/practice/index.html` in a browser. You need internet for the QR code.
3. Check in on the phone side, ask for help, and answer it on the TA side.

All names and lab steps are samples. Reloading the page starts over.

## The problem it solves

Some students wait until the last 10 minutes of a three-hour lab and say the TA did not help them.

| Problem | What the app does |
| --- | --- |
| Who is here? | QR check-in with a new room code each lab, compared with the roster |
| Who is waiting, and how long? | One line in order, with a timer for each student |
| Easy questions fill the line | Shows a hint for that step before the student gets in line |
| Many students have the same problem | Tells the TA, who can help them together |
| A student is stuck but quiet | Flags anyone with no finished step for 30 minutes |
| Help comes too late | Gives a last call 45 minutes before the end |
| "The TA didn't help me" | Saves when they asked, how long they waited, which TA came, and the result |

## Set it up on a Google Sheet

1. Make a blank Google Sheet. Open **Extensions → Apps Script**.
2. Replace everything in `Code.gs` with [google-sheet/Code.gs](google-sheet/Code.gs).
3. Add an HTML file named exactly `Index`. Paste in [google-sheet/Index.html](google-sheet/Index.html) and save.
4. In `Code.gs`, choose **setup** and click **Run**. Allow access. This makes the tabs.
5. Choose **Deploy → New deployment → Web app**. Set "Execute as" to **Me** and "Who has access" to **Anyone**, or to the university if that is the only choice.
6. Fill in the **Roster** and **Steps** tabs. Replace the sample steps with the real lab.
7. Reload the Sheet. Open **Lab check-in → Show my links** for the TA link and password.

In each lab: open the TA board, start the lab, show the QR code. At the end, click **End lab** to save the records.

Times such as 30 and 45 minutes are in the **Settings** tab.

## Files

| File | Purpose |
| --- | --- |
| `practice/` | Demo with sample students. Nothing is saved. |
| `google-sheet/Code.gs` | Lab rules and Google Sheet storage |
| `google-sheet/Index.html` | Student phone page and TA board |

`practice/code.js` is the same as `Code.gs`, and `practice/app.html` is the same as `Index.html`. If you change one, copy it to the other.

## How it relates to the TA sign hardware

The two are separate today. The hardware uses one ticket for each two-student station. This app uses one request for each student. If a student enters the station number as the seat, the two could be connected later.

## Feedback wanted

1. Try to check in and ask for help without reading instructions. Where did you stop or get confused?
2. Would you really tick off each step? What would make you forget?
3. Would students use this, or still raise a hand?
4. What would you remove to make it simpler?
5. Should a pair of students share one request, like the hardware?
6. Can you break it? Try two phones, a wrong code, and closing the page while in line.

Please open a GitHub issue for each problem. Say what you did, what you expected, and what happened.

## Privacy and limits

- **This repository is public.** Never commit a real roster, NetIDs, attendance, the TA password, or the deployed link.
- The room code makes check-in from home harder, but a friend could still share it. Compare the count with the room.
- A phone signed in to several Google accounts may show a Google error. A private window usually fixes it.
