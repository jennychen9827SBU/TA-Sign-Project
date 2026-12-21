#pragma once
#include <stdint.h>

class DebouncedButton {
public:
    static constexpr uint32_t DebounceMs = 35;
    // The input is true when the active-low physical button is pressed.
    bool update(bool pressed, uint32_t now) {
        if (pressed != raw_) {
            raw_ = pressed;
            changedAt_ = now;
        }
        if (stable_ != raw_ && uint32_t(now - changedAt_) >= DebounceMs) {
            stable_ = raw_;
            return stable_; // report only the press edge
        }
        return false;
    }
    bool pressed() const { return stable_; }
private:
    bool raw_ = false;
    bool stable_ = false;
    uint32_t changedAt_ = 0;
};

class HelpState {
public:
    bool update(bool greenPressed, bool redPressed, uint32_t now) {
        const bool greenEdge = green_.update(greenPressed, now);
        const bool redEdge = red_.update(redPressed, now);
        const bool old = needsHelp_;
        // If both buttons are pressed, requesting help wins.
        if (redEdge) {
            needsHelp_ = true;
        } else if (greenEdge && !redPressed && !red_.pressed()) {
            needsHelp_ = false;
        }
        return old != needsHelp_;
    }
    bool needsHelp() const { return needsHelp_; }
private:
    DebouncedButton green_, red_;
    bool needsHelp_ = false;
};
