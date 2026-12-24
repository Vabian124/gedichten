// A voice that reads the poem, for the film. It runs on the phone itself, in a script of its own so the page stays smooth. Nothing is sent anywhere.
let speaker = null;
function speak(texts, l, progress, stopped) {
  return new Promise((yes, no) => {
    const made = [], quit = e => { clearInterval(look); if (e) { speaker && speaker.terminate(); speaker = null; no(e); } else yes(made); };
    const look = setInterval(() => { if (stopped()) { speaker.terminate(); speaker = null; clearInterval(look); yes(null); } }, 250);
    speaker ??= new Worker(PAGE.files.speaker);
    speaker.onerror = e => quit(new Error(e.message || 'voice'));
    speaker.onmessage = ({ data: m }) => {
      if (m.error) return quit(new Error(m.error));
      if (m.loaded) return progress(m.loaded * .6);
      if (m.sound) { const b = new AudioBuffer({ numberOfChannels: 1, length: Math.max(1, m.sound.length), sampleRate: m.rate }); b.copyToChannel(m.sound, 0); made[m.i] = b; }
      progress(.6 + .4 * (m.i + 1) / texts.length);
      if (m.i === texts.length - 1) quit();
    };
    speaker.postMessage({ texts, lang: l, from: new URL(PAGE.up + 'voices/', location.href).href });
  });
}
