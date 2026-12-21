# From one button to one wireless workstation

**Target demo • Friday, January 29, 2027**  
Plan for two 60–90 minute lab sessions each week after the short first exercises. Reserve three hours for the final trial. Dates are targets. If hardware is late, demonstrate the software and document exactly what remains.

Use [Progress.csv](00_Start/Progress.csv) as your notebook. Save your own copy outside the repository. After each session enter the actual result and the very next action. Keep real student information out of this public repository.

## 1 · Make one request by December 22 | 10 minutes | $0

- [ ] On GitHub, click the green **Code** button, then **Download ZIP**.
- [ ] Open Downloads. Right-click the downloaded project ZIP. Choose **Extract All**, then **Extract**.
- [ ] Open the extracted folder. Go inside until you see README.md and 00_Start.
- [ ] Open 00_Start. Double-click **First-Button.html**. Choose Edge or Chrome if asked.
- [ ] Confirm you see **Station 07**, **Ready**, and **00:00**.
- [ ] Click **HELP** once. Read the status aloud. It should say **Waiting for a TA**.
- [ ] Wait until the timer reaches 00:05. Press HELP again.
- [ ] Confirm the timer continues past 00:05 without restarting. This keeps the original request time.
- [ ] Press **Clear**. Check for **Ready** and **00:00**.
- [ ] Write the result in the first row of Progress.csv. Stop here today.

If you see source code, right-click the HTML file and choose **Open with → Edge**. If you see a GitHub page, open the extracted file on your computer. Refreshing resets this first exercise.

## 2 · Make your first code change by December 23 | 15 minutes

- [ ] In File Explorer, enable **View → Show → File name extensions**.
- [ ] Copy First-Button.html and paste the copy into the same folder.
- [ ] Rename the copy **My-Station.html**. Keep the original as a backup.
- [ ] Right-click the copy. Choose **Open with → Notepad**.
- [ ] Press Ctrl+F. Search for `const stationNumber = "07";`.
- [ ] Change only 07 to 12. Keep the quotation marks. Press Ctrl+S.
- [ ] Open the copy in your browser. If already open, press Ctrl+R.
- [ ] Check that it now says Station 12. Repeat Exercise 1. Check the original still shows 07.

These two practice pages are independent. They do not send tickets to each other.

## 3 · Show why a shared queue matters by December 30 | 25 minutes

- [ ] Open **02_Queue → Queue-Demo.html** locally. Use one tab. New lab clears previous practice results, so record anything you need first.
- [ ] Select TA 1. Click Station 07 twice. Count one waiting ticket.
- [ ] Click Station 12. Verify 07 comes first and 12 cannot start yet.
- [ ] Click Start for 07. Confirm its wait stops, its visit timer starts and 12 continues waiting.
- [ ] Click **+5 min**. Check the reminder on 07. This advances every simulated clock.
- [ ] Choose TA 2. Verify TA 2 cannot finish TA 1’s visit. Start 12.
- [ ] Click Station 03. Switch to TA 1. Click **Finish & requeue** on 07. Check 03 is ahead of 07.
- [ ] Cancel 07. Finish 03 after starting it. Switch to TA 2 and finish 12.
- [ ] Read the history. Expect three finished visits, one cancellation and nobody waiting.

The selector simulates people on one PC. It does not authenticate TAs or synchronize browsers.

## 4 · Review the hardware by January 4 | Instructor and student

- [ ] Read the [proposal](01_Pilot/ESE123-TA-Queue-100.pdf). Circle one deliverable together: one bench station and a PC queue.
- [ ] Open **04_Danny → TA_Help_Display_RevF_Olimex → Documents → REV_F_READ_FIRST.txt**.
- [ ] Copy the entire original folder to a practice folder. Open Controller_RevF/TA_Lab_Display.kicad_pro in KiCad. Open the schematic, then the PCB.
- [ ] Trace the two buttons using GPIO-map.csv. On the original Olimex board green is GPIO 1 and red is GPIO 2. These numbers apply only to the original board.
- [ ] Compare the original design with the [new requirements](01_Pilot/Engineering-brief.md). Do not plug the Nano into the Olimex socket.
- [ ] Have the instructor and hardware reviewer approve a new pin map, power plan and radio firmware versions. Fill out [the review sheet](01_Pilot/Pin-review.csv) first.
- [ ] Check lab inventory, then enter delivered quotes in [Budget.csv](01_Pilot/Budget.csv). Add tax and shipping once. Stop before ordering if the total exceeds $100.
- [ ] Treat Rev B illustrations and old validation reports as historical. Before fabricating any revised board, refill copper zones, run schematic and PCB checks including parity, review warnings and verify connector fit.

## 5 · Read one real button by January 8 | Development required

- [ ] Install the lab-approved Microchip development environment and AVR compiler. Select AVR128DB48 and the connected Curiosity Nano debugger.
- [ ] Build an empty project, program the board and record the tool versions. Resolve any device detection errors before wiring.
- [ ] With power disconnected, identify the normally open contacts using continuity mode. Expect open at rest and continuity only while pressed.
- [ ] Using the reviewed pin map, connect one HELP button between an approved pull-up input and ground. Have the instructor check it before applying power.
- [ ] Write firmware to sample the input. Confirm released and pressed have distinct readings in the debugger.
- [ ] Require a stable press for 35 ms, count one event and require release before another event. Hold for five seconds. Expect one event.
- [ ] Repeat ten times. Expect ten events. Add CLEAR using the same method. If both are pressed, prioritize HELP.

## 6 · Add the two lights by January 15

- [ ] Check the driver input ratings, LED current limits and shared reference against the approved wiring plan. Disconnect power before each wiring change.
- [ ] Test one current-limited channel at a time. Check colors and labels from the lab aisle.
- [ ] Implement READY, WAITING and WITH TA using the table in the engineering brief.
- [ ] Temporarily simulate the TA Start and Finish commands in the debugger. Verify CLEAR cannot end an active visit.
- [ ] Photograph the labeled prototype without student names. Record any mismatch before connecting radios.

## 7 · Prove wireless communication by January 22

- [ ] Label the three radios PC, RELAY and 07. Record firmware versions and serial settings. Confirm the chosen firmware supports all three roles.
- [ ] Configure PC as coordinator, 07 as end device and RELAY as router. Verify two-way messages between PC and 07 first.
- [ ] Send one numbered message. Log it and echo the same number back. Repeat ten times.
- [ ] Add the relay. Use routing diagnostics or a controlled test with the direct path unavailable. Record evidence that traffic actually traversed the relay.
- [ ] If only the direct link works, report direct communication only. Keep debugging mesh routing separately.

## 8 · Connect the queue by January 27

- [ ] Implement a PC serial receiver and connect it to queue logic. Use the event rules in the brief. The supplied browser demo has no serial connection.
- [ ] Press physical HELP once. Verify the PC logs exactly one ticket for 07 and acknowledges it.
- [ ] Drop an acknowledgment in a test. Retry with the same ID. Verify the original wait time survives.
- [ ] Start 07 from the PC. Verify the blue light. Finish the visit. Verify green.
- [ ] Disconnect and reconnect the radio. Check that an open ticket remains open and the light matches the PC.

## 9 · Demonstrate by January 29 | Three-hour trial

- [ ] Use one real station and 15 simulated stations. Reserve ID 07 for hardware only.
- [ ] Record 20 cycles in [Trial.csv](03_Checks/Trial.csv). Include repeats, concurrent requests, cancellation and reconnects.
- [ ] Attempt two claims on one request. Confirm only one succeeds. Check the five-minute reminder while a second station waits.
- [ ] At 2 hours 50 minutes, review every waiting pair. At three hours, count unresolved requests separately from cancellations.
- [ ] Report completed visits, median and longest wait, active waits, visit lengths, unserved tickets, total cost and unresolved faults.
- [ ] Pass only with zero lost or duplicate requests and no double claims. If a test fails, record the steps to reproduce it and schedule a retest.

