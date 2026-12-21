# Engineering brief for design review

**Proposed design only.** Deliver one bench station under $100 including shipping and tax. Use station IDs only. Keep a full name display, sign-in and a monitor mount for a separate phase.

## Signal path

Two momentary buttons → AVR128DB48 Curiosity Nano → UART radio → Zigbee router → coordinator → USB serial → PC queue. The PC sends authoritative status back through the same network. The AVR controls three LED channels through a switching board. The first indicator contains green and red, the second is blue.

| State | First indicator | Second | Allowed action |
| --- | --- | --- | --- |
| Ready | Green | Off | HELP creates a request |
| Waiting | Red | Off | CLEAR cancels, TA Start begins a visit |
| With TA | Off | Blue | Assigned TA finishes or finishes and requeues |
| Link unavailable | Flash red | Off | Show connection fault, preserve any open request, ask TA directly |

## Proposed message rules

- Give each physical event a unique ID that survives retries and reboots. Example: 07-0042. Store pending events until acknowledged. The PC acknowledges duplicate deliveries without creating another ticket.
- Timestamp the first accepted request on the PC. Keep at most one open ticket per station. Order by arrival time with a sequence number for ties.
- Start only the oldest waiting ticket. Record the TA and start time together. Reject conflicting claims. One TA may hold one active visit.
- Wait = start minus request. Visit = finish minus start. Remind the TA after five minutes only if others are waiting. Follow-up creates a new ticket at the end. Urgent safety concerns go directly to staff.
- Save changes before acknowledging. After reconnect, reconcile state with the PC. Test PC restart and lost replies separately.

## Requested engineering deliverables

1. Reviewed AVR schematic, PCB layout, local KiCad libraries, connector drawings and updated BOM.
2. Bench wiring diagram with voltage domains, channel currents and radio adapters.
3. Buildable AVR source, radio configuration instructions and PC queue integration.
4. Dated electrical checks, test results, known issues and a reproducible setup guide.

## Price and interface references

[Curiosity Nano](https://www.digikey.com/en/products/detail/microchip-technology/EV35L43A/13174972) · [E18 radio](https://www.robotshop.com/products/ebyte-e18-ms1-pcb-ebyte-zigbee-rf-module-cc2530-smart-home-antomation-network-oem-e18-ms1-pcb-iot-solution) · [E18 manual](https://www.ebyte.com/Uploadfiles/Files/2020-5-21/2020521939247361.pdf) · [Mosfetti switch board](https://www.adafruit.com/product/5757)

Check the exact firmware supplied by the seller before buying. The switch board requires appropriate LED current limiting. No AVR pin assignments have been validated.
