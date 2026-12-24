# Reading voices

These files make it possible to have a poem read aloud in a film, inside the browser. They are not in this repository, because they are large and have licences of their own. Without them everything else works; the choice for a reading voice is simply not shown.

`tools/voices.py` fetches them and makes them small: it keeps five languages of the speech dictionary (1 MB instead of 18) and stores the weights of the voices in half precision (31 MB instead of 60, with no audible difference).

| File | From | Licence |
| --- | --- | --- |
| `nl.onnx` | Piper voice nl_NL-pim-medium | CC0 |
| `en.onnx` | Piper voice en_US-ljspeech-medium | public domain |
| `de.onnx` | Piper voice de_DE-thorsten-medium | CC0 |
| `fr.onnx` | Piper voice fr_FR-siwis-medium, SIWIS French Speech Synthesis Database | CC BY 4.0 |
| `es.onnx` | Piper voice es_ES-davefx-medium | CC0 |
| `espeak.js`, `espeak.wasm`, `espeak.data` | [piper-wasm](https://www.npmjs.com/package/@diffusionstudio/piper-wasm) 1.0.0 with [eSpeak NG](https://github.com/espeak-ng/espeak-ng) | MIT and GPL-3.0-or-later |
| `ort.wasm.min.js`, `ort-wasm-simd-threaded.*` | [onnxruntime-web](https://github.com/microsoft/onnxruntime) 1.31.1 | MIT |

The voices come from [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices). The source of eSpeak NG is at the address above.
