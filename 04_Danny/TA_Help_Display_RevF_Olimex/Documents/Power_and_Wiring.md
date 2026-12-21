# Rev D | Direct 5 V station power

## Power path (one identical station)
```
External regulated 5V / 9A adapter (45 W)
  5.5 x 2.5 mm center-positive plug
             |
  PCB-mounted GlobTek JACK-L-PC-10A-RA(R), 10 A
    center to PDB J1.1, sleeve/shell GND to PDB J1.2
             |
  PDB J1.1 -> F1 (10 A*) -> Q1 p-MOSFET -> 5V_BUS
                                             |
                              +--------------+--------------+
                              |              |              |
                          F2 (4 A*)       F3 (4 A*)      F4 (2 A*)
                          PDB J2.1        PDB J3.1       PDB J4.1
                          Matrix 1 +5V    Matrix 2 +5V   Controller J4.1

  PDB J1.2 GND -> common ground plane
                    |              |              |
                 PDB J2.2       PDB J3.2       PDB J4.2
                 Matrix 1 GND   Matrix 2 GND   Controller J4.2
```
*All fuse ratings provisional. F1 input protects the shared positive path; source protection and fuse coordination must be verified. The carrier has its own existing 1.5 A hold PTC downstream of carrier J4, for logic only. The high-current matrix power never flows through the carrier.

## Input hardware
- TT Electronics PEAMD72-10-B2: 5 V, 9 A continuous max at specified ambient, 45 W. Published load regulation +/-6%, line regulation +/-1%, ripple 100 mV p-p. Manufacturer specifies output derating above 40 C and auto-recovery on overload/short; overload threshold may be 110-150% of rated current (9.9–13.5 A). The adapter is not a precise 9 A current clamp. Verify voltage at the load and fuse/wiring coordination under fault; no live short test by hand.
- GlobTek JACK-L-PC-10A-RA(R) is a 10 A, 50 V DC right-angle through-hole jack, nominal 5.5 x 2.5 mm. J1 sits at the left PCB edge; plug enters perpendicular to the edge. Mount board firmly using the four M3 holes; the left pair is near J1. Do not load the jack or PCB mechanically with the enclosure. Align an accessible opening to the plug and support the PCB. No inlet wires or input screw terminal are needed. Actual mating with TT Electronics adapter is not yet verified: test plug reach, full engagement, retention, contact resistance and temperature. Check plug current rating and no inadvertent 12 V use. The four case tabs are assigned sleeve/ground based on construction and the manufacturer evaluation board; verify with physical sample and manufacturer prior to fab.
- Use the matching safety-approved external adapter and approved grounded IEC C13 cord; do not install mains circuitry in the display. Keep the external adapter ventilated. Mark both adapter and case "5 V ONLY" and segregate all incompatible adapters. Q1 cannot prevent damage if a 12 V center-positive supply is inserted. For unattended lab deployment, prefer mechanically incompatible 5 V-only connector or qualified input overvoltage protection; same-diameter barrel is deliberately prototype-only until misuse hazard is addressed.

## Power budget (estimates, not guaranteed worst case)
| Load | Estimated 5V allowance | W |
|---|---:|---:|
| Matrix 1 | 2.5 A | 12.5 |
| Matrix 2 | 2.5 A | 12.5 |
| Controller + RGB stick | 1.5 A | 7.5 |
| Total | 6.5 A | 32.5 |
| Adapter rated maximum | 9 A | 45 |

A 64x32 RGB matrix can draw much more depending on scan implementation, brightness and image content. The 2.5 A figure is a design allowance, not measured full-white current. Maintain a verified firmware brightness ceiling: initial code uses 24/255. Test full-white at the intended brightness as well as real green/red text and status lamp, with both panels active. If current exceeds the design budget, reduce validated brightness or revise supply/connector/protection before scaling.
Twenty displays at 6.5 A each draw 650 W DC total, plus conversion loss. Have campus lab/facilities review total AC load, startup inrush, existing PCs, and approved circuit/power-strip usage. Do not daisy-chain power strips or distribute 5V centrally down long cables.

## PCB design
- F1 through F4: replaceable MINI blade fuse holders, with separate fuse inserts. Fit insulating cover/service access; de-energize before fuse replacement.
- Q1 DMPH3010LK3-13: P-channel -30 V FET; drain is input after F1, source is protected output, gate pulled toward GND through R1. Datasheet specifies 10 mOhm max at VGS = -4.5 V. At 6.5 A, conduction loss at 10 mOhm is ~0.42 W and drop ~65 mV; at 9 A, ~0.81 W, before hot-resistance increase. The tab/drain connects to a large FUSED_IN copper area spread across both sides with 12 thermal vias. MOSFET has no overvoltage protection or reverse-current blocking when energized. Inrush, operating VGS and temperature are unverified. Verify that output voltage remains adequate at low input/high current; the body diode can conduct briefly on startup.
- J1 footprint is derived from GlobTek Rev E1 p3: center pin 1 at 12 mm from board edge, 1.45 mm round plated hole; sleeve pin 2 at 6 mm with 0.8 x 3.0 mm plated slot; four sleeve/case tabs at x=5.5/10.2 mm and y=+/-4.75 mm use 2.0 x 0.8 mm plated slots; 1.65 mm nonplated guide hole at x=2.75 mm. Confirm actual finished hole sizes and plating with fab and sample. No 3D model included.
- J1 input heat spreading: both sides have a nominal roughly 22 x 44 mm RAW_5V zone before clearances, connected by 28 vias; adjacent GND copper on both sides and additional stitching provide heat spreading/return. Nominal zone geometry is not an effective copper area or thermal guarantee. The GlobTek 10A test with 2oz copper and 22 x 28 mm eval-board area at 55 C logged a 132.8 C center-pin temperature on this type. We must measure actual plug, connector, PCB, nearby parts and enclosure temperatures and meet all supplier/material limits with engineering margin; do not assume 10A continuous is safe in an enclosed display. Use high-temperature FR-4 with verified operating temperature rating (manufacturer specifies at least 130 C for comparable test conditions); Tg alone is not an operating temperature rating.
- 4.5 mm shared 5V_BUS spine, 3 mm branch tracks, short narrow source pad breakout; full bottom ground plane around the isolated FET heat spreader. 2 oz finished copper on each side mandatory. Verify current/temperature rise under actual conditions and manufacturer process rules; DRC is not ampacity testing.
- Terminal blocks are rated 15 A per DigiKey. The shared high-current input is now directly on PCB copper; no common-path inlet lead. Use suitably rated short 18 AWG wires for each panel branch where mating harness rating permits, and existing correctly crimped XH branch to controller. Select actual wires for installation, voltage drop, connector/cable and maximum foreseeable fault current. Use ferrules only where the terminal manufacturer permits; follow strip length and torque specs. Do not connect multiple bare wires under one screw without manufacturer approval.
- TP1 /RAW_5V, before F1; TP2 /5V_BUS, after reverse protection; TP3 GND. Carrier has its nine existing test points.

## Data and control
Controller J3 HUB75 ribbon -> Matrix 1 IN; Matrix 1 OUT -> Matrix 2 IN. Confirm ribbon key orientation and pinout with actual panels. No panel supply through ribbon or controller. J5 status stick, J6 green switch, J7 red switch. See controller schematic and GPIO map. Power off before changing wiring. On the carrier, JP1 installed only for external 5 V operation with USB disconnected; remove JP1 before USB, preferably program the DevKit off carrier. Reverse protection does not prevent output-to-input backfeed from a separately powered module.

## Primary references
- Adapter: https://www.ttelectronics.com/TTElectronics/media/ProductFiles/Datasheet/PEAMD72.pdf
- J1 manufacturer datasheet: https://www.globtek.com/pdf/manual-datasheets/JACK-L-PC-10A-RA%28R%29.pdf
- J1 updated Rev E1 drawing, p3: https://atta.szlcsc.com/upload/public/pdf/source/20240130/756A7BADB4ED3BAC64A4D4B7711269A8.pdf
- J1 thermal design: https://www.globtek.com/en/news/thermal-design-for-high-current-pcb-mount-barrel-jacks
- MOSFET: https://www.diodes.com/datasheet/download/DMPH3010LK3.pdf
- Fuse holder: https://www.keyelco.com/product.cfm/product_id/306
- Matrices: https://www.waveshare.com/rgb-matrix-p2.5-64x32.htm
