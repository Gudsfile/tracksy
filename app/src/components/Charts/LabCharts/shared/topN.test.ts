import { describe, expect, it } from 'vitest'
import { TopN } from './topN'

// Reference: what the race charts did before, a stable sort of every entity
// (Map insertion order) by score descending, then the first `limit`.
function referenceTop(scores: Map<string, number>, limit: number) {
    return Array.from(scores.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
}

describe('TopN', () => {
    it('returns every key, highest score first, when there are fewer than limit', () => {
        const top = new TopN<string>(3)
        top.set('a', 1)
        top.set('b', 3)
        expect(top.entries()).toEqual([
            ['b', 3],
            ['a', 1],
        ])
    })

    it('keeps only the limit highest scores', () => {
        const top = new TopN<string>(2)
        top.set('a', 1)
        top.set('b', 5)
        top.set('c', 3)
        top.set('d', 2)
        expect(top.entries()).toEqual([
            ['b', 5],
            ['c', 3],
        ])
    })

    it('ranks equal scores by first-seen key first', () => {
        const top = new TopN<string>(3)
        top.set('a', 1)
        top.set('b', 5)
        top.set('a', 5)
        expect(top.entries()).toEqual([
            ['a', 5],
            ['b', 5],
        ])
    })

    it('does not let a later key in on a tie with the last kept score', () => {
        const top = new TopN<string>(2)
        top.set('a', 4)
        top.set('b', 2)
        top.set('c', 2)
        expect(top.entries()).toEqual([
            ['a', 4],
            ['b', 2],
        ])
    })

    it('lets an earlier key in on a tie with the last kept score', () => {
        const top = new TopN<string>(2)
        top.set('a', 1)
        top.set('b', 4)
        top.set('c', 2)
        top.set('a', 2)
        expect(top.entries()).toEqual([
            ['b', 4],
            ['a', 2],
        ])
    })

    it('re-ranks a kept key when its score grows', () => {
        const top = new TopN<string>(3)
        top.set('a', 3)
        top.set('b', 2)
        top.set('c', 1)
        top.set('c', 4)
        expect(top.entries()).toEqual([
            ['c', 4],
            ['a', 3],
            ['b', 2],
        ])
    })

    it('promotes the best dropped key when a kept score decreases', () => {
        const top = new TopN<string>(2)
        top.set('a', 5)
        top.set('b', 4)
        top.set('c', 3)
        top.set('a', 1)
        expect(top.entries()).toEqual([
            ['b', 4],
            ['c', 3],
        ])
    })

    it('returns a copy that later updates do not change', () => {
        const top = new TopN<string>(2)
        top.set('a', 1)
        const snapshot = top.entries()
        top.set('b', 2)
        expect(snapshot).toEqual([['a', 1]])
    })

    it('matches a full stable sort on random updates with many ties', () => {
        let seed = 7
        const random = () => {
            seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648
            return seed / 2_147_483_648
        }
        const limit = 10
        const top = new TopN<string>(limit)
        const scores = new Map<string, number>()
        for (let i = 0; i < 5_000; i++) {
            const key = `k${Math.floor(random() * 200)}`
            const current = scores.get(key) ?? 0
            // Mostly growing scores, sometimes a decrease, small values for ties.
            const score =
                random() < 0.05
                    ? Math.max(0, current - 3)
                    : current + Math.floor(random() * 2)
            scores.set(key, score)
            top.set(key, score)
            expect(top.entries()).toEqual(referenceTop(scores, limit))
        }
    })
})
