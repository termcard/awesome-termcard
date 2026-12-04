# Contributing

Thanks for adding to the list. Two ways in:

## 1. Your card, the easy way: the card wall

Put your card on [termcard.dev/wall](https://termcard.dev/wall#add). We email the address on your card to confirm
it's yours, then review it; once it's on the wall, a daily job opens a pull request here that adds it. If you later
take it off the wall (or unpublish it), the same job removes it here.

## 2. A pull request

Cards go in **`cards.json`**, not in README.md, which is generated:

```json
{
  "npm": "your-package-name",
  "name": "Your Name",
  "description": "What you do, in one short sentence.",
  "category": "people",
  "source": "pr"
}
```

Then run `node scripts/build.mjs` (Node 20+, no install) and commit both files. `node scripts/check.mjs` runs the
same checks as the pull request.

Everything else (a tool, an integration, a guide or an article) goes straight into the right section of README.md,
in the same format as the entries around it.

## The rules (checked automatically)

- **It's a real, live Termcard card.** `npm` is a package on npm that depends on `termcard` and isn't deprecated.
  Cards hosted on termcard.dev join through the [card wall](https://termcard.dev/wall) (that's how we know the
  owner asked).
- **It's yours, or you have permission.** Add cards of people or organizations only with their agreement.
- **`category`** is one of `people`, `organizations`, `projects`, `events`.
- **`name`** up to 60 characters. **`description`** 10 to 100 characters, one factual sentence ending in a period:
  no links, superlatives or exclamation marks.
- **No duplicates.** One entry per card.
- **README.md matches `cards.json`.** Run `node scripts/build.mjs` after editing.
- **`source`** is `pr` for entries added by hand. Entries with `"source": "wall"` are managed by the sync; please
  don't edit them (change your card or its wall entry instead).

A weekly check removes nothing on its own: if a card goes offline, it fails and we tidy up by hand.

By contributing you agree to release your contribution under [CC0](LICENSE).
