import type StateInline from '../rules_inline/state_inline.ts'

// CommonMark limits a link label to 999 Unicode code points.
const MAX_LABEL_LENGTH = 999

function countCodePoints (str: string): number {
  let length = str.length

  for (let i = 0; i < str.length - 1; i++) {
    const high = str.charCodeAt(i)
    if (high < 0xD800 || high > 0xDBFF) continue

    const low = str.charCodeAt(i + 1)
    if (low >= 0xDC00 && low <= 0xDFFF) {
      length--
      i++
    }
  }

  return length
}

// A reference label may be empty (`[]`, the collapsed form). An unescaped
// `[`, or more than 999 code points, means these brackets are not a label.
export function isReferenceLabel (raw: string): boolean {
  if (raw.length > MAX_LABEL_LENGTH && countCodePoints(raw) > MAX_LABEL_LENGTH) return false

  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i)
    if (code === 0x5C /* \ */ && i + 1 < raw.length) {
      i++
      continue
    }
    if (code === 0x5B /* [ */) return false
  }

  return true
}

/** Finds the end of a link or image label (`[label]`). */
export default function parseLinkLabel (state: StateInline, start: number, disableNested?: boolean): number {
  let level, found, marker, prevPos

  const max = state.posMax
  const oldPos = state.pos

  state.pos = start + 1
  level = 1

  while (state.pos < max) {
    marker = state.src.charCodeAt(state.pos)
    if (marker === 0x5D /* ] */) {
      level--
      if (level === 0) {
        found = true
        break
      }
    }

    prevPos = state.pos
    state.md.inline.skipToken(state)
    if (marker === 0x5B /* [ */) {
      if (prevPos === state.pos - 1) {
        // increase level if we find text `[`, which is not a part of any token
        level++
      } else if (disableNested) {
        state.pos = oldPos
        return -1
      }
    }
  }

  let labelEnd = -1

  if (found) {
    labelEnd = state.pos
  }

  // restore old state
  state.pos = oldPos

  return labelEnd
}
