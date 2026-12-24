# Gedichten

Turn a poem into a page that moves: every verse gets its own screen, its own drawing, and snow, hearts or confetti around it. Give it away with a link, or as a QR code on a present.

**Make one:** [English](https://aalsmeer.lol/en/) · [Nederlands](https://aalsmeer.lol/maak/) · [Deutsch](https://aalsmeer.lol/de/) · [Français](https://aalsmeer.lol/fr/) · [Español](https://aalsmeer.lol/es/)
**See one:** [aalsmeer.lol](https://aalsmeer.lol/)

![The maker: type a poem on the left, see it on a phone on the right](docs/maker.jpg)

**Public domain.** Everyone may do everything with it: copy, change, sell, put it on your own site. You don't have to ask or mention anybody.

## What it does

- **Picks drawings and mood from your words**, in five languages. Write "dog" and there sits a dog, write "birthday" and it turns into a party. There are 80 drawings and 8 moods, and you can use any emoji too.
- **Tidies up while you type:** capitals, quotes, dashes and smileys, and small drawings between the words. Each of these can be switched off, and your own text stays as you typed it.
- **Cuts long texts into screens**, so you can paste anything.
- **Fixes what can't be shared.** Is there a link or a phone number in your text? One button takes it out.
- **Gift wrap:** put a name on it, and the reader taps to tear the paper open.
- **Reads itself aloud** with the voice of the phone, and turns the screens along. Without a voice it only turns the screens.
- **No server, no accounts, no tracking.** The whole poem is packed inside the link, after the `#`. Browsers never send that part to a website, so nobody stores your poem.
- **QR codes** are made in your browser too.
- **Save as one web page** that works anywhere, even without internet.
- **Readable for everyone:** text contrast meets WCAG AAA, buttons are thumb-sized, everything works with a keyboard, and nothing moves for people who turned animations off.
- Tap the drawings.

## Run it yourself

There is nothing to install. Put the folder on any web host, or try it on your own computer:

```
python -m http.server
```

and open `http://localhost:8000/en/`. On GitHub: fork this repository and turn on Pages under Settings.

Using your own address? Run `python tools/build.py https://example.com/` once, so search engines and link previews get the right one. The front page `index.html` is a poem saved from the maker: replace it with your own.

## Poems as files

Put a file in `poems/` and it has its own short address: `poems/birthday.json` is shown at `g/?p=birthday`. File names use small letters, digits and dashes.

```json
{
  "title": "One more candle",
  "theme": "birthday",
  "lang": "en",
  "to": "Zoé",
  "wrap": true,
  "symbols": true,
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
| `theme` | `christmas`, `sinterklaas`, `birthday`, `love`, `night`, `spring`, `newyear` or `memory` |
| `lang` | `nl`, `en`, `de`, `fr` or `es`, for the buttons, the voice and the drawings |
| `verses` | Each verse is one screen, with its `lines` |
| `drawing` | Leave it out to have one picked. Or a name from [app/drawings.js](app/drawings.js), an emoji, or `""` for none. |
| `closing`, `name` | The greeting, and who it is from |
| `to` | Who it is for |
| `wrap` | `true` wraps it as a present |
| `symbols` | `true` puts small drawings between the words |

The maker saves and opens the same files.

## Keeping it friendly

Anyone can put text in a link, so `app/guard.js` checks each poem twice: in the maker, and again when a shared link is opened. It stops links, email addresses, phone numbers, card, account and crypto numbers, requests for passwords or codes, threats, hate and adult content, also when the words are disguised a little. Sad poems and silly insults are fine.

It is a simple word filter. It knows Dutch and English best and only the basics in German, French and Spanish, and it will miss things. To take one shared poem down on your own site, add the last 40 characters of its link to `BLOCKED` in that file. Did it stop a normal poem? Please open an issue.

## How it fits together

| File | What it does |
| --- | --- |
| `lang/` | All texts of the maker, one file for each language |
| `tools/build.py` | Turns `lang/` into the pages `maak/`, `en/`, `de/`, `fr/` and `es/`, and writes `sitemap.xml` and `robots.txt`. Run it after a change in `app/` or `lang/`. |
| `app/engine.js` | Turns a poem into a page, and into a link and back. Moods are at the top. |
| `app/drawings.js` | The drawings, and the words that call for them in each language |
| `app/polish.js` | Capitals, punctuation, cutting into screens and repairs |
| `app/maker.js`, `app/maker.css` | The maker |
| `app/show.js`, `g/` | Shows a shared poem |
| `app/guard.js` | The filter |
| `app/qr.js` | Makes QR codes |
| `test.html` | Open it on a web server to run all checks |

New drawings, moods and languages are very welcome. A drawing is one entry in `app/drawings.js`: its words in five languages and an SVG of 320 by 300. A `*` after a word means any ending is fine.

Text from a link or file is always shown as plain text, never as HTML, and the pages only allow scripts from their own site.

## Public domain

Released under [CC0 1.0](LICENSE): no rights reserved. The poems people make with it are their own.
