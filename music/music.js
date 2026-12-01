/* Shared behaviour for ccpearce.com/music. A year page defines window.ALBUMS = {data, sizes, short} before loading this. */
(function(){
  "use strict";
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Soundwave particle field (home-page palette) ---------- */
  (function(){
    var c = document.getElementById('field');
    if (!c || reduce) { if (c) c.hidden = true; return; }
    var x = c.getContext('2d');
    var cols = ['106,215,229', '196,163,255', '255,179,107', '232,195,122'];
    var w, h, dpr, pts = [], mx = .5, my = .5;
    function size(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
      var n = Math.min(320, Math.floor(innerWidth / 4));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({u: i / n, o: Math.random() * 6.28, s: .3 + Math.random() * .9,
        r: (Math.random() * 1.3 + .4) * dpr, band: Math.random(), col: cols[(Math.random() * cols.length) | 0]});
    }
    addEventListener('resize', size); size();
    addEventListener('pointermove', function(e){ if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth; my = e.clientY / innerHeight; }, {passive: true});
    function frame(t){
      t *= .001; x.clearRect(0, 0, w, h);
      var fade = Math.max(.12, 1 - scrollY / (innerHeight * 1.2));
      for (var i = 0; i < pts.length; i++){
        var p = pts[i], px = p.u * w;
        var amp = (h * .15) * (.4 + .6 * Math.pow(Math.sin(p.u * 9 + t * .7), 2)) * (.6 + mx * .8);
        var py = h * (.4 + (my - .5) * .08) + Math.sin(p.u * 14 + t * p.s + p.o) * amp * (p.band * 2 - 1);
        x.fillStyle = 'rgba(' + p.col + ',' + (.7 * fade).toFixed(3) + ')';
        x.beginPath(); x.arc(px, py, p.r, 0, 6.283); x.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  var A = window.ALBUMS;
  if (!A) return;
  var DATA = A.data, SIZES = A.sizes, SHORT = A.short, NPUB = DATA.pubs.length, NROW = DATA.rows.length, MAX = DATA.rows[0][3];

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function q(a, t){ return encodeURIComponent(a + ' ' + t); }
  var icoS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm5.5 17.3a.75.75 0 0 1-1 .25c-2.8-1.7-6.4-2.1-10.6-1.2a.75.75 0 1 1-.3-1.5c4.6-1 8.6-.6 11.7 1.4.4.2.5.7.2 1.05zm1.5-3.3a.94.94 0 0 1-1.3.3c-3.2-2-8.1-2.6-11.9-1.4a.94.94 0 1 1-.55-1.8c4.3-1.3 9.7-.7 13.4 1.6.45.3.6.85.35 1.3zm.1-3.4C15.3 8.3 8.9 8.1 5.2 9.2a1.1 1.1 0 1 1-.65-2.1c4.3-1.3 11.3-1.1 15.8 1.6a1.1 1.1 0 0 1-1.25 1.9z"/></svg>';
  var icoA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.7c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5.1c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>';
  function listen(a, t){
    return '<div class="listen">' +
      '<a class="btn" href="https://open.spotify.com/search/' + q(a, t) + '/albums" target="_blank" rel="noopener" aria-label="Listen to ' + esc(t) + ' on Spotify">' + icoS + '<span>Spotify</span></a>' +
      '<a class="btn" href="https://music.apple.com/us/search?term=' + q(a, t) + '" target="_blank" rel="noopener" aria-label="Listen to ' + esc(t) + ' on Apple Music">' + icoA + '<span>Apple Music</span></a></div>';
  }
  function chips(r){
    return Object.keys(r[5]).map(function(p){ return [p, r[5][p]]; }).sort(function(x, y){ return x[1] - y[1]; })
      .map(function(e){ return '<span class="chip">' + esc(SHORT[e[0]] || e[0]) + ' <b>#' + e[1] + '</b></span>'; }).join('');
  }

  /* Cover wash: a deterministic pair of home-page accents per album */
  var PAL = ['255,179,107', '106,215,229', '232,195,122', '196,163,255', '255,154,213', '255,130,146'];
  function hash(s){ var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function art(r){
    var h = hash(r[1] + r[2]), a = PAL[h % PAL.length], b = PAL[(h >> 5) % PAL.length], x = 15 + (h >> 4) % 60, y = 10 + (h >> 12) % 50;
    if (a === b) b = PAL[(h % PAL.length + 2) % PAL.length];
    return '<div class="art" style="background:' +
      'radial-gradient(110% 85% at ' + x + '% ' + y + '%, rgba(' + a + ',.34), transparent 62%),' +
      'radial-gradient(90% 80% at ' + (100 - x) + '% ' + (100 - y) + '%, rgba(' + b + ',.24), transparent 66%),' +
      'linear-gradient(180deg, rgba(7,9,18,0) 25%, rgba(7,9,18,.88) 100%)"></div>';
  }

  /* Top ten */
  var pod = document.getElementById('podium');
  pod.innerHTML = DATA.rows.slice(0, 10).map(function(r, i){
    var cls = i === 0 ? 'c1' : i < 3 ? 'c' + (i + 1) : i < 7 ? 'cx' : 'cx cy';
    return '<article class="card ' + cls + '">' + art(r) +
      '<div class="n" aria-hidden="true">' + r[0] + '</div>' +
      '<h3 class="t"><span class="sr">#' + r[0] + ' </span>' + esc(r[1]) + '</h3>' +
      '<div class="a">' + esc(r[2]) + '</div>' +
      '<div class="meta"><strong>' + r[3] + ' pts</strong><span>' + r[4] + ' of ' + NPUB + ' lists</span></div>' +
      (i < 3 ? '<div class="chips">' + chips(r) + '</div>' : '') +
      listen(r[2], r[1]) + '</article>';
  }).join('');

  /* Full list */
  var sel = document.getElementById('pub'), list = document.getElementById('list'), qEl = document.getElementById('q');
  DATA.pubs.forEach(function(p){ sel.insertAdjacentHTML('beforeend', '<option value="' + esc(p) + '">' + esc(p) + '</option>'); });
  document.getElementById('pubs').innerHTML = DATA.pubs.map(function(p){ return '<div><span>' + esc(p) + '</span><span>Top ' + SIZES[p] + '</span></div>'; }).join('');

  function render(){
    var term = qEl.value.trim().toLowerCase(), p = sel.value;
    var rows = DATA.rows.filter(function(r){ return (!term || (r[1] + ' ' + r[2]).toLowerCase().indexOf(term) > -1) && (!p || r[5][p]); });
    document.getElementById('count').textContent = rows.length + ' of ' + NROW;
    list.innerHTML = rows.length ? rows.map(function(r){
      return '<li class="row" tabindex="0" aria-expanded="false">' +
        '<div class="rk">' + r[0] + '</div>' +
        '<div><div class="ttl">' + esc(r[1]) + '</div><div class="art2">' + esc(r[2]) + '</div></div>' +
        '<div class="sc"><b>' + r[3] + '</b> pts<small>' + r[4] + ' list' + (r[4] > 1 ? 's' : '') + (p ? ' · ' + esc(SHORT[p] || p) + ' #' + r[5][p] : '') + '</small>' +
        '<div class="bar"><i style="width:' + (r[3] / MAX * 100).toFixed(1) + '%"></i></div></div>' +
        listen(r[2], r[1]) +
        '<div class="detail"><div class="chips">' + chips(r) + '</div></div></li>';
    }).join('') : '<li class="empty">No albums match.</li>';
  }
  function toggle(li){ var o = li.classList.toggle('open'); li.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  list.addEventListener('click', function(e){ if (e.target.closest('a')) return; var li = e.target.closest('.row'); if (li) toggle(li); });
  list.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('row')) { e.preventDefault(); toggle(e.target); } });
  qEl.addEventListener('input', render);
  sel.addEventListener('change', render);
  render();
})();
