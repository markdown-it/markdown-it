import type StateInline from '../rules_inline/state_inline.ts'

/** Finds the end of a link or image label (`[label]`). */
export default function parseLinkLabel (state: StateInline, start: number, disableNested?: boolean): number {
  const cache: Map<number, number> = disableNested
    ? (state.linkLabelEnds ??= new Map())
    : (state.imageLabelEnds ??= new Map())
  const max = state.posMax
  const cached = cache.get(start)
  if (cached !== undefined) return cached < max ? cached : -1

  const oldPos = state.pos
  let labelEnd = -1
  let level = 1
  state.pos = start + 1

  while (state.pos < max) {
    const marker = state.src.charCodeAt(state.pos)
    if (marker === 0x5D /* ] */) {
      level--
      if (level === 0) {
        labelEnd = state.pos
        break
      }
    }

    const prevPos = state.pos
    state.md.inline.skipToken(state)
    if (marker !== 0x5B /* [ */) continue

    if (state.pos !== prevPos + 1) {
      if (disableNested) break
      continue
    }

    // Even for a literal '[', skipToken may have found the matching ']'.
    // Images can reuse a link's match, but a nested link only rules out another link.
    const nestedEnd = cache.get(prevPos)
    if (nestedEnd === -1) break
    const end = nestedEnd ?? state.linkLabelEnds?.get(prevPos)
    if (end !== undefined && end >= 0) state.pos = end
    level++
  }

  state.pos = oldPos
  // A closing bracket may still exist beyond a temporary posMax.
  if (labelEnd >= 0 || max === state.src.length) cache.set(start, labelEnd)
  return labelEnd
}
