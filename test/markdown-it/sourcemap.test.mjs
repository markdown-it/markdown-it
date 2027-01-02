import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import markdownit from '../../src/index.ts'

function mapsByType (src) {
  const md = markdownit()
  const result = {}

  for (const token of md.parse(src, {})) {
    if (!token.map) { continue }
    if (!result[token.type]) result[token.type] = []
    result[token.type].push(token.map)
  }

  return result
}

describe('block source maps', function () {
  it('Should not include trailing blank lines after a list, #374', function () {
    assert.deepEqual(mapsByType('- aaa\n\nbbb\n'), {
      bullet_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[0, 1], [2, 3]],
      inline: [[0, 1], [2, 3]]
    })

    assert.deepEqual(mapsByType('1. aaa\n\nbbb\n'), {
      ordered_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[0, 1], [2, 3]],
      inline: [[0, 1], [2, 3]]
    })

    assert.deepEqual(mapsByType('- aaa\n\n'), {
      bullet_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[0, 1]],
      inline: [[0, 1]]
    })
  })

  it('Should keep blank lines between list items out of item maps', function () {
    assert.deepEqual(mapsByType('- aaa\n\n- bbb\n'), {
      bullet_list_open: [[0, 3]],
      list_item_open: [[0, 1], [2, 3]],
      paragraph_open: [[0, 1], [2, 3]],
      inline: [[0, 1], [2, 3]]
    })

    assert.deepEqual(mapsByType('- aaa\n-\n\nbbb\n'), {
      bullet_list_open: [[0, 2]],
      list_item_open: [[0, 1], [1, 2]],
      paragraph_open: [[0, 1], [3, 4]],
      inline: [[0, 1], [3, 4]]
    })

    assert.deepEqual(mapsByType('-\n\nbbb\n'), {
      bullet_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[2, 3]],
      inline: [[2, 3]]
    })
  })

  it('Should report nested list maps without trailing blank lines', function () {
    assert.deepEqual(mapsByType('- aaa\n  - bbb\n\nccc\n'), {
      bullet_list_open: [[0, 2], [1, 2]],
      list_item_open: [[0, 2], [1, 2]],
      paragraph_open: [[0, 1], [1, 2], [3, 4]],
      inline: [[0, 1], [1, 2], [3, 4]]
    })

    assert.deepEqual(mapsByType('- aaa\n  - bbb\n\n  - ccc\n\n'), {
      bullet_list_open: [[0, 4], [1, 4]],
      list_item_open: [[0, 4], [1, 2], [3, 4]],
      paragraph_open: [[0, 1], [1, 2], [3, 4]],
      inline: [[0, 1], [1, 2], [3, 4]]
    })
  })

  it('Should keep blank lines inside list items', function () {
    assert.deepEqual(mapsByType('- aaa\n\n  bbb\n\nccc\n'), {
      bullet_list_open: [[0, 3]],
      list_item_open: [[0, 3]],
      paragraph_open: [[0, 1], [2, 3], [4, 5]],
      inline: [[0, 1], [2, 3], [4, 5]]
    })
  })

  it('Should not include trailing blank lines after other block types', function () {
    assert.deepEqual(mapsByType('- aaa\n\n# h\n'), {
      bullet_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[0, 1]],
      inline: [[0, 1], [2, 3]],
      heading_open: [[2, 3]]
    })

    assert.deepEqual(mapsByType('- aaa\n\n```\ncode\n```\n'), {
      bullet_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[0, 1]],
      inline: [[0, 1]],
      fence: [[2, 5]]
    })

    assert.deepEqual(mapsByType('- aaa\n\n| a | b |\n| - | - |\n| 1 | 2 |\n'), {
      bullet_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[0, 1]],
      inline: [[0, 1]],
      table_open: [[2, 5]],
      thead_open: [[2, 3]],
      tr_open: [[2, 3], [4, 5]],
      tbody_open: [[4, 5]]
    })
  })

  it('Should not include trailing blank lines inside blockquotes', function () {
    assert.deepEqual(mapsByType('> aaa\n>\nbbb\n'), {
      blockquote_open: [[0, 1]],
      paragraph_open: [[0, 1], [2, 3]],
      inline: [[0, 1], [2, 3]]
    })

    assert.deepEqual(mapsByType('> aaa\n>\n> bbb\n'), {
      blockquote_open: [[0, 3]],
      paragraph_open: [[0, 1], [2, 3]],
      inline: [[0, 1], [2, 3]]
    })

    assert.deepEqual(mapsByType('> - aaa\n>\n> bbb\n'), {
      blockquote_open: [[0, 3]],
      bullet_list_open: [[0, 1]],
      list_item_open: [[0, 1]],
      paragraph_open: [[0, 1], [2, 3]],
      inline: [[0, 1], [2, 3]]
    })
  })
})
