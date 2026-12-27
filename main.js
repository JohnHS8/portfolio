/* ============================================================
   Giovanni Magaglio — main.js condiviso
   Lingua IT/EN, tema chiaro/scuro (persistenti), citazioni hero,
   fisarmonica. Ogni blocco si attiva solo se l'elemento esiste.
   Va incluso DOPO progetti.js nella home.
   ============================================================ */
(function(){
  'use strict';

  /* ---- Anno nel footer ---- */
  var yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Lingua IT/EN (persistente) ---- */
  var langBtns = document.querySelectorAll('.lang button');
  function applyLang(lang){
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-it]').forEach(function(el){
      var val = el.getAttribute('data-'+lang);
      if(val===null) return;
      if(el.classList.contains('html')) el.innerHTML = val; else el.textContent = val;
    });
    langBtns.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.lang===lang ? 'true':'false'); });
    try{ localStorage.setItem('gm-lang', lang); }catch(e){}
  }
  langBtns.forEach(function(b){ b.addEventListener('click', function(){ applyLang(b.dataset.lang); }); });
  /* Lingua predefinita: inglese. L'italiano resta solo se scelto col bottone IT. */
  var savedLang = null;
  try{ savedLang = localStorage.getItem('gm-lang'); }catch(e){}
  if(savedLang !== 'it') applyLang('en');

  /* ---- Tema chiaro/scuro (persistente) ---- */
  var themeBtn = document.getElementById('themeBtn');
  function applyTheme(theme){
    document.documentElement.setAttribute('data-theme', theme);
    if(themeBtn) themeBtn.textContent = theme==='dark' ? '☀' : '☾';
    try{ localStorage.setItem('gm-theme', theme); }catch(e){}
  }
  var savedTheme = null;
  try{ savedTheme = localStorage.getItem('gm-theme'); }catch(e){}
  if(!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) savedTheme = 'dark';
  if(savedTheme) applyTheme(savedTheme);
  if(themeBtn){
    themeBtn.addEventListener('click', function(){
      var dark = document.documentElement.getAttribute('data-theme')==='dark';
      applyTheme(dark ? 'light' : 'dark');
    });
  }

  /* ---- Citazioni rotanti nell'hero (solo home) ---- */
  var quoteEl = document.getElementById('heroQuote');
  if(quoteEl){
    var qt = quoteEl.querySelector('.q-text'), qb = quoteEl.querySelector('.q-by');
    var QUOTES = [
      {it:'La vita antica fu tutta silenzio.', en:'Ancient life was all silence.', by:'Luigi Russolo'},
      {it:'La musica è suono organizzato.', en:'Music is organized sound.', by:'Edgard Varèse'},
      {it:'Non esiste il silenzio.', en:'There is no such thing as silence.', by:'John Cage'},
      {it:'La musica è architettura in movimento.', en:'Music is architecture in movement.', by:'Iannis Xenakis'},
      {it:'Cammina così in silenzio che le piante dei piedi diventino orecchie.', en:'Walk so silently that the bottoms of your feet become ears.', by:'Pauline Oliveros'},
      {it:'Il tubo catodico sostituirà la tela.', en:'The cathode ray tube will replace the canvas.', by:'Nam June Paik'},
      {it:'La ripetizione è una forma di cambiamento.', en:'Repetition is a form of change.', by:'Brian Eno'},
      {it:'Il medium è il messaggio.', en:'The medium is the message.', by:'Marshall McLuhan'},
      {it:'Mi interessano i processi percepibili.', en:'I am interested in perceptible processes.', by:'Steve Reich'},
      {it:'La tecnologia è il falò attorno a cui raccontiamo le nostre storie.', en:'Technology is the campfire around which we tell our stories.', by:'Laurie Anderson'},
      {it:'È molto difficile ascoltare, nel silenzio, gli altri.', en:'It is very difficult to listen, in silence, to others.', by:'Luigi Nono'},
      {it:'Il suono è il vocabolario della natura.', en:'Sound is the vocabulary of nature.', by:'Pierre Schaeffer'}
    ];
    var qi = 0;
    var curLang = function(){ return document.documentElement.lang==='en' ? 'en' : 'it'; };
    var paint = function(){ var q = QUOTES[qi]; qt.textContent = '« '+q[curLang()]+' »'; qb.textContent = q.by; };
    paint();
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion:reduce)').matches : false;
    if(!reduce){
      setInterval(function(){
        quoteEl.classList.add('fade');
        setTimeout(function(){ qi = (qi+1)%QUOTES.length; paint(); quoteEl.classList.remove('fade'); }, 500);
      }, 9000);
    }
    langBtns.forEach(function(b){ b.addEventListener('click', function(){ setTimeout(paint,0); }); });
  }

  /* ---- Modulo contatti: invio diretto via FormSubmit (senza app di posta) ---- */
  var mailForm = document.getElementById('mailForm');
  if(mailForm){
    var mfStatus = document.getElementById('mfStatus');
    var MF_TXT = {
      sending: { it:'Invio in corso…', en:'Sending…' },
      ok:      { it:'Messaggio inviato. Grazie!', en:'Message sent. Thank you!' },
      err:     { it:'Invio non riuscito. Riprova, o scrivi a gio.magaglio@gmail.com', en:'Sending failed. Please try again, or write to gio.magaglio@gmail.com' }
    };
    mailForm.addEventListener('submit', function(e){
      e.preventDefault();
      var lang = document.documentElement.lang === 'en' ? 'en' : 'it';
      var btn = mailForm.querySelector('.mf-send');
      btn.disabled = true;
      if(mfStatus){ mfStatus.hidden = false; mfStatus.className = 'mf-status'; mfStatus.textContent = MF_TXT.sending[lang]; }
      fetch('https://formsubmit.co/ajax/gio.magaglio@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type':'application/json', 'Accept':'application/json' },
        body: JSON.stringify({
          email: document.getElementById('mfEmail').value,
          _subject: document.getElementById('mfSubject').value,
          message: document.getElementById('mfBody').value,
          _template: 'table'
        })
      }).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
        .then(function(){
          if(mfStatus){ mfStatus.textContent = MF_TXT.ok[lang]; mfStatus.classList.add('ok'); }
          mailForm.reset(); btn.disabled = false;
        })
        .catch(function(){
          if(mfStatus){ mfStatus.textContent = MF_TXT.err[lang]; mfStatus.classList.add('err'); }
          btn.disabled = false;
        });
    });
  }

  /* ---- Slideshow dell'hero (solo home) ---- */
  var slides = document.querySelectorAll('.hero-slide');
  if(slides.length > 1 && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches)){
    var si = 0;
    setInterval(function(){
      slides[si].classList.remove('on');
      si = (si + 1) % slides.length;
      slides[si].classList.add('on');
    }, 18000);
  }

  /* ---- Tab categorie (solo home) ---- */
  var tabsBox = document.getElementById('worksTabs');
  if(tabsBox){
    var tabs = tabsBox.querySelectorAll('.tab');
    var panels = { works: document.getElementById('panel-works'), teaching: document.getElementById('panel-teaching'), bio: document.getElementById('panel-bio'), contact: document.getElementById('panel-contact'), events: document.getElementById('panel-events') };
    var menuBtn = document.getElementById('tabMenuBtn');
    var curTab = document.getElementById('curTab');
    function syncCur(){
      if(!curTab) return;
      var act = tabsBox.querySelector('.tab.active');
      var src = act.querySelector('.t-full') || act;
      curTab.setAttribute('data-it', src.getAttribute('data-it') || src.textContent);
      curTab.setAttribute('data-en', src.getAttribute('data-en') || src.textContent);
      curTab.textContent = curTab.getAttribute('data-' + (document.documentElement.lang==='en' ? 'en' : 'it'));
    }
    tabs.forEach(function(tab){
      tab.addEventListener('click', function(){
        var fromMenu = tabsBox.classList.contains('open');
        tabs.forEach(function(t){ t.classList.remove('active'); });
        tab.classList.add('active');
        var cat = tab.getAttribute('data-cat');
        var panel = tab.getAttribute('data-panel');
        panels.works.hidden = !cat;
        if(panels.teaching) panels.teaching.hidden = panel !== 'teaching';
        panels.bio.hidden = panel !== 'bio';
        if(panels.contact) panels.contact.hidden = panel !== 'contact';
        if(panels.events) panels.events.hidden = panel !== 'events';
        if(cat){
          document.querySelectorAll('#worksGrid .wk').forEach(function(wk){
            wk.hidden = (cat !== 'all' && wk.getAttribute('data-cat') !== cat);
          });
        }
        tabsBox.classList.remove('open');
        if(menuBtn){ menuBtn.setAttribute('aria-expanded','false'); menuBtn.classList.remove('open'); }
        syncCur();
        if(typeof syncHeroNav === 'function') syncHeroNav();
        if(fromMenu){
          var works = document.getElementById('works');
          if(works) works.scrollIntoView({behavior:'smooth'});
        }
      });
    });
    if(menuBtn){
      menuBtn.addEventListener('click', function(){
        var open = tabsBox.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.classList.toggle('open', open);
      });
    }
    syncCur();

    /* Barre sull'hero (mobile e desktop): si agganciano sotto la testata
       quando l'hero esce dallo schermo */
    var mobBar = document.querySelector('.tabs-mob');
    var heroNav = document.querySelector('.hero-nav');
    var heroEl = document.querySelector('.hero');
    var siteNav = document.querySelector('nav');
    if(heroEl && siteNav){
      var onScroll = function(){
        var navH = siteNav.offsetHeight;
        document.documentElement.style.setProperty('--nav-h', navH + 'px');
        var heroBottom = heroEl.getBoundingClientRect().bottom;
        var stuck = heroBottom - 50 < navH;
        [mobBar, heroNav].forEach(function(bar){
          if(!bar) return;
          if(getComputedStyle(bar).display === 'none' && !bar.classList.contains('stuck')) return;
          var wasStuck = bar.classList.contains('stuck');
          if(stuck !== wasStuck){
            bar.classList.toggle('stuck', stuck);
            if(!stuck && bar === mobBar && tabsBox.classList.contains('open')){
              tabsBox.classList.remove('open');
              if(menuBtn){ menuBtn.setAttribute('aria-expanded','false'); menuBtn.classList.remove('open'); }
            }
          }
        });
      };
      window.addEventListener('scroll', onScroll, {passive:true});
      window.addEventListener('resize', onScroll, {passive:true});
      onScroll();
    }

    /* Evidenzia nella nav dell'hero la sezione attiva */
    function syncHeroNav(){
      var act = tabsBox.querySelector('.tab.active');
      var cat = act.getAttribute('data-cat');
      var panel = act.getAttribute('data-panel');
      document.querySelectorAll('.hero-nav a').forEach(function(link){
        var match = (cat && link.getAttribute('data-tab-cat') === cat) ||
                    (panel && link.getAttribute('data-tab-panel') === panel);
        link.classList.toggle('active', !!match);
      });
    }
    syncHeroNav();

    /* Arrivo da pagina progetto con #contatti: apri il tab Contatti */
    if(location.hash === '#contatti'){
      tabs.forEach(function(t){ if(t.getAttribute('data-panel') === 'contact') t.click(); });
      var worksSec = document.getElementById('works');
      if(worksSec) worksSec.scrollIntoView();
    }

    /* Link che attivano un tab (nav hero, voce Contatti in alto) */
    document.querySelectorAll('a[data-tab-cat], a[data-tab-panel]').forEach(function(link){
      link.addEventListener('click', function(){
        var cat = link.getAttribute('data-tab-cat');
        var panel = link.getAttribute('data-tab-panel');
        var target = null;
        tabs.forEach(function(t){
          if(cat && t.getAttribute('data-cat') === cat) target = t;
          if(panel && t.getAttribute('data-panel') === panel) target = t;
        });
        if(target) target.click();
      });
    });
  }

  /* ---- Fisarmonica: una voce aperta alla volta (solo home) ---- */
  var cats = document.querySelectorAll('#cats .cat');
  cats.forEach(function(cat){
    var head = cat.querySelector('.cat-head');
    head.addEventListener('click', function(){
      var isOpen = cat.classList.contains('open');
      cats.forEach(function(c){ c.classList.remove('open'); c.querySelector('.cat-head').setAttribute('aria-expanded','false'); });
      if(!isOpen){ cat.classList.add('open'); head.setAttribute('aria-expanded','true'); }
    });
  });

})();
