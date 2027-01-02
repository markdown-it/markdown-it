import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as utils from '../../src/common/utils.ts'

describe('Utils', function () {
  it('fromCodePoint', function () {
    const fromCodePoint = utils.fromCodePoint

    assert.strictEqual(fromCodePoint(0x20), ' ')
    assert.strictEqual(fromCodePoint(0x1F601), '😁')
  })

  it('isValidEntityCode', function () {
    const isValidEntityCode = utils.isValidEntityCode

    assert.strictEqual(isValidEntityCode(0x20), true)
    assert.strictEqual(isValidEntityCode(0xD800), false)
    assert.strictEqual(isValidEntityCode(0xFDD0), false)
    assert.strictEqual(isValidEntityCode(0x1FFFF), false)
    assert.strictEqual(isValidEntityCode(0x1FFFE), false)
    assert.strictEqual(isValidEntityCode(0x00), false)
    assert.strictEqual(isValidEntityCode(0x0B), false)
    assert.strictEqual(isValidEntityCode(0x0E), false)
    assert.strictEqual(isValidEntityCode(0x7F), false)
  })

  /* it('replaceEntities', function () {
    var replaceEntities = utils.replaceEntities;

    assert.strictEqual(replaceEntities('&amp;'), '&');
    assert.strictEqual(replaceEntities('&#32;'), ' ');
    assert.strictEqual(replaceEntities('&#x20;'), ' ');
    assert.strictEqual(replaceEntities('&amp;&amp;'), '&&');

    assert.strictEqual(replaceEntities('&am;'), '&am;');
    assert.strictEqual(replaceEntities('&#00;'), '&#00;');
  }); */

  it('escapeRE', function () {
    const escapeRE = utils.escapeRE

    assert.strictEqual(escapeRE(' .?*+^$[]\\(){}|-'), ' \\.\\?\\*\\+\\^\\$\\[\\]\\\\\\(\\)\\{\\}\\|\\-')
  })

  it('isWhiteSpace', function () {
    const isWhiteSpace = utils.isWhiteSpace

    assert.strictEqual(isWhiteSpace(0x2000), true)
    assert.strictEqual(isWhiteSpace(0x09), true)

    assert.strictEqual(isWhiteSpace(0x30), false)
  })

  it('isMdAsciiPunct', function () {
    const isMdAsciiPunct = utils.isMdAsciiPunct

    assert.strictEqual(isMdAsciiPunct(0x30), false)

    '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'.split('').forEach(function (ch) {
      assert.strictEqual(isMdAsciiPunct(ch.charCodeAt(0)), true)
    })
  })

  it('isPunctCharCode', function () {
    assert.strictEqual(utils.isPunctCharCode(0x2014), true)
    assert.strictEqual(utils.isPunctCharCode(0x61), false)

    assert.strictEqual(utils.isPunctCharCode(0x2014), utils.isPunctChar('\u2014'))
  })

  it('unescapeMd', function () {
    const unescapeMd = utils.unescapeMd

    assert.strictEqual(unescapeMd('\\foo'), '\\foo')
    assert.strictEqual(unescapeMd('foo'), 'foo')

    '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'.split('').forEach(function (ch) {
      assert.strictEqual(unescapeMd('\\' + ch), ch)
    })
  })

  it('unescapeAll', function () {
    const unescapeAll = utils.unescapeAll

    // valid decimal (1-7 digits) and hex (1-6 digits) numeric references
    assert.strictEqual(unescapeAll('&#35;'), '#')
    assert.strictEqual(unescapeAll('&#0000035;'), '#')
    assert.strictEqual(unescapeAll('&#x23;'), '#')
    assert.strictEqual(unescapeAll('&#X000023;'), '#')

    // invalid code points map to U+FFFD
    assert.strictEqual(unescapeAll('&#0;'), '\uFFFD')
    assert.strictEqual(unescapeAll('&#x0;'), '\uFFFD')
    assert.strictEqual(unescapeAll('&#xD800;'), '\uFFFD')
    assert.strictEqual(unescapeAll('&#x110000;'), '\uFFFD')
    assert.strictEqual(unescapeAll('&#9999999;'), '\uFFFD')

    // overlong numeric references (>7 decimal digits or >6 hex digits) stay literal
    assert.strictEqual(unescapeAll('&#00000035;'), '&#00000035;')
    assert.strictEqual(unescapeAll('&#99999999;'), '&#99999999;')
    assert.strictEqual(unescapeAll('&#x0000023;'), '&#x0000023;')
    assert.strictEqual(unescapeAll('&#X0000023;'), '&#X0000023;')

    // malformed numeric references stay literal
    assert.strictEqual(unescapeAll('&#;'), '&#;')
    assert.strictEqual(unescapeAll('&#x;'), '&#x;')
    assert.strictEqual(unescapeAll('&#12a;'), '&#12a;')

    // named entities and backslash escapes remain unaffected
    assert.strictEqual(unescapeAll('&ouml;'), 'ö')
    assert.strictEqual(unescapeAll('&MadeUpEntity;'), '&MadeUpEntity;')
    assert.strictEqual(unescapeAll('\\&#35;'), '&#35;')
    assert.strictEqual(unescapeAll('\\&#0;'), '&#0;')
  })
})
