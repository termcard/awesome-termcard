<p align="center">
  <a href="https://termcard.dev"><img src="https://termcard.dev/icon.png" width="72" alt="Termcard"></a>
</p>

# Awesome Termcard

[![Check](https://github.com/termcard/awesome-termcard/actions/workflows/check.yml/badge.svg)](https://github.com/termcard/awesome-termcard/actions/workflows/check.yml)

Business cards people open in the terminal with `npx`, made with [Termcard](https://termcard.dev), and the tools,
integrations and guides around it. Run any command below to see the card.

New here? Try a sample card first:

```sh
npx termcard demo
```

## Contents

- [Cards](#cards)
- [Make your own](#make-your-own)
- [AI assistants and plugins](#ai-assistants-and-plugins)
- [Guides](#guides)
- [Tools](#tools)
- [Contributing](#contributing)

## Cards

Every card here is checked: it is a live Termcard card on npm, or one hosted on termcard.dev. Cards on the
[card wall](https://termcard.dev/wall) are added automatically; anyone can add theirs with a pull request.

<!-- cards:start (generated from cards.json by scripts/build.mjs; edit cards.json) -->

### People

- [`npx aepasahan`](https://www.npmjs.com/package/aepasahan) · **Ahmet Erkan Paşahan**: Maker of Termcard and founder of Creetivelab, in Istanbul.

### Companies and studios

- [`npx creetivelab`](https://www.npmjs.com/package/creetivelab) · **Creetivelab**: Design, software and branding studio in Istanbul.

<!-- cards:end -->

## Make your own

- [Builder](https://termcard.dev/build): build a card in the browser with a live preview; nothing is uploaded.
- [`npm create termcard`](https://www.npmjs.com/package/create-termcard): the same in the terminal, with a wizard.
- [Card template](https://github.com/termcard/card-template): publish from GitHub without installing anything; edit one file, run one workflow.
- [How to make an npx business card](https://termcard.dev/guides/npx-business-card): the whole way, in about two minutes.
- [Examples](https://termcard.dev/examples): nine starting points, each opens in the builder as a template.
- [Termcard Pro](https://termcard.dev/pricing): host a card on termcard.dev without an npm account (`npx termcard you`).

## AI assistants and plugins

Termcard is an [MCP](https://modelcontextprotocol.io) server: assistants look up cards, save contacts, draft emails
and help you create a card.

- [Hosted server](https://termcard.dev/mcp): `https://mcp.termcard.dev/mcp`, no install; setup for ChatGPT, Claude,
  Cursor, VS Code, Codex, Gemini CLI, Zed, JetBrains, Cline, Continue, Goose, LM Studio and others.
- Local server: `npx -y termcard mcp`.
- [Claude plugin](https://github.com/aepasahan/termcard/tree/main/plugin): `/plugin install termcard --marketplace aepasahan/termcard`.
- [Claude desktop extension](https://github.com/aepasahan/termcard/releases): `termcard.mcpb`, no Node.js needed.
- [Gemini CLI extension](https://github.com/aepasahan/termcard/blob/main/gemini-extension.json): `gemini extensions install https://github.com/aepasahan/termcard`.
- [ChatGPT and Codex plugin](https://github.com/aepasahan/termcard/tree/main/integrations/openai/termcard).
- [MCP Registry](https://registry.modelcontextprotocol.io): `io.github.aepasahan/termcard`.

## Guides

- [Let AI assistants read your business card](https://termcard.dev/guides/ai-assistants)
- [Add your npx card to your GitHub profile](https://termcard.dev/guides/github-profile)
- [Share your contact with a QR code from the terminal](https://termcard.dev/guides/qr-contact)
- [A terminal business card for your company or project](https://termcard.dev/guides/company-cards)
- [Configuration reference](https://termcard.dev/docs/configuration): every option of `card.config.json`.

## Tools

- [Embed](https://github.com/termcard/embed): put your card on any web page with `<termcard-card name="you">`, menu, QR codes and languages included.
- [Logo tool](https://termcard.dev/logo): turn a logo image into text art for a card, in the browser.
- [README badge](https://termcard.dev/guides/github-profile): `![npx you](https://termcard.dev/badge/you.svg)`.
- [JSON Schema](https://termcard.dev/schema.json): autocompletion and checks for `card.config.json` in your editor.
- [Card wall](https://termcard.dev/wall): browse cards people have published.
- [Press kit](https://github.com/termcard/brand): logos, screenshots and copy.

## Contributing

Add your card, a tool, a guide or an article: see [CONTRIBUTING.md](CONTRIBUTING.md). The quickest way for a card
is the [card wall](https://termcard.dev/wall#add): once it's approved there, it appears here too.

---

Maintained by [Termcard](https://github.com/termcard) · made by [Ahmet Erkan Paşahan](https://github.com/aepasahan) ·
[CC0](LICENSE): this list is in the public domain.
