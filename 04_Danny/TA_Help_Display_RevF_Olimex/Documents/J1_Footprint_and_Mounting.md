# J1 PCB-mounted barrel jack — Rev D
Use GlobTek JACK-L-PC-10A-RA(R), DigiKey 1939-1087-ND, nominal 5.5 mm outer / 2.5 mm center; 10 A rating under qualified design conditions. 50 VDC max rating is NOT the permitted board input. Board input is regulated 5 V ONLY.

Board dimensions 110 x 58 mm. X=0 left edge; plug enters from left. J1 centerline Y=27.5 mm; approx 5.1 mm above top PCB surface per vendor, subject to physical verification. Housing 13 x 10 x 10 mm nominal. Four M3 holes (3.2 mm finished NPTH) centered at (5,11), (106,4), (5,47), (106,54), mm from PCB's upper-left. Mount with insulating spacers and support near J1; accommodate chassis edge, board thickness and plug barrel reach. Chassis CAD not released.
 
| Feature | X, Y (mm) | Drill, mm | Net |
|---|---|---|---|
| Center contact 1 | 12, 27.5 | 1.45 round plated | RAW_5V |
| Sleeve contact 2 | 6, 27.5 | 0.80 wide x 3.00 vertical plated slot | GND |
| Case tabs 2 | 5.5 and 10.2, 22.75 and 32.25 | 2.00 horizontal x 0.80 wide plated slots | GND |
| Guide peg | 2.75, 27.5 | 1.65 round unplated | None |
 
Footprint derived from Rev E1 p3 drawing and manufacturer thermal-board example; center and sleeve polarity mapped as observed in drawing. Nominal drill dimensions and case-tab electrical mapping must be verified by physical sample and supplier before fabrication. Verify that the fab produces plated routed slots to specified finished sizes. A 10A nominal jack alone does not guarantee safe operation; rating depends on actual mating plug, thermal design, copper and environmental conditions. No sample, temperature test, 3D model or chassis CAD verified yet. Retain one prototype qualification gate. 

Sources: manufacturer datasheet https://www.globtek.com/pdf/manual-datasheets/JACK-L-PC-10A-RA%28R%29.pdf ; Rev E1 p3 https://atta.szlcsc.com/upload/public/pdf/source/20240130/756A7BADB4ED3BAC64A4D4B7711269A8.pdf ; thermal guidance https://www.globtek.com/en/news/thermal-design-for-high-current-pcb-mount-barrel-jacks .
