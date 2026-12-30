# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [15.3.0] - 2026-12-30

### Changed
- Changed `StateInline#cache` from a plain object to a `Map`.
- Read the updated safety notes if you supply your own `env.references` (rare case).

### Fixed
- Multiple blank lines after an empty item no longer split the list, #1253.

### Security
- Fixed quadratic parsing time caused by V8 repeatedly switching between
  array and dictionary storage for sparse numeric keys.


## [15.2.2] - 2026-12-27

### Security
- Fixed a case of quadratic parsing time for link and image labels on V8.


## [15.2.1] - 2026-12-23

### Fixed
- Limit shortcut and collapsed reference labels to 999 Unicode code points.
- Fixed emphasis at the start of image descriptions.
- Fixed a case where `linkify` produced nested links.

### Security
- Fixed slow parsing of deeply nested images and brackets.


## [15.2.0] - 2026-12-21

### Added
- Added `StateBlock#afterReference` so block rules can detect when a paragraph
  may continue after a link reference definition.

### Changed
- Replaced the internal `StateInline#skipHtmlSpecial` flag with separate caches
  for each HTML terminator.

### Fixed
- Fixed paragraph continuation and setext headings after link reference
  definitions, #1213, #1228.
- Fall back to shortcut references for links and images followed by malformed
  inline syntax or an invalid second label, #1226.
- Only allow backslashes to escape ASCII punctuation in link and image
  destinations, #1226.
- Preserve literal `>` characters indented by four or more spaces on blockquote
  continuation lines, #1229.
- Recognize valid inline HTML even when the same paragraph contains an unclosed
  comment, processing instruction, declaration or CDATA section, #1245.


## [15.1.1] - 2026-12-19

### Changed
- Switched to npm trusted publishing via GitHub Actions. No runtime changes.


## [15.1.0] - 2026-12-15

### Changed
- Moved `Token` field initialization into the constructor to speed up token
  creation, #1227. Most users won't need to change their code.
- Skip inline parsing for empty strings.
- Optimized input normalization and ASCII punctuation checks, #1231.

### Fixed
- Follow CommonMark whitespace rules when detecting HTML blocks and matching
  reference labels.

### Security
- Fixed exponential backtracking when parsing HTML tags.
- Limited the total length of URLs and titles expanded from link and image
  references to prevent quadratic output growth.
- Limited autocompleted table cells to 100,000 per document, #1244.
- Updated `linkify-it` to 6.1.2 to fix denial of service issues in URL matching.


## [15.0.3] - 2026-10-16

### Changed
- Updated dependencies.

### Fixed
- Enforce the 999 Unicode code point limit for reference definition labels,
  partially addressing #1213.
- Require whitespace before multiline reference titles.

### Security
- Fixed quadratic complexity when parsing multiline reference definitions.
- Fixed quadratic complexity when parsing unclosed inline HTML comments,
  processing instructions, declarations and CDATA sections.


## [15.0.2] - 2026-09-11

### Security
- Fixed quadratic complexity in smartquotes when quote types don't match, #1209.
  Also limited the smartquotes stack to 1000 unmatched openers.


## [15.0.1] - 2026-08-27

### Changed
- doc: replace oxide theme with custom one.

### Fixed
- Fixed code span parsing after lookaheads for unclosed link and image labels, #1201.
- Preserve spaces in code spans whose content consists only of spaces, #1180.
- Preserve brackets around IPv6 address literals when normalizing links, #1204.

### Security
- Fixed quadratic complexity when replacing fuzzy links.
- Fixed quadratic complexity in scheme backscan (inline linkify rule).


## [15.0.0] - 2026-07-30

### Added
- Exposed parser internals classes as static properties on `markdownit`.
- Bundled TypeScript declarations. Remove `@types/markdown-it` if you used it.
- Added the `markdown-it/browser` export with bundled ESM and UMD builds.
- Added colored CLI help on supported terminals via `argparse` 3.
- Added reference labels to link/image tokens, #938.
- Added `reference_definition` tokens. They remain stripped by default
  for backwards compatibility, #1055. Also adjusted the line-break heuristic
  to keep output exactly the same.

### Changed
- [breaking] `linkify-it` => v6
  - No fuzzy links by default.
  - No auth part check by default.
  - Unicode punctuation terminates the link by default (should help with CJK).
  - See [linkify-it changelog](https://github.com/markdown-it/linkify-it/blob/master/CHANGELOG.md)
    for other changes.
- Package root now resolves to prebuilt ESM and CJS files instead of raw
  sources. Distribution files were reorganized under `dist/` and
  `dist/browser/`.
- Migrated to Typescript.
- `entities` => v8. Can be rolled back to v7 if compatibility issues happen.
- Moved `validateLink`, `normalizeLink` and `normalizeLinkText` from properties
  to prototype methods.
- Reworked issue templates and contribution guidelines.

### Removed
- [breaking] Removed package-internal subpath exports (`markdown-it/lib/*` and similar).
  Use the static classes exposed on `markdownit` instead.
- [breaking] Removed obsolete `StateBlock#ddIndent`, #1139. Update
  `markdown-it-deflist` to keep it working.

### Fixed
- Preserve a literal backslash before a terminating space in link destinations,
  matching CommonMark 6.3, #1188.
- Recognize lowercase declarations as HTML blocks, matching CommonMark 4.6,
  #1189.
- Require semicolons for named entities in all decoding paths, completing the
  fix for #1096.
- Enhanced the `text_join` rule to process image alt text.
- Include inline code content in image alt text, #1142.


## [14.3.0] - 2026-07-02

### Changed
- Reworked build pipeline & tools.
- Added source maps.
- Bumped `linkify-it` to 5.0.2.

### Fixed
- Preserve backslash-space hard line breaks, matching CommonMark 6.7, #1185.


## [14.2.0] - 2026-05-24
### Added
- `isPunctCharCode` to utilities.

### Fixed
- Don't end HTML comment blocks on a blank line, #1155.
- Properly recognize astral chars (surrogates) in delimiter scans for
  emphasis-like markers, #1072. Big thanks to @tats-u for his global efforts
  with improving CJK support.
- Preserve unicode whitespaces when trimm headings/paragraphs, #1074.
- More strict entities decode to avoid false positives `;`, #1096.
- Restore block parser state on fail in `lheading` rule, #1131.

### Security
- Fixed poor smartquotes perfomance on > 70k quotes in single block
- Bumped linkify-it to 5.0.1 with fixed potential perfomance issues.


## [14.1.1] - 2026-01-11
### Security
- Fixed regression from v13 in linkify inline rule. Specific patterns could
  cause high CPU use. Thanks to @ltduc147 for report.


## [14.1.0] - 2024-03-19
### Changed
- Updated CM spec compatibility to 0.31.2, #1009.

### Fixed
- Fixed quadratic complexity when parsing references, #996.
- Fixed quadratic output size with pathological user input in tables, #1000.


## [14.0.0] - 2023-12-08
### Changed
- Drop ancient browsers support (use `.fromCodePoint` and other features).
- Rewrite to ESM (including all plugins/deps). CJS fallback still available.
  No signatures changed, except `markdown-it-emoji` plugin.
- Dropped `dist/` folder from repo, build on package publish.
- Set `punicode.js` as external dependency.

### Fixed
- Html tokens inside img alt are now rendered as their original text, #896.
- Hardbreaks inside img alt are now rendered as newlines.


## [13.0.2] - 2023-09-26
### Security
- Fixed crash/infinite loop caused by linkify inline rule, #957.

### Fixed
- Throw an error if 3rd party plugin doesn't increment `line` or `pos` counters
  (previously, markdown-it would likely go into infinite loop instead), #847.


## [13.0.1] - 2022-05-03
### Fixed
- Bumped `linkify-it` to 4.0.1. That should fix some hangs, caused by wrong
  data, returned from `linkify-it`.


## [13.0.0] - 2022-04-22
### Added
- Added a new token type `text_special` to store escaped characters, same as `text` but
  unaffected by replacement plugins (smartquotes, typographer, linkifier, etc.).
- Added a new rule `text_join` in `core` ruler. Text replacement plugins may choose to
  insert themselves before it.

### Changed
- `(p)` is no longer replaced with § by typographer (conflicts with ℗), #763.
- `text_collapse` rule is renamed to `fragments_join`.

### Fixed
- Smartquotes, typographic replacements and plain text links can now be escaped
  with backslash (e.g. `\(c)` or `google\.com` are no longer replaced).
- Fixed collision of emphasis and linkifier (so `http://example.org/foo._bar_-_baz`
  is now a single link, not emphasized). Emails and fuzzy links are not affected by this.


## [12.3.2] - 2022-01-08
### Security
- Fix possible ReDOS in newline rule. Thanks to @MakeNowJust.


## [12.3.1] - 2022-01-07
### Fixed
- Fix corner case when tab prevents paragraph continuation in lists, #830.


## [12.3.0] - 2021-12-09
### Changed
- `StateInline.delimiters[].jump` is removed.

### Fixed
- Fixed quadratic complexity in pathological `***<10k stars>***a***<10k stars>***` case.


## [12.2.0] - 2021-08-02
### Added
- Ordered lists: add order value to token info.

### Fixed
- Always suffix indented code block with a newline, #799.


## [12.1.0] - 2021-07-01
### Changed
- Updated CM spec compatibility to 0.30.


## [12.0.6] - 2021-04-16
### Fixed
- Newline in `alt` should be rendered, #775.


## [12.0.5] - 2021-04-15
### Fixed
- HTML block tags with `===` inside are no longer incorrectly interpreted as headers, #772.
- Fix table/list parsing ambiguity, #767.


## [12.0.4] - 2020-12-20
### Fixed
- Fix crash introduced in `12.0.3` when processing strikethrough (`~~`) and similar plugins, #742.
- Avoid fenced token mutation, #745.


## [12.0.3] - 2020-12-07
### Fixed
- `[](<foo<bar>)` is no longer a valid link.
- `[](url (xxx())` is no longer a valid link.
- `[](url\ xxx)` is no longer a valid link.
- Fix performance issues when parsing links (#732, #734), backticks, (#733, #736),
  emphases (#735), and autolinks (#737).
- Allow newline in `<? ... ?>` in an inline context.
- Allow `<meta>` html tag to appear in an inline context.


## [12.0.2] - 2020-10-23
### Fixed
- Three pipes (`|\n|\n|`) are no longer rendered as a table with no columns, #724.


## [12.0.1] - 2020-10-19
### Fixed
- Fix tables inside lists indented with tabs, #721.


## [12.0.0] - 2020-10-14
### Added
- `.gitattributes`, force unix eol under windows, for development.

### Changed
- Added 3rd argument to `highlight(code, lang, attrs)`, #626.
- Rewrite tables according to latest GFM spec, #697.
- Use `rollup.js` to browserify sources.
- Drop `bower.json` (bower reached EOL).
- Deps bump.
- Tune `specsplit.js` options.
- Drop `Makefile` in favour of npm scrips.

### Fixed
- Fix mappings for table rows (amended fix made in 11.0.1), #705.
- `%25` is no longer decoded in beautified urls, #720.


## [11.0.1] - 2020-09-14
### Fixed
- Fix blockquote lazy newlines, #696.
- Fix missed mappings for table rows, #705.


## [11.0.0] - 2020-05-20
### Changed
- Bumped `linkify-it` to 3.0.0, #661 + allow unlimited `.` inside links.
- Dev deps bump.
- Switch to `nyc` for coverage reports.
- Partially moved tasks from Makefile to npm scripts.
- Automate web update on npm publish.

### Fixed
- Fix em- and en-dashes not being typographed when separated by 1 char, #624.
- Allow opening quote after another punctuation char in typographer, #641.
- Assorted wording & typo fixes.


## [10.0.0] - 2019-09-11
### Security
- Fix quadratic parse time for some combinations of pairs, #583. Algorithm is
  now similar to one in reference implementation.

### Changed
- Minor internal structs change, to make pairs parse more effective (cost is
  linear now). If you use external "pairs" extensions, you need sync those with
  "official ones". Without update, old code will work, but can cause invalid
  result in rare case. This is the only reason of major version bump. With high probability you don't need to change your code, only update version dependency.
- Updated changelog format.
- Deps bump.


## [9.1.0] - 2019-08-11
### Changed
- Remove extra characters from line break check. Leave only 0x0A & 0x0D, as in
  CommonMark spec, #581.


## [9.0.1] - 2019-07-12
### Fixed
- Fix possible corruption of open/close tag levels, #466


## [9.0.0] - 2019-07-09
### Changed
- Updated CM spec compatibility to 0.29.
- Update Travis-CI node version to actual (8 & latest).
- Deps bump.


## [8.4.2] - 2018-02-15
### Fixed
- Fix `--no-html` CLI option, #476.


## [8.4.1] - 2018-02-15
### Fixed
- Fix smartquotes around softbreaks, #430.


## [8.4.0] - 2017-08-24
### Changed
- Updated CM spec compatibility to 0.28.


## [8.3.2] - 2017-08-03
### Fixed
- Fix blockquote termination inside lists, #386.


## [8.3.1] - 2017-03-06
### Fixed
- Fix blockquote termination by list item, #338.


## [8.3.0] - 2017-02-16
### Changed
- Remove tabs at the beginning of the line in paragraphs.
- Better error message for bad input type, #324.

### Fixed
- Fix table indentation issues, #325, #224.
- Fix blockquote termination inside indented lists, #329.


## [8.2.2] - 2016-12-15
### Added
- Add `-o` / `--output` option to CLI, #312.


## [8.2.1] - 2016-12-02
### Fixed
- Add missed h2..h6 to whitelisted block tags.


## [8.2.0] - 2016-12-01
### Changed
- Updated CM spec compatibility to 0.27 (no significant changes).

### Fixed
- Fix backticks handle inside tables, #303.
- Fix edge case for fenced blocks with `~~~` in info, #301.
- Fix fallback to reference if link is not valid, #302.


## [8.1.0] - 2016-11-03
### Changed
- Make link parse helpers (`md.helpers`) pluggable, #299.


## [8.0.1] - 2016-10-18
### Fixed
- Tables: allow tab characters in markup


## [8.0.0] - 2016-09-16
### Changed
- Benchmarks src cleanup.
- Remove testing in old nodes (but still use es5).
- Updated CM spec compatibility to 0.26 (see list below):
- Two consecutive newlines no longer terminate a list.
- Ordered list terminating a paragraph can now only start with 1.
- Adjust emphasis algorithm (`*foo**bar**baz*` is now parsed as `<strong>`
  inside `<em>`).
- Fix tab width calculation inside lists and blockquotes.


## [7.0.1] - 2016-08-16
### Fixed
- Fence renderer: fix concat of class array, #276.
- Code renderer: do not render double space before attrs, #275.
- Replacer: disable replacements inside autolinks, #272.


## [7.0.0] - 2016-06-22
### Changed
- Bump `linkify-it` dependency to 2.0.0.  `---` no longer terminates
  autodetected links by default. `md.linkifier.set('---', true)` will return old
  behaviour.
- Major version bumped, because internals or `linkify-it` was changed.
  You will not be affected anyhow, if not used direct access to
  `require('linkify-it/re')` for customizations.


## [6.1.1] - 2016-06-21
### Changed
- Render `code_inline` & `code_block` attributes if exist.


## [6.1.0] - 2016-06-19
### Changed
- Updated `fence` renderer to not mutate token. Token stream should be
  immutable after renderer call.


## [6.0.5] - 2016-06-01
### Fixed
- Process `\r` the same way as `\n` and `\r\n\`, #252.


## [6.0.4] - 2016-05-30
### Added
- Added `Token.attrGet()` method for convenience, #251.


## [6.0.3] - 2016-05-30
### Security
- Security fix: possible ReDOS in `linkify-it` (forced bump of `linkify-it` &
  `uc-micro` dependencies). New installs will use fixed packages automatically,
  but we bumped `markdown-it` version for sure & for web builds.


## [6.0.2] - 2016-05-16
### Fixed
- Fix: should not escape twice content of image alt attribute, #246.


## [6.0.1] - 2016-04-02
### Fixed
- Improve support of missing values in tables, #224.


## [6.0.0] - 2016-02-11
### Changed
- Maintenance release. Version bump caused by notable changes in CM spec
  (multiline setext headers, no spaces inside links, ...). API was not changed.
- Fit CM 0.24 spec requirements.

### Fixed
- Fixed nesting limit check in inline blocks, #197.
- Fixed posible tail loss in CLI ouput.


## [5.1.0] - 2016-01-07
### Added
- Token: added `.attrSet()` & `.attrJoin()` methods.
- Highlighter: allow wrapper override (if result starts with "<pre").


## [5.0.3] - 2016-01-04
### Fixed
- Allow single column and mismatched columns count in tables.
- Smartquotes: take into account adjacent tokens.
- Fill `content` property in image token with `alt` source.


## [5.0.2] - 2015-11-20
### Fixed
- Fix meta information (`token.markup` and `token.info`) for autolink tokens.


## [5.0.1] - 2015-10-30
### Fixed
- Improved tables compatibility with github, #120.


## [5.0.0] - 2015-10-05
### Changed
- Internal API change. Due to new CM spec requirements, we had to update
  internals. That should not touch ordinary users, but can affect some external
  plugins. If you are plugin developper - see migration guide:
  https://github.com/markdown-it/markdown-it/blob/master/docs/migration/migration_v5.md.
- Updated CM spec compatibility to 0.22 (see list below).
- Keep tabs (don't replace with spaces).
- Don't wrap iframes with paragraphs.
- Rewritten emphasis algorithm.

### Fixed
- Fix closure compiler collisions (don't use reserved words), #159.


## [4.4.0] - 2015-07-18
### Changed
- Updated HTML blocks logic to CM 0.21 spec.
- Minor fixes.


## [4.3.1] - 2015-07-15
### Security
- Fix class name injection in fence renderer.

### Fixed
- Allow numbered lists starting from zero.


## [4.3.0] - 2015-06-29
### Changed
- `linkify-it` dependency update (1.2.0). Now accepts dash at the end of links.


## [4.2.2] - 2015-06-10
### Changed
- CM spec 0.20.

### Added
- Added support for multichar substituition in smartquites, #115.

### Fixed
- Fixed code block render inside blockquites, #116.
- Doc fixes.


## [4.2.1] - 2015-05-01
### Changed
- Minor emphasis update to match CM spec 0.19.


## [4.2.0] - 2015-04-21
### Changed
- Bumped [linkify-it](https://github.com/markdown-it/linkify-it) version to
  1.1.0. Now links with IP hosts and without protocols are not linkified by
  default, due possible collisions with some version numbers patterns (0.5.0.0).
  You still can return back old behaviour by `md.linkify.set({ fuzzyIP: true })`.


## [4.1.2] - 2015-04-19
### Changed
- Bumped linkifier version. More strict 2-chars tald support for links without
  schema. Should not linkify things like `io.js` and `node.js`.


## [4.1.1] - 2015-04-15
### Fixed
- Improved pipe chars support in table cells, #86 (thanks to @jbt).


## [4.1.0] - 2015-03-31
### Security
- Disabled `data:` URLs by default (except some image mimes), to avoid
  possible XSS. Version bumped, because features changed (formally). If you did
  not used `data:` URLs, consider this version as 4.0.4 (no API changes).

### Changed
- Simplified link validator code. Now more easy to understand and to copy
  into your projects for customization.


## [4.0.3] - 2015-03-25
### Changed
- Updated linkifier.
- Smartquotes rule cleanup (#76).

### Fixed
- Fixed replacements rule bug in PhantomJS (#77).


## [4.0.2] - 2015-03-22
### Fixed
- Fixed emphasis `marker` fields in tokens (#69).
- Fixed html block tokens with numbers in name (#74).


## [4.0.1] - 2015-03-13
### Added
- Added custom container plugin demo.

### Changed
- Updated `linkify-it` version.


## [4.0.0] - 2015-03-11
### Changed
- Breaking internal API changes. See [v4 migration notes](https://github.com/markdown-it/markdown-it/blob/master/docs/migration/migration_v4.md). In usual case you will need to update plugins.
- Token internals changed
- Unified the most of renderer methods.
- Changed tokens creation - use `state.push(...)` (see sources)
- Moved `normalizeUrl()` to root class as `.normalizeLink()` &
  added `normalizeLinkText()` method.
- Moved `.validateUrl()` to root class and simplified logic - no more need to
  replace entities.
- Joined md unescape & replace entities logic to `utils.unescapeAll()`.
- Removed `replaceEntities()` in `utils`.
- `md.utils.lib` now exposes useful libs for plugins.
- Use entities data from external package.

### Fixed
- Fixed emphasis regression, caused by CM v0.18 spec (#65).


## [3.1.0] - 2015-03-05
### Changed
- Spec conformance update to 0.18.
- Significantly improved autolinking quality (use `linkify-it` package), #2.

### Fixed
- Rewritten links normalizer to solve different edge cases (use `mdurl`
  package), #29.
- Moved link title entities replace out of renderer.
- Fixed escaped entities in links (`foo\&amp;/bar`).
- Improved smartquotes logic, #61.


## [3.0.7] - 2015-02-22
### Added
- Added basic CLI support.

### Changed
- Use external package for unicode data (punctuation).

### Fixed
- Added \v \f to valid whitespaces.
- Match table columns count by header.


## [3.0.6] - 2015-02-12
### Added
- Sync scroll result => source in demo.

### Changed
- Moved `normalizeReference()` to utils.

### Fixed
- Fixed hang on long vertical list of links. Appeared in 3.0.5. See #54 for
  details. Thanks to @fengmk2 for report!
- Table lines now can have escaped pipe char `\|` (#5).


## [3.0.5] - 2015-02-06
### Changed
- Significantly improved tests coverage (with dead code removal and other
  related things).

### Fixed
- Fixed link validator - could skip some kind of javascript links with uppercase
  digital entities (thanks to @opennota)


## [3.0.4] - 2015-01-13
### Changed
- Improved errors processing in url normalizer (for broken sequences).
- Improved nesting limit processing in inline parser.
- Reorganized tests & improved coverage.
- Show inline diffs for failed tests.


## [3.0.3] - 2015-01-11
### Fixed
- Fixed punctuation check in emphasis.


## [3.0.2] - 2015-01-09
### Fixed
- Allow dashes in HTML tag names (needed for custom HTML tags).


## [3.0.1] - 2015-01-07
### Changed
- Added # to terminator chars.

### Fixed
- Improved link encoder - fix invalid surrogates to avoid errors.


## [3.0.0] - 2015-01-04
### Changed
- Big split. All "rare" rules moved to external plugins (deflist, abbr, footnote,
  sub, sup, ins, mark).
- Updated CM spec conformance to v0.15 (better unicode support).
- Added `md` (parser instance) link to all state objects (instead of former
  options/parser).
- References/Footnotes/Abbrs moved to `block` chain.
- Input normalization moved to `core` chain.
- Splitted links and images to separate rules.
- Renamed some rules.
- Removed `full` preset. Not needed anymore.
- enable/disable methods now throw by default on invalid rules (exceptions can
  be disabled).
- Replace NULL characters with 0xFFFD instead of strip.
- Removed custom fences sugar (overcomplication).
- Rewritten link components parse helpers.
- More functions in `md.utils`.

### Fixed
- Fixed inline html comments & cdata parse.


## [2.2.1] - 2014-12-29
### Added
- Added development info.

### Changed
- .use() now pass any number of params to plugins.

### Fixed
- Fixed line breaks in definitions lists.


## [2.2.0] - 2014-12-28
### Added
- API docs.
- Added 'zero' preset.

### Changed
- Updated CM spec conformance to v0.13.

### Fixed
- Fixed several crashes, when some basic rules are disabled
  (block termination check, references check).


## [2.1.3] - 2014-12-24
### Added
- Added curring to `set`/`configure`/`enable`/`disable` methods.

### Changed
- Demo rework - now can include plugins.
- Docs update.


## [2.1.2] - 2014-12-23
### Changed
- Exposed helpers into parser instances (for plugins).
- Removed utils from global export - been in instances seems enougth.
- Refactored demo & added markdown-it-emoji to it.


## [2.1.1] - 2014-12-22
### Changed
- Refreshed browser builds, missed in prev release.
- Minor changes.


## [2.1.0] - 2014-12-21
### Changed
- Separated method to enable rules by whitelist (enableOnly).
- Changed second param of enable/disable ruler methods.
- Shortcuts in main class for bulk enable/disable rules.
- ASCII-friendly browserified files.
- Separate package for spec tests.


## [2.0.0] - 2014-12-20
### Changed
- New project name & home! Now it's `markdown-it`,
- Sugar for constructor call - `new` is not mandatory now.
- Renamed presets folder (configs -> presets).


[15.3.0]: https://github.com/markdown-it/markdown-it/compare/15.2.2...15.3.0
[15.2.2]: https://github.com/markdown-it/markdown-it/compare/15.2.1...15.2.2
[15.2.1]: https://github.com/markdown-it/markdown-it/compare/15.2.0...15.2.1
[15.2.0]: https://github.com/markdown-it/markdown-it/compare/15.1.1...15.2.0
[15.1.1]: https://github.com/markdown-it/markdown-it/compare/15.1.0...15.1.1
[15.1.0]: https://github.com/markdown-it/markdown-it/compare/15.0.3...15.1.0
[15.0.3]: https://github.com/markdown-it/markdown-it/compare/15.0.2...15.0.3
[15.0.2]: https://github.com/markdown-it/markdown-it/compare/15.0.1...15.0.2
[15.0.1]: https://github.com/markdown-it/markdown-it/compare/15.0.0...15.0.1
[15.0.0]: https://github.com/markdown-it/markdown-it/compare/14.3.0...15.0.0
[14.3.0]: https://github.com/markdown-it/markdown-it/compare/14.2.0...14.3.0
[14.2.0]: https://github.com/markdown-it/markdown-it/compare/14.1.1...14.2.0
[14.1.1]: https://github.com/markdown-it/markdown-it/compare/14.1.0...14.1.1
[14.1.0]: https://github.com/markdown-it/markdown-it/compare/14.0.0...14.1.0
[14.0.0]: https://github.com/markdown-it/markdown-it/compare/13.0.2...14.0.0
[13.0.2]: https://github.com/markdown-it/markdown-it/compare/13.0.1...13.0.2
[13.0.1]: https://github.com/markdown-it/markdown-it/compare/13.0.0...13.0.1
[13.0.0]: https://github.com/markdown-it/markdown-it/compare/12.3.2...13.0.0
[12.3.2]: https://github.com/markdown-it/markdown-it/compare/12.3.1...12.3.2
[12.3.1]: https://github.com/markdown-it/markdown-it/compare/12.3.0...12.3.1
[12.3.0]: https://github.com/markdown-it/markdown-it/compare/12.2.0...12.3.0
[12.2.0]: https://github.com/markdown-it/markdown-it/compare/12.1.0...12.2.0
[12.1.0]: https://github.com/markdown-it/markdown-it/compare/12.0.6...12.1.0
[12.0.6]: https://github.com/markdown-it/markdown-it/compare/12.0.5...12.0.6
[12.0.5]: https://github.com/markdown-it/markdown-it/compare/12.0.4...12.0.5
[12.0.4]: https://github.com/markdown-it/markdown-it/compare/12.0.3...12.0.4
[12.0.3]: https://github.com/markdown-it/markdown-it/compare/12.0.2...12.0.3
[12.0.2]: https://github.com/markdown-it/markdown-it/compare/12.0.1...12.0.2
[12.0.1]: https://github.com/markdown-it/markdown-it/compare/12.0.0...12.0.1
[12.0.0]: https://github.com/markdown-it/markdown-it/compare/11.0.1...12.0.0
[11.0.1]: https://github.com/markdown-it/markdown-it/compare/11.0.0...11.0.1
[11.0.0]: https://github.com/markdown-it/markdown-it/compare/10.0.0...11.0.0
[10.0.0]: https://github.com/markdown-it/markdown-it/compare/9.1.0...10.0.0
[9.1.0]: https://github.com/markdown-it/markdown-it/compare/9.0.1...9.1.0
[9.0.1]: https://github.com/markdown-it/markdown-it/compare/9.0.0...9.0.1
[9.0.0]: https://github.com/markdown-it/markdown-it/compare/8.4.2...9.0.0
[8.4.2]: https://github.com/markdown-it/markdown-it/compare/8.4.1...8.4.2
[8.4.1]: https://github.com/markdown-it/markdown-it/compare/8.4.0...8.4.1
[8.4.0]: https://github.com/markdown-it/markdown-it/compare/8.3.2...8.4.0
[8.3.2]: https://github.com/markdown-it/markdown-it/compare/8.3.1...8.3.2
[8.3.1]: https://github.com/markdown-it/markdown-it/compare/8.3.0...8.3.1
[8.3.0]: https://github.com/markdown-it/markdown-it/compare/8.2.2...8.3.0
[8.2.2]: https://github.com/markdown-it/markdown-it/compare/8.2.1...8.2.2
[8.2.1]: https://github.com/markdown-it/markdown-it/compare/8.2.0...8.2.1
[8.2.0]: https://github.com/markdown-it/markdown-it/compare/8.1.0...8.2.0
[8.1.0]: https://github.com/markdown-it/markdown-it/compare/8.0.1...8.1.0
[8.0.1]: https://github.com/markdown-it/markdown-it/compare/8.0.0...8.0.1
[8.0.0]: https://github.com/markdown-it/markdown-it/compare/7.0.1...8.0.0
[7.0.1]: https://github.com/markdown-it/markdown-it/compare/7.0.0...7.0.1
[7.0.0]: https://github.com/markdown-it/markdown-it/compare/6.1.1...7.0.0
[6.1.1]: https://github.com/markdown-it/markdown-it/compare/6.1.0...6.1.1
[6.1.0]: https://github.com/markdown-it/markdown-it/compare/6.0.5...6.1.0
[6.0.5]: https://github.com/markdown-it/markdown-it/compare/6.0.4...6.0.5
[6.0.4]: https://github.com/markdown-it/markdown-it/compare/6.0.3...6.0.4
[6.0.3]: https://github.com/markdown-it/markdown-it/compare/6.0.2...6.0.3
[6.0.2]: https://github.com/markdown-it/markdown-it/compare/6.0.1...6.0.2
[6.0.1]: https://github.com/markdown-it/markdown-it/compare/6.0.0...6.0.1
[6.0.0]: https://github.com/markdown-it/markdown-it/compare/5.1.0...6.0.0
[5.1.0]: https://github.com/markdown-it/markdown-it/compare/5.0.3...5.1.0
[5.0.3]: https://github.com/markdown-it/markdown-it/compare/5.0.2...5.0.3
[5.0.2]: https://github.com/markdown-it/markdown-it/compare/5.0.1...5.0.2
[5.0.1]: https://github.com/markdown-it/markdown-it/compare/5.0.0...5.0.1
[5.0.0]: https://github.com/markdown-it/markdown-it/compare/4.4.0...5.0.0
[4.4.0]: https://github.com/markdown-it/markdown-it/compare/4.3.1...4.4.0
[4.3.1]: https://github.com/markdown-it/markdown-it/compare/4.3.0...4.3.1
[4.3.0]: https://github.com/markdown-it/markdown-it/compare/4.2.2...4.3.0
[4.2.2]: https://github.com/markdown-it/markdown-it/compare/4.2.1...4.2.2
[4.2.1]: https://github.com/markdown-it/markdown-it/compare/4.2.0...4.2.1
[4.2.0]: https://github.com/markdown-it/markdown-it/compare/4.1.2...4.2.0
[4.1.2]: https://github.com/markdown-it/markdown-it/compare/4.1.1...4.1.2
[4.1.1]: https://github.com/markdown-it/markdown-it/compare/4.1.0...4.1.1
[4.1.0]: https://github.com/markdown-it/markdown-it/compare/4.0.3...4.1.0
[4.0.3]: https://github.com/markdown-it/markdown-it/compare/4.0.2...4.0.3
[4.0.2]: https://github.com/markdown-it/markdown-it/compare/4.0.1...4.0.2
[4.0.1]: https://github.com/markdown-it/markdown-it/compare/4.0.0...4.0.1
[4.0.0]: https://github.com/markdown-it/markdown-it/compare/3.1.0...4.0.0
[3.1.0]: https://github.com/markdown-it/markdown-it/compare/3.0.7...3.1.0
[3.0.7]: https://github.com/markdown-it/markdown-it/compare/3.0.6...3.0.7
[3.0.6]: https://github.com/markdown-it/markdown-it/compare/3.0.5...3.0.6
[3.0.5]: https://github.com/markdown-it/markdown-it/compare/3.0.4...3.0.5
[3.0.4]: https://github.com/markdown-it/markdown-it/compare/3.0.3...3.0.4
[3.0.3]: https://github.com/markdown-it/markdown-it/compare/3.0.2...3.0.3
[3.0.2]: https://github.com/markdown-it/markdown-it/compare/3.0.1...3.0.2
[3.0.1]: https://github.com/markdown-it/markdown-it/compare/3.0.0...3.0.1
[3.0.0]: https://github.com/markdown-it/markdown-it/compare/2.2.1...3.0.0
[2.2.1]: https://github.com/markdown-it/markdown-it/compare/2.2.0...2.2.1
[2.2.0]: https://github.com/markdown-it/markdown-it/compare/2.1.3...2.2.0
[2.1.3]: https://github.com/markdown-it/markdown-it/compare/2.1.2...2.1.3
[2.1.2]: https://github.com/markdown-it/markdown-it/compare/2.1.1...2.1.2
[2.1.1]: https://github.com/markdown-it/markdown-it/compare/2.1.0...2.1.1
[2.1.0]: https://github.com/markdown-it/markdown-it/compare/2.0.0...2.1.0
[2.0.0]: https://github.com/markdown-it/markdown-it/releases/tag/2.0.0
