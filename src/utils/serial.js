/**
 * Lightweight Web Serial API helper for connecting to the ESP32 over USB.
 * Supported in Chrome and Edge on desktop.
 *
 * Incoming lines from ESP32 (newline-terminated, 115200 baud):
 *   ONE_LONG | TWO_LONG | THREE_LONG | FOUR_LONG | LONG_HOLD
 *
 * Outgoing commands sent to ESP32:
 *   ACK\n                    -> Show "Help is coming" + short beep
 *   RESOLVED\n               -> Clear emergency alert on OLED
 *   CAL:<longMs>,<holdMs>\n  -> Update blink calibration thresholds
 */
export function isWebSerialSupported() {
  return typeof navigator !== 'undefined' && 'serial' in navigator;
}

export class Esp32SerialClient {
  constructor() {
    this.port = null;
    this.reader = null;
    this.writer = null;
    this.readableStreamClosed = null;
    this.writableStreamClosed = null;
    this.isReading = false;
  }

  async connect({ onLine, onDisconnect, baudRate = 115200 }) {
    if (!isWebSerialSupported()) {
      throw new Error(
        'Web Serial API is not supported in this browser. Please use Chrome or Edge on a laptop.'
      );
    }

    this.port = await navigator.serial.requestPort();
    await this.port.open({ baudRate });

    // Outgoing writer
    const encoder = new TextEncoderStream();
    this.writableStreamClosed = encoder.readable.pipeTo(this.port.writable);
    this.writer = encoder.writable.getWriter();

    // Incoming line-buffered reader
    const decoder = new TextDecoderStream();
    this.readableStreamClosed = this.port.readable.pipeTo(decoder.writable);
    this.reader = decoder.readable.getReader();
    this.isReading = true;

    let buffer = '';
    const readLoop = async () => {
      try {
        while (this.isReading) {
          const { value, done } = await this.reader.read();
          if (done) break;
          if (!value) continue;

          buffer += value;
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (line && onLine) {
              onLine(line);
            }
          }
        }
      } catch {
        // Port disconnected or read aborted
      } finally {
        this.isReading = false;
        if (onDisconnect) onDisconnect();
      }
    };

    readLoop();
  }

  async sendLine(line) {
    if (!this.writer) return false;
    try {
      await this.writer.write(`${line}\n`);
      return true;
    } catch {
      return false;
    }
  }

  async disconnect() {
    this.isReading = false;

    try {
      if (this.reader) {
        await this.reader.cancel();
      }
    } catch {
      // ignore
    }
    try {
      if (this.readableStreamClosed) {
        await this.readableStreamClosed.catch(() => {});
      }
    } catch {
      // ignore
    }

    try {
      if (this.writer) {
        await this.writer.close();
      }
    } catch {
      // ignore
    }
    try {
      if (this.writableStreamClosed) {
        await this.writableStreamClosed.catch(() => {});
      }
    } catch {
      // ignore
    }

    try {
      if (this.port) {
        await this.port.close();
      }
    } catch {
      // ignore
    }

    this.reader = null;
    this.writer = null;
    this.readableStreamClosed = null;
    this.writableStreamClosed = null;
    this.port = null;
  }
}
