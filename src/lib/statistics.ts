/** Minimum, maximum and arithmetic mean over one upload interval. */
export interface Stats {
    min: number;
    max: number;
    avg: number;
    count: number;
}

/**
 * Collects min/max/mean of the values seen between two uploads. Keeps only running sums,
 * so memory use does not grow with the number of state changes.
 */
export class StatsCollector {
    private readonly windows = new Map<string, { min: number; max: number; sum: number; count: number }>();

    /**
     * Adds a valid value.
     *
     * @param key measurement key
     * @param value value in API units
     */
    add(key: string, value: number): void {
        const w = this.windows.get(key);
        if (!w) {
            this.windows.set(key, { min: value, max: value, sum: value, count: 1 });
            return;
        }
        w.min = Math.min(w.min, value);
        w.max = Math.max(w.max, value);
        w.sum += value;
        w.count++;
    }

    /**
     * Returns the statistics of a key, or null with fewer than two values: one value is
     * just the current reading and adds nothing to the transmitted measurement.
     *
     * @param key measurement key
     */
    get(key: string): Stats | null {
        const w = this.windows.get(key);
        if (!w || w.count < 2) {
            return null;
        }
        return { min: w.min, max: w.max, avg: w.sum / w.count, count: w.count };
    }

    /** Starts a new interval. */
    reset(): void {
        this.windows.clear();
    }
}
