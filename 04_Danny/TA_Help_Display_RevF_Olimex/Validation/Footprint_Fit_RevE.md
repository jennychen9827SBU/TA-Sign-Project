# TA Help Display — Rev E footprint adjustments (19 Dec 2026)

## What changed

- **J1 and J2 (controller carrier / ESP32-S3 DevKit sockets)**: 44 finished PTH drills changed from 1.00 mm to **1.04 mm** per Samtec SSW single-row layout; pad copper diameter stays 1.70 mm (nominal annular ring 0.33 mm). 2.54 mm pitch and 22.86 mm row spacing unchanged.
- **J3 (Würth 61201621621 / HUB75 keyed 2×8)**: 16 finished PTH drills changed from 1.00 mm to **1.10 mm** per manufacturer's PCB layout; pad copper 1.70 mm (nominal annular ring 0.30 mm).
- **JP1 (2×1 removable power jumper)**: 2 finished drills changed from 1.00 mm to **1.10 mm** as proposed for assembly tolerance; chosen Würth jumper header's recommended finished hole must be cross-checked before mass ordering.
- **F1 (Littelfuse 1812L150/16DR PTC)**: changed both SMD pads to **1.78 × 3.15 mm**, with **3.45 mm inside-edge gap** (center positions ±2.615 mm); manufacturer land pattern. Silk / courtyard expanded to avoid the pads.
- **TP1** test point moved 0.5 mm left (54.25,61.5 to 53.75,61.5 mm) to keep clearance from expanded F1 courtyard. Its 5V_IN trace remains inside its copper pad.
- Local KiCad footprints added in `Controller_RevE/TA_Extras.pretty` and schematic footprint references updated, so a board refresh from schematic should retain the dimensional corrections.
- Power distribution PCB **Rev D unchanged**, still uses GlobTek JACK-L-PC-10A-RA(R) 10 A through-hole barrel jack.
- Controller board outline **120 × 75 mm** unchanged and all electrical net assignments preserved.

## Verification completed in this environment

- Full board/schematic and local footprint-library parentheses validated; pad counts, dimensions, drills and selected nets checked programmatically.
- New F1 pads geometrically overlap the original connected trace ends. Repositioned TP1 pad covers its existing trace endpoint.
- Files are editable KiCad source, not a claim of full electrical and physical validation.

## Not yet verified: DO THIS BEFORE FABRICATION

**A current KiCad DRC/ERC, zone refill, Gerber/drill regeneration, and Gerber viewer inspection have NOT been completed here; KiCad is not installed.** The old Rev B controller DRC/ERP results in the package are retained separately for historical context only; they do not verify Rev E. We excluded Rev B controller Gerbers to prevent accidental use.

1. Open `Controller_RevE/TA_Lab_Display.kicad_pro` in KiCad 10.
2. In PCB Editor, **press B to refill all zones** (the pre-change cached zone fills were stripped); save.
3. Run **Inspect → Design Rules Checker**, with zone fill and schematic parity. Resolve all errors, unconnected items, footprint mismatch warnings and clearance issues before producing Gerbers. Run schematic ERC.
4. Inspect **F1** pad/silk/mask and **TP1** copper overlap, all J1/J2 holes, HUB75 J3 orientation, JP1 pad fit, and antenna courtyard; confirm actual component seating.
5. Regenerate the controller Gerbers and plated / nonplated drills only after successful checks. Verify all files in a separate Gerber viewer.
6. Use the original Power Rev D Gerber set only after its own review; **2 oz finished copper on EACH side** is required by the current design. Re-test barrel-jack fit, plated routed slots, contact heating and fuse ratings before ordering 20.

## Engineering caution

Solderable dimensions and connectivity aren't proven physical fit. Do NOT manufacture 20 boards without first building one prototype and physically verifying the 10 A barrel jack's mating connector, thermal performance, the DevKit socket seating, and fuse coordination. The power PCB has no 12 V overvoltage protection.

## Datasheets / drawings

- Samtec SSW PCB footprint: https://suddendocs.samtec.com/prints/ssw-s.pdf
- Würth 6120xx21621 box header: https://media.digikey.com/pdf/data%20sheets/wurth%20electronics%20pdfs/box%20header_idc%20conn%20wr-bhd.pdf
- Littelfuse 1812L: https://www.littelfuse.com/assetdocs/resettable-ptcs-1812l-datasheet?assetguid=ca5c80cb-504e-4a8a-8e74-0107520a1717
