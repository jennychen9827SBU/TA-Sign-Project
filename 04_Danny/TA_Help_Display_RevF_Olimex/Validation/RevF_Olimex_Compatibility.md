# Rev F change and verification record

Replaced Espressif ESP32-S3-DevKitC-1-N16R8 with **Olimex ESP32-S3-DEVKIT-LIPO**, DigiKey `1188-ESP32-S3-DEVKIT-LIPO-ND`, indexed 269+ in-stock at last search (2026-12-19).

**Manufacturer expressly states the two 22-pin headers are pin-compatible** with Espressif ESP32-S3-DevKitC-1. Therefore 44 J1/J2 pad coords, drill diameters, existing tracks and net assignments were preserved. The local footprint was copied and renamed to identify the selected board; geometry unchanged. Labels and schematics updated. Memory changes 16 MB flash -> 8 MB flash; 8 MB PSRAM remains.

**Olimex-specific caveats:** GPIO5 has 5 V power sensing resistor divider; GPIO6 has battery-voltage sensing divider; GPIO10 may be pulled up via 10 k resistor; GPIO38 onboard LED. Our controller uses GPIO5 and GPIO6 as HUB75 digital outputs; test eye edges / loading on actual board. No LiPo battery is needed or intended. Olimex may not arrive with soldered male pins: check order hardware. Never power from USB and external 5V with JP1 installed.

**Checks completed**: exact one-to-one source text change counts, unchanged board copper segments, pad coordinates and board outline, replacement module/link in import lists, netlist names unchanged. **NOT completed**: current KiCad DRC/ERC, zone refills, new Gerber generation, physical pin-fit, thermal operation, production sign-off. The power Rev D Gerbers bundled are from a separate earlier revision and require independent review.

Sources:
https://www.digikey.com/en/products/detail/olimex-ltd/ESP32-S3-DEVKIT-LIPO/21662537
https://www.olimex.com/Products/IoT/ESP32-S3/ESP32-S3-DevKit-Lipo/open-source-hardware
https://manuals.plus/m/81204b555c444fe443224e8c83bdd26876551539816c258a7e92cb9f51df05c4_optim.pdf
