// Parse link label
//
// this function assumes that first character ("[") already matches;
// returns the end of the label
//

export default function parseLinkLabel (state, start, disableNested) {
  const cache = disableNested
    ? state.linkLabelEnds ?? (state.linkLabelEnds = {})
    : state.imageLabelEnds ?? (state.imageLabelEnds = {})
  const max = state.posMax
  const cached = cache[start]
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
    if (cache[prevPos] === -1) break
    const end = cache[prevPos] ?? state.linkLabelEnds?.[prevPos]
    if (end !== undefined && end >= 0) state.pos = end
    level++
  }

  state.pos = oldPos
  // A closing bracket may still exist beyond a temporary posMax.
  if (labelEnd >= 0 || max === state.src.length) cache[start] = labelEnd
  return labelEnd
}
