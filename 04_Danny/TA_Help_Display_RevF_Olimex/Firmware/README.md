# Replacement target note (Rev F, Dec 19 2026)

Use Olimex **ESP32-S3-DEVKIT-LIPO** with ESP32-S3-WROOM-1-N8R8. Arduino board ESP32S3 Dev Module, Flash size **8MB**, PSRAM **OPI PSRAM (8MB)**, and an 8 MB compatible partition scheme. Existing hardware GPIO numbering is preserved. The Olimex GPIO5 and GPIO6 include voltage-sense networks and GPIO10 is weakly pulled up on the dev board: test matrix colors, all data lines and pixel refresh under full load. Olimex includes two USB-C ports; the removable JP1 power jumper guidance still applies. Firmware has NOT been compiled or electrically validated on this replacement.

# TA Help Display — Phase 1 standalone firmware

Works toward the supplied Rev B controller schematic and GPIO map. This is a prototype, not a production firmware release. Default configuration: one 64×32 panel; station 07; low brightness. Set PANEL_COUNT to 2 once bench tests pass, for a 128×32 display. No Wi-Fi, student login, or nonvolatile assistance request yet. After a reboot, the state resets to ALL GOOD.

## Arduino IDE
1. Install Arduino IDE and the Espressif esp32 board package. Select ESP32S3 Dev Module, then match its flash and PSRAM settings to your actual ESP32-S3-DevKitC-1-N16R8. Select the programming port.
2. Install these libraries in Library Manager:
   - ESP32 HUB75 LED MATRIX PANEL DMA Display
   - Adafruit GFX Library (including dependencies)
   - Adafruit NeoPixel
3. Open TA_Help_Prototype/TA_Help_Prototype.ino; its help_state.h must remain in the same folder.
4. Verify/compile in Arduino IDE. Upload to the development board off the carrier. Serial output: 115200 baud. Disable or adjust USB CDC settings as required for your chosen serial connector. Do not use an externally powered carrier and USB power together without following Rev B JP1 instructions.

## Wiring and power
Use the revised PCB schematic and notes as the authority for pin orientation and power. J3 HUB75 ribbon connects to matrix IN, not OUT. Panel power: direct external regulated 5 V, not through the carrier connector/ribbon or ESP32. All grounds must be common. J5: 5V, DIN, GND for the 8-pixel NeoPixel stick. J6: green switch/GND; J7: red switch/GND. Switches are normally open.

Check polarity and keyed harnesses before power. Use a current-limited regulated 5 V supply for initial testing, with suitable branch protection and wire sizing; verify actual panel current, cable ratings and cooling before scaling. Keep JP1 open for initial carrier inspection. Fit JP1 only with USB disconnected for external-power operation, per the original notes. The carrier has no reverse-polarity protection. Do not connect USB and external supply simultaneously through the jumper.

## Bring-up checklist
- Inspect the carrier without the ESP32 or loads; check 5V, GND and absence of shorts.
- With power off, install the programmed ESP32, verified wiring and jumper as specified in the PCB notes. Confirm the carrier's blanking sequence before connecting a panel (GPIO14 low on reset; GPIO12 high and GPIO13 low before GPIO14 goes high).
- Connect one panel and the status stick with the unit powered off. Bring up using low brightness. Verify green text and green light, red request and red light, and green clears the request. Check red remains on after releasing the button. If both are pressed, red wins.
- Check display colors and row addressing. If colors or placement are wrong, check actual HUB75 pinout, driver chip, panel scan type and library configuration. Do not guess at power connections.
- Measure supply current and voltage at both carrier and panel. Check regulators, buffers, wiring, connectors and enclosure temperatures.
- Power off before adding the second panel. Connect panel 1 OUT to panel 2 IN and provide an independent fused 5 V branch for each. Set PANEL_COUNT to 2, recompile and upload off the carrier. Repeat checks.

## Validation
Portable help-state logic tested on host using:
g++ -std=c++11 -Wall -Wextra -pedantic tests/test_help_state.cpp -o /tmp/ta_help_state_test && /tmp/ta_help_state_test

The Arduino firmware is not yet compiled against the actual ESP32 toolchain or tested on hardware. The panel driver's IC and clock phase may need adjustment depending on the delivered panel.

## References
- Supplied Rev B schematic, GPIO-map.csv and TA Lab Display Notes.
- ESP32 HUB75 DMA library: https://github.com/mrcodetastic/ESP32-HUB75-MatrixPanel-DMA
- Panel: https://www.waveshare.com/rgb-matrix-p2.5-64x32.htm
- NeoPixel library: https://github.com/adafruit/Adafruit_NeoPixel

## Rev D station power
When used with the Rev D station package, feed the carrier and both matrices from the new separate fused 5 V distribution PCB, not the former 12 V adapter/buck arrangement. See Documents/Power_and_Wiring.md and Prototype_Qualification.md. The current firmware brightness remains 24/255 for first bring-up. Verify two-panel load within the qualified current budget before setting PANEL_COUNT = 2.
