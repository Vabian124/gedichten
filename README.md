# Gedichten

Turn a poem into a page that moves: every verse gets its own screen, its own drawing, and snow, hearts or confetti around it. Give it away with a link, or as a QR code on a present.

**Make one: [aalsmeer.lol/maak](https://aalsmeer.lol/maak/)** · See one: [aalsmeer.lol](https://aalsmeer.lol/)

![The maker: type a poem on the left, see it on a phone on the right](docs/maker.jpg)

Nederlands? De maker is er ook in het Nederlands. Typ je gedicht, laat een regel leeg voor een nieuw scherm, en deel de link.

## What it does

- **Picks the drawings and the mood from your words.** Write "boot" and a steamboat comes by, write "jarig" and it turns into a birthday. You can change every choice, or use any emoji as a drawing.
- **Six moods:** Christmas, Saint Nicholas, birthday, love, starry night and spring.
- **No server, no accounts, no tracking.** The whole poem is packed inside the link, after the `#`. Browsers never send that part to a website, so nobody stores your poem.
- **QR codes** are made in your browser too.
- **Save as one web page** that works anywhere, even without internet.
- **Readable for everyone:** text contrast meets WCAG AAA, buttons are thumb-sized, everything works with a keyboard, and nothing moves for people who turned animations off.
- Tap the burger.

## Run it yourself

There is nothing to install or build. Put the folder on any web host, or try it on your own computer:

```
python -m http.server
```

and open `http://localhost:8000/maak/`. On GitHub: fork this repository and turn on Pages under Settings.

## Poems as files

Put a file in `poems/` and it has its own short address: `poems/birthday.json` is shown at `g/?p=birthday`. File names use small letters, digits and dashes.

```json
{
  "title": "One more candle",
  "theme": "birthday",
  "lang": "en",
  "verses": [
    { "lines": ["There's one more candle on your cake", "And just as many wishes to make"] },
    { "lines": ["So turn the music way up loud", "And take a bow, you've done us proud"], "drawing": "🎸" }
  ],
  "closing": "Happy birthday from",
  "name": "all of us"
}
```

| Field | What to fill in |
| --- | --- |
| `title` | Shown on the first screen. Without it, the first line is used. |
| `theme` | `christmas`, `sinterklaas`, `birthday`, `love`, `night` or `spring` |
| `lang` | `nl` or `en`, for the buttons |
| `verses` | Each verse is one screen, with its `lines` |
| `drawing` | Leave it out to have one picked. Or a name from [app/drawings.js](app/drawings.js), an emoji, or `""` for none. |
| `closing`, `name` | The greeting, and who it is from |

The maker saves and opens the same files.

## Keeping it friendly

Anyone can put text in a link, so `app/guard.js` checks each poem twice: in the maker, and again when a shared link is opened. It stops links, email addresses, phone numbers, card, account and crypto numbers, requests for passwords or codes, threats, hate and adult content, also when the words are disguised a little. Sad poems and silly insults are fine.

It is a simple word filter for Dutch and English, and will miss things. To take one shared poem down on your own site, add the last 40 characters of its link to `BLOCKED` in that file. Did it stop a normal poem? Please open an issue.

`test.html` runs all the checks.

## How it fits together

| File | What it does |
| --- | --- |
| `app/engine.js` | Turns a poem into a page, and into a link and back. Themes are at the top. |
| `app/drawings.js` | The drawings, and the words that call for them |
| `app/maker.js`, `maak/` | The maker |
| `app/show.js`, `g/` | Shows a shared poem |
| `app/guard.js` | The filter |
| `app/qr.js` | Makes QR codes |
| `index.html` | The poem on aalsmeer.lol, saved from the maker |

New drawings and themes are very welcome. A drawing is one entry in `app/drawings.js`: a name, its words, and an SVG of 320 by 300.

Text from a link or file is always shown as plain text, never as HTML, and the pages only allow scripts from their own site.

## Licence

[MIT](LICENSE). The poems people make with it are their own.
