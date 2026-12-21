# TA Help Display - Controller Rev F / Power Rev D (Olimex ESP32-S3-DevKit-LiPo)

**PROTOTYPE SOURCE ONLY. NOT PRODUCTION-VERIFIED.**

## Selection
Controller uses Olimex `ESP32-S3-DEVKIT-LIPO` instead of the unavailable Espressif `ESP32-S3-DEVKITC-1-N16R8`. DigiKey P/N `1188-ESP32-S3-DEVKIT-LIPO-ND`. Olimex is an ESP32-S3-WROOM-1-N8R8 with **8 MB flash and 8 MB PSRAM**. As the manufacturer states the 2x22 header pinout is compatible with the DevKitC-1, no pad-coordinate, route, trace-width or hole change is necessary. The existing Samtec sockets and corrected Rev E drills are reused; the source symbols, PCB footprint ID (footprint geometry identical), and F.SilkS device marking are updated.

## Contents
- `Controller_RevF/`: **edited** KiCad 9 controller PCB, schematic, local lib.
- `Power_RevD/`: **unchanged** KiCad 9 power distribution PCB, GlobTek 10 A PCB jack, 2oz copper required.
- `BOM/`: **updated** direct DigiKey BOM with links and 1/20 station import CSV; see `Parts_Outside_DigiKey.csv`.
- `Firmware/`: uncompiled prototype; Arduino target ESP32-S3 with Flash=8MB, PSRAM=OPI 8MB, suitable partition.
- `Validation/`: provisional release review and static change verification; previous DRC is NOT applicable to Rev F.
- `Manufacturing/`: prior power Rev D Gerbers only; **DO NOT use old controller Gerbers**.

## Preconditions to manufacturing
1. Confirm the Olimex board ships with usable 2x22 2.54mm male headers, or separately solder matching straight pin headers. Test insertion using the actual Samtec socket J1/J2. Do not assume factory-pin headers.
2. Program off the carrier first; remove JP1 during USB power. Install no LiPo battery. Both 5V and GPIOs are shared with Olimex on-board circuits. GPIO5/6 are also voltage-sense pins; GPIO10 has an internal-to-board 10k pull-up; GPIO38 onboard LED. Check at full HUB75 clock rate.
3. KiCad 10 -> open controller and power PCB, press B to refill zones, ERC + DRC incl. parity, inspect antenna ground clearance and both USB-C connector clearances. Regenerate the controller Gerbers and inspect plated/nonplated drills.
4. Build and thermally/electrically test ONE station before buying 20. Check barrel plug compatibility and DC load, jack heating, fuses, all pixel colors, antenna Wi-Fi inside chassis.

## Sources
- DigiKey: https://www.digikey.com/en/products/detail/olimex-ltd/ESP32-S3-DEVKIT-LIPO/21662537
- Official Olimex product and schematic: https://www.olimex.com/Products/IoT/ESP32-S3/ESP32-S3-DevKit-Lipo/open-source-hardware
- Olimex GitHub: https://github.com/OLIMEX/ESP32-S3-DevKit-LiPo
