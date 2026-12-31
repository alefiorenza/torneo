window.motore=(function(){
/* IL TORNEO DELLE CATTIVE - quiz per tre squadre
   Si incolla in Google Apps Script nel file Codice.gs.
   Qui sopra si cambiano PIN, componenti e domande. */

var PIN = '';          // PIN per entrare in regia
var INDIRIZZO = '';        // lasciare vuoto; si riempie solo se il QR porta alla pagina sbagliata

var SQUADRE = ['La Mela', 'La Rosa', 'La Lampada'];
var COMPONENTI = [
  'Caterina, Diletta, Lorenza, Matilda, Michelangelo',
  'Francesco, Lucrezia, Sara, Silvia, Tecla',
  'Damiano, Jacopo, Mariachiara, Simona, Vittoria'
];

var SECONDI = { lampo: 25, triello: 25, furto: 15, colpo: 25, mimo: 60, disegno: 60 };
var PUNTI = { giusta: 1, scossa: -2, veloce: 1, triello: 1, errore: -1, colpo: 2 }; // colpo: quanti punti ruba il colpo cattivo
var QUANTE = { scossa: 3, mimo: 3, lampo: 6, canzoni: 3, chisono: 3, disegno: 3, sfida: 3, triello: 9, colpo: 3 }; // quante volte si gioca in ogni manche
var CORTA = { scossa: 1, mimo: 1, lampo: 2, canzoni: 1, chisono: 1, disegno: 1, sfida: 1, triello: 3, colpo: 1 }; // prova breve

/* Manche 1. Una tabella per categoria. "intruso" è la risposta che dà la scossa. */
var SCOSSA = [
{ c: 'Fiabe classiche', l: 'facile', d: 'Sono i sette nani', giuste: ['Brontolo', 'Cucciolo', 'Dotto', 'Eolo', 'Gongolo', 'Mammolo', 'Pisolo'], intruso: 'Tontolo', nota: 'Tontolo non esiste.' },
{ c: 'Cattivi', l: 'difficile', d: 'Sono cattivi Disney', giuste: ['Ratcliffe', 'Clayton', 'Rourke', 'Frollo', 'Madame Medusa', 'Edgar', 'Shan Yu'], intruso: 'Febo', nota: 'Febo è il capitano buono del Gobbo di Notre Dame.' },
{ c: 'Animali', l: 'media', d: 'Compaiono nel Re Leone', giuste: ['Timon', 'Pumbaa', 'Rafiki', 'Zazu', 'Shenzi', 'Nala', 'Sarabi'], intruso: 'Shere Khan', nota: 'Shere Khan è la tigre del Libro della giungla.' },
{ c: 'Principesse', l: 'facile', d: 'Sono principesse dei film Disney', giuste: ['Ariel', 'Belle', 'Tiana', 'Aurora', 'Jasmine', 'Rapunzel', 'Biancaneve'], intruso: 'Trilli', nota: 'Trilli è una fata.' },
{ c: 'Pixar', l: 'media', d: 'Sono film Pixar', giuste: ['Up', 'Coco', 'Luca', 'Cars', 'Ratatouille', 'Inside Out', 'Wall-E'], intruso: 'Zootropolis', nota: 'Zootropolis è Disney, ma non Pixar.' },
{ c: 'Anni Novanta', l: 'difficile', d: 'Film Disney degli anni Novanta', giuste: ['Aladdin', 'Il re leone', 'Pocahontas', 'Hercules', 'Mulan', 'Tarzan', 'La bella e la bestia'], intruso: 'Lilo & Stitch', nota: 'Lilo & Stitch è del 2002.' }
];

/* Domande lampo. In ogni categoria la prima è facile (1 punto), la seconda difficile (2 punti). La prima risposta è quella giusta. */
var LAMPO = [
{ c: 'Emoji', q: [
{ e: '🐠🔍🌊', d: 'Che film è?', r: ['Alla ricerca di Nemo', 'La sirenetta', 'Oceania', 'Luca'] },
{ e: '🦙👑🧪', d: 'Che film è?', r: ["Le follie dell'imperatore", 'Encanto', 'Coco', 'La spada nella roccia'] }] },
{ c: 'A tavola', q: [
{ d: 'Dal menu di stasera: chi prepara gli sformatini di spinaci?', r: ['Kronk', 'Lumière', 'Tiana', 'Remy'] },
{ d: 'Dal menu di stasera: chi serve gli spaghetti a Lilli e il Vagabondo?', r: ['Tony', 'Luigi', 'Geppetto', 'Gusteau'] }] },
{ c: 'Canzoni', q: [
{ d: 'Chi canta "Lo stretto indispensabile"?', r: ['Baloo', 'Bagheera', 'Kaa', 'Shere Khan'] },
{ d: 'In quale film si canta "Dos oruguitas"?', r: ['Encanto', 'Coco', 'I tre caballeros', 'Saludos amigos'] }] },
{ c: 'Magia', q: [
{ d: "A che ora finisce l'incantesimo di Cenerentola?", r: ['A mezzanotte', 'Al tramonto', "All'alba", 'Alle undici'] },
{ d: 'Per Cenerentola, chi viene trasformato in cocchiere?', r: ['Il cavallo', 'Il cane', 'Il topo Gas', 'Il topo Giac'] }] },
{ c: 'Oggetti', q: [
{ d: "In quale film una padella diventa un'arma?", r: ['Rapunzel', 'Ratatouille', 'Mulan', 'La principessa e il ranocchio'] },
{ d: 'Che animale è in cima al bastone di Jafar?', r: ['Un cobra', "Un'aquila", 'Uno scorpione', 'Una tigre'] }] },
{ c: "Chi l'ha detto?", q: [
{ d: '"Verso l\'infinito e oltre!"', r: ['Buzz Lightyear', 'Woody', 'Wall-E', 'Saetta McQueen'] },
{ d: '"Il passato può fare male"', r: ['Rafiki', 'Mufasa', 'Merlino', 'Nonna Salice'] }] }
];

/* Mimo e disegno: facili (1 punto), medi (2), difficili (3). */
var LIVELLI = [{ c: 'Facile', l: '1 punto' }, { c: 'Medio', l: '2 punti' }, { c: 'Difficile', l: '3 punti' }];
var MIMI = [
['Pinocchio, a cui cresce il naso', 'Capitan Uncino in fuga dal coccodrillo'],
['Olaf che si scioglie al sole', 'Baloo che si gratta la schiena'],
['Remy che guida il cuoco tirandogli i capelli', 'Dory che si dimentica tutto']
];
var DISEGNI = [
['La carrozza zucca', 'Olaf', 'Nemo'],
['La casa che vola di Up', 'La torre di Rapunzel', 'La spada nella roccia'],
['La cena di Lilli e il Vagabondo', 'La balena di Pinocchio', 'La carica dei 101']
];
/* La musica la fa partire chi conduce. Film: 1 punto, film e titolo: 2 punti. */
var CANZONI = [
{ c: 'Classici', t: 'Bibbidi bobbidi bu', f: 'Cenerentola' },
{ c: 'Anni Novanta', t: 'Farò di te un uomo', f: 'Mulan' },
{ c: 'Recenti', t: 'Non si nomina Bruno', f: 'Encanto' },
{ c: 'Pixar', t: 'Ricordami', f: 'Coco' }
];
/* Quattro indizi, dal più difficile al più facile: 4, 3, 2, 1 punti. */
var CHISONO = [
{ c: 'Magia', t: 'Il Genio', i: ['Ho passato diecimila anni in uno spazio strettissimo', 'So imitare chiunque', 'Sono tutto blu', 'Esaudisco tre desideri'] },
{ c: 'Cattivi', t: 'Maga Magò', i: ['Odio il sole', 'Quando gioco baro', 'Posso trasformarmi in un animale', 'Ho sfidato Merlino a duello'] },
{ c: 'Animali', t: 'Sebastian', i: ['Lavoro per un re', "Dirigo l'orchestra", 'Un cuoco voleva mettermi in pentola', 'Sono un granchio'] },
{ c: 'Umani', t: 'Geppetto', i: ['Vivo con un gatto e un pesce rosso', 'Ho espresso un desiderio a una stella', 'Sono finito dentro una balena', 'Ho costruito un burattino'] },
{ c: 'Creature', t: 'Stitch', i: ['Sono nato in un laboratorio', 'Adoro Elvis', 'Mi hanno adottato in un canile', 'Vivo alle Hawaii con Lilo'] }
];

/* Manche 3. Per ogni categoria: domanda da 1 (facile), da 2, da 3 (difficile). */
var TRIELLO = [
  { c: 'Cattivi', q: [
    { d: 'Quale cattiva si prende la voce di Ariel?', r: ['Ursula', 'Malefica', 'Madre Gothel', 'Yzma'] },
    { d: 'Come si chiamano gli scagnozzi di Crudelia?', r: ['Gaspare e Orazio', 'Pena e Panico', 'Bianca e Bernie', 'Cip e Ciop'] },
    { d: 'Come si chiama il gatto della matrigna di Cenerentola?', r: ['Lucifero', 'Figaro', 'Gedeone', 'Oliver'] }] },
  { c: 'Canzoni', q: [
    { d: '"In fondo al mar" è la canzone di quale film?', r: ['La sirenetta', 'Alla ricerca di Nemo', 'Oceania', 'Atlantis'] },
    { d: '"Hai un amico in me" è la canzone di quale film?', r: ['Toy Story', 'Aladdin', 'Monsters & Co.', 'Cars'] },
    { d: '"Posso farcela" è la canzone di quale film?', r: ['Hercules', 'Mulan', 'Tarzan', 'Koda, fratello orso'] }] },
  { c: 'Incantesimi', q: [
    { d: 'Con che cosa si punge Aurora?', r: ['Il fuso di un arcolaio', 'Una spina di rosa', 'Un ago da cucito', 'Uno spillone'] },
    { d: 'Che cosa deve portare il Cacciatore a Grimilde come prova?', r: ['Il cuore di Biancaneve', 'Una ciocca di capelli', 'Il suo mantello', 'La sua corona'] },
    { d: 'Quale dono riceve Aurora dalla fata Flora?', r: ['La bellezza', 'Il canto', 'La saggezza', 'Il coraggio'] }] },
  { c: 'Luoghi', q: [
    { d: 'Come si chiama la città di Aladdin?', r: ['Agrabah', 'Arendelle', 'Atlantide', 'Corona'] },
    { d: 'In quale città è ambientato La principessa e il ranocchio?', r: ['New Orleans', 'Chicago', 'Memphis', 'Miami'] },
    { d: 'In quale Paese è ambientato Encanto?', r: ['Colombia', 'Messico', 'Perù', 'Spagna'] }] },
  { c: 'Aiutanti', q: [
    { d: 'Che animale è Mushu?', r: ['Un drago', 'Un grillo', 'Un serpente', 'Un camaleonte'] },
    { d: 'Come si chiama il camaleonte di Rapunzel?', r: ['Pascal', 'Maximus', 'Sven', 'Pua'] },
    { d: 'Come si chiama il procione di Pocahontas?', r: ['Meeko', 'Flit', 'Percy', 'Abu'] }] }
];

/* Il gran finale: domande difficili. Giusta 2 punti, e 1 in più alla più veloce. */
var COLPO = [
{ c: 'Numeri', d: 'Quanti cuccioli nascono da Pongo e Peggy?', r: ['15', '84', '99', '101'] },
{ c: 'Amici', d: 'Come si chiama il topolino amico di Dumbo?', r: ['Timoteo', 'Bernie', 'Basil', 'Groviera'] },
{ c: 'Al cinema', d: 'Quale di questi film è uscito per primo?', r: ['Cenerentola', 'Alice nel Paese delle Meraviglie', 'Peter Pan', 'Lilli e il vagabondo'] },
{ c: 'Segreti', d: 'Che numero di esperimento è Stitch?', r: ['626', '624', '616', '662'] }
];

/* ---------- MOTORE DEL GIOCO: da qui in giù non serve toccare nulla ---------- */

var FASI = ['lobby', 'scossa', 'mimo', 'lampo', 'canzoni', 'chisono', 'disegno', 'sfida', 'triello', 'colpo', 'finale'];

function nuovaPartita(seme) {
  return {
    v: 1, seme: seme, fase: 'lobby', intro: false, colpi: [false, false, false],
    sq: SQUADRE.map(function (n) { return { nome: n, punti: 0, on: false }; })
  };
}

function ordine(n, seme) { // permutazione sempre uguale a parità di seme
  var a = [], x = (seme * 7919 + 104729) % 2147483647, i, j, t;
  for (i = 0; i < n; i++) a.push(i);
  for (i = 0; i < 5; i++) x = (x * 48271) % 2147483647;
  for (i = n - 1; i > 0; i--) { x = (x * 48271) % 2147483647; j = x % (i + 1); t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function semeDi(s, base) { return s.seme % 100000 + base; }
function tabella(s) {
  var q = SCOSSA[s.g.i], voci = q.giuste.concat([q.intruso]);
  return ordine(voci.length, semeDi(s, 100 + s.g.i)).map(function (k) { return { t: voci[k], ok: k < q.giuste.length }; });
}
function opzioni(s, q, base) {
  return ordine(q.r.length, semeDi(s, base)).map(function (k) { return { t: q.r[k], ok: k === 0 }; });
}
function domandaAperta(s) {
  if (s.fase === 'colpo') return { q: COLPO[s.g.i], o: opzioni(s, COLPO[s.g.i], 700 + s.g.i) };
  if (s.fase === 'lampo') { var d = LAMPO[Math.floor(s.g.i / 2)].q[s.g.i % 2]; return { q: d, o: opzioni(s, d, 300 + s.g.i) }; }
  var c = Math.floor(s.g.cella / 3), l = s.g.cella % 3;
  return { q: TRIELLO[c].q[l], o: opzioni(s, TRIELLO[c].q[l], 500 + s.g.cella) };
}
function ultimaSquadra(s) {
  var m = 0; s.sq.forEach(function (x, i) { if (x.punti < s.sq[m].punti) m = i; }); return m;
}
function ruba(s, ladro, vittima, p) { // non si può portare via più di quello che c'è
  p = Math.min(p, Math.max(0, s.sq[vittima].punti)); s.sq[vittima].punti -= p; s.sq[ladro].punti += p;
  s.g.furti.push({ l: ladro, v: vittima, p: p });
}
function apriFase(s, f) {
  s.fase = f; s.intro = f !== 'finale' && f !== 'lobby';
  if (QUANTE[f] && f !== 'triello') s.g = apriGioco(f, 0, [], s);
  if (f === 'triello') s.g = { fatte: [], n: 0, turno: 0, st: 'scelta', cella: null, risp: null };
  if (f === 'finale') s.g = {};
}
function apriGioco(f, n, fatte, s) {
  var g = { n: n, fatte: fatte, st: 'scelta', turno: n % 3, i: null };
  if (f === 'scossa') { g.presi = []; g.fine = false; g.ultimo = null; }
  if (f === 'lampo' || f === 'colpo') { g.risp = [null, null, null]; g.ms = [0, 0, 0]; g.veloce = null; g.furti = []; }
  if (f === 'lampo') g.mira = [null, null, null];
  if (f === 'sfida') { g.st = 'avversario'; g.furti = []; }
  if (f === 'colpo') g.turno = ultimaSquadra(s); // sceglie chi è più indietro
  return g;
}
function giri(s) { return (s.corta ? CORTA : QUANTE)[s.fase]; }
function banco(s) { return { scossa: SCOSSA, lampo: LAMPO, mimo: LIVELLI, disegno: LIVELLI, canzoni: CANZONI, chisono: CHISONO, sfida: SFIDE, colpo: COLPO }[s.fase]; }
function quante(l, k) { return l.filter(function (x) { return x === k; }).length; }
function libere(s) {
  var m = s.fase === 'mimo' ? MIMI : s.fase === 'disegno' ? DISEGNI : null;
  return banco(s).map(function (x, k) { return quante(s.g.fatte, k) < (m ? m[k].length : 1); });
}
function scegliCategoria(s, k) {
  var g = s.g, f = s.fase, l = f === 'mimo' ? MIMI : DISEGNI;
  if (f === 'scossa') { g.i = k; g.st = 'gioco'; g.letta = true; }
  if (f === 'lampo') { g.i = k * 2 + g.n % 2; g.st = 'letta'; } // si alternano facile e difficile
  if (f === 'mimo' || f === 'disegno') { g.k = k; g.i = ordine(l[k].length, semeDi(s, 900 + k))[quante(g.fatte, k)]; g.st = 'pronti'; }
  if (f === 'canzoni' || f === 'chisono') { g.i = k; g.st = 'ascolto'; g.passo = 1; g.fuori = [false, false, false]; g.chi = null; }
  if (f === 'colpo') { g.i = k; g.st = 'letta'; }
  if (f === 'sfida') preparaSfida(s, k); // le sfide stanno nel file Sfide.gs
  g.fatte.push(k);
}
function prossimo(s) {
  var g = s.g, f = s.fase;
  if (g.n + 1 < giri(s)) s.g = apriGioco(f, g.n + 1, g.fatte, s); else apriFase(s, FASI[FASI.indexOf(f) + 1]);
}
function premia(s, i, p) { var g = s.g; g.st = 'svelata'; g.scade = null; g.vinto = i; g.delta = p; if (i !== null) s.sq[i].punti += p; }
function scegliCella(s, k) { var g = s.g; g.cella = k; g.fatte.push(k); g.st = 'letta'; g.risp = null; g.scade = null; }
function aCaso(s) {
  var l = [], i, t = s.fase === 'triello', b = t ? null : libere(s);
  for (i = 0; i < (t ? 15 : b.length); i++) if (t ? s.g.fatte.indexOf(i) < 0 : b[i]) l.push(i);
  i = l[ordine(l.length, semeDi(s, s.v * 31))[0]];
  if (t) scegliCella(s, i); else scegliCategoria(s, i);
}
function chiudiLampo(s) {
  var g = s.g, o = domandaAperta(s).o, best = null;
  g.risp.forEach(function (r, i) {
    if (r !== null && o[r].ok) { s.sq[i].punti += s.fase === 'colpo' ? 2 : PUNTI.giusta * (1 + g.n % 2); if (best === null || g.ms[i] < g.ms[best]) best = i; }
  });
  g.veloce = best; g.st = 'svelata'; g.scade = null;
  if (best !== null) s.sq[best].punti += PUNTI.veloce;
  if (g.mira) g.mira.forEach(function (v, i) { // chi ha usato il colpo cattivo ruba 2 se ha indovinato, altrimenti ne regala 1
    if (v === null) return;
    if (g.risp[i] !== null && o[g.risp[i]].ok) ruba(s, i, v, PUNTI.colpo); else ruba(s, v, i, 1);
  });
}
function chiudiTriello(s, now) {
  var g = s.g, val = (g.cella % 3 + 1) * PUNTI.triello, ok = g.risp !== null && domandaAperta(s).o[g.risp].ok;
  g.delta = ok ? val : PUNTI.errore; s.sq[g.turno].punti += g.delta;
  g.st = ok ? 'svelata' : 'furto'; g.scade = ok ? null : now + SECONDI.furto * 1000; g.prov = []; g.ladro = null;
}
function avanti(s, now) {
  var g = s.g, f = s.fase;
  if (f === 'lobby') return apriFase(s, 'scossa');
  if (s.intro) {
    s.intro = false; return;
  }
  if (g.st === 'scelta') return aCaso(s);
  if (f === 'scossa') {
    if (g.letta) { g.letta = false; return; }
    if (!g.fine) { g.fine = true; return; }
    return prossimo(s);
  }
  if (f === 'lampo' || f === 'colpo') {
    if (g.st === 'letta') { g.st = 'aperta'; g.inizio = now; g.scade = now + SECONDI.lampo * 1000; return; }
    if (g.st === 'aperta') return chiudiLampo(s);
    return prossimo(s);
  }
  if (f === 'mimo' || f === 'disegno') {
    if (g.st === 'pronti') { g.st = 'tempo'; g.scade = now + SECONDI[f] * 1000; return; }
    if (g.st === 'tempo') return premia(s, null, 0);
    return prossimo(s);
  }
  if (f === 'sfida') {
    if (avantiSfida(s, now)) return;
    return prossimo(s);
  }
  if (f === 'canzoni' || f === 'chisono') {
    if (g.st === 'prenotata') throw new Error('Prima dite se la risposta è giusta.');
    if (g.st === 'svelata') return prossimo(s);
    if (f === 'chisono' && g.passo < 4) { g.passo++; return; }
    return premia(s, null, 0);
  }
  if (f === 'triello') {
    if (g.st === 'letta') { g.st = 'aperta'; g.scade = now + SECONDI.triello * 1000; return; }
    if (g.st === 'aperta') return chiudiTriello(s, now);
    if (g.st === 'furto') { g.st = 'svelata'; g.scade = null; return; }
    if (g.st === 'svelata') {
      g.n++; g.turno = g.n % 3; g.st = 'scelta'; g.risp = null; g.cella = null;
      if (g.n >= giri(s)) apriFase(s, 'colpo');
      return;
    }
  }
}

/* Applica un'azione. Restituisce il nuovo stato, oppure null se non cambia niente. */
function applica(vecchio, a, now) {
  var s = JSON.parse(JSON.stringify(vecchio)), g = s.g, i = a.sq, aperto = !s.intro;
  if (a.t === 'entra') {
    s.sq[i].on = true;
    var n = String(a.nome || '').replace(/\s+/g, ' ').trim().slice(0, 22); if (n) s.sq[i].nome = n;
  } else if (a.t === 'esce') { s.sq[i].on = false;
  } else if (a.t === 'pesca') {
    if (s.fase !== 'scossa' || !aperto || g.st !== 'gioco' || g.letta || g.fine || g.turno !== i || a.i !== g.i || g.presi.some(function (p) { return p.k === a.k; })) return null;
    var tab = tabella(s), v = tab[a.k]; if (!v) return null;
    g.presi.push({ k: a.k, sq: i }); g.ultimo = { k: a.k, sq: i, ok: v.ok };
    s.sq[i].punti += v.ok ? PUNTI.giusta : PUNTI.scossa;
    if (!v.ok || g.presi.length >= tab.length - 1) g.fine = true; else g.turno = (g.turno + 1) % 3;
  } else if (a.t === 'rispondi') {
    if (!aperto || !(a.k >= 0 && a.k < 4)) return null;
    if (g.st === 'furto') { // chi ruba la domanda ne prende i punti
      if (i === g.turno || a.i !== g.cella || a.k === g.risp || g.prov.indexOf(i) >= 0) return null;
      g.prov.push(i);
      if (domandaAperta(s).o[a.k].ok) { g.ladro = i; s.sq[i].punti += (g.cella % 3 + 1) * PUNTI.triello; }
      if (g.ladro !== null || g.prov.length === 2) { g.st = 'svelata'; g.scade = null; }
      s.v = vecchio.v + 1; return s;
    }
    if (g.st !== 'aperta') return null;
    if (s.fase === 'lampo' || s.fase === 'colpo') {
      if (a.i !== g.i || g.risp[i] !== null) return null;
      g.risp[i] = a.k; var dt = now - g.inizio; // tempo da quando le opzioni sono comparse su quel telefono, con uno scarto massimo di 4 secondi
      g.ms[i] = a.ms >= 0 ? Math.min(dt, Math.max(a.ms, dt - 4000)) : dt;
      if (g.risp.every(function (r) { return r !== null; })) chiudiLampo(s);
    } else if (s.fase === 'triello') {
      if (g.turno !== i || a.i !== g.cella) return null;
      g.risp = a.k; chiudiTriello(s, now);
    } else return null;
  } else if (a.t === 'cella') {
    if (s.fase !== 'triello' || !aperto || g.st !== 'scelta' || g.turno !== i || !(a.k >= 0 && a.k < 15) || g.fatte.indexOf(a.k) >= 0) return null;
    scegliCella(s, a.k);
  } else if (a.t === 'categoria') {
    if (!aperto || !g || g.st !== 'scelta' || s.fase === 'triello' || g.turno !== i || !libere(s)[a.k]) return null;
    scegliCategoria(s, a.k);
  } else if (a.t === 'colpo') {
    if (s.fase !== 'lampo' || !aperto || g.st !== 'letta' || s.colpi[i] || !(a.k >= 0 && a.k < 3) || a.k === i) return null;
    s.colpi[i] = true; g.mira[i] = a.k;
  } else if (a.t === 'sfida') { // k = avversario * 3 + posta - 1, oppure -1 per passare
    if (s.fase !== 'sfida' || !aperto || g.st !== 'avversario' || g.turno !== i) return null;
    if (a.k === -1) prossimo(s);
    else {
      if (!(a.k >= 0 && a.k < 9) || Math.floor(a.k / 3) === i) return null;
      g.contro = Math.floor(a.k / 3); g.posta = a.k % 3 + 1; g.st = 'scelta';
    }
  } else if (a.t === 'parole' || a.t === 'altri') { if (!azioneSfida(s, a)) return null;
  } else if (a.t === 'prenota') {
    if (!aperto || !g || g.st !== 'ascolto' || g.fuori[i]) return null;
    g.chi = i; g.st = 'prenotata';
  } else if (a.t === 'esito') {
    if (a.v !== s.v || !g) return null;
    if ((s.fase === 'mimo' || s.fase === 'disegno') && g.st === 'tempo') premia(s, g.turno, g.k + 1);
    else if (s.fase === 'sfida' && decidibile(g)) { // 0 vince chi ha sfidato, 1 l'altra, 2 pareggio
      g.scade = null; g.st = 'svelata'; g.vinto = a.k === 0 ? g.turno : a.k === 1 ? g.contro : null;
      if (g.vinto !== null) ruba(s, g.vinto, a.k === 0 ? g.contro : g.turno, g.posta);
    } else if (g.st === 'prenotata') {
      if (a.k > 0) premia(s, g.chi, s.fase === 'chisono' ? 5 - g.passo : Math.min(2, a.k));
      else { g.fuori[g.chi] = true; g.chi = null; g.st = 'ascolto'; if (g.fuori.every(Boolean)) premia(s, null, 0); }
    } else return null;
  } else if (a.t === 'scaduto') {
    if (!g || !g.scade || now < g.scade - 200) return null;
    if (s.fase === 'lampo' || s.fase === 'colpo') chiudiLampo(s);
    else if (s.fase === 'triello') { if (g.st === 'furto') { g.st = 'svelata'; g.scade = null; } else chiudiTriello(s, now); }
    else if (s.fase === 'sfida') { g.st = 'voto'; g.scade = null; }
    else premia(s, null, 0);
  } else if (a.t === 'avanti') {
    if (a.v !== s.v) return null; // evita il doppio tocco
    avanti(s, now);
  } else if (a.t === 'corta') {
    if (a.v !== s.v || s.fase !== 'lobby') return null;
    s.corta = true; apriFase(s, 'scossa');
  } else if (a.t === 'salta') {
    if (a.v !== s.v || s.fase === 'finale') return null;
    apriFase(s, FASI[FASI.indexOf(s.fase) + 1]);
  } else if (a.t === 'punti') { s.sq[i].punti += a.d;
  } else return null;
  s.v = vecchio.v + 1;
  return s;
}

var DI_REGIA = ['avanti', 'corta', 'salta', 'punti', 'annulla', 'azzera', 'esito', 'altri'];

/* Quello che ogni schermo può vedere: le soluzioni vanno solo in regia. */
function vista(s, ruolo, sq, now) {
  var o = { v: s.v, now: now, fase: s.fase, intro: s.intro, sq: s.sq, comp: COMPONENTI, colpi: s.colpi, corta: !!s.corta }, g = s.g, R = ruolo === 'regia', av = 'Avanti';
  if (s.fase === 'lobby') av = 'Inizia il torneo';
  else if (s.intro) av = 'Via alla manche';
  if (g && g.st === 'scelta' && s.fase !== 'triello') {
    o.g = { st: 'scelta', i: null, turno: g.turno, n: g.n, cat: banco(s).map(function (x) { return x.c; }), sotto: banco(s).map(function (x) { return x.l || ''; }), libere: libere(s), tot: giri(s) };
    if (!s.intro) av = 'Scegli a caso';
    if (R) o.avanti = av;
    return o;
  }
  if (s.fase === 'scossa') {
    var q = SCOSSA[g.i];
    o.g = { st: g.st, i: g.i, n: g.n, c: q.c, tot: giri(s), d: q.d, turno: g.turno, fine: g.fine, ultimo: g.ultimo, letta: !!g.letta, nota: g.fine ? q.nota : '',
      voci: g.letta ? [] : tabella(s).map(function (x, k) {
        var p = g.presi.filter(function (y) { return y.k === k; })[0];
        return { t: x.t, sq: p ? p.sq : null, ok: p || g.fine ? x.ok : null };
      }) };
    if (R) o.sol = 'La scossa è: ' + q.intruso;
    if (!s.intro) av = g.letta ? 'Apri le risposte' : !g.fine ? 'Chiudi la tabella' : g.n + 1 < giri(s) ? 'Prossima categoria' : 'Prossimo gioco';
  }
  var LC = s.fase === 'lampo' || s.fase === 'colpo';
  if (LC || (s.fase === 'triello' && g.st !== 'scelta')) {
    var da = domandaAperta(s), sv = g.st === 'svelata';
    o.g = { i: LC ? g.i : g.cella, st: g.st, d: da.q.d, e: da.q.e || '', scade: g.scade || null,
      o: g.st === 'letta' ? [] : da.o.map(function (x) { return { t: x.t, ok: sv ? x.ok : null }; }) };
    if (R) o.sol = 'Risposta: ' + da.q.r[0];
    if (!s.intro) av = g.st === 'letta' ? 'Apri le risposte' : g.st === 'furto' ? 'Nessuno ruba' : !sv ? 'Chiudi la domanda' : 'Prossima domanda';
  }
  if (LC) {
    var L = s.fase === 'lampo';
    o.g.tot = giri(s); o.g.vale = L ? 1 + g.n % 2 : 2; o.g.n = g.n; o.g.c = L ? LAMPO[Math.floor(g.i / 2)].c : COLPO[g.i].c;
    o.g.mira = g.mira || [null, null, null]; o.g.furti = g.furti; o.g.fatto = g.risp.map(function (r) { return r !== null; });
    if (sv) { o.g.risp = g.risp; o.g.veloce = g.veloce; }
    else if (ruolo === 'squadra') { o.g.mia = g.risp[sq]; delete o.g.fatto; }
    if (sv && g.n + 1 === giri(s)) av = L ? 'Prossimo gioco' : 'Classifica finale';
  }
  if (s.fase === 'sfida') {
    o.g = { st: g.st, n: g.n, tot: giri(s), turno: g.turno };
    av = 'Passa, niente sfida';
    if (g.st !== 'avversario') {
      var pr = SFIDE[g.k].q[g.i];
      o.g.contro = g.contro; o.g.posta = g.posta; o.g.c = SFIDE[g.k].c; o.g.t = pr.t; o.g.d = pr.d; o.g.giudici = !!pr.g; o.g.furti = g.furti;
      o.g.vinto = g.st === 'svelata' ? g.vinto : null;
      av = g.st === 'pronti' ? '' : g.n + 1 < giri(s) ? 'Prossima sfida' : 'Prossimo gioco';
    }
    if (s.intro) av = 'Via alla manche';
  }
  if (s.fase === 'sfida' && g.st !== 'avversario') av = vistaSfida(s, o, ruolo, sq);
  if (s.fase === 'mimo' || s.fase === 'disegno') {
    var che = (s.fase === 'mimo' ? MIMI : DISEGNI)[g.k][g.i];
    o.g = { st: g.st, n: g.n, tot: giri(s), c: LIVELLI[g.k].c + ', ' + LIVELLI[g.k].l, turno: g.turno, scade: g.scade || null, vinto: g.vinto, delta: g.delta };
    if (g.st === 'svelata') o.g.sol = che;
    if (R || (ruolo === 'squadra' && sq === g.turno)) o.g.segreto = che;
    if (R) o.sol = che;
    av = g.st === 'pronti' ? 'Fai partire il tempo' : g.st === 'tempo' ? 'Non indovinato' : g.n + 1 < giri(s) ? 'Prossima squadra' : 'Prossimo gioco';
  }
  if (s.fase === 'canzoni' || s.fase === 'chisono') {
    var C = s.fase === 'canzoni', x = (C ? CANZONI : CHISONO)[g.i], fin = g.st === 'svelata';
    o.g = { st: g.st, n: g.n, tot: giri(s), c: x.c, turno: g.chi, chi: g.chi, passo: g.passo, fuori: g.fuori, vinto: g.vinto, delta: g.delta, indizi: C ? [] : x.i.slice(0, g.passo) };
    if (fin) { o.g.sol = x.t; o.g.film = x.f || ''; }
    if (R) o.sol = C ? x.t + ', da ' + x.f : 'È ' + x.t;
    av = fin ? (g.n + 1 < giri(s) ? 'Prossima categoria' : 'Prossimo gioco') : g.st === 'prenotata' ? '' : !C && g.passo < 4 ? 'Prossimo indizio' : 'Svela la risposta';
  }
  if (s.fase === 'triello') {
    o.g = o.g || { st: 'scelta' };
    o.g.cat = TRIELLO.map(function (x) { return x.c; }); o.g.fatte = g.fatte; o.g.turno = g.turno; o.g.n = g.n; o.g.tot = giri(s);
    o.g.cella = g.cella; o.g.risp = g.st === 'svelata' ? g.risp : null; o.g.delta = g.delta;
    o.g.sbagliata = g.st === 'furto' ? g.risp : null; o.g.prov = g.prov || []; o.g.ladro = g.ladro === undefined ? null : g.ladro;
    if (!s.intro && g.st === 'scelta') av = 'Scegli a caso';
    if (g.st === 'svelata' && g.n + 1 === giri(s)) av = 'Vai al gran finale';
  }
  if (s.fase === 'finale') av = '';
  if (R) o.avanti = av;
  return o;
}

/* ---------- COLLEGAMENTO A GOOGLE ---------- */

function doGet() {
  return HtmlService.createHtmlOutput('<body style="font:22px sans-serif;padding:40px;text-align:center">Usate il nuovo link o il QR sulla TV.</body>').setTitle('Il torneo delle cattive')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function leggi_() {
  var c = CacheService.getScriptCache(), t = c.get('partita');
  if (!t) {
    t = PropertiesService.getScriptProperties().getProperty('partita');
    if (!t) t = JSON.stringify(nuovaPartita(Date.now()));
    c.put('partita', t, 21600);
  }
  var s = JSON.parse(t); return s.colpi ? s : nuovaPartita(Date.now()); // scarta le partite della vecchia versione
}
function scrivi_(s, prima) { // prima la memoria veloce, che leggono gli schermi, poi la copia di sicurezza
  var d = { partita: JSON.stringify(s) }; if (prima) d.prima = JSON.stringify(prima);
  CacheService.getScriptCache().put('partita', d.partita, 21600);
  PropertiesService.getScriptProperties().setProperties(d);
}
function controlla_(ruolo, pin) { if (ruolo === 'regia' && String(pin) !== PIN) throw new Error('PIN sbagliato'); }

function chiedi(ruolo, sq, pin, v) {
  controlla_(ruolo, pin);
  var s = leggi_(), fine = Date.now() + (v ? 8000 : 0);
  while (s.v === v && Date.now() < fine) { Utilities.sleep(120); s = leggi_(); } // aspetta una novità e la manda subito
  var now = Date.now();
  return JSON.stringify(s.v === v ? { v: v, now: now, uguale: true } : vista(s, ruolo, sq, now));
}
function invia(ruolo, sq, pin, a) {
  controlla_(ruolo, pin);
  if (DI_REGIA.indexOf(a.t) >= 0 && ruolo !== 'regia') throw new Error('Solo la regia può farlo');
  var l = LockService.getScriptLock(); l.waitLock(15000);
  try {
    var P = PropertiesService.getScriptProperties(), s = leggi_(), now = Date.now(), n, prima = null;
    if (a.t === 'annulla') {
      n = P.getProperty('prima'); n = n ? JSON.parse(n) : null;
      if (n) { n.v = s.v + 1; if (n.g && n.g.scade) { n.g.scade = now + 20000; n.g.inizio = now; } P.deleteProperty('prima'); }
    } else if (a.t === 'azzera') { n = nuovaPartita(now); n.v = s.v + 1; P.deleteProperty('prima'); }
    else { n = applica(s, a, now); if (n) prima = s; }
    if (n) { scrivi_(n, prima); s = n; if (n.fase === 'disegno' && n.g.st !== 'tempo' && n.g.st !== 'svelata') CacheService.getScriptCache().remove('tela'); }
    return JSON.stringify(vista(s, ruolo, sq, now));
  } finally { l.releaseLock(); }
}
/* Il disegno viaggia a parte, tutto intero, circa una volta al secondo. */
function tela() { return JSON.stringify(CacheService.getScriptCache().get('tela') || ''); }
function disegna(sq, t) {
  var s = leggi_();
  if (s.fase === 'disegno' && s.g.st === 'tempo' && s.g.turno === sq) CacheService.getScriptCache().put('tela', String(t).slice(0, 60000), 21600);
  return 'true';
}

/* LE SFIDE. Una squadra ne sfida un'altra e si gioca da 1 a 3 punti: chi vince li ruba.
u: gioca una persona estratta a caso. g: decide la terza squadra. s: secondi. m: prova speciale. r: il tempo si può ripetere. */
var SFIDE = [
{ c: 'Parole', l: 'a voce o scritte', q: [
{ t: 'Principesse a raffica', d: 'Dite a turno una principessa Disney, senza ripetere. Perde chi sbaglia o ci mette più di 5 secondi.', u: true },
{ t: 'Cattivi a raffica', d: 'Dite a turno un cattivo Disney, senza ripetere. Perde chi sbaglia o ci mette più di 5 secondi.', u: true },
{ t: 'La lettera magica', d: 'Gioca tutta la squadra: trovate una parola per ogni categoria, tutte con la stessa lettera. Si scrive sul telefono.', s: 60, m: 'lettera' }] },
{ c: 'Recitazione', l: 'decide la terza squadra', q: [
{ t: 'La scena congelata', d: 'Tutta la squadra si mette in posa, immobile, come in una scena Disney. Decide la terza squadra.', g: true, s: 30 },
{ t: 'Specchio delle mie brame', d: 'Uno alla volta, 20 secondi a testa per convincere lo specchio, cioè la terza squadra, che siete i più belli del reame.', g: true, u: true, s: 20, r: true }] },
{ c: 'Memoria e indizi', l: 'occhi aperti', q: [
{ t: 'Il vassoio magico', d: 'Guardate gli oggetti in TV per 15 secondi. Poi ditene uno a testa, a turno: perde chi sbaglia o ripete.', u: true, s: 15, m: 'vassoio' },
{ t: 'La borsa di Mary Poppins', d: 'Nella borsa c\'è un ombrello... A turno ripetete tutto e aggiungete un oggetto. Perde chi ne dimentica uno.', u: true },
{ t: 'Il naso di Pinocchio', d: 'Ognuno racconta tre cose di sé, di cui una falsa. Vince la squadra che scopre la bugia dell\'altro.', u: true },
{ t: 'Chi sono io?', d: 'Date le spalle alla TV: qui comparirà il vostro personaggio. Fate una domanda a testa, da sì o no. Vince chi indovina per primo.', u: true, m: 'chi' }] },
{ c: 'Abilità', l: 'mele, bicchieri e riflessi', q: [
{ t: 'La mela di Biancaneve', d: 'Attraversate la stanza con una mela in testa, senza mani. Vince chi arriva più lontano.', u: true },
{ t: 'La torre di Rapunzel', d: 'Tutta la squadra costruisce una torre di bicchieri. Vince la più alta ancora in piedi alla fine.', s: 60 },
{ t: 'La caccia di Crudelia', d: 'Tra poco in TV compare un oggetto da trovare in casa. Vince chi lo porta per primo.', u: true, m: 'caccia' }] }
];
var LETTERE = 'ABCGLMPRST';
var TEMI = ['Personaggio Disney', 'Film Disney', 'Animale', 'Cosa da mangiare', 'Oggetto di casa'];
var VASSOIO = [['🍎', 'mela'], ['🌹', 'rosa'], ['🎃', 'zucca'], ['👑', 'corona'], ['🔑', 'chiave'], ['🎩', 'cappello'], ['⏰', 'sveglia'], ['👠', 'scarpa'], ['☂️', 'ombrello'], ['📖', 'libro'], ['🐟', 'pesce'], ['⚔️', 'spade'], ['🍯', 'miele'], ['🔔', 'campana'], ['🎻', 'violino'], ['⚓', 'ancora'], ['💎', 'diamante'], ['🎈', 'palloncino'], ['🌙', 'luna'], ['🥕', 'carota'], ['🎁', 'regalo'], ['✂️', 'forbici']];
var CHI = ['Topolino', 'Pinocchio', 'Dumbo', 'Tarzan', 'Cenerentola', 'Peter Pan', 'Capitan Uncino', 'Simba', 'Ariel', 'Elsa', 'Olaf', 'Belle', 'Merlino', 'Jafar', 'Mulan', 'Bambi', 'Winnie the Pooh'];
var CACCIA = ['qualcosa a macchie', 'qualcosa di bianco e nero', 'qualcosa che brilla', 'qualcosa di rosso, come la mela', 'qualcosa di morbido', 'qualcosa che fa rumore', 'qualcosa di rotondo', 'qualcosa di viola, come Ursula'];

function prova_(g) { return SFIDE[g.k].q[g.i]; }
function mischia_(s, n, base) { return ordine(n, semeDi(s, base) + s.v * 37); }
function estrai_(s) { // un nome a caso per squadra, prima chi non è ancora uscito
  var g = s.g; s.usciti = s.usciti || [];
  g.nomi = [g.turno, g.contro].map(function (q, j) {
    var tutti = COMPONENTI[q].split(', '), l = tutti.filter(function (n) { return s.usciti.indexOf(n) < 0; });
    if (!l.length) l = tutti;
    var n = l[mischia_(s, l.length, 40 + j)[0]]; s.usciti.push(n); return n;
  });
}
function preparaSfida(s, k) {
  var g = s.g, p;
  g.k = k; g.i = mischia_(s, SFIDE[k].q.length, 950 + k)[0]; g.st = 'pronti'; p = prova_(g);
  if (p.u) estrai_(s);
  if (p.m === 'vassoio') g.x = mischia_(s, VASSOIO.length, 960).slice(0, 12);
  if (p.m === 'chi') g.x = mischia_(s, CHI.length, 970).slice(0, 2);
  if (p.m === 'lettera') { g.x = LETTERE.charAt(mischia_(s, LETTERE.length, 980)[0]); g.parole = [null, null]; }
  if (p.m === 'caccia') g.x = mischia_(s, CACCIA.length, 990)[0];
}
function decidibile(g) { // quando in regia si può dire chi ha vinto
  if (g.k === undefined) return false;
  var p = prova_(g);
  return g.st === 'voto' || (g.st === 'pronti' && !p.s && !p.m) || (g.st === 'tempo' && !p.s);
}
function avantiSfida(s, now) { // true se la sfida non è finita
  var g = s.g; if (g.k === undefined || g.st === 'svelata' || g.st === 'avversario') return false;
  var p = prova_(g);
  if ((g.st === 'pronti' && (p.s || p.m)) || (g.st === 'voto' && p.r)) { g.st = 'tempo'; g.scade = p.s ? now + p.s * 1000 : null; return true; }
  if (g.st === 'tempo' && p.s) { g.st = 'voto'; g.scade = null; return true; }
  throw new Error('Prima dite chi ha vinto la sfida.');
}
function azioneSfida(s, a) {
  var g = s.g; if (s.fase !== 'sfida' || !g || g.k === undefined) return false;
  if (a.t === 'altri') { if (!g.nomi || g.st !== 'pronti' || a.v !== s.v) return false; estrai_(s); return true; }
  var j = [g.turno, g.contro].indexOf(a.sq);
  if (!g.parole || j < 0 || g.parole[j] || (g.st !== 'tempo' && g.st !== 'voto')) return false;
  g.parole[j] = TEMI.map(function (x, i) { return String((a.w || [])[i] || '').replace(/\s+/g, ' ').trim().slice(0, 30); });
  if (g.parole[0] && g.parole[1]) { g.st = 'voto'; g.scade = null; }
  return true;
}
function vistaSfida(s, o, ruolo, sq) { // aggiunge i dati della prova e restituisce il pulsante della regia
  var g = s.g, p = prova_(g), v = o.g, R = ruolo === 'regia', T = R || ruolo === 'tv', j = [g.turno, g.contro].indexOf(sq);
  v.scade = g.scade || null; v.sec = p.s || 0; v.m = p.m || ''; v.nomi = g.nomi || null; v.decidi = decidibile(g);
  if (p.m === 'vassoio') {
    if ((ruolo === 'tv' && g.st === 'tempo') || g.st === 'svelata') v.x = g.x.map(function (i) { return VASSOIO[i][0]; });
    if (R) o.sol = 'Sul vassoio: ' + g.x.map(function (i) { return VASSOIO[i][1]; }).join(', ');
  }
  if (p.m === 'chi' && ((T && g.st !== 'pronti') || g.st === 'svelata')) v.x = g.x.map(function (i) { return CHI[i]; });
  if (p.m === 'caccia' && (R || g.st !== 'pronti')) v.x = CACCIA[g.x];
  if (p.m === 'lettera' && g.st !== 'pronti') {
    v.x = g.x; v.temi = TEMI; v.fatte = g.parole.map(Boolean); v.mie = ruolo === 'squadra' && j >= 0 && !!g.parole[j];
    if (g.st !== 'tempo') v.parole = g.parole;
  }
  if (s.intro) return 'Via alla manche';
  if (g.st === 'pronti') return p.s ? 'Fai partire il tempo' : p.m === 'chi' ? 'Mostra i personaggi' : p.m ? 'Mostra l\'oggetto' : '';
  if (g.st === 'tempo') return p.s ? 'Ferma il tempo' : '';
  if (g.st === 'voto') return p.r ? 'Fai ripartire il tempo' : '';
  return g.n + 1 < giri(s) ? 'Prossima sfida' : 'Prossimo gioco';
}

/* DOMANDE PER ESPERTI. Questo file sostituisce le domande scritte in Codice.gs. La prima risposta è quella giusta. */
QUANTE = { scossa: 1, mimo: 3, lampo: 3, canzoni: 6, chisono: 1, disegno: 3, sfida: 3, triello: 3, colpo: 2 }; // quanti turni per ogni gioco
SCOSSA = [
{ c: 'Cattivi dimenticati', l: 'difficile', d: 'Sono cattivi di un film Disney', giuste: ['Rattigan', 'Re Cornelius', 'McLeach', 'Sykes', 'Dottor Facilier', 'Yzma', 'Rourke'], intruso: 'Fagin', nota: 'Fagin è il padrone buono dei cani di Oliver & Company.' },
{ c: 'Cani', l: 'media', d: 'Sono cani dei film Disney', giuste: ['Nana', 'Dodger', 'Percy', 'Bolt', 'Pongo', 'Toby', 'Max'], intruso: 'Khan', nota: 'Khan è il cavallo di Mulan.' },
{ c: 'Gatti', l: 'media', d: 'Sono gatti dei film Disney', giuste: ['Duchessa', 'Romeo', 'Matisse', 'Bizet', 'Lucifero', 'Figaro', 'Oliver'], intruso: 'Groviera', nota: 'Groviera è il topo amico degli Aristogatti.' },
{ c: 'Oscar', l: 'difficile', d: 'Hanno vinto l\'Oscar per la miglior canzone', giuste: ['Pinocchio', 'La sirenetta', 'La bella e la bestia', 'Aladdin', 'Il re leone', 'Tarzan', 'Frozen'], intruso: 'Hercules', nota: 'Hercules fu candidato, ma vinse Titanic.' },
{ c: 'Anni Quaranta', l: 'difficile', d: 'Sono Classici Disney degli anni Quaranta', giuste: ['Fantasia', 'Dumbo', 'Bambi', 'Saludos amigos', 'I tre caballeros', 'Musica maestro', 'Lo scrigno delle sette perle'], intruso: 'Cenerentola', nota: 'Cenerentola è del 1950.' },
{ c: 'Encanto', l: 'media', d: 'Fanno parte della famiglia Madrigal', giuste: ['Pepa', 'Julieta', 'Dolores', 'Camilo', 'Félix', 'Agustín', 'Luisa'], intruso: 'Mariano', nota: 'Mariano è il pretendente di Isabela.' }
];
LAMPO = [
{ c: 'A tavola', q: [
{ d: 'Quale specialità di Tiana conquista tutta New Orleans?', r: ['I bignè', 'I pancake', 'La torta di mele', 'I biscotti allo zenzero'] },
{ d: 'Per quale nano Biancaneve prepara la torta quando arriva la strega?', r: ['Brontolo', 'Cucciolo', 'Dotto', 'Mammolo'] }] },
{ c: 'Canzoni', q: [
{ d: 'Chi ha scritto e cantato le canzoni di Tarzan?', r: ['Phil Collins', 'Elton John', 'Sting', 'Bryan Adams'] },
{ d: 'Quale film diede alla Disney il primo Oscar per la miglior canzone?', r: ['Pinocchio', 'Biancaneve e i sette nani', 'Dumbo', 'Cenerentola'] }] },
{ c: 'Magia', q: [
{ d: 'Quale fata vuole azzurro il vestito di Aurora?', r: ['Serenella', 'Flora', 'Fauna', 'Smemorina'] },
{ d: 'In che cosa si trasforma Merlino per battere Maga Magò?', r: ['In un microbo', 'In un caprone', 'In un topo', 'In un granchio'] }] },
{ c: 'Dettagli', q: [
{ d: 'Che forma ha l\'ingresso della Caverna delle Meraviglie?', r: ['La testa di una tigre', 'La testa di un cobra', 'La testa di un leone', 'La testa di un elefante'] },
{ d: 'Quale fiore è il simbolo di Arendelle?', r: ['Il croco', 'La stella alpina', 'Il tulipano', 'Il giglio'] }] },
{ c: 'Voci italiane', q: [
{ d: 'Chi era la voce italiana del Genio nell\'Aladdin del 1992?', r: ['Gigi Proietti', 'Christian De Sica', 'Oreste Lionello', 'Carlo Verdone'] },
{ d: 'Chi è la voce italiana di Mushu?', r: ['Enrico Papi', 'Fiorello', 'Amadeus', 'Claudio Amendola'] }] }
];
MIMI = [['Capitan Uncino', 'Ursula'], ['Dumbo', 'Trilli'], ['Kaa', 'Il Bianconiglio']];
DISEGNI = [['Pinocchio', 'Ariel', 'Olaf'], ['Il Genio', 'Mushu', 'Scar']]; // tre facili e tre difficili
CHI = ['Topolino', 'Pinocchio', 'Dumbo', 'Tarzan', 'Cenerentola', 'Peter Pan', 'Capitan Uncino', 'Baloo', 'Simba', 'Ariel', 'Elsa', 'Olaf', 'Belle', 'Merlino', 'Jafar', 'Mulan', 'Bambi', 'Winnie the Pooh']; // per la sfida Chi sono io
CANZONI = [
{ c: 'Classici', t: 'Tutti quanti voglion fare il jazz', f: 'Gli Aristogatti' },
{ c: 'Anni Novanta', t: 'Ti vada o no', f: 'Hercules' },
{ c: 'Recenti', t: 'Dos oruguitas', f: 'Encanto' },
{ c: 'Avventura', t: 'Oltre l\'orizzonte', f: 'Oceania' },
{ c: 'Solo musica', t: 'L\'apprendista stregone', f: 'Fantasia' },
{ c: 'Natura', t: 'I colori del vento', f: 'Pocahontas' },
{ c: 'Menestrelli', t: 'Urca urca tirulero', f: 'Robin Hood' }
];
CHISONO = [
{ c: 'Cattivi', t: 'Dottor Facilier', i: ['Ho debiti con amici molto pericolosi', 'La mia ombra fa quello che vuole', 'Leggo i tarocchi', 'Ho trasformato un principe in ranocchio'] },
{ c: 'Animali', t: 'Archimede', i: ['Sono colto e molto permaloso', 'Ho insegnato l\'alfabeto a un futuro re', 'Vivo con un mago', 'Sono il gufo di Merlino'] },
{ c: 'Umani', t: 'Milo Thatch', i: ['Lavoro nel locale caldaie di un museo', 'Mio nonno mi ha lasciato un diario', 'Porto gli occhiali e leggo una lingua dimenticata', 'Ho trovato Atlantide'] },
{ c: 'Creature', t: 'Baymax', i: ['Mi attivo quando qualcuno si fa male', 'Mi ha costruito un fratello maggiore', 'Sono bianco e gonfiabile', 'Proteggo Hiro'] },
{ c: 'Donne', t: 'Megara', i: ['Ho ceduto l\'anima per salvare un uomo che poi mi ha lasciata', 'Nego di essere innamorata, cantando', 'Lavoro per il dio dei morti', 'Hercules si innamora di me'] }
];
TRIELLO = [
{ c: 'Cattivi', q: [
{ d: 'Come si chiama la matrigna di Cenerentola?', r: ['Lady Tremaine', 'Madame Medusa', 'Madre Gothel', 'Madame Adelaide'] },
{ d: 'Come si chiamano i due coccodrilli di Madame Medusa?', r: ['Bruto e Nerone', 'Roscoe e DeSoto', 'Gaspare e Orazio', 'Pena e Panico'] },
{ d: 'Come si chiama il falco di Shan Yu in Mulan?', r: ['Hayabusa', 'Khan', 'Chi-Fu', 'Yao'] }] },
{ c: 'Dietro le quinte', q: [
{ d: 'Con quale cartone del 1928 debutta ufficialmente Topolino?', r: ['Steamboat Willie', 'La danza degli scheletri', 'Fantasia', 'Il vecchio mulino'] },
{ d: 'Qual è il primo film d\'animazione candidato all\'Oscar come miglior film?', r: ['La bella e la bestia', 'Biancaneve e i sette nani', 'Il re leone', 'Aladdin'] },
{ d: 'Quale personaggio creò Walt Disney prima di Topolino, perdendone poi i diritti?', r: ['Oswald il coniglio', 'Orazio Cavezza', 'Clarabella', 'Pippo'] }] },
{ c: 'Nomi e famiglie', q: [
{ d: 'Come si chiama la madre di Simba?', r: ['Sarabi', 'Sarafina', 'Nala', 'Shenzi'] },
{ d: 'Qual è il vero nome di Flynn Rider?', r: ['Eugene Fitzherbert', 'Edward Fitzgerald', 'Eugene Finnegan', 'Edgar Fitzwilliam'] },
{ d: 'Come si chiama la madre di Ariel?', r: ['Atena', 'Attina', 'Andrina', 'Arista'] }] },
{ c: 'Luoghi', q: [
{ d: 'Come si chiama il regno di Rapunzel?', r: ['Corona', 'Arendelle', 'Atlantica', 'Agrabah'] },
{ d: 'In quale città è ambientato Big Hero 6?', r: ['San Fransokyo', 'New Tokyo', 'Neo Francisco', 'Tokyo City'] },
{ d: 'Come si chiama l\'isola in cui vive Vaiana?', r: ['Motunui', 'Te Fiti', 'Lalotai', 'Motufetu'] }] },
{ c: 'Aiutanti', q: [
{ d: 'Quali scagnozzi lavorano per Ade?', r: ['Pena e Panico', 'Gaspare e Orazio', 'Bruto e Nerone', 'Le Tont e Gaston'] },
{ d: 'Come si chiama il colibrì di Pocahontas?', r: ['Flit', 'Meeko', 'Percy', 'Iago'] },
{ d: 'Come si chiama la cavalla degli Aristogatti?', r: ['Frou-Frou', 'Duchessa', 'Minou', 'Giuditta'] }] }
];
COLPO = [
{ c: 'Premi', d: 'Che Oscar speciale ricevette Walt Disney per Biancaneve?', r: ['Uno grande e sette piccoli', 'Uno a forma di mela', 'Otto tutti uguali', 'Uno con lo specchio'] },
{ c: 'Easter egg', d: 'In quale film Rapunzel e Flynn compaiono per pochi secondi tra gli invitati?', r: ['Frozen', 'Zootropolis', 'Oceania', 'Big Hero 6'] },
{ c: 'Al cinema', d: 'Quale di questi film è uscito per ultimo?', r: ['Bambi', 'Pinocchio', 'Fantasia', 'Dumbo'] },
{ c: 'Ispirazioni', d: 'A quale drag queen si ispira l\'aspetto di Ursula?', r: ['Divine', 'RuPaul', 'Lady Bunny', 'Dame Edna'] },
{ c: 'Parole', d: 'Che cosa significa "Simba" in swahili?', r: ['Leone', 'Re', 'Coraggio', 'Figlio'] }
];

/* DOMANDA SBAGLIATA NEL TRIELLO: le altre due squadre si prenotano. La prima che tocca ha 15 secondi per rispondere, se sbaglia tocca all'altra. */
var applicaPrima_ = applica, vistaPrima_ = vista;
applica = function (vecchio, a, now) {
  var g = vecchio.g;
  if (vecchio.fase !== 'triello' || !g || g.st !== 'furto' || ['prenota', 'rispondi', 'scaduto'].indexOf(a.t) < 0) {
    var n = applicaPrima_(vecchio, a, now);
    if (n && n.fase === 'triello' && n.g && g && g.st !== 'furto') { n.g.chi = null; n.g.errate = []; }
    return n;
  }
  var s = JSON.parse(JSON.stringify(vecchio)), libera = g.chi === null || g.chi === undefined;
  g = s.g;
  if (a.t === 'prenota') {
    if (!libera || !(a.sq >= 0 && a.sq < 3) || a.sq === g.turno || g.prov.indexOf(a.sq) >= 0) return null;
    g.chi = a.sq; g.scade = now + SECONDI.furto * 1000;
  } else if (a.t === 'rispondi') {
    if (libera || a.sq !== g.chi || a.i !== g.cella || !(a.k >= 0 && a.k < 4) || a.k === g.risp || g.errate.indexOf(a.k) >= 0) return null;
    if (domandaAperta(s).o[a.k].ok) {
      g.ladro = g.chi; s.sq[g.chi].punti += (g.cella % 3 + 1) * PUNTI.triello; g.chi = null; g.st = 'svelata'; g.scade = null;
    } else { g.errate.push(a.k); passaPrenotazione_(g, now); }
  } else {
    if (!g.scade || now < g.scade - 200) return null;
    if (libera) { g.st = 'svelata'; g.scade = null; } else passaPrenotazione_(g, now);
  }
  s.v = vecchio.v + 1; return s;
};
function passaPrenotazione_(g, now) {
  g.prov.push(g.chi); g.chi = null;
  if (g.prov.length === 2) { g.st = 'svelata'; g.scade = null; } else g.scade = now + SECONDI.furto * 1000;
}
vista = function (s, ruolo, sq, now) {
  var o = vistaPrima_(s, ruolo, sq, now), g = s.g;
  if (s.fase === 'triello' && o.g && g) {
    o.g.chi = g.st === 'furto' && g.chi >= 0 && g.chi !== null ? g.chi : null; o.g.errate = g.errate || [];
    if (g.st === 'furto' && ruolo === 'regia') o.avanti = 'Mostra la risposta';
  }
  return o;
};

/* DISEGNI: solo due livelli, facile (1 punto) e difficile (3 punti). */
var TRE_ = LIVELLI, DUE_ = [LIVELLI[0], LIVELLI[2]], bancoPrima_ = banco, premiaPrima_ = premia, vistaTre_ = vista;
banco = function (s) { return s.fase === 'disegno' ? DUE_ : bancoPrima_(s); };
premia = function (s, q, n) { return premiaPrima_(s, q, s.fase === 'disegno' && n === 2 ? 3 : n); };
vista = function (s, ruolo, sq, now) { LIVELLI = s.fase === 'disegno' ? DUE_ : TRE_; return vistaTre_(s, ruolo, sq, now); };

/* CANZONI SU YOUTUBE: il pulsante Ascolta compare solo in regia. */
var ASCOLTA = {
"Tutti quanti voglion fare il jazz": "wk1qIwSbr7A",
"Ti vada o no": "BoB-tJw1WlE",
"Dos oruguitas": "KiwwZRNzvvo",
"Oltre l'orizzonte": "58iQRmPRaPQ",
"L'apprendista stregone": "UVH5yhV5sD8",
"I colori del vento": "qmwHNgG6UXo",
"Urca urca tirulero": "XSlQYD75Nds"
};
var vistaMusica_ = vista;
vista = function (s, ruolo, sq, now) {
var o = vistaMusica_(s, ruolo, sq, now), x = s.fase === "canzoni" && s.g ? CANZONI[s.g.i] : null;
if (ruolo === "regia" && x && o.g && !s.intro) o.g.yt = ASCOLTA[x.t] || "";
return o;
};
function controlloMusica() {
var n = 0;
CANZONI.forEach(function (x, i) {
if (ASCOLTA[x.t] && ASCOLTA[x.t].length === 11) n++;
});
console.log("canzoni collegate " + n + " di " + CANZONI.length + " " + Object.keys(ASCOLTA).map(function (k) { return ASCOLTA[k]; }).join(" "));
}

/* LA LETTERA MAGICA: una lettera, cinque categorie, giocano tutte e tre le squadre.
Vale 1 punto ogni parola valida che le altre non hanno scritto. */
FASI.splice(FASI.indexOf("sfida"), 0, "lettera");
QUANTE.lettera = 1; CORTA.lettera = 1; SECONDI.lettera = 60;
DI_REGIA.push("segna");
TEMI = ["Principessa o eroina", "Principe o eroe", "Cattivo", "Film", "Animale"]; LETTERE = "ACLMPRST";

/* La sfida: via la lettera, che ora è un gioco a parte, e via la scena congelata. */
SFIDE.forEach(function (c) { c.q = c.q.filter(function (x) { return x.m !== "lettera" && x.t !== "La scena congelata"; }); });
SFIDE[0].l = "a voce, una a testa";

/* Chi sono: due giri, con la difficoltà scritta accanto alla categoria. */
QUANTE.chisono = 2;
CHISONO.push({ c: "Eroi", t: "Maui", i: ["Ho rubato qualcosa che non era mio", "I miei tatuaggi si muovono", "Senza il mio amo mi sento perso", "Sono il semidio di Oceania"] });
CHISONO.forEach(function (x) { x.l = ["Maui", "Baymax"].indexOf(x.t) >= 0 ? "medio" : "difficile"; });

function pulita_(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9 ']/g, "").trim(); }
function nuda_(t) { return pulita_(t).replace(/^(il|lo|la|i|gli|le|un|uno|una|the) +|^(l|un)'/, "").replace(/[ ']/g, ""); }
function iniziaCon_(t, x) { x = x.toLowerCase(); return pulita_(t).charAt(0) === x || nuda_(t).charAt(0) === x; }
function voti_(g) { // per ogni squadra e categoria: vuota, no, doppia oppure si
  return g.parole.map(function (l, q) {
    return TEMI.map(function (x, i) {
      if (!l || !l[i]) return "vuota";
      if (g.no.indexOf(q * 5 + i) >= 0) return "no";
      return g.parole.some(function (m, r) { return r !== q && m && m[i] && nuda_(m[i]) === nuda_(l[i]); }) ? "doppia" : "si";
    });
  });
}
function conta_(l) { return l.filter(function (x) { return x === "si"; }).length; }

var apriGiocoL_ = apriGioco, avantiL_ = avanti, applicaL_ = applica, vistaL_ = vista;
apriGioco = function (f, n, fatte, s) {
  if (f !== "lettera") return apriGiocoL_(f, n, fatte, s);
  return { n: n, fatte: fatte, turno: 0, st: "pronti", scade: null, x: LETTERE.charAt(mischia_(s, LETTERE.length, 980)[0]), parole: [null, null, null], no: [] };
};
avanti = function (s, now) {
  var g = s.g;
  if (s.fase !== "lettera" || s.intro) return avantiL_(s, now);
  if (g.st === "pronti") { g.st = "tempo"; g.scade = now + SECONDI.lettera * 1000; return; }
  if (g.st === "tempo") { g.st = "voto"; g.scade = null; return; }
  if (g.st === "voto") {
    g.punti = voti_(g).map(conta_); g.punti.forEach(function (p, q) { s.sq[q].punti += p; });
    g.st = "svelata"; return;
  }
  return prossimo(s);
};
applica = function (vecchio, a, now) {
  if (vecchio.fase !== "lettera" || ["parole", "segna", "scaduto", "altri"].indexOf(a.t) < 0) return applicaL_(vecchio, a, now);
  var s = JSON.parse(JSON.stringify(vecchio)), g = s.g, k;
  if (s.intro) return null;
  if (a.t === "parole") { // vale anche se arriva un attimo dopo lo stop
    if (!(a.sq >= 0 && a.sq < 3) || g.parole[a.sq] || (g.st !== "tempo" && g.st !== "voto")) return null;
    g.parole[a.sq] = TEMI.map(function (x, i) { return String((a.w || [])[i] || "").replace(/\s+/g, " ").trim().slice(0, 30); });
    g.parole[a.sq].forEach(function (t, i) { if (t && !iniziaCon_(t, g.x)) g.no.push(a.sq * 5 + i); });
    if (g.parole.every(Boolean)) { g.st = "voto"; g.scade = null; }
  } else if (a.t === "segna") {
    if (g.st !== "voto" || !(a.k >= 0 && a.k < 15)) return null;
    k = g.no.indexOf(a.k); if (k < 0) g.no.push(a.k); else g.no.splice(k, 1);
  } else if (a.t === "scaduto") {
    if (!g.scade || now < g.scade - 200) return null;
    g.st = "voto"; g.scade = null;
  } else return null;
  s.v = vecchio.v + 1; return s;
};
vista = function (s, ruolo, sq, now) {
  var o = vistaL_(s, ruolo, sq, now), g = s.g;
  if (s.fase !== "lettera") return o;
  o.g = { st: g.st, n: g.n, tot: giri(s), scade: g.scade || null, sec: SECONDI.lettera, temi: TEMI, fatte: g.parole.map(Boolean), delta: 0 };
  if (g.st !== "pronti") o.g.x = g.x;
  if (g.st === "voto" || g.st === "svelata") { o.g.parole = g.parole; o.g.voti = voti_(g); o.g.punti = o.g.voti.map(conta_); }
  if (ruolo === "regia") o.avanti = s.intro ? "Via alla manche" : { pronti: "Fai partire il tempo", tempo: "Ferma il tempo", voto: "Assegna i punti", svelata: "Prossimo gioco" }[g.st];
  return o;
};

/* Prova del file: gioca una lettera in memoria, senza toccare la partita vera. */
function controlloLettera() {
  var s = nuovaPartita(1), t = 1000, r = ["P", "Q", "R"];
  apriFase(s, "lettera"); s.g.x = "P";
  s = applica(s, { t: "avanti", v: s.v }, t); s = applica(s, { t: "avanti", v: s.v }, t);
  [["Pinocchio", "Peter Pan", "Pantera", "Pizza", "Lampada"], ["Pippo", "Peter Pan", "Panda", "la pizza", "Pentola"], ["Pumbaa", "", "Pesce", "Pane", "Piatto"]].forEach(function (w, q) { s = applica(s, { t: "parole", sq: q, w: w }, t); });
  s = applica(s, { t: "segna", k: 14 }, t); s = applica(s, { t: "avanti", v: s.v }, t);
  console.log(TEMI.join(" ") + " " + LETTERE + " | punti " + s.sq.map(function (x) { return x.punti; }).join(" ") + " | " + FASI.join(" ") + " | " + SFIDE.map(function (c) { return c.q.length; }).join(" ") + " | " + CHISONO.length + " " + QUANTE.chisono + " | " + vista(s, "regia", 0, t).avanti);
}

/* CANALE DIRETTO: quando la regia è aperta fa lei da motore e risponde subito ai telefoni.
Qui si tiene la copia della partita e si raccolgono le mosse di chi non riesce a parlare con la regia. */
QUANTE.lettera = 3; // tre lettere diverse
CANZONI.splice(6); // sei canzoni in tutto, due a squadra
/* La sfida non ruba più: chi vince guadagna i punti in palio, chi perde non perde niente. */
var rubaD_ = ruba, apriGiocoD_ = apriGioco, vistaD_ = vista, inviaD_ = invia;
ruba = function (s, l, v, p) {
if (s.fase !== "sfida") return rubaD_(s, l, v, p);
s.sq[l].punti += p; s.g.furti.push({ l: l, v: v, p: p, solo: true });
};
apriGioco = function (f, n, fatte, s) {
var g = apriGiocoD_(f, n, fatte, s);
if (f === "lettera") g.x = LETTERE.charAt(ordine(LETTERE.length, semeDi(s, 980))[n % LETTERE.length]);
return g;
};
vista = function (s, ruolo, sq, now) {
var o = vistaD_(s, ruolo, sq, now);
if (ruolo === "regia" && s.fase === "lettera" && !s.intro && s.g.st === "svelata" && s.g.n + 1 < giri(s)) o.avanti = "Prossima lettera";
if (s.fase === "lampo" && s.g.st === "scelta") o.g.sotto = LAMPO.map(function (x, k) { return quante(s.g.fatte, k) ? "difficile, 2 punti" : "facile, 1 punto"; });
else if (s.fase === "lampo") o.g.vale = 1 + s.g.i % 2;
return o;
};
/* Partita completa: si fanno tutte le domande. Le lampo sono due per categoria, prima la facile e poi la difficile. */
QUANTE.scossa = SCOSSA.length; QUANTE.mimo = 6; QUANTE.lampo = LAMPO.length * 2; QUANTE.canzoni = CANZONI.length;
QUANTE.chisono = CHISONO.length; QUANTE.disegno = 6; QUANTE.triello = TRIELLO.length * 3; QUANTE.colpo = COLPO.length;
var libereT_ = libere, scegliT_ = scegliCategoria, chiudiT_ = chiudiLampo;
libere = function (s) {
return s.fase === "lampo" ? LAMPO.map(function (x, k) { return quante(s.g.fatte, k) < 2; }) : libereT_(s);
};
scegliCategoria = function (s, k) {
var volta = quante(s.g.fatte, k);
scegliT_(s, k);
if (s.fase === "lampo") s.g.i = k * 2 + volta;
};
chiudiLampo = function (s) { // i punti seguono la domanda, non il turno
var n = s.g.n;
if (s.fase === "lampo") s.g.n = s.g.i % 2;
chiudiT_(s); s.g.n = n;
};
var ATTESA_ = 4500, VIVA_ = 300;
invia = function (ruolo, sq, pin, a) {
controlla_(ruolo, pin);
var c = CacheService.getScriptCache(), P = PropertiesService.getScriptProperties(), regia = ruolo === "regia", l, r, id = c.get("ospite");
if (regia && (a.t === "ospita" || a.t === "salva" || a.t === "lascia")) {
l = LockService.getScriptLock(); l.waitLock(15000);
try {
if (a.t === "ospita") {
c.put("ospite", a.id, VIVA_); c.remove("coda");
return JSON.stringify({ s: leggi_(), prima: JSON.parse(P.getProperty("prima") || "null"), now: Date.now() });
}
if ((id && id !== a.id) || (!id && a.s && leggi_().v > a.s.v)) return JSON.stringify({ perso: true });
if (a.s) { scrivi_(a.s, a.prima); if (!a.prima) P.deleteProperty("prima"); }
r = JSON.parse(c.get("coda") || "[]"); if (r.length) c.remove("coda");
if (a.t === "lascia") c.remove("ospite"); else c.put("ospite", a.id, VIVA_);
return JSON.stringify({ q: r, now: Date.now() });
} finally { l.releaseLock(); }
}
if (!id) return inviaD_(ruolo, sq, pin, a);
if (DI_REGIA.indexOf(a.t) >= 0 && !regia) throw new Error("Solo la regia può farlo");
a.id = a.id || Utilities.getUuid();
l = LockService.getScriptLock(); l.waitLock(15000);
try { r = JSON.parse(c.get("coda") || "[]"); r.push({ r: ruolo, sq: sq, a: a }); c.put("coda", JSON.stringify(r), VIVA_); } finally { l.releaseLock(); }
var s = leggi_(), v = s.v, fine = Date.now() + ATTESA_;
while (s.v === v && Date.now() < fine) { Utilities.sleep(200); s = leggi_(); }
return JSON.stringify(vista(s, ruolo, sq, Date.now()));
};
function controlloDiretto() { console.log(CANZONI.length + " " + Object.keys(QUANTE).map(function (k) { return QUANTE[k]; }).join("-") + " " + [ruba, apriGioco, vista, invia].map(function (f) { return String(f).length; }).join(" ")); }


return {nuovaPartita:nuovaPartita,applica:function(s,a,n){return applica(s,a,n)},vista:function(s,r,q,n){return vista(s,r,q,n)},DI_REGIA:DI_REGIA}})();
