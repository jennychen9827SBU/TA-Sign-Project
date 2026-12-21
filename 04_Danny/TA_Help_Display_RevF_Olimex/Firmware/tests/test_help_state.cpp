#include <cassert>
#include <cstdio>
#include "../TA_Help_Prototype/help_state.h"

int main() {
    HelpState h;
    assert(!h.needsHelp());
    assert(!h.update(false, true, 10));
    assert(!h.update(false, false, 20)); // bounce
    assert(!h.update(false, true, 25));
    assert(!h.update(false, true, 59));
    assert(h.update(false, true, 60));
    assert(h.needsHelp());
    assert(!h.update(false, true, 120)); // holding does not repeat
    assert(!h.update(false, false, 125));
    assert(!h.update(false, false, 160)); // release does not clear
    assert(h.needsHelp());
    assert(!h.update(true, false, 200));
    assert(h.update(true, false, 235));
    assert(!h.needsHelp());

    HelpState simultaneous;
    simultaneous.update(true, true, 0);
    assert(simultaneous.update(true, true, 35));
    assert(simultaneous.needsHelp());
    simultaneous.update(true, false, 40);
    simultaneous.update(true, false, 75);
    assert(simultaneous.needsHelp()); // no new green press
    simultaneous.update(false, false, 100);
    simultaneous.update(false, false, 135);
    simultaneous.update(true, false, 140);
    assert(simultaneous.update(true, false, 175));
    assert(!simultaneous.needsHelp());

    DebouncedButton wrap;
    assert(!wrap.update(true, 0xfffffff0u));
    assert(!wrap.update(true, 0x00000010u));
    assert(wrap.update(true, 0x00000013u));
    puts("PASS: debounce, latching, simultaneous presses, timer rollover");
}
