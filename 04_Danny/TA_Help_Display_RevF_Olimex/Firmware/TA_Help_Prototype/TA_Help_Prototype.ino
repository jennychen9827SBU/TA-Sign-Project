// TA Help Display Rev A | Phase 1: standalone hardware prototype
// Target: ESP32-S3-DevKitC-1-N16R8 v1.1
// Libraries: ESP32 HUB75 LED MATRIX PANEL DMA Display, Adafruit GFX,
//            Adafruit NeoPixel (install from Arduino Library Manager).
#include <Arduino.h>
#include <Adafruit_NeoPixel.h>
#include <ESP32-HUB75-MatrixPanel-I2S-DMA.h>
#include "help_state.h"
#include <cstring>

constexpr int PANEL_WIDTH = 64;
constexpr int PANEL_HEIGHT = 32;
// First test: one panel. Set to 2 after the single panel passes.
constexpr int PANEL_COUNT = 1;
constexpr int DISPLAY_WIDTH = PANEL_WIDTH * PANEL_COUNT;
constexpr uint8_t MATRIX_BRIGHTNESS = 24; // 0..255; intentionally dim
constexpr uint8_t STATUS_BRIGHTNESS = 24;
constexpr uint8_t STATION_NUMBER = 7;

constexpr int PIN_GOOD = 1;
constexpr int PIN_HELP = 2;
constexpr int PIN_RGB = 13;
constexpr int PIN_BUFFER_ENABLE = 14; // active high; hardware default disabled
constexpr int PIN_OE = 12;            // HUB75 active-low output enable

// Map from the supplied Rev A GPIO-map.csv. Last three are LAT, OE, CLK.
HUB75_I2S_CFG::i2s_pins panelPins = {
    4, 5, 6,        // R1, G1, B1
    7, 15, 16,      // R2, G2, B2
    17, 18, 8, 9,   // A, B, C, D
    -1,             // E unused (32-row panel)
    11, PIN_OE, 10  // LAT, OE, CLK
};

Adafruit_NeoPixel statusLight(8, PIN_RGB, NEO_GRB + NEO_KHZ800);
MatrixPanel_I2S_DMA* matrix = nullptr;
HelpState help;
bool matrixReady = false;

void outputAt(int pin, int level) {
    digitalWrite(pin, level);
    pinMode(pin, OUTPUT);
    digitalWrite(pin, level);
}

void centered(const char* label, int y, int size, uint16_t color) {
    const int textWidth = int(strlen(label)) * 6 * size;
    const int x = (DISPLAY_WIDTH - textWidth) / 2;
    matrix->setTextSize(size);
    matrix->setTextColor(color);
    matrix->setCursor(x < 0 ? 0 : x, y);
    matrix->print(label);
}

void renderStatus() {
    const bool requesting = help.needsHelp();
    const uint8_t r = requesting ? 255 : 0;
    const uint8_t g = requesting ? 0 : 255;
    statusLight.fill(statusLight.Color(r, g, 0));
    statusLight.show();

    if (matrixReady) {
        matrix->clearScreen();
        const uint16_t color = matrix->color565(r, g, 0);
        char station[16];
        snprintf(station, sizeof(station), "STATION %02u",
                 unsigned(STATION_NUMBER));
        centered(station, 2, 1, color);
        centered(requesting ? "NEED HELP" : "ALL GOOD",
                 PANEL_COUNT == 2 ? 13 : 19, PANEL_COUNT == 2 ? 2 : 1, color);
    }
    Serial.printf("Station %02u: %s\n", unsigned(STATION_NUMBER),
                  requesting ? "NEED HELP" : "ALL GOOD");
}

void setup() {
    // Keep AHCT buffers disabled while preparing the output pins.
    outputAt(PIN_BUFFER_ENABLE, LOW);
    outputAt(PIN_OE, HIGH); // blank HUB75 panel
    outputAt(PIN_RGB, LOW);
    const int quietPins[] = {4,5,6,7,15,16,17,18,8,9,11,10};
    for (int pin : quietPins) outputAt(pin, LOW);

    Serial.begin(115200);
    pinMode(PIN_GOOD, INPUT_PULLUP);
    pinMode(PIN_HELP, INPUT_PULLUP);
    statusLight.begin();
    statusLight.setBrightness(STATUS_BRIGHTNESS);
    statusLight.clear();

    // Enable the buffers only after OE is high and NeoPixel DIN is low.
    digitalWrite(PIN_BUFFER_ENABLE, HIGH);
    statusLight.show();

    HUB75_I2S_CFG config(PANEL_WIDTH, PANEL_HEIGHT, PANEL_COUNT, panelPins);
    config.i2sspeed = HUB75_I2S_CFG::HZ_10M;
    // Default shift-register driver; if your actual panel has an unusual
    // driver IC, consult its documentation before changing driver/clkphase.
    matrix = new MatrixPanel_I2S_DMA(config);
    if (!matrix || !matrix->begin()) {
        Serial.println("ERROR: HUB75 initialization failed; display disabled.");
        digitalWrite(PIN_BUFFER_ENABLE, LOW);
        // Both the matrix and status stick share this buffer enable.
        // Do not leave an apparently healthy green indicator on failure.
        return;
    }
    matrixReady = true;
    matrix->setBrightness8(MATRIX_BRIGHTNESS);
    matrix->setTextWrap(false);
    renderStatus();
}

void loop() {
    if (!matrixReady) {
        delay(100);
        return;
    }
    if (help.update(digitalRead(PIN_GOOD) == LOW,
                    digitalRead(PIN_HELP) == LOW, millis())) {
        renderStatus();
    }
    delay(5);
}
