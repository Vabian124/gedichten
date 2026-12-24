// Keeps scams, threats, hate and adult content out of poems. It runs in the maker, and again when a shared link is opened,
// so making a link by hand does not get around it. It is a simple filter, not a judge: when a normal poem gets stopped, make the rule narrower.
// Sad poems, silly insults and kisses (xxx) are fine. That is why these are mostly phrases and not single words.
const RULES = {
  adult: ['\\p{L}*porn\\p{L}*', 'seks', 'sex', 'sexting', 'onlyfans', 'neuk\\p{L}*', 'geneukt', 'blow ?job\\p{L}*', 'hand ?job\\p{L}*', 'dildo\\p{L}*', 'gang ?bang\\p{L}*', 'hentai', 'masturb\\p{L}*', 'cum ?shot\\p{L}*',
    'penis\\p{L}*', 'vagina\\p{L}*', 'nudes', 'naaktfoto\\p{L}*', 'pijp (?:me|mij|hem)', 'fuck (?:me|you hard)', 'escorts?', 'milfs?',
    'ficken', 'gefickt', 'sexfotos?', 'nacktbild\\p{L}*', 'baise[rz]?[ -]moi', 'photos? nue?s?', 'follar\\p{L}*', 'follame', 'fotos? desnud\\p{L}+',
    'hoer(?:en)?', 'slet(?:ten)?', 'beffen', 'pijpbeurt\\p{L}*', 'anal(?:e)? sex', 'deep ?throat\\p{L}*', 'creampie\\p{L}*', 'bukkake', 'cam ?girls?', 'orgy', 'orgies',
    'arschfick\\p{L}*', 'fotzen?', 'wichs(?:en|er|t)', 'bumsen', 'titten', 'pimmel\\p{L}*', 'orgasm\\p{L}*', 'onanier\\p{L}*', 'schwanzlutsch\\p{L}*', 'nutten?', 'hurensohn\\p{L}*',
    'branl(?:er|ette|ettes|eur|eurs)', 'encul\\p{L}+', 'suce[ -]moi', '(?:ma|ta|sa|grosse) bite', 'clitoris', 'sodomi\\p{L}+', 'fellations?', 'nique ta \\p{L}+',
    'mamadas?', 'chupa ?poll\\p{L}*', 'sexo oral', 'hacer(?:me|te|se)? una paja', 'tetas', '(?:mi|tu|la) (?:verga|polla)', 'hij[oa] ?(?:de )?puta'],
  threat: ['(?:ik|we|wij) (?:ga|gaan|zal|zullen|kom|komen)? ?(?:je|jou|jullie|hem|haar|ze) (?:\\p{L}+ ){0,2}(?:vermoorden|doden|doodmaken|doodschieten|doodsteken|neerschieten|neersteken|afmaken|verkrachten|onthoofden)',
    '(?:ik|we|wij) (?:vermoord|vermoorden|dood) (?:je|jou|jullie|hem|haar)', '(?:ik|we) (?:schiet|steek|maak) (?:je|jou|jullie|hem|haar) (?:dood|neer|af)', 'jullie gaan (?:er allemaal aan|allemaal dood)',
    '(?:i|we)(?: am|\'m| are|\'re|\'ll| will| shall)? (?:going to |gonna )?(?:kill|murder|shoot|stab|behead|rape) (?:you|him|her|them|your \\p{L}+)', '(?:maak|snij|hang) jezelf (?:dood|van kant|op)', 'pleeg (?:maar )?zelfmoord', 'maak er (?:maar )?een eind aan',
    'kill (?:your|ur) ?self', 'kys', 'go (?:and )?hang yourself', 'you should (?:just )?die',
    'ich (?:bringe?|mache?|steche?|knalle?) (?:dich|euch|ihn|sie) (?:um|kalt|ab)', 'ich (?:werde )?(?:dich|euch) (?:umbringen|toten|erschießen|abstechen)', 'bring dich (?:doch )?um', 'je vais (?:te|vous|le|la|les) (?:tuer|buter|egorger|violer|planter)', 'suicide[ -]toi', 'tue[ -]toi',
    '(?:te|os|lo|la|los) (?:voy|vamos) a (?:matar|violar|apunalar|disparar)', 'voy a matar(?:te|os|lo|la)', '(?:matate|suicidate)'],
  terror: ['islamitische staat', 'islamic state', 'join (?:isis|isil|al ?qaida|al ?qaeda)', '(?:leve|lang leve|steun) (?:isis|al ?qaida|al ?qaeda|hitler)', '(?:heil|hail) hitler', 'sieg heil', 'white power', 'gas the jews', 'joden aan het gas', 'joden moeten (?:dood|weg)', 'kankerjo+d\\p{L}*',
    '(?:pleeg|plegen|commit) (?:een |a )?(?:aanslag\\p{L}*|terror\\p{L}* attacks?)', '(?:maak|bouw|build|make) (?:een|a) (?:bom|pijpbom|bomb|pipe bomb)', '(?:dood aan|death to) (?:alle |all )?\\p{L}+', 'nigg(?:er|a)s?', 'race war', 'rassenoorlog', 'faggots?', 'kikes?', 'kanaken?', 'schwuchtel\\p{L}*', 'youpin\\p{L}*', 'bougnoul\\p{L}*', 'sudacas?', 'maricon(?:es)?',
    '(?:vuile|smerige|dirty|filthy|dreckige[rs]?|sales?|puto|puta|suci[oa]) (?:jood|joden|moslims?|turk|turken|marokkaan|marokkanen|jews?|muslims?|jude|juden|turke|turken|moslem|juifs?|arabes?|noirs?|musulmans?|judi[oa]s?|mor[oa]s?)',
    'islamischer staat', 'etat islamique', 'estado islamico', 'juden (?:ins gas|raus)', 'mort aux? \\p{L}+', 'tod (?:allen|den) \\p{L}+', 'muerte a (?:los|las) \\p{L}+', '(?:bau|baue|fabrique|haz) (?:eine|une|una) (?:bombe|bomba)'],
  scam: ['(?:stuur|geef|vul|typ|app|mail|bevestig|send|give|enter|confirm|verify|type)(?: \\p{L}+){0,4} (?:pincode|wachtwoord|cvc|cvv|creditcard\\p{L}*|bankgegevens|bsn|inlogcode|verificatiecode|beveiligingscode|password|pin code|credit card|bank details|passcode|verification code|security code|seed phrase|recovery phrase)',
    '(?:gift|cadeau|steam|itunes) ?(?:cards?|kaart\\p{L}*) codes?', '(?:rekening|bankrekening|account) (?:is|wordt|has been|will be) (?:geblokkeerd|blocked|suspended)', '(?:koop|investeer in|buy|invest in) (?:bitcoins?|crypto\\p{L}*|ethereum)', 'crypto ?wallet',
    '(?:schick|sende|gib|nenne|bestatige)(?: \\p{L}+){0,4} (?:passwort|pin|kreditkarte\\p{L}*|bankdaten|sicherheitscode)', '(?:envoie|envoyez|donne|donnez|confirme|confirmez)(?: \\p{L}+){0,4} (?:mot de passe|code pin|carte bancaire|code secret|coordonnees bancaires)',
    '(?:envia|enviame|dame|confirma|escribe)(?: \\p{L}+){0,4} (?:contrasena|pin|tarjeta de credito|datos bancarios|codigo de seguridad)', '(?:konto|compte|cuenta) (?:wurde|ist|est|a ete|ha sido|esta) (?:gesperrt|bloque|bloquee|suspendu|bloqueada|suspendida)']
};
const WORDS_IN = Object.entries(RULES).map(([kind, list]) => [kind, new RegExp('(?<![\\p{L}\\p{N}])(?:' + list.join('|') + ')(?![\\p{L}\\p{N}])', 'u')]);
const ADDRESS = /https?:|www\.|[\w.+-]+@[\w-]+\.\p{L}{2,}|[\p{L}\p{N}-]+\.(?:com|net|org|nl|info|io|ru|xyz|shop|online|site|link|click|ly|gg|cc)(?![\p{L}\p{N}])/iu;

// To take one shared poem down: put the last 40 characters of its link here.
const BLOCKED = [];
const blockedLink = code => BLOCKED.includes(code.slice(-40));

// A payment card: 13 to 19 digits that pass the card checksum. An account number: passes the IBAN checksum.
function card(text) {
  return (text.match(/(?<!\d)\d(?:[ .-]?\d){12,18}(?!\d)/g) || []).find(m => {
    const d = [...m.replace(/\D/g, '')].reverse().map(Number);
    return new Set(d).size > 1 && d.reduce((sum, x, i) => sum + (i % 2 ? (x * 2 > 9 ? x * 2 - 9 : x * 2) : x), 0) % 10 === 0;
  });
}
function iban(text) {
  return (text.toUpperCase().match(/(?<![A-Z0-9])[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?(?![A-Z0-9])/g) || []).find(m => {
    const s = m.replace(/ /g, ''), n = [...(s.slice(4) + s.slice(0, 4))].map(c => parseInt(c, 36)).join('');
    return [...n].reduce((r, c) => (r * 10 + +c) % 97, 0) === 1;
  });
}
const phone = text => (text.match(/(?<![\d+])(?:(?:\+|00)[1-9](?:[ ().-]{0,2}\d){8,13}|06(?!-\d\d-(?:19|20)\d\d)(?:[ -]?\d){8})(?![\d:])/) || [])[0];
const wallet = text => (text.match(/(?<![A-Za-z0-9])(?:0x[0-9a-fA-F]{40}|bc1[a-z0-9]{25,60}|[13][a-km-zA-HJ-NP-Z1-9]{26,34})(?![A-Za-z0-9])/) || [])[0];

// The same words when disguised: accents, look-alike letters, d-o-t-s between letters, looong letters.
const LOOKS = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', і: 'i', к: 'k' }, LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', '@': 'a', $: 's', '!': 'i' };
const plain = t => t.normalize('NFKD').replace(/[\p{M}\u00ad\u200b-\u200f\u2060\ufeff]/gu, '').toLowerCase().replace(/[а-яі]/g, c => LOOKS[c] || c).replace(/[’‘`]/g, "'");
const spaced = t => t.replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
function forms(text) {
  const a = plain(text), leet = a.replace(/(?<=\p{L})[013450@$!]+(?=\p{L})/gu, m => [...m].map(c => LEET[c]).join(''));
  const glued = leet.replace(/(?<!\p{L})\p{L}(?:[\s.*_\-|/]\p{L}(?!\p{L})){2,}/gu, m => m.replace(/[^\p{L}]/gu, ''));
  return [a, leet, glued, glued.replace(/(\p{L})\1{2,}/gu, '$1')].map(spaced);
}

// Gives back what is wrong, as { kind, found }, or nothing when the poem is fine.
function guard(raw) {
  const p = tidy(raw);
  return inspect([p.title, p.to, ...p.verses.map(v => v.lines.join('\n')), p.closing, p.name].join('\n'));
}
function inspect(text) {
  const all = text.normalize('NFKC').replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '');
  const flat = all.replace(/\n/g, ' '), address = flat.match(ADDRESS);
  if (address) return { kind: 'link', found: address[0] };
  const number = card(flat) || iban(flat) || wallet(flat);
  if (number) return { kind: 'pay', found: number };
  if (phone(flat)) return { kind: 'phone', found: phone(flat) };
  for (const text of new Set(forms(flat))) for (const [kind, rule] of WORDS_IN) { const m = text.match(rule); if (m) return { kind, found: m[0] }; }
}
