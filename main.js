/* My Standpoint. No data is collected, stored or sent. */
(function () {
  'use strict';
  var d = document, de = d.documentElement;
  de.classList.add('js');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'contact@mystandpoint.in';

  /* ---- menu ---- */
  var burger = $('#burger'), mnav = $('#mnav');
  if (burger && mnav) {
    var links = $$('a', mnav);
    var setMenu = function (open) {
      mnav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.firstElementChild.textContent = open ? 'Close' : 'Menu';
      de.classList.toggle('menu-lock', open);
      if (open) { mnav.removeAttribute('inert'); links[0].focus(); }
      else { mnav.setAttribute('inert', ''); }
    };
    mnav.setAttribute('inert', '');
    burger.addEventListener('click', function () { setMenu(!mnav.classList.contains('open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mnav.classList.contains('open')) { setMenu(false); burger.focus(); }
    });
    matchMedia('(min-width:960px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* ---- scroll hairline + active link ---- */
  var sprog = $('#sprog');
  if (sprog) {
    var tick = false;
    var upd = function () {
      var m = de.scrollHeight - innerHeight;
      sprog.style.transform = 'scaleX(' + (m > 0 ? Math.min(scrollY / m, 1) : 0) + ')';
      tick = false;
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  var navLinks = $$('.bar-links a[href^="/#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute('href').slice(2)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          var a = map[e.target.id]; if (a) a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var el = d.getElementById(id); if (el) so.observe(el); });
    addEventListener('scroll', function () { if (scrollY < 200) navLinks.forEach(function (a) { a.removeAttribute('aria-current'); }); }, { passive: true });
  }

  /* ---- reveal ---- */
  var rv = $$('.reveal');
  if (rv.length) {
    if ('IntersectionObserver' in window && !reduced) {
      var n = 0;
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.style.transitionDelay = ((n++ % 3) * 0.08) + 's';
            e.target.classList.add('in'); io.unobserve(e.target);
          }
        });
      }, { threshold: 0.08 });
      rv.forEach(function (el) { io.observe(el); });
      setTimeout(function () { rv.forEach(function (el) { el.classList.add('in'); }); }, 3000);
    } else { rv.forEach(function (el) { el.classList.add('in'); }); }
  }

  /* ---- cursor glow (fine pointers only) ---- */
  /* ---- gap panel ---- */
  var cmp = $('#compare');
  if (cmp) {
    var handle = $('.handle', cmp), sharp = $('.sharp-side', cmp), pos = 50, dragging = false;
    var setPct = function (p) {
      p = Math.min(Math.max(p, 6), 94); pos = p;
      handle.style.left = p + '%';
      sharp.style.clipPath = 'inset(0 ' + (100 - p) + '% 0 0)';
      cmp.setAttribute('aria-valuenow', Math.round(p));
      cmp.setAttribute('aria-valuetext', p >= 50 ? 'Clearer positioning shown' : 'Current perception shown');
    };
    var fromX = function (x) { var r = cmp.getBoundingClientRect(); setPct((x - r.left) / r.width * 100); };
    cmp.addEventListener('pointerdown', function (e) {
      cmp.classList.remove('intro'); dragging = true;
      try { cmp.setPointerCapture(e.pointerId); } catch (x) {}
      fromX(e.clientX);
    });
    cmp.addEventListener('pointermove', function (e) { if (dragging) fromX(e.clientX); });
    var stop = function () { dragging = false; };
    cmp.addEventListener('pointerup', stop); cmp.addEventListener('pointercancel', stop);
    cmp.addEventListener('keydown', function (e) {
      var k = e.key, step = e.shiftKey ? 10 : 5, v = null;
      if (k === 'ArrowLeft' || k === 'ArrowDown') v = pos - step;
      else if (k === 'ArrowRight' || k === 'ArrowUp') v = pos + step;
      else if (k === 'Home') v = 6; else if (k === 'End') v = 94;
      if (v !== null) { e.preventDefault(); cmp.classList.remove('intro'); setPct(v); }
    });
    ['before','after'].forEach(function(id,i){d.getElementById(id).onclick=function(){cmp.classList.remove('intro');setPct(i?94:6)}});
    var mobile = innerWidth <= 600, rest = mobile ? 88 : 50;
    setPct(mobile ? 12 : 36);
    if (reduced) setPct(rest);
    else {
      var run = function () {
        cmp.classList.add('intro');
        requestAnimationFrame(function () { requestAnimationFrame(function () { setPct(mobile ? 88 : 64); }); });
        setTimeout(function () { setPct(rest); }, 1250);
        setTimeout(function () { cmp.classList.remove('intro'); }, 2400);
      };
      if ('IntersectionObserver' in window) {
        var go = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { go.disconnect(); run(); } }, { threshold: 0.5 });
        go.observe(cmp);
      } else run();
    }
  }

  /* ---- vague to clear ---- */
  var vc = $('#vc'), vcb = $('#vcBtn');
  if (vc && vcb) {
    vc.classList.add('show-vague');
    vcb.addEventListener('click', function () {
      var vague = vc.classList.toggle('show-vague');
      vcb.textContent = vague ? 'Make it clear' : 'Show the vague version';
      vcb.setAttribute('aria-pressed', vague ? 'false' : 'true');
    });
  }

  /* ---- standpoints carousel ---- */
  var rail = $('#rail');
  if (rail) {
    var cards = $$('.scard', rail), prev = $('#prev'), next = $('#next'), count = $('#count');
    var idx = function () {
      var w = cards[0].offsetWidth + parseFloat(getComputedStyle(rail).columnGap || 24);
      return Math.min(cards.length - 1, Math.max(0, Math.round(rail.scrollLeft / w)));
    };
    var upd2 = function () {
      var i = idx(), end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
      if (end) i = cards.length - 1;
      count.textContent = (i + 1) + ' of ' + cards.length;
      prev.disabled = rail.scrollLeft < 4; next.disabled = end;
    };
    var by = function (dir) {
      var w = cards[0].offsetWidth + parseFloat(getComputedStyle(rail).columnGap || 24);
      rail.scrollBy({ left: dir * w, behavior: reduced ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', function () { by(-1); });
    next.addEventListener('click', function () { by(1); });
    rail.addEventListener('scroll', function () { requestAnimationFrame(upd2); }, { passive: true });
    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); by(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); by(-1); }
    });
    /* mouse drag (touch scrolls natively) */
    var down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
    });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; rail.classList.add('drag'); }
      if (moved) rail.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', function () {
      if (!down) return; down = false;
      if (moved) {
        rail.classList.remove('drag');
        var w = cards[0].offsetWidth + 24, t = Math.round(rail.scrollLeft / w) * w;
        rail.scrollTo({ left: t, behavior: 'smooth' });
      }
    });
    addEventListener('resize', upd2);
    upd2();
  }

  /* ---- which package fits ---- */
  var pick = $('#picker');
  if (pick) {
    pick.hidden = false;
    var out = $('#pickOut'), says = $('#pickSays');
    var data = {
      call: ['Brand Advisory Call', 'A 60 minute conversation to find out what is going on and what to do first.'],
      check: ['Brand Check-up', 'We talk to customers, read reviews and study competitors, then show you where the gap is.'],
      found: ['Brand Foundation', 'A clear position, a brand guide and briefs for your designers.'],
      part: ['Brand Partner', 'Steady monthly guidance for a brand that is already running.']
    };
    var cardsPk = $$('.pk');
    var evalPick = function () {
      var a = ($('input[name=q1]:checked', pick) || {}).value, b = ($('input[name=q2]:checked', pick) || {}).value;
      if (!a || !b) return;
      var key;
      if (a === 'unsure') key = 'call';
      else if (b === 'wrong') key = 'check';
      else if (b === 'position') key = 'found';
      else key = a === 'running' ? 'part' : 'found';
      says.innerHTML = '';
      says.appendChild(d.createTextNode('We suggest the '));
      var bb = d.createElement('b'); bb.textContent = data[key][0]; says.appendChild(bb);
      says.appendChild(d.createTextNode('. ' + data[key][1]));
      $$('[data-pick]', out).forEach(function (el) { el.hidden = el.getAttribute('data-pick') !== key; });
      out.hidden = false;
      cardsPk.forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-key') === key); });
    };
    pick.addEventListener('change', evalPick);
  }

  /* ---- copy email ---- */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var msg = $('#copied'), done = function () {
        if (!msg) return; msg.textContent = 'Copied'; setTimeout(function () { msg.textContent = ''; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(done, function () { if (msg) msg.textContent = 'Please copy: ' + EMAIL; });
      } else if (msg) msg.textContent = 'Please copy: ' + EMAIL;
    });
  });
  $$('[data-copy]').forEach(function (b) { b.hidden = false; });

  /* ---- soft glow (mouse only) ---- */
  if (matchMedia('(pointer:fine)').matches && !reduced) {
    var g = $('#glow');
    if (g) {
      var gx = 0, gy = 0, gt = false;
      addEventListener('pointermove', function (e) {
        gx = e.clientX; gy = e.clientY;
        if (!gt) { gt = true; requestAnimationFrame(function () { g.style.transform = 'translate(' + (gx - 260) + 'px,' + (gy - 260) + 'px)'; g.style.opacity = '1'; gt = false; }); }
      }, { passive: true });
    }
  }
})();

(function(){
const mode=document.querySelector('.theme'),root=document.documentElement;
if(mode){
 mode.hidden=false;
 const mq=matchMedia('(prefers-color-scheme: dark)');
 function refresh(){const dark=root.dataset.theme?root.dataset.theme==='dark':mq.matches;mode.title=dark?'Use light theme':'Use dark theme';mode.setAttribute('aria-label',mode.title)}
 mode.onclick=function(){root.dataset.theme=(root.dataset.theme?root.dataset.theme==='dark':mq.matches)?'light':'dark';refresh()};
 refresh();mq.addEventListener?.('change',refresh)
}
const deck=document.querySelector('.rail');
if(deck&&window.HTMLDialogElement){
 const modal=document.createElement('dialog');modal.setAttribute('aria-label','Read Standpoint');document.body.append(modal);
 const close=document.createElement('button');close.textContent='Close ×';close.onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 let start=0;deck.addEventListener('pointerdown',e=>start=e.clientX);
 deck.querySelectorAll('article').forEach(c=>{
 c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Read '+c.querySelector('h3').textContent);
 function open(){const copy=c.cloneNode(true);copy.removeAttribute('role');copy.removeAttribute('tabindex');copy.removeAttribute('aria-label');modal.replaceChildren(close,copy);modal.showModal()}
 c.onclick=e=>{if(!e.detail||Math.abs(start-e.clientX)<6)open()};
 c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
 })
}
})();
