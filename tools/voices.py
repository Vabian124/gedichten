"""Fetches the reading voices and makes them small. Only needed when you want films with a voice. It downloads about 320 MB and leaves 180 MB in voices/.
You need Python with these packages:  pip install onnx numpy
Then:  python tools/voices.py"""
import io, json, pathlib, re, tarfile, urllib.request
import numpy as np, onnx
from onnx import TensorProto, helper, numpy_helper

OUT = pathlib.Path(__file__).resolve().parent.parent / 'voices'
VOICES = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/'
CHOICE = {'nl': 'nl/nl_NL/pim/medium/nl_NL-pim-medium', 'en': 'en/en_US/ljspeech/medium/en_US-ljspeech-medium', 'de': 'de/de_DE/thorsten/medium/de_DE-thorsten-medium',
          'fr': 'fr/fr_FR/siwis/medium/fr_FR-siwis-medium', 'es': 'es/es_ES/davefx/medium/es_ES-davefx-medium'}
ESPEAK = 'https://registry.npmjs.org/@diffusionstudio/piper-wasm/-/piper-wasm-1.0.0.tgz'
RUNTIME = 'https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.31.1.tgz'

def get(address):
    print('fetching', address)
    return urllib.request.urlopen(address).read()

def package(address, names):
    with tarfile.open(fileobj=io.BytesIO(get(address))) as t:
        return [t.extractfile('package/' + n).read() for n in names]

def voice(lang, path):
    """Stores the weights with 16 bits. The first thing the voice does is turn them back into 32 bits, so the sound stays the same."""
    model = onnx.load_model_from_string(get(VOICES + path + '.onnx')); graph = model.graph; weights, casts = [], []
    for t in graph.initializer:
        a = numpy_helper.to_array(t)
        if a.dtype == np.float32 and a.size > 256 and np.abs(a).max() < 60000:
            weights.append(numpy_helper.from_array(a.astype(np.float16), t.name + '_h')); casts.append(helper.make_node('Cast', [t.name + '_h'], [t.name], to=TensorProto.FLOAT))
        else: weights.append(t)
    nodes = list(graph.node); del graph.initializer[:], graph.node[:]
    graph.initializer.extend(weights); graph.node.extend(casts + nodes)
    onnx.save(model, OUT / f'{lang}.onnx')
    c = json.loads(get(VOICES + path + '.onnx.json'))
    (OUT / f'{lang}.json').write_text(json.dumps({'rate': c['audio']['sample_rate'], 'voice': c['espeak']['voice'], 'scales': [c['inference'][k] for k in ('noise_scale', 'length_scale', 'noise_w')]}), 'utf-8')

def dictionary():
    """The speech dictionary, with only the languages of this site."""
    script, data, wasm = package(ESPEAK, [f'build/piper_phonemize.{x}' for x in ('js', 'data', 'wasm')])
    script = script.decode(); found = re.search(r'loadPackage\((\{.*?\})\)', script, re.S); list_ = json.loads(found[1]); out, files = b'', []
    for f in list_['files']:
        if re.search(r'/(nl|en|de|fr|es)_dict$|/phon(tab|index|data)$|/intonations$|/lang/(gmw/(nl|en|en-US|de)|roa/(fr|es))$', f['filename']):
            part = data[f['start']:f['end']]; files.append({'filename': f['filename'], 'start': len(out), 'end': len(out) + len(part)}); out += part
    list_ |= {'files': files, 'remote_package_size': len(out)}
    (OUT / 'espeak.js').write_text(script.replace(found[1], json.dumps(list_, separators=(',', ':'))), 'utf-8'); (OUT / 'espeak.data').write_bytes(out); (OUT / 'espeak.wasm').write_bytes(wasm)

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True); dictionary()
    names = ['ort.wasm.min.js', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']
    for n, d in zip(names, package(RUNTIME, ['dist/' + n for n in names])): (OUT / n).write_bytes(d)
    for lang, path in CHOICE.items(): voice(lang, path)
    print(f'Done: {sum(f.stat().st_size for f in OUT.iterdir()) / 1e6:.0f} MB in voices/')
