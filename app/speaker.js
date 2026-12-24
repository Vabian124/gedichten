// Turns text into speech with a Piper voice: eSpeak NG makes sounds of the words, ONNX Runtime Web makes a voice of the sounds.
let engine = null, now = '', voice, model;
async function get(address, count) {
  const a = await fetch(address); if (!a.ok) throw new Error(a.status + ' ' + address);
  const parts = [], r = a.body.getReader();
  for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); count(value.length); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
const sounds = text => new Promise((yes, no) => createPiperPhonemize({ print: x => yes(JSON.parse(x).phoneme_ids), printErr: x => no(new Error(x)), wasmBinary: engine.wasm, getPreloadedPackage: () => engine.data, locateFile: f => f })
  .then(m => m.callMain(['-l', voice.voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data'])).catch(e => { if (!(e && e.name === 'ExitStatus')) no(e); }));

onmessage = async ({ data: m }) => {
  try {
    let done = 0; const total = 49e6, count = n => postMessage({ loaded: Math.min(1, (done += n) / total) });
    if (!engine) {
      importScripts(m.from + 'ort.wasm.min.js', m.from + 'espeak.js');
      const [ort_, wasm, data] = await Promise.all(['ort-wasm-simd-threaded.wasm', 'espeak.wasm', 'espeak.data'].map(f => get(m.from + f, count)));
      ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = m.from; ort.env.wasm.wasmBinary = ort_.buffer;
      engine = { wasm: wasm.buffer, data: data.buffer };
    }
    if (now !== m.lang) {
      voice = await (await fetch(m.from + m.lang + '.json')).json();
      model = await ort.InferenceSession.create(await get(m.from + m.lang + '.onnx', count), { executionProviders: ['wasm'] }); now = m.lang;
    }
    for (let i = 0; i < m.texts.length; i++) {
      const text = m.texts[i].replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 500);
      if (!/[\p{L}\p{N}]/u.test(text)) { postMessage({ i }); continue; }
      const ids = await sounds(text), long = BigInt64Array.from(ids, BigInt);
      const out = await model.run({ input: new ort.Tensor('int64', long, [1, ids.length]), input_lengths: new ort.Tensor('int64', [BigInt(ids.length)], [1]), scales: new ort.Tensor('float32', [voice.scales[0], voice.scales[1] * 1.12, voice.scales[2]], [3]) });
      const sound = new Float32Array(out.output.data); postMessage({ i, sound, rate: voice.rate }, [sound.buffer]);
    }
  } catch (e) { postMessage({ error: String(e && e.message || e) }); }
};
