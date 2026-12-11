/* Shared site script for guardiantowingservice.com:
   1) cookie banner + Google Consent Mode update,
   2) hides the mobile sticky call bar while the hero call button or the request form is on screen.
   The consent default (denied until the visitor accepts) is set inline in each page's <head>,
   before the GA config runs. This file shows the banner and records the choice. */
(function () {
  var KEY = 'gt_consent';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function apply(v) {
    if (!window.gtag) return;
    var g = v === 'granted' ? 'granted' : 'denied';
    gtag('consent', 'update', { analytics_storage: g, ad_storage: g, ad_user_data: g, ad_personalization: g });
  }
  var css =
    '.cc-bar{position:fixed;left:0;right:0;bottom:0;z-index:70;background:#182116;color:#DDD8CE;border-top:1px solid rgba(255,255,255,.14);' +
    'padding:12px 16px calc(12px + env(safe-area-inset-bottom));font:14px/1.5 Archivo,Helvetica,Arial,sans-serif;display:flex;flex-wrap:wrap;' +
    'align-items:center;justify-content:center;gap:10px 18px;box-shadow:0 -8px 24px rgba(0,0,0,.18)}' +
    '.cc-bar p{margin:0;max-width:620px}.cc-bar a{color:#8FE3C0;text-decoration:underline}' +
    '.cc-btns{display:flex;gap:8px}' +
    '.cc-bar button{font:600 14px Archivo,Helvetica,Arial,sans-serif;border-radius:10px;padding:10px 20px;min-height:44px;cursor:pointer}' +
    '.cc-accept{background:#2E7F62;color:#fff;border:0}.cc-accept:hover{background:#25664F}' +
    '.cc-decline{background:none;color:#fff;border:1px solid rgba(255,255,255,.35)}.cc-decline:hover{border-color:#fff}' +
    'body.cc-open .sticky-call{bottom:calc(var(--cc-h,0px) + 14px)}' +
    'body.cc-open{padding-bottom:var(--cc-h,0px)}' +
    '.sticky-call{transition:opacity .2s,transform .2s}body.hero-cta-in .sticky-call{opacity:0;transform:translateY(12px);pointer-events:none}' +
    '@media (max-width:640px){.cc-bar{font-size:13px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));gap:8px 14px}.cc-bar button{min-height:40px;padding:8px 18px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  // Hide the sticky call bar while the hero call button or the request form is on screen,
  // so it never sits on top of them.
  var watch = [document.querySelector('.btn-call-big'), document.getElementById('tow-form')].filter(Boolean);
  if (watch.length && 'IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[watch.indexOf(e.target)] = e.isIntersecting; });
      document.body.classList.toggle('hero-cta-in', Object.keys(seen).some(function (k) { return seen[k]; }));
    });
    watch.forEach(function (el) { io.observe(el); });
  }
  function show() {
    if (document.querySelector('.cc-bar')) return;
    var bar = document.createElement('div');
    bar.className = 'cc-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie choice');
    bar.innerHTML = '<p>We use Google Analytics cookies to count visits and call-button taps. <a href="/privacy-policy">Privacy policy</a></p>' +
      '<div class="cc-btns"><button type="button" class="cc-decline">Decline</button><button type="button" class="cc-accept">Accept</button></div>';
    document.body.appendChild(bar);
    document.body.classList.add('cc-open');
    function size() { document.body.style.setProperty('--cc-h', bar.offsetHeight + 'px'); }
    size();
    window.addEventListener('resize', size);
    function choose(v) {
      set(v); apply(v);
      bar.parentNode.removeChild(bar);
      document.body.classList.remove('cc-open');
      window.removeEventListener('resize', size);
    }
    bar.querySelector('.cc-accept').addEventListener('click', function () { choose('granted'); });
    bar.querySelector('.cc-decline').addEventListener('click', function () { choose('denied'); });
  }
  if (!get()) show();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (a) { e.preventDefault(); show(); }
  });
})();
