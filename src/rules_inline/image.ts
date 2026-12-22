// Process ![image](<src> "title")

import { normalizeReference, isSpace } from '../common/utils.ts'
import type StateInline from './state_inline.ts'

export default function image (state: StateInline, silent: boolean): boolean {
  let code, label, res, ref
  let href = ''
  let title = ''
  let start = state.pos
  let parseReference = true

  if (state.src.charCodeAt(state.pos) !== 0x21/* ! */) { return false }
  if (state.src.charCodeAt(state.pos + 1) !== 0x5B/* [ */) { return false }

  const oldPos = state.pos
  const max = state.posMax
  const labelStart = state.pos + 2
  const labelEnd = state.md.helpers.parseLinkLabel(state, state.pos + 1, false)

  // parser failed to find ']', so it's not a valid link
  if (labelEnd < 0) { return false }

  let pos = labelEnd + 1
  if (pos < max && state.src.charCodeAt(pos) === 0x28/* ( */) {
    //
    // Inline link
    //

    // [link](  <href>  "title"  )
    //        ^^ skipping these spaces
    pos++
    for (; pos < max; pos++) {
      code = state.src.charCodeAt(pos)
      if (!isSpace(code) && code !== 0x0A) { break }
    }

    // [link](  <href>  "title"  )
    //          ^^^^^^ parsing link destination
    start = pos
    res = state.md.helpers.parseLinkDestination(state.src, pos, state.posMax)
    if (res.ok) {
      href = state.md.normalizeLink(res.str)
      if (state.md.validateLink(href)) {
        pos = res.pos
      } else {
        href = ''
      }

      // [link](  <href>  "title"  )
      //                ^^ skipping these spaces
      start = pos
      for (; pos < max; pos++) {
        code = state.src.charCodeAt(pos)
        if (!isSpace(code) && code !== 0x0A) { break }
      }

      // [link](  <href>  "title"  )
      //                  ^^^^^^^ parsing link title
      res = state.md.helpers.parseLinkTitle(state.src, pos, state.posMax)
      if (pos < max && start !== pos && res.ok) {
        title = res.str
        pos = res.pos

        // [link](  <href>  "title"  )
        //                         ^^ skipping these spaces
        for (; pos < max; pos++) {
          code = state.src.charCodeAt(pos)
          if (!isSpace(code) && code !== 0x0A) { break }
        }
      }
    }

    if (pos < max && state.src.charCodeAt(pos) === 0x29/* ) */) {
      pos++
      parseReference = false
    } else {
      // Retry as a reference without consuming anything after the label.
      pos = labelEnd + 1
    }
  }

  if (parseReference) {
    //
    // Link reference
    //
    if (typeof state.env.references === 'undefined') { return false }

    if (pos < max && state.src.charCodeAt(pos) === 0x5B/* [ */) {
      // Scan up to 999 Unicode code points plus the closing bracket.
      let end = pos + 1
      let escaped = false
      for (let length = 0; end < max && length <= 999; length++) {
        code = state.src.charCodeAt(end)
        if (!escaped && code === 0x5B /* [ */) { break }
        if (!escaped && code === 0x5D /* ] */) {
          label = state.src.slice(pos + 1, end)
          pos = end + 1
          break
        }
        escaped = !escaped && code === 0x5C /* \ */
        end++
        if (code >= 0xD800 && code <= 0xDBFF && end < max) {
          const low = state.src.charCodeAt(end)
          if (low >= 0xDC00 && low <= 0xDFFF) { end++ }
        }
      }
    }

    // covers label === '' and label === undefined
    // (collapsed reference link and shortcut reference link respectively)
    if (!label) {
      if (labelEnd - labelStart > 999 * 2) { return false }
      if (labelEnd - labelStart > 999) {
        let length = 0
        for (let i = labelStart; i < labelEnd; i++) {
          if (++length > 999) { return false }
          if (state.src.codePointAt(i)! > 0xFFFF) { i++ }
        }
      }
      label = state.src.slice(labelStart, labelEnd)
    }

    label = normalizeReference(label)
    ref = state.env.references[label]
    if (!ref) {
      state.pos = oldPos
      return false
    }
    href = ref.href
    title = ref.title

    if (state.env.referenceBudget !== undefined) {
      const cost = href.length + (title?.length ?? 0)
      if (cost > state.env.referenceBudget) {
        state.pos = oldPos
        return false
      }
      if (!silent) { state.env.referenceBudget -= cost }
    }
  }

  //
  // We found the end of the link, and know for a fact it's a valid link;
  // so all that's left to do is to call tokenizer.
  //
  if (!silent) {
    const token = state.push('image', 'img', 0)
    const attrs: Array<[string, string]> = [['src', href], ['alt', '']]
    token.attrs = attrs
    token.children = []
    token.content = state.src.slice(labelStart, labelEnd)

    if (labelStart < labelEnd) {
      // Keep the source and skipToken cache, but collect the description's
      // tokens and emphasis pairs separately. push() flushed the pending text.
      const { tokens, tokens_meta, delimiters, _prev_delimiters, level, linkLevel } = state

      state.pos = labelStart
      state.posMax = labelEnd
      state.tokens = token.children
      state.tokens_meta = []
      state.delimiters = []
      state._prev_delimiters = []
      state.level = state.pendingLevel = 0
      state.linkLevel = 0

      state.md.inline.tokenize(state)
      for (const rule of state.md.inline.ruler2.getRules('')) { rule(state) }

      state.tokens = tokens
      state.tokens_meta = tokens_meta
      state.delimiters = delimiters
      state._prev_delimiters = _prev_delimiters
      state.level = state.pendingLevel = level
      state.linkLevel = linkLevel
    }

    if (title) {
      attrs.push(['title', title])
    }
    if (label) {
      const meta: Record<string, unknown> = Object.create(null)
      meta.label = label
      token.meta = meta
    }
  }

  state.pos = pos
  state.posMax = max
  return true
}
