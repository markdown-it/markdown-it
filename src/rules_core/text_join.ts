// Join raw text tokens with the rest of the text
//
// This is set as a separate rule to provide an opportunity for plugins
// to run text replacements after text join, but before escape join.
//
// For example, `\:)` shouldn't be replaced with an emoji.
//

import type StateCore from './state_core.ts'
import type Token from '../token.ts'

function join_alt (tokens: Token[]): void {
  let curr, last
  const max = tokens.length

  for (curr = 0; curr < max; curr++) {
    if (tokens[curr].type === 'text_special') tokens[curr].type = 'text'

    // A nested image keeps its own alt tree. Join that too, or escaped
    // characters and entities inside it never become text.
    const children = tokens[curr].children
    if (children && children.length) join_alt(children)
  }

  for (curr = last = 0; curr < max; curr++) {
    if (tokens[curr].type === 'text' &&
        curr + 1 < max &&
        tokens[curr + 1].type === 'text') {
      tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content
    } else {
      if (curr !== last) { tokens[last] = tokens[curr] }

      last++
    }
  }

  if (curr !== last) tokens.length = last
}

export default function text_join (state: StateCore): void {
  let curr, last
  const blockTokens = state.tokens
  const l = blockTokens.length

  for (let j = 0; j < l; j++) {
    if (blockTokens[j].type !== 'inline') continue

    const tokens = blockTokens[j].children!
    const max = tokens.length

    for (curr = 0; curr < max; curr++) {
      if (tokens[curr].type === 'text_special') tokens[curr].type = 'text'

      // image `alt` is parsed into its own token tree
      if (tokens[curr].children) join_alt(tokens[curr].children!)
    }

    for (curr = last = 0; curr < max; curr++) {
      if (tokens[curr].type === 'text' &&
          curr + 1 < max &&
          tokens[curr + 1].type === 'text') {
        // collapse two adjacent text nodes
        tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content
      } else {
        if (curr !== last) { tokens[last] = tokens[curr] }

        last++
      }
    }

    if (curr !== last) tokens.length = last
  }
}
