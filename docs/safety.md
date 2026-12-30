---
title: Safety
category: Main
---

# Safety

Many people don't understand that markdown format does not care much about
security. In many cases you have to pass output to sanitizers. `markdown-it`
provides 2 possible strategies to produce safe output:

1. Don't enable HTML. Extend markup features with [plugins](https://www.npmjs.org/browse/keyword/markdown-it-plugin). We think it's the best choice and use it by default.
   - That's ok for 99% of user needs.
   - Output will be safe without sanitizer.
2. Enable HTML and use external sanitizer package.

Also by default `markdown-it` prohibits some kind of links, which could be used
for XSS:

- `javascript:`, `vbscript:`
- `file:`
- `data:`, except some images (gif/png/jpeg/webp).

So, by default `markdown-it` should be safe. We care about it.

If you find a security problem, please
[report it privately](https://github.com/markdown-it/markdown-it/security/advisories/new).
Such reports are fixed with top priority.


## Plugins

Usually, plugins operate with tokenized content, and that's enough to provide
safe output.

But there is one non-evident case you should know - don't allow plugins to
generate arbitrary element `id` and `name`. If those depend on user input -
always add prefixes to avoid DOM clobbering. See [discussion](https://github.com/markdown-it/markdown-it/issues/28) for details.

So, if you decide to use plugins that add extended class syntax or
autogenerating header anchors - be careful.


## External link references

Normally, you should let `markdown-it` initialize `env.references`
itself. There is no need to pass `{ references: {} }`.

If you provide your own reference storage, be aware that V8 can exhibit
quadratic performance when inserting sparse numeric keys into plain
objects. This can cause a denial of service when parsing untrusted input.

To avoid this, either initialize your object the same way `markdown-it`
does (see `src/rules_block/reference.ts`), or use a `Proxy` to forward
property reads and writes to a `Map`.

The switch to `Map` is planned for the next major release.
