# Gedichten

Turn a poem into a page that moves: every verse gets its own screen, its own drawing, and snow, hearts or confetti around it. Give it away with a link, or as a QR code on a present.

**Make one:** [English](https://aalsmeer.lol/en/) · [Nederlands](https://aalsmeer.lol/maak/) · [Deutsch](https://aalsmeer.lol/de/) · [Français](https://aalsmeer.lol/fr/) · [Español](https://aalsmeer.lol/es/)
**See one:** [aalsmeer.lol](https://aalsmeer.lol/)

![The maker: write a verse on the left, see it on a phone on the right](docs/maker.jpg)

**Public domain.** Everyone may do everything with it: copy, change, sell, put it on your own site. You don't have to ask or mention anybody. A few parts by others have a licence of their own, see [below](#parts-by-others).

## What it does

**Writing**
- **Step by step, or all at once.** One, two or four lines on each screen. Pick a drawing, press Enter for the next line.
- **Rhymes while you write**, from rhyming dictionaries in five languages that look at sound and not at spelling. It counts syllables too, and offers a first line when you're stuck.
- **Together.** Send a writing link around. Everybody adds a verse and sends their own link back, and the maker puts the verses in the right poem, with the names underneath. No server is needed for it: everything is in the links.
- **Other forms:** a poem from the letters of a name, a haiku, a limerick or an *elfje* (eleven words). It counts words or syllables with you and knows which lines should rhyme.
- **Drawings and mood come from your words.** Write "dog" and there sits a dog, write "birthday" and it turns into a party. There are 104 drawings and 12 moods, and you can use any emoji.
- **Tidies up:** capitals, quotes, dashes and smileys. Each can be switched off, and your own text stays as you typed it.
- **Keeps all your poems** in your own browser, without a save button.

**Giving**
- **Link or QR code.** The whole poem is packed inside the link, after the `#`. Browsers never send that part to a website, so nobody stores your poem.
- **Card:** print one A4, fold it twice.
- **Film:** an MP4 with music, made in the browser. Read the poem in your own voice, screen by screen, or let a voice do it. Recordings never leave the device.
- **Picture, web page, NFC sticker.**
- **Gift wrap and a music box.** The reader taps to tear the paper open.

**Everywhere**
- **An app without a store.** Install it from the browser. It works without internet, the dictionaries included.
- **Nothing runs on a server.** There is no database, no account, no tracking and nothing from other websites.
- **Quick:** the first page comes before the rest, and the dictionaries follow in the background.
- **Readable for everyone:** text contrast meets WCAG AAA, buttons are thumb-sized, everything works with a keyboard, and nothing moves for people who turned animations off.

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
| `title` | Shown on the first screen. Without it, that says “a poem”. |
| `theme` | `christmas`, `sinterklaas`, `birthday`, `baby`, `wedding`, `love`, `graduation`, `getwell`, `spring`, `night`, `newyear` or `memory` |
| `lang` | `nl`, `en`, `de`, `fr` or `es`, for the buttons, the voice and the drawings |
| `verses` | Each verse is one screen, with its `lines` |
| `by` | Who wrote this verse. Shown when a poem has more than one writer. |
| `drawing` | Leave it out to have one picked. Or a name from [app/drawings.js](app/drawings.js), an emoji, or `""` for none. |
| `closing`, `name` | The greeting, and who it is from |
| `to` | Who it is for |
| `wrap` | `true` wraps it as a present |
| `symbols` | `true` puts small drawings between the words |
| `music` | `true` adds the music box of the mood |
| `letters` | `true` makes the first letter of every line stand out, for a poem from the letters of a name |
| `font` | `book`, `hand`, `play`, `fairy` or `type` |

The maker saves and opens the same files.

## Keeping it friendly

Anyone can put text in a link, so `app/guard.js` checks each poem twice: in the maker, and again when a shared link is opened. It stops links, email addresses, phone numbers, card, account and crypto numbers, requests for passwords or codes, threats, hate and adult content, also when the words are disguised a little. Sad poems and silly insults are fine.

It is a simple word filter. It knows Dutch and English best and only the basics in German, French and Spanish, and it will miss things. To take down one shared poem on your own site, add the last 40 characters of its link to `BLOCKED` in that file. Did it stop a normal poem? Please open an issue.

## How it fits together

| File | What it does |
| --- | --- |
| `lang/` | All texts, one file for each language |
| `tools/build.py` | Turns `lang/` into all pages: the app, a page for each occasion and a rhyming dictionary in five languages. Also writes `sw.js`, `sitemap.xml`, `robots.txt` and `llms.txt`. Run it after each change. |
| `app/core.js` | Shared by all pages: loading scripts when they are needed, installing, working offline |
| `app/app.js` | Moving between the parts of the app, the first page, saved poems |
| `app/maker.js` | Writing, step by step or all at once |
| `app/give.js` | Link, QR code, card, picture, film, NFC and files |
| `app/engine.js` | Turns a poem into a page, and into a link and back. Moods, letters and tunes are at the top. |
| `app/drawings.js` | The drawings, and the words that call for them in each language |
| `app/polish.js` | Capitals, punctuation, cutting into screens and repairs |
| `app/rhyme.js`, `rhymes/` | Rhymes, syllables and the dictionaries |
| `app/voice.js`, `app/speaker.js`, `voices/` | The voice for films. Optional: [voices/README.md](voices/README.md) |
| `app/guard.js` | The filter |
| `app/show.js`, `g/` | Shows a shared poem. There is one page for each language, so the preview in a message is in the right one. |
| `app/maker.css` | How it looks. The colours come from the moods in `engine.js`. |
| `test.html` | Open it on a web server to check the code |
| `tools/check.py` | Checks the whole site in Chromium, Firefox and WebKit: using it, two tabs, a full browser, writing together, recording, offline, contrast, screen sizes. Run it after each change: the scripts share one space, and it warns when two of them use the same name. |

An address can open the maker with something in it: `en/#text=…&title=…&to=…&theme=birthday` fills in a poem, `en/#use=love` opens an example, `en/#mood=night` starts with a mood. `en/#join=…` is a writing link for a poem by several people. AI assistants find this in `llms.txt`, and browsers with WebMCP can call `write_poem` and `find_rhymes`.

New drawings, moods and languages are very welcome. A drawing is one entry in `app/drawings.js`: its words in five languages and an SVG of 320 by 300. A `*` after a word means any ending is fine.

Text from a link or file is always shown as plain text, never as HTML, and the pages only allow scripts from their own site.

## Parts by others

Everything written for this project is in the public domain. These parts are not ours to give away, but they are free to use and share:

| Part | From | Licence |
| --- | --- | --- |
| `rhymes/*.csv` | Words from [Tatoeba](https://tatoeba.org/), sounds from [eSpeak NG](https://github.com/espeak-ng/espeak-ng) | [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) |
| `fonts/*.woff2` | Atkinson Hyperlegible Next, Alegreya, Caveat, Grandstander, Almendra and Courier Prime, made smaller and renamed | [SIL Open Font License](fonts/OFL.txt) |
| `app/mp4.js` | [Mediabunny](https://github.com/Vanilagy/mediabunny) | [MPL 2.0](https://mozilla.org/MPL/2.0/) |
| `voices/` (not in this repository) | [Piper voices](https://huggingface.co/rhasspy/piper-voices), eSpeak NG, ONNX Runtime | [voices/README.md](voices/README.md) |

Some words in the filter come from the [LDNOOBW list](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) (CC BY 4.0). The tunes in the music box are old enough to belong to everyone.

## Public domain

Released under [CC0 1.0](LICENSE): no rights reserved. The poems people make with it are their own.
