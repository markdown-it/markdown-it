// Token class

/** @inline */
type TokenNesting = -1 | 0 | 1

/** @inline */
type TokenAttribute = [name: string, value: string | number]

/**
 * Represents one item in the parsed token stream, storing parsed data and
 * providing helpers for managing HTML attributes.
 */
class Token {
  /**
   * Type of the token (string, e.g. "paragraph_open")
   */
  declare type: string

  /**
   * html tag name, e.g. "p"
   */
  declare tag: string

  /** Html attributes. Format: `[ [ name1, value1 ], [ name2, value2 ] ]` */
  declare attrs: TokenAttribute[] | null

  /**
   * Source map info. Format: `[ line_begin, line_end ]`
   */
  declare map: [number, number] | null

  /**
   * Level change (number in {-1, 0, 1} set), where:
   *
   * -  `1` means the tag is opening
   * -  `0` means the tag is self-closing
   * - `-1` means the tag is closing
   */
  declare nesting: TokenNesting

  /**
   * nesting level, the same as `state.level`
   */
  declare level: number

  /**
   * An array of child nodes (inline and img tokens)
   */
  declare children: Token[] | null

  /**
   * In a case of self-closing tag (code, html, fence, etc.),
   * it has contents of this tag.
   */
  declare content: string

  /**
   * '*' or '_' for emphasis, fence string for fence, etc.
   */
  declare markup: string

  /**
   * Additional information:
   *
   * - Info string for "fence" tokens
   * - The value "auto" for autolink "link_open" and "link_close" tokens
   * - The string value of the item marker for ordered-list "list_item_open" tokens
   */
  declare info: string

  /** A place for plugins to store an arbitrary data */
  declare meta: Record<string, unknown> | null

  /**
   * True for block-level tokens, false for inline tokens.
   * Used in renderer to calculate line breaks
   */
  declare block: boolean

  /**
   * If it's true, ignore this element when rendering. Used for tight lists
   * to hide paragraphs.
   */
  declare hidden: boolean

  constructor (type: string, tag: string, nesting: TokenNesting) {
    // Init fields in constructor, because class fields are transpiled to slow
    // defineProperty calls
    this.map = null
    this.level = 0
    this.children = null
    this.content = ''
    this.markup = ''
    this.info = ''
    this.block = false
    this.hidden = false
    this.type = type
    this.tag = tag
    this.attrs = null
    this.nesting = nesting
    this.meta = null
  }

  /**
   * Search attribute index by name.
   */
  attrIndex (name: string): number {
    if (!this.attrs) { return -1 }

    const attrs = this.attrs

    for (let i = 0, len = attrs.length; i < len; i++) {
      if (attrs[i][0] === name) { return i }
    }
    return -1
  }

  /**
   * Add `[ name, value ]` attribute to list. Init attrs if necessary
   */
  attrPush (attrData: TokenAttribute): void {
    if (this.attrs) {
      this.attrs.push(attrData)
    } else {
      this.attrs = [attrData]
    }
  }

  /**
   * Set `name` attribute to `value`. Override old value if exists.
   */
  attrSet (name: string, value: string | number): void {
    const idx = this.attrIndex(name)
    const attrData: TokenAttribute = [name, value]

    if (idx < 0) {
      this.attrPush(attrData)
    } else {
      this.attrs![idx] = attrData
    }
  }

  /**
   * Get the value of attribute `name`, or null if it does not exist.
   */
  attrGet (name: string): string | number | null {
    const idx = this.attrIndex(name)
    let value = null
    if (idx >= 0) {
      value = this.attrs![idx][1]
    }
    return value
  }

  /**
   * Join value to existing attribute via space. Or create new attribute if not
   * exists. Useful to operate with token classes.
   */
  attrJoin (name: string, value: string | number): void {
    const idx = this.attrIndex(name)

    if (idx < 0) {
      this.attrPush([name, value])
    } else {
      this.attrs![idx][1] = `${this.attrs![idx][1]} ${value}`
    }
  }
}

export default Token
