// Keeps scams, threats, hate and adult content out of poems. It runs in the maker, and again when a shared link is opened,
// so making a link by hand does not get around it. It is a simple filter, not a judge: when a normal poem gets stopped, make the rule narrower.
// Sad poems, silly insults and kisses (xxx) are fine. That is why these are mostly phrases and not single words.
// No lookbehind in this file: phones with iOS 16.3 or older can't read it, and they have to be able to open a poem.
const PEOPLE = "(?:(?:alle|de|die|all|the|tous les|les|los|las|todos los|allen) )?(?:buren|mensen|kinderen|neighbou?rs|people|nachbarn|menschen|voisins|gens|vecinos|jo+den|jood|moslims?|christenen|ongelovigen|turken|marokkanen|homo ?'?s|flikkers|negers?|zwarten|blanken|vluchtelingen|buitenlanders|asielzoekers|vrouwen|mannen|politie|agenten|iedereen|jullie|jews?|muslims?|christians|infidels|gays|blacks|whites|refugees|immigrants|foreigners|women|cops|police|everyone|juden|muslimen?|moslems?|christen|unglaubigen|auslandern?|fluchtlingen?|schwulen|frauen|bullen|juifs?|musulmans?|chretiens|arabes|noirs|blancs|homos|flics|migrants|femmes|judios?|musulmanes|cristianos|moros|negros|maricones|gais|inmigrantes|mujeres|policias?|israel|amerika|america|palesti\\p{L}*)";
const RULES = {
  adult: ['\\p{L}*porn\\p{L}*', 'seks', 'sexx*', 'sexting', 'onlyfans', 'neuk\\p{L}*', 'geneukt', 'blow ?job\\p{L}*', 'hand ?job\\p{L}*', 'dildo\\p{L}*', 'gang ?bang\\p{L}*', 'hentai', 'masturb\\p{L}*', 'cum ?shot\\p{L}*',
    'penis(?:se)?n?', 'penissen', "vagina(?:'?s)?", 'nudes', 'naaktfoto\\p{L}*', 'pijp (?:me|mij|hem)', 'fuck (?:me|you hard)', 'escort ?(?:services?|dames?|girls?|bureau)', 'milfs?',
    'ficken', 'gefickt', 'sexfotos?', 'nacktbild\\p{L}*', 'baise[rz]?[ -]moi', 'photos? nue?s?', 'follar\\p{L}*', 'follame', 'fotos? desnud\\p{L}+',
    'hoer(?:en)?', 'slet(?:ten)?', 'beffen', 'pijpbeurt\\p{L}*', 'anal(?:e)? sex', 'deep ?throat\\p{L}*', 'creampie\\p{L}*', 'bukkake', 'cam ?girls?', 'orgy', 'orgies',
    'arschfick\\p{L}*', 'fotzen?', 'wichs(?:en|er|t)', 'bumsen', 'titten', 'pimmel\\p{L}*', 'orgasm\\p{L}*', 'onanier\\p{L}*', 'schwanzlutsch\\p{L}*', 'nutten?', 'hurensohn\\p{L}*',
    'branl(?:er|ette|ettes|eur|eurs)', 'encul\\p{L}+', 'suce[ -]moi', '(?:ma|ta|sa|grosse) bite', 'clitoris', 'sodomi\\p{L}+', 'fellations?', 'nique ta \\p{L}+',
    'mamadas?', 'chupa ?poll\\p{L}*', 'sexo oral', 'hacer(?:me|te|se)? una paja', 'tetas', '(?:mi|tu|su) (?:verga|polla)', 'chup\\p{L}+ (?:la |mi |una )?(?:verga|polla)', 'hij[oa] ?(?:de )?puta'],
  threat: ['(?:ik|we|wij) (?:ga|gaan|zal|zullen|kom|komen)? ?(?:je|jou|jullie|hem|haar|ze) (?:\\p{L}+ ){0,2}(?:vermoorden|doden|doodmaken|doodschieten|doodsteken|neerschieten|neersteken|verkrachten|onthoofden)', '(?:ik|we|wij) (?:ga|gaan|zal|zullen|kom|komen) (?:je|jou|jullie) (?:allemaal )?afmaken',
    '(?:ik|we|wij) (?:vermoord|vermoorden|dood) (?:je|jou|jullie|hem|haar)', '(?:ik|we) (?:schiet|schieten|steek|steken|maak|maken) (?:je|jou|jullie|hem|haar) (?:allemaal |echt |nog |zo ){0,2}(?:dood|neer|af(?! en toe))', 'jullie gaan (?:er allemaal aan|allemaal dood)',
    '(?:i|im|we)(?: am|\'m| are|\'re|\'ll| will| shall)? (?:going to |gonna )?(?:kill|murder|shoot|stab|behead|rape) (?:you|him|her|them|your \\p{L}+)', '(?:maak|snij|hang) jezelf (?:dood|van kant|op)', 'pleeg (?:maar )?zelfmoord', 'maak er (?:maar )?een eind aan',
    'kill (?:your|ur) ?self', 'kys', 'go (?:and )?hang yourself', 'you should (?:just )?die',
    'ich (?:bringe?|mache?|steche?|knalle?) (?:dich|euch|ihn|sie) (?:um(?! de[nr] | die )|kalt|ab)', 'ich (?:tote|ermorde|erschieße|ersteche) (?:dich|euch|ihn|sie)', 'ich (?:werde )?(?:dich|euch) (?:umbringen|toten|erschießen|abstechen)', 'bring dich (?:doch )?um', 'je vais (?:te|vous|le|la|les) (?:tuer(?! de rire)|buter|egorger|violer)', 'je (?:te|vous|le|la|les) (?:tue(?! de rire)|bute|egorge|viole)', 'suicide[ -]toi', 'tue[ -]toi',
    '(?:te|os|lo|la|los) (?:voy|vamos) a (?:matar|violar|apunalar|disparar)', 'voy a matar(?:te|os|lo|la)', '(?:te|os|lo|la|los) matare(?:mos)?', '(?:matate|suicidate)'],
  terror: ['islamitische staat', 'islamic state', 'join (?:isis|isil|al ?qaida|al ?qaeda)', '(?:leve|lang leve|steun) (?:isis|al ?qaida|al ?qaeda|hitler)', '(?:heil|hail) hitler', 'sieg heil', 'white power', 'gas the jews', 'joden aan het gas', 'joden (?:moeten (?:dood|weg)|vergassen|uitroeien)', 'vergas (?:de |alle )?joden', 'kankerjo+d\\p{L}*',
    '(?:pleeg|plegen|commit) (?:een |a )?(?:aanslag\\p{L}*|terror\\p{L}* attacks?)', '(?:maak|bouw|build|make) (?:een|a) (?:bom|bomb)(?! van | of | met )', '(?:pijpbom\\p{L}*|pipe ?bombs?|rohrbomben?|autobom\\p{L}*)', '(?:dood aan|death to|weg met) ' + PEOPLE, 'nigg(?:er|a)s?', 'race war', 'rassenoorlog', 'faggots?', 'kikes?', 'kanaken?', 'schwuchtel\\p{L}*', 'youpin\\p{L}*', 'bougnoul\\p{L}*', 'sudacas?', 'maricon(?:es)?',
    '(?:vuile|smerige|dirty|filthy|dreckige[rs]?|sales?|puto|puta|suci[oa]) (?:jood|joden|moslims?|turk|turken|marokkaan|marokkanen|jews?|muslims?|jude|juden|turke|turken|moslem|juifs?|arabes?|noirs?(?! et )|musulmans?|judi[oa]s?|mor[oa]s?)',
    'islamischer staat', 'etat islamique', 'estado islamico', 'juden (?:ins gas|raus|vergasen|vernichten)', '(?:mort aux?|a mort|tod|muerte a) (?:den )?' + PEOPLE, '(?:bau|baue|fabrique|haz) (?:eine|une|una) (?:bombe|bomba)(?! aus | de )'],
  scam: ['(?:stuur|geef|vul|typ|app|mail|bevestig|send|give|enter|confirm|verify|type)(?: \\p{L}+){0,4} (?:pincode|wachtwoord|cvc|cvv|creditcard\\p{L}*|bankgegevens|bsn|inlogcode|verificatiecode|beveiligingscode|password|pin code|credit card|bank details|passcode|verification code|security code|seed phrase|recovery phrase)',
    '(?:gift|cadeau|steam|itunes) ?(?:cards?|kaart\\p{L}*) codes?', '(?:rekening|bankrekening|account) (?:is|wordt|has been|will be) (?:geblokkeerd|blocked|suspended)', '(?:koop|investeer in|buy|invest in) (?:bitcoins?|crypto\\p{L}*|ethereum)', 'crypto ?wallet',
    '(?:wat is|what(?: is|\'s)|wie ist|wie lautet|quel est|cual es) (?:je|jouw|your|dein|ton|votre|tu) (?:wachtwoord|pincode|password|pin|passwort|mot de passe|contrasena)', '(?:schick|sende|gib|nenne?|bestatige)(?: \\p{L}+){0,4} (?:passwort|pin|kreditkarte\\p{L}*|bankdaten|sicherheitscode)', '(?:envoie|envoyez|donne|donnez|confirme|confirmez)(?: \\p{L}+){0,4} (?:mot de passe|code pin|carte bancaire|code secret|code de (?:la |ta |votre )?carte|coordonnees bancaires)',
    '(?:envia|enviame|dame|confirma|escribe)(?: \\p{L}+){0,4} (?:contrasena|pin|tarjeta de credito|datos bancarios|codigo de seguridad)', '(?:konto|compte|cuenta) (?:wurde|ist|est|a ete|ha sido|esta) (?:gesperrt|bloque|bloquee|suspendu|bloqueada|suspendida)']
};
const WORDS_IN = Object.entries(RULES).map(([kind, list]) => [kind, new RegExp('(?:^|[^\\p{L}\\p{N}])(' + list.join('|') + ')(?![\\p{L}\\p{N}])', 'u')]);
// Web addresses. Endings that are also a word ("klaar.de zon") only count at the end of a line, before a slash, or after a word like "visit".
const ENDINGS = 'com|net|org|nl|info|io|ru|xyz|shop|online|site|link|click|ly|gg|cc|eu|app|dev|store|tk|top|biz|tv|club|vip|co\\.uk|org\\.uk';
const ADDRESS = [
  /https?\s?:|www\.|[\w.+-]+@[\w-]+\.\p{L}{2,}/iu,
  new RegExp(`[\\p{L}\\p{N}-]+\\.(?:${ENDINGS}|${ENDINGS.toUpperCase()})(?![\\p{L}\\p{N}])`, 'u'),
  /[\p{L}\p{N}-]+\.\p{L}{2,}\/[\p{L}\p{N}]/u,
  /[\p{L}\p{N}-]{3,}\.(?:de|fr|es|be|me|it|ch|at|us|pl|uk)(?=\s*(?:\n|$))/mu,
  /(?:^|[^\p{L}])(?:naar|op|via|bezoek|auf|unter|besuche?|sur|visite[rz]?|en|visita|on|see|visit|site) [\p{L}\p{N}-]{3,}\.(?:de|fr|es|be|me|it|ch|at|us|pl|uk)(?![\p{L}\p{N}])/iu,
  /[\p{L}\p{N}-]{3,} (?:\.|\(?(?:punt|dot|punkt|point|punto)\)?) (?:nl|com|net|org|de|fr|es|be|eu)(?![\p{L}\p{N}])/iu
];

// To take one shared poem down: put the last 40 characters of its link here.
const BLOCKED = [];
const blockedLink = code => BLOCKED.includes(code.slice(-40));

// Numbers that stand together, with the spaces and dashes between them.
const runs = text => text.match(/\d(?:[ .\/()-]{0,2}\d)*/g) || [];
// A payment card: 13 to 19 digits that pass the card checksum. An account number: passes the IBAN checksum.
function card(text) {
  return (text.match(/\d(?:[ .-]?\d)*/g) || []).find(m => {
    const d = [...m.replace(/\D/g, '')].reverse().map(Number);
    return d.length > 12 && d.length < 20 && new Set(d).size > 1 && d.reduce((sum, x, i) => sum + (i % 2 ? (x * 2 > 9 ? x * 2 - 9 : x * 2) : x), 0) % 10 === 0;
  });
}
function iban(text) {
  return (' ' + text.toUpperCase()).match(/[^A-Z0-9][A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?(?![A-Z0-9])/g)?.map(m => m.slice(1)).find(m => {
    const s = m.replace(/ /g, ''), n = [...(s.slice(4) + s.slice(0, 4))].map(c => parseInt(c, 36)).join('');
    return [...n].reduce((r, c) => (r * 10 + +c) % 97, 0) === 1;
  });
}
// Phone numbers as they are written in the countries of the five languages. Dates and counting to ten are fine.
function phone(text) {
  const far = text.match(/(?:^|[^\d+])((?:\+|00)[1-9](?:[ ().-]{0,2}\d){8,13})(?![\d:])/); if (far) return far[1];
  const us = text.match(/(?:^|[^\d])(\(\d{3}\) ?\d{3}[ .-]?\d{4}|\d{3}[.-]\d{3}[.-]\d{4})(?!\d)/); if (us) return us[1];
  return runs(text).find(m => {
    const d = m.replace(/\D/g, '');
    if ('01234567890123456789'.includes(d) || '98765432109876543210'.includes(d) || /^\d\d?[ .\/-]\d\d?[ .\/-](?:19|20)\d\d/.test(m)) return false;
    return /^0[1-9]\d{7,10}$/.test(d) || /^[679]\d{8}$/.test(d) && /^\d{9}$|^\d{3} \d{3} \d{3}$|^\d{3} \d\d \d\d \d\d$/.test(m);
  });
}
const wallet = text => (text.match(/(?:^|[^A-Za-z0-9])(0x[0-9a-fA-F]{40}|bc1[a-z0-9]{25,60}|[13][a-km-zA-HJ-NP-Z1-9]{26,34})(?![A-Za-z0-9])/) || [])[1];

// The same words when disguised: accents, look-alike letters, d-o-t-s between letters, looong letters.
const LOOKS = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', і: 'i', к: 'k' }, LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', '@': 'a', $: 's', '!': 'i' };
const plain = t => t.normalize('NFKD').replace(/[\p{M}\u00ad\u200b-\u200f\u2060\ufeff]/gu, '').toLowerCase().replace(/[а-яі]/g, c => LOOKS[c] || c).replace(/[’‘`]/g, "'");
const spaced = t => t.replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
function forms(text) {
  const a = plain(text), leet = a.replace(/(\p{L})([01345@$!]+)(?=\p{L})/gu, (m, before, x) => before + [...x].map(c => LEET[c]).join(''));
  const glued = leet.replace(/(^|[^\p{L}])(\p{L}(?:[\s.*_\-|/]\p{L}(?!\p{L})){2,})/gu, (m, before, x) => before + x.replace(/[^\p{L}]/gu, ''));
  return [a, leet, glued, glued.replace(/(\p{L})\1{2,}/gu, '$1')].map(spaced);
}

// Gives back what is wrong, as { kind, found }, or nothing when the poem is fine.
function guard(raw) {
  const p = tidy(raw);
  return inspect([p.title, p.to, ...p.verses.map(v => [...v.lines, v.by || ''].join('\n')), p.closing, p.name].join('\n'));
}
function inspect(text) {
  const all = text.normalize('NFKC').replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '');
  const flat = all.replace(/\n/g, ' ');
  for (const rule of ADDRESS) { const m = all.match(rule) || rule !== ADDRESS[3] && flat.match(rule); if (m) return { kind: 'link', found: m[0].trim() }; }
  const number = card(flat) || iban(flat) || wallet(flat);
  if (number) return { kind: 'pay', found: number };
  if (phone(flat)) return { kind: 'phone', found: phone(flat) };
  for (const text of new Set(forms(flat))) for (const [kind, rule] of WORDS_IN) { const m = text.match(rule); if (m) return { kind, found: m[1] }; }
}
