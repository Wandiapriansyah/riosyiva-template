/* =====================================================================
   SCRIPT UNDANGAN (vanilla JS, tanpa library)
   1. Skala kanvas 1366px mengikuti lebar layar
   2. Animasi muncul saat bagian di-scroll
   3. Tombol "Salin No. Rekening"
   4. Pindah tampilan Sampul <-> Isi undangan (dalam satu halaman)
      - alamat  index.html          -> sampul
      - alamat  index.html#undangan -> langsung isi undangan
   ===================================================================== */
(function () {
  'use strict';

  var DESIGN_WIDTH = 1366; // lebar desain asli (px)
  var cover = document.getElementById('view-cover');
  var invite = document.getElementById('view-invite');

  /* 1. Skala kanvas (untuk tampilan yang sedang terlihat) */
  function fit() {
    [cover, invite].forEach(function (view) {
      if (view.hidden) return;
      var stage = view.querySelector('.stage');
      var canvas = view.querySelector('.canvas');
      var s = document.documentElement.clientWidth / DESIGN_WIDTH;
      canvas.style.transform = 'scale(' + s + ')';
      stage.style.width = DESIGN_WIDTH * s + 'px';
      stage.style.height = canvas.offsetHeight * s + 'px';
    });
  }
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);

  /* 2. Animasi muncul */
  var sections = Array.prototype.slice.call(document.querySelectorAll('.sec'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    sections.forEach(function (s) { s.classList.add('is-active'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-active');
        io.unobserve(e.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* 3. Tombol salin */
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      var done = function () {
        btn.textContent = btn.getAttribute('data-success') || 'Berhasil Disalin!';
        setTimeout(function () { btn.textContent = btn.getAttribute('data-label') || 'Salin'; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else {
        fallbackCopy(text); done();
      }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  /* 4. Pindah tampilan */
  function showInvite() {
    cover.hidden = true;
    invite.hidden = false;
    invite.classList.remove('is-ready');
    window.scrollTo(0, 0);
    fit();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { invite.classList.add('is-ready'); });
    });
  }
  function showCover() {
    invite.hidden = true;
    invite.classList.remove('is-ready');
    cover.classList.remove('is-leaving');
    cover.hidden = false;
    window.scrollTo(0, 0);
    fit();
  }
  function route() {
    if (location.hash === '#undangan') showInvite(); else showCover();
  }

  document.querySelectorAll('a[data-goto]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var target = a.getAttribute('href');
      if (target === '#undangan') {
        if (cover.classList.contains('is-leaving')) return;
        cover.classList.add('is-leaving');          // efek memudar & membesar
        setTimeout(function () { location.hash = 'undangan'; }, 820);
      } else {
        location.hash = 'sampul';
      }
    });
  });
  window.addEventListener('hashchange', route);
  route();
  fit();
})();
