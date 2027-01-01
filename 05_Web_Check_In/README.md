# ESE 123 lab door check-in

Like scanning in at a gym. Students scan at the door, see their name on the big TV, and see their own time and progress. TAs see who has had help and who has not.

![Student phone and big TV with sample names](screenshot.png)

**Status: draft for feedback.** It passed browser tests, a simulated camera scan, and a test with simulated Google services. It has not run on a real Google account, a real tablet, or in a real lab yet.

## Start here: checklist for the reviewer

You can do all of this without Jenny. Use sample names only.

1. **Practice page (10 minutes).** Follow "Try it" below. Check in, ask for help, answer as the TA, then finish the lab.
2. **Real setup (about 30 minutes).** Follow "Set it up on a Google Sheet" with a blank Sheet in your own Google account.
3. **Real devices.** Open the door link on a tablet and scan a code from a phone. Write down the tablet, the browser, and whether the camera opened.
4. **Two students at once.** Use two phones. Ask for help on both and check the order on the TA board.
5. **End the lab.** Check that the Attendance and Help log tabs in the Sheet are correct.
6. **Report.** Open one GitHub issue for each problem, and answer the questions in "Feedback wanted".

## The four screens

| Screen | What it does |
| --- | --- |
| **Door tablet** | Two buttons: "Scan my code" and "I'm new". Says welcome, and how last lab went |
| **Big TV** | Welcomes each student by name. Shows how many are in the room, who is next for help, and how far the whole class is |
| **Student phone** | Shows steps done, time used and time left. One button to ask for help. Shows results at the end, with every past lab |
| **TA board** | Shows the help line, students with no TA time yet, TA minutes for each student, and who is not here |

## How TA time is shared

1. The student with the least TA time today goes first.
2. After 15 minutes of waiting, a student goes to the front no matter what.
3. Students who never asked and got no TA time are listed for the TA, least progress first.
4. After five minutes with one student, the TA sees a reminder if others are waiting.

The times are in the **Settings** tab.

## Try it

1. Switch to the `web-check-in` branch, then choose **Code → Download ZIP** and extract it.
2. Open `05_Web_Check_In/practice/index.html` in a browser. You need internet for the QR codes.
3. On the door tablet, tap **Scan my code**. Then look at the big TV, the phone and the TA board.

All names are samples. Reloading the page starts over.

## Set it up on a Google Sheet

1. Make a blank Google Sheet. Open **Extensions → Apps Script**.
2. Replace everything in `Code.gs` with [google-sheet/Code.gs](google-sheet/Code.gs).
3. Add an HTML file named exactly `Index`. Paste in [google-sheet/Index.html](google-sheet/Index.html) and save.
4. In `Code.gs`, choose **setup** and click **Run**. Allow access.
5. Choose **Deploy → New deployment → Web app**. Set "Execute as" to **Me** and "Who has access" to **Anyone**, or to the university if that is the only choice.
6. Fill in **Roster** (name, NetID, section) and **Steps** (a few steps for each lab).
7. Reload the Sheet. Open **Lab check-in → Show my links**. Open one link on the tablet, one on the TV computer, and one for each TA.

`practice/code.js` is the same as `Code.gs`, and `practice/app.html` is the same as `Index.html`. If you change one, copy it to the other.

## Feedback wanted

1. Does the camera open on a real tablet? Which tablet and browser?
2. Could you check in without instructions? How many seconds did it take?
3. Would you tap each step during a three-hour lab?
4. Which numbers would help you? Which would you ignore?
5. Is the help order fair? Should a student with less TA time really go first?
6. Should two lab partners share one request, like the TA sign hardware?
7. Would any student mind their name on the TV?

Please open a GitHub issue for each problem. Say what you did, what you expected, and what happened.

## Privacy and limits

- **This repository is public.** Never commit a real roster, NetIDs, attendance, the TA password, or the deployed link.
- The TV shows first name and last initial, station and help line. It never shows one student's progress.
- Each student's code opens their own page. Treat it like a key.
- A student could bring a friend's code. Compare the count with the room.
- Progress is what students tap themselves. It is not a grade.
- A phone signed in to several Google accounts may show a Google error. A private window usually fixes it.
