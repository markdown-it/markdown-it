// lheading (---, ===)

import { asciiTrim } from '../common/utils.ts'
import type StateBlock from './state_block.ts'

function getSetextMarkerCode (state: StateBlock, line: number) {
  if (state.sCount[line] < state.blkIndent) { return 0 }

  const pos = state.bMarks[line] + state.tShift[line]
  const marker = state.src.charCodeAt(pos)
  if (marker !== 0x2D/* - */ && marker !== 0x3D/* = */) { return 0 }

  const end = state.skipSpaces(state.skipChars(pos, marker))
  return end >= state.eMarks[line] ? marker : 0
}

export default function lheading (state: StateBlock, startLine: number, endLine: number, silent: boolean): boolean {
  // A setext underline can interrupt a multi-line reference definition.
  if (silent) { return getSetextMarkerCode(state, startLine) !== 0 }

  // if it's indented more than 3 spaces, it should be a code block
  if (state.sCount[startLine] - state.blkIndent >= 4 && !state.afterReference) { return false }

  const terminatorRules = state.md.block.ruler.getRules('paragraph')
  const oldParentType = state.parentType
  state.parentType = 'paragraph' // use paragraph to match terminatorRules

  // jump line-by-line until empty one or EOF
  let marker = 0
  let nextLine = startLine + 1

  for (; nextLine < endLine && !state.isEmpty(nextLine); nextLine++) {
    // this would be a code block normally, but after paragraph
    // it's considered a lazy continuation regardless of what's there
    if (state.sCount[nextLine] - state.blkIndent > 3) { continue }

    marker = getSetextMarkerCode(state, nextLine)
    if (marker) { break }

    // quirk for blockquotes, this line should already be checked by that rule
    if (state.sCount[nextLine] < 0) { continue }

    // Some tags can terminate paragraph without empty line.
    let terminate = false
    for (let i = 0, l = terminatorRules.length; i < l; i++) {
      if (terminatorRules[i](state, nextLine, endLine, true)) {
        terminate = true
        break
      }
    }
    if (terminate) { break }
  }

  if (!marker) {
    // Didn't find valid underline
    state.parentType = oldParentType
    return false
  }

  const level = marker === 0x3D/* = */ ? 1 : 2
  const content = asciiTrim(state.getLines(startLine, nextLine, state.blkIndent, false))

  state.line = nextLine + 1

  const token_o = state.push('heading_open', `h${level}`, 1)
  token_o.markup = String.fromCharCode(marker)
  token_o.map = [startLine, state.line]

  const token_i = state.push('inline', '', 0)
  token_i.content = content
  token_i.map = [startLine, state.line - 1]
  token_i.children = []

  const token_c = state.push('heading_close', `h${level}`, -1)
  token_c.markup = token_o.markup

  state.parentType = oldParentType

  return true
}
