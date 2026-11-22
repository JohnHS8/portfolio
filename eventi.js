/* ============================================================
   Giovanni Magaglio — eventi.js
   UNICO posto dove si aggiungono le date (sezione "Eventi").
   Il sito divide da solo "Prossimi" e "Passati" in base alla data
   di oggi: non serve togliere gli eventi già fatti.

   Campi:
   data   → "AAAA-MM-GG"  (oppure "AAAA-MM" se il giorno non è ancora noto)
   ora    → "21:00" oppure null
   titolo → {it, en}
   info   → {it, en}  righe extra (programma, crediti…), oppure null
   luogo  → {it, en}  es. "Frittelli Arte Contemporanea, Firenze"
   link   → URL di biglietti/pagina evento, oppure null
   progetto → id di un progetto in progetti.js da collegare, oppure null
   ============================================================ */

window.EVENTI = [
  {
    data: "2026-12-04",
    ora: "21:00",
    titolo: { it: "Tempo Reale Electroacoustic Ensemble — Welcome", en: "Tempo Reale Electroacoustic Ensemble — Welcome" },
    info:   { it: "Reading con musica", en: "Reading with music" },
    luogo:  { it: "Frittelli Arte Contemporanea, Firenze", en: "Frittelli Arte Contemporanea, Florence" },
    link: null,
    progetto: null
  },
  {
    data: "2026-12",
    ora: null,
    titolo: { it: "Live con Giulia Tagliavia", en: "Live with Giulia Tagliavia" },
    info:   { it: "Data e luogo in via di definizione", en: "Date and venue to be announced" },
    luogo:  { it: "Palermo", en: "Palermo" },
    link: null,
    progetto: null
  },
  {
    data: "2026-12-30",
    ora: "19:00",
    titolo: { it: "Fixed Room — Ascolto continuo", en: "Fixed Room — Continuous listening" },
    info:   { it: "Regia del suono: Giovanni Magaglio · Musiche di Catena, Magaglio, Marchetti, Samartzis, Ughetti · In collaborazione con CIME/ICEM",
              en: "Sound projection: Giovanni Magaglio · Music by Catena, Magaglio, Marchetti, Samartzis, Ughetti · In collaboration with CIME/ICEM" },
    luogo:  { it: "Villa Strozzi / Globo, Firenze", en: "Villa Strozzi / Globo, Florence" },
    link: null,
    progetto: null
  },
  {
    data: "2027-01-12",
    ora: null,
    titolo: { it: "Francesco Perissi & Giovanni Magaglio: X6 Hexaphonic Spatialized Guitar A/V", en: "Francesco Perissi & Giovanni Magaglio: X6 Hexaphonic Spatialized Guitar A/V" },
    info:   { it: "live@CIRMMT", en: "live@CIRMMT" },
    luogo:  { it: "CIRMMT, Montréal", en: "CIRMMT, Montréal" },
    link: null,
    progetto: "x6"
  }
];

/* ---- Rendering sezione Eventi (non toccare) ---- */
(function(){
  'use strict';
  var up = document.getElementById('eventsUpcoming');
  var past = document.getElementById('eventsPast');
  if(!up || !window.EVENTI) return;

  var MESI = {
    it: ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'],
    en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  };
  var MESI_LUNGHI = {
    it: ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'],
    en: ['January','February','March','April','May','June','July','August','September','October','November','December']
  };

  function parti(d){ var p = d.split('-'); return { y:+p[0], m:+p[1], g: p[2] ? +p[2] : null }; }
  function etichetta(ev, lang){
    var p = parti(ev.data);
    if(p.g === null) return MESI_LUNGHI[lang][p.m-1] + ' ' + p.y;
    var s = (lang==='en') ? (MESI.en[p.m-1] + ' ' + p.g + ', ' + p.y) : (p.g + ' ' + MESI.it[p.m-1] + ' ' + p.y);
    if(ev.ora) s += ' · ' + ev.ora;
    return s;
  }
  /* fine evento: per le date senza giorno vale l'ultimo giorno del mese */
  function fine(ev){
    var p = parti(ev.data);
    return p.g === null ? new Date(p.y, p.m, 0, 23, 59) : new Date(p.y, p.m-1, p.g, 23, 59);
  }
  function chiave(ev){ var p = parti(ev.data); return p.y*10000 + p.m*100 + (p.g === null ? 32 : p.g); }

  function bi(el, obj){
    el.setAttribute('data-it', obj.it); el.setAttribute('data-en', obj.en); el.textContent = obj.it;
  }

  function riga(ev){
    var row = document.createElement('div'); row.className = 'row ev-row';
    var when = document.createElement('div'); when.className = 'when';
    bi(when, { it: etichetta(ev,'it'), en: etichetta(ev,'en') });
    var body = document.createElement('div');
    var h3 = document.createElement('h3');
    if(ev.progetto){
      var a = document.createElement('a'); a.href = 'progetti/' + ev.progetto + '.html'; bi(a, ev.titolo); h3.appendChild(a);
    } else bi(h3, ev.titolo);
    body.appendChild(h3);
    var luogo = document.createElement('p'); luogo.className = 'ev-place'; bi(luogo, ev.luogo); body.appendChild(luogo);
    if(ev.info){ var info = document.createElement('p'); info.className = 'ev-info'; bi(info, ev.info); body.appendChild(info); }
    if(ev.link){
      var l = document.createElement('a'); l.className = 'ev-link'; l.href = ev.link; l.target = '_blank'; l.rel = 'noopener';
      bi(l, { it: 'Info e biglietti →', en: 'Info & tickets →' }); body.appendChild(l);
    }
    row.appendChild(when); row.appendChild(body);
    return row;
  }

  var oggi = new Date();
  var prossimi = window.EVENTI.filter(function(e){ return fine(e) >= oggi; }).sort(function(a,b){ return chiave(a)-chiave(b); });
  var passati  = window.EVENTI.filter(function(e){ return fine(e) <  oggi; }).sort(function(a,b){ return chiave(b)-chiave(a); });

  if(prossimi.length) prossimi.forEach(function(e){ up.appendChild(riga(e)); });
  else {
    var vuoto = document.createElement('p'); vuoto.className = 'ev-empty';
    bi(vuoto, { it: 'Nuove date in arrivo.', en: 'New dates coming soon.' });
    up.appendChild(vuoto);
  }
  if(passati.length && past){
    passati.forEach(function(e){ past.appendChild(riga(e)); });
    document.getElementById('eventsPastBox').hidden = false;
  }
})();
