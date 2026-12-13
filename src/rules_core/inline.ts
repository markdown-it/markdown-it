import type StateCore from './state_core.ts'

export default function inline (state: StateCore): void {
  const tokens = state.tokens

  // Repeated references to a long URL or title can produce quadratic output.
  // Like cmark, allow at least 100000 characters across the whole document.
  if (state.env?.references) {
    state.env.referenceBudget = Math.max(100000, state.src.length)
  }

  // Parse inlines
  for (let i = 0, l = tokens.length; i < l; i++) {
    const tok = tokens[i]
    if (tok.type === 'inline') {
      state.md.inline.parse(tok.content, state.md, state.env, tok.children!)
    }
  }
}
