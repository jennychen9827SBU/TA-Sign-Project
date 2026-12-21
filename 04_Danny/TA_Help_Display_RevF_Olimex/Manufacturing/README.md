# Manufacturing exports — Rev E controller / Rev D power

**Controller Gerbers are intentionally NOT bundled** because the Rev E footprint modifications require a new copper-zone refill and KiCad DRC/ERC. Open `Controller_RevE` in KiCad, press B, run DRC/ERC with schematic parity, export separate Gerbers and plated/NPTH drills and inspect them before sending to fabrication.

`TA_Power_Distribution_RevD_Gerbers.zip` is the **unchanged Rev D** source export. It was made before this footprint-fit edit; the power PCB was not changed. Verify it in a Gerber viewer and independently review plated slots and 2 oz copper before ordering.

Never upload both PCB designs' Gerbers as one board. Do not make 20 production copies until one prototype is tested.
