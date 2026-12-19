// Process html tags

import { HTML_OPEN_CLOSE_TAG_RE } from '../common/html_re.ts'
import type StateInline from './state_inline.ts'

function isLinkOpen (str: string) {
  return /^<a[>\s]/i.test(str)
}
function isLinkClose (str: string) {
  return /^<\/a\s*>/i.test(str)
}

function isLetter (ch: number) {
  /* eslint no-bitwise:0 */
  const lc = ch | 0x20 // to lower case
  return (lc >= 0x61/* a */) && (lc <= 0x7a/* z */)
}

// Comment, processing instruction, declaration or CDATA: fixed opener,
// then everything up to the first terminator. Returns end position or -1.
// On a miss, cache the last occurrence of that terminator in the prefix.
// Link label lookahead can rewind the parser to an earlier opener.
function scanSpecial (state: StateInline, pos: number): number {
  const src = state.src

  if (src.startsWith('<!--', pos)) {
    const start = pos + 4
    if (src.startsWith('>', start)) { return start + 1 }
    if (src.startsWith('->', start)) { return start + 2 }
    if (start > state.htmlCommentEnd) { return -1 }

    const end = src.indexOf('-->', start)
    if (end >= 0) { return end + 3 }
    state.htmlCommentEnd = src.lastIndexOf('-->', start - 1)
  } else if (src.startsWith('<![CDATA[', pos)) {
    const start = pos + 9
    if (start > state.htmlCdataEnd) { return -1 }

    const end = src.indexOf(']]>', start)
    if (end >= 0) { return end + 3 }
    state.htmlCdataEnd = src.lastIndexOf(']]>', start - 1)
  } else if (src.charCodeAt(pos + 1) === 0x3F/* ? */) {
    const start = pos + 2
    if (start > state.htmlPiEnd) { return -1 }

    const end = src.indexOf('?>', start)
    if (end >= 0) { return end + 2 }
    state.htmlPiEnd = src.lastIndexOf('?>', start - 1)
  } else if (isLetter(src.charCodeAt(pos + 2))) {
    const start = pos + 3
    if (start > state.htmlDeclarationEnd) { return -1 }

    const end = src.indexOf('>', start)
    if (end >= 0) { return end + 1 }
    state.htmlDeclarationEnd = src.lastIndexOf('>', start - 1)
  }
  return -1
}

export default function html_inline (state: StateInline, silent: boolean): boolean {
  if (!state.md.options.html) { return false }

  // Check start
  const max = state.posMax
  const pos = state.pos
  if (state.src.charCodeAt(pos) !== 0x3C/* < */ ||
      pos + 2 >= max) {
    return false
  }

  let end: number
  const ch = state.src.charCodeAt(pos + 1)

  if (ch === 0x21/* ! */ || ch === 0x3F/* ? */) {
    end = scanSpecial(state, pos)
  } else if (ch === 0x2F/* / */ || isLetter(ch)) {
    const match = state.src.slice(pos).match(HTML_OPEN_CLOSE_TAG_RE)
    end = match ? pos + match[0].length : -1
  } else {
    return false
  }

  if (end < 0) { return false }

  if (!silent) {
    const token = state.push('html_inline', '', 0)
    token.content = state.src.slice(pos, end)

    if (isLinkOpen(token.content)) state.linkLevel++
    if (isLinkClose(token.content)) state.linkLevel--
  }
  state.pos = end
  return true
}
