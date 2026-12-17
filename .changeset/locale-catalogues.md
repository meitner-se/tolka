---
"@meitner/tolka": minor
---

Add `tolka.addCatalog(locale, catalog)`, `tolka.catalogRevision(locale)` and an optional `meta.id` on dictionaries, so a build step can deliver the non-default locales as separate files. A key resolves from its inline value, then the locale's catalogue, then the default locale. Dictionaries without a `meta.id` are unaffected.
