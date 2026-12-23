export type Verdict = 'ok' | 'slow' | 'very-slow';

/** Watches real frame times and says when the device cannot keep up. */
export class FrameMonitor {
  static readonly WINDOW = 30;
  static readonly SLOW_MS = 40;
  static readonly VERY_SLOW_MS = 90;
  /** Longer than this is a hidden tab or a sleeping phone, not a slow frame. */
  static readonly GAP_MS = 1000;
  private frames: number[] = [];

  get median(): number {
    const s = [...this.frames].sort((a, b) => a - b);
    return s.length ? s[Math.floor(s.length / 2)] : 0;
  }

  sample(dt: number): Verdict {
    if (dt > 0 && dt < FrameMonitor.GAP_MS) { this.frames.push(dt); if (this.frames.length > FrameMonitor.WINDOW) this.frames.shift(); }
    if (this.frames.length < FrameMonitor.WINDOW) return 'ok';
    const m = this.median;
    return m > FrameMonitor.VERY_SLOW_MS ? 'very-slow' : m > FrameMonitor.SLOW_MS ? 'slow' : 'ok';
  }
}
