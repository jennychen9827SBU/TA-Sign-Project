# ESE 123 simple lab check-in

Scan, check in, done. One button to ask for help.

![Student phone and TA board with sample names](screenshot.png)

**Status: draft for feedback.** It passed a browser test and a test with simulated Google services. It has not run on a real Google account or in a real lab yet.

## How it works

| Student phone | TA board |
| --- | --- |
| 1. Scan the QR code and tap **Check in** | See who is here and who is not |
| 2. Tap **I need help** | See who is waiting, in order, with a timer |
| 3. See your place in line | Tap **I'll help**, then **Done** |

Students type their name, NetID and seat the first time. Their phone usually remembers them after that. With 45 minutes left, the phone says "Need help? Ask now."

When the lab ends, the Google Sheet keeps attendance, each help request, how long it waited, and which TA came.

## Try it

1. Switch to the `web-check-in` branch, then choose **Code → Download ZIP** and extract it.
2. Open `05_Web_Check_In/practice/index.html` in a browser. You need internet for the QR code.

All names are samples. Reloading the page starts over.

## Set it up on a Google Sheet

1. Make a blank Google Sheet. Open **Extensions → Apps Script**.
2. Replace everything in `Code.gs` with [google-sheet/Code.gs](google-sheet/Code.gs).
3. Add an HTML file named exactly `Index`. Paste in [google-sheet/Index.html](google-sheet/Index.html) and save.
4. In `Code.gs`, choose **setup** and click **Run**. Allow access.
5. Choose **Deploy → New deployment → Web app**. Set "Execute as" to **Me** and "Who has access" to **Anyone**, or to the university if that is the only choice.
6. Paste the students into the **Roster** tab.
7. Reload the Sheet. Open **Lab check-in → Show my links** for the TA link and password.

`practice/code.js` is the same as `Code.gs`, and `practice/app.html` is the same as `Index.html`. If you change one, copy it to the other.

## Feedback wanted

1. Could you check in and ask for help without instructions?
2. Would students use this, or still raise a hand?
3. Is anything still not needed?
4. Is anything missing that a TA must have?
5. Should two lab partners share one request, like the TA sign hardware?
6. Can you break it? Try two phones, a wrong code, and closing the page while in line.

Please open a GitHub issue for each problem. Say what you did, what you expected, and what happened.

## Privacy and limits

- **This repository is public.** Never commit a real roster, NetIDs, attendance, the TA password, or the deployed link.
- A friend could share the room code. Compare the count with the room.
- A phone signed in to several Google accounts may show a Google error. A private window usually fixes it.

An earlier version with lab steps, hints and stuck-student alerts is in this branch's first commit, `585d11f`.
