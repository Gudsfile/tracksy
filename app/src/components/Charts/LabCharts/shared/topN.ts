type Entry<K> = { key: K; score: number; order: number }

/**
 * Keeps the `limit` keys with the highest score while scores are updated one
 * at a time. Equal scores rank the first-seen key first, the order a stable
 * sort of a Map by score gives.
 *
 * A growing score costs O(limit). A kept score that decreases triggers a full
 * rescan, so the result stays exact for any sequence of updates.
 */
export class TopN<K> {
    private readonly all = new Map<K, Entry<K>>()
    private top: Entry<K>[] = []

    constructor(private readonly limit: number) {}

    set(key: K, score: number): void {
        let entry = this.all.get(key)
        if (!entry) {
            entry = { key, score, order: this.all.size }
            this.all.set(key, entry)
            this.offer(entry)
            return
        }

        const previous = entry.score
        entry.score = score
        const idx = this.top.indexOf(entry)
        if (idx === -1) this.offer(entry)
        else if (score < previous) this.rebuild()
        else this.bubbleUp(idx)
    }

    get(key: K): number | undefined {
        return this.all.get(key)?.score
    }

    /**
     * Multiplies every score by `factor` (> 0) and recomputes the top, so it
     * stays exact even when rounding makes scores tie: O(keys).
     */
    scale(factor: number): void {
        for (const entry of this.all.values()) entry.score *= factor
        this.rebuild()
    }

    entries(): [K, number][] {
        return this.top.map((e) => [e.key, e.score])
    }

    private offer(entry: Entry<K>): void {
        if (this.top.length < this.limit) {
            this.top.push(entry)
        } else if (
            this.limit > 0 &&
            ranksBefore(entry, this.top[this.top.length - 1])
        ) {
            this.top[this.top.length - 1] = entry
        } else {
            return
        }
        this.bubbleUp(this.top.length - 1)
    }

    private bubbleUp(idx: number): void {
        for (
            let i = idx;
            i > 0 && ranksBefore(this.top[i], this.top[i - 1]);
            i--
        ) {
            ;[this.top[i - 1], this.top[i]] = [this.top[i], this.top[i - 1]]
        }
    }

    private rebuild(): void {
        this.top = []
        for (const entry of this.all.values()) this.offer(entry)
    }
}

function ranksBefore<K>(a: Entry<K>, b: Entry<K>): boolean {
    return a.score > b.score || (a.score === b.score && a.order < b.order)
}
