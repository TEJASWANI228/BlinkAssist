/*
 * BlinkAssist – ESP32 + IR Eye-Blink Sensor (USB Web Serial)
 *
 * Wiring (adjust pins for your board if needed):
 *   IR Sensor OUT  -> GPIO 34 (active LOW when eye closed; flip EYE_CLOSED_LEVEL if needed)
 *   Active Buzzer  -> GPIO 25
 *   OLED SDA / SCL -> GPIO 21 / GPIO 22 (optional SSD1306 128x64 I2C)
 *
 * Serial protocol (115200 baud, newline-terminated):
 *   ESP32 -> Web App:
 *     ONE_LONG   (1 deliberate long blink  -> Yes)
 *     TWO_LONG   (2 deliberate long blinks -> No)
 *     THREE_LONG (3 deliberate long blinks -> Need water)
 *     FOUR_LONG  (4 deliberate long blinks -> Need assistance)
 *     LONG_HOLD  (Continuous eye closure   -> Emergency)
 *
 *   Web App -> ESP32:
 *     ACK                     -> Beep + show "Help is coming" on OLED
 *     RESOLVED                -> Show "Alert resolved" on OLED
 *     CAL:<longMs>,<holdMs>   -> Update calibration thresholds in ms
 */

#include <Wire.h>

// Uncomment these two lines if you have an SSD1306 I2C OLED connected
// and have installed Adafruit SSD1306 + Adafruit GFX libraries.
// #define USE_OLED
#ifdef USE_OLED
  #include <Adafruit_GFX.h>
  #include <Adafruit_SSD1306.h>
  Adafruit_SSD1306 display(128, 64, &Wire, -1);
#endif

// Pins
const int IR_SENSOR_PIN = 34;
const int BUZZER_PIN = 25;
const int EYE_CLOSED_LEVEL = LOW; // Change to HIGH if your IR module outputs HIGH on blink

// Calibration thresholds (can be updated from BlinkAssist Settings via CAL:longMs,holdMs)
unsigned long longBlinkMs = 600;       // Minimum duration for a deliberate long blink
unsigned long emergencyHoldMs = 2500;  // Continuous closure for Emergency
const unsigned long SEQUENCE_GAP_MS = 1100; // Wait after last blink before sending pattern
const unsigned long DEBOUNCE_MS = 40;

// State tracking
bool isEyeClosed = false;
unsigned long eyeClosedStartMs = 0;
unsigned long lastBlinkEndMs = 0;
bool emergencyFiredForHold = false;
int longBlinkCount = 0;

String incomingLine = "";

void showOled(const String& line1, const String& line2 = "") {
#ifdef USE_OLED
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 10);
  display.println("BlinkAssist");
  display.drawLine(0, 22, 127, 22, SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(0, 30);
  display.println(line1);
  if (line2.length() > 0) {
    display.setTextSize(1);
    display.setCursor(0, 52);
    display.println(line2);
  }
  display.display();
#endif
}

void beep(int count, int durationMs = 120, int gapMs = 80) {
  for (int i = 0; i < count; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(durationMs);
    digitalWrite(BUZZER_PIN, LOW);
    if (i < count - 1) delay(gapMs);
  }
}

void sendPattern(const char* pattern, const char* label) {
  Serial.println(pattern);
  showOled(label, pattern);
}

void handleIncomingCommand(const String& cmd) {
  if (cmd == "ACK") {
    showOled("Help is", "coming!");
    beep(2, 140, 100);
  } else if (cmd == "RESOLVED") {
    showOled("Resolved", "Ready...");
    beep(1, 100, 0);
  } else if (cmd.startsWith("CAL:")) {
    int commaIndex = cmd.indexOf(',');
    if (commaIndex > 4) {
      unsigned long newLong = cmd.substring(4, commaIndex).toInt();
      unsigned long newHold = cmd.substring(commaIndex + 1).toInt();
      if (newLong >= 400 && newLong <= 1200) longBlinkMs = newLong;
      if (newHold >= 1800 && newHold <= 5000) emergencyHoldMs = newHold;
      showOled("Calibrated", String(longBlinkMs) + "ms / " + String(emergencyHoldMs) + "ms");
      beep(1, 60, 0);
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(IR_SENSOR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

#ifdef USE_OLED
  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    showOled("Ready", "USB Serial 115200");
  }
#endif

  beep(1, 80, 0);
}

void loop() {
  // 1. Handle commands from BlinkAssist web app
  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      incomingLine.trim();
      if (incomingLine.length() > 0) {
        handleIncomingCommand(incomingLine);
        incomingLine = "";
      }
    } else {
      incomingLine += c;
    }
  }

  // 2. Read IR eye-blink sensor
  unsigned long now = millis();
  bool closedNow = (digitalRead(IR_SENSOR_PIN) == EYE_CLOSED_LEVEL);

  if (closedNow && !isEyeClosed) {
    // Eye just closed
    isEyeClosed = true;
    eyeClosedStartMs = now;
    emergencyFiredForHold = false;
  } else if (closedNow && isEyeClosed) {
    // Check continuous eye closure for Emergency
    unsigned long heldMs = now - eyeClosedStartMs;
    if (!emergencyFiredForHold && heldMs >= emergencyHoldMs) {
      emergencyFiredForHold = true;
      longBlinkCount = 0;
      sendPattern("LONG_HOLD", "EMERGENCY!");
      beep(3, 220, 120);
    }
  } else if (!closedNow && isEyeClosed) {
    // Eye just opened
    isEyeClosed = false;
    unsigned long blinkDuration = now - eyeClosedStartMs;

    if (!emergencyFiredForHold && blinkDuration >= DEBOUNCE_MS) {
      if (blinkDuration >= longBlinkMs) {
        longBlinkCount++;
        lastBlinkEndMs = now;
        beep(1, 50, 0); // Subtle confirmation chirp for each deliberate long blink
      }
      // Natural short blinks (< longBlinkMs) are ignored
    }
  }

  // 3. Emit pattern after gap if we collected deliberate long blinks
  if (!isEyeClosed && longBlinkCount > 0 && (now - lastBlinkEndMs) >= SEQUENCE_GAP_MS) {
    if (longBlinkCount == 1) {
      sendPattern("ONE_LONG", "Yes");
    } else if (longBlinkCount == 2) {
      sendPattern("TWO_LONG", "No");
    } else if (longBlinkCount == 3) {
      sendPattern("THREE_LONG", "Need water");
    } else {
      sendPattern("FOUR_LONG", "Need help");
    }
    longBlinkCount = 0;
  }
}
