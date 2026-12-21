# ESE 123 · TA Sign Project

A help queue for 16 lab workstations with two students per station. Each pair shares one ticket. The oldest pending request goes first. Waiting time stops when a TA arrives, and a separate timer tracks the visit.

## Start here

1. Download **Code → Download ZIP** and extract the entire folder. Open the [student guide](STUDENT_GUIDE.md).
2. Open [Queue-Demo.html](02_Queue/Queue-Demo.html) locally in a browser. This is a single-computer simulation. No hardware, accounts or server required.
3. Review the [$100 pilot proposal](01_Pilot/ESE123-TA-Queue-100.pdf) or [editable Word copy](01_Pilot/ESE123-TA-Queue-100.docx).
4. Inspect [Danny’s original hardware package](04_Danny/TA_Help_Display_RevF_Olimex/README.md). Keep its local KiCad libraries with the projects.

| Stage | What is available |
| --- | --- |
| Original Rev F | Olimex ESP32-S3 controller, Rev D power board, BOM and local red/green Arduino prototype. Hardware qualification is pending. |
| Queue demonstration | 16 simulated stations, three TA selectors, independent timers, reminders and ticket history. |
| Proposed winter pilot | One AVR128DB48 Curiosity Nano station, two buttons, two indicators, LED switching and three Zigbee radios. The revised PCB, radio firmware and PC integration remain to be built. |

The $100 cap assumes existing lab equipment. It excludes the name display, enclosure and full rollout. Do not order the original BOM for the AVR pilot. The AVR is not a drop-in replacement for the Olimex module.

![Future display concept with illustrative names](01_Pilot/ESE123-Two-Students.png)
