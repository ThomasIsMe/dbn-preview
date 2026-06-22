/* Shared footer + mobile-menu injector for inner pages. Runs before app.js. */
(function () {
  var slot = document.querySelector('[data-include="footer"]');
  if (slot) {
    slot.outerHTML =
      '<footer class="foot"><div class="wrap"><div class="foot-grid">' +
      '<div><div class="big">DBN</div><p style="color:var(--muted);max-width:34ch;margin-top:18px;line-height:1.6">Dube-Banda Nzarayapenga & Partners. Integrated legal services, advisory and research, from Harare and Bulawayo.</p></div>' +
      '<div><h4>Practice</h4><a href="mining-law.html">Mining Law</a><a href="corporate-commercial.html">Corporate & Commercial</a><a href="labour-law.html">Labour Law</a><a href="practice-areas.html">All practice areas</a><a href="insights.html">Insights</a></div>' +
      '<div><h4>Contact</h4><a href="mailto:admin@dbnattorneys.co.zw">admin@dbnattorneys.co.zw</a><a href="tel:+2634335995">+263 4 335995 · Harare</a><a href="tel:+263988074950">+263 9 880749-50 · Bulawayo</a><a href="contact.html">Both offices →</a></div>' +
      '</div><div class="foot-bot"><span>© Dube-Banda Nzarayapenga & Partners ' + new Date().getFullYear() + '. All rights reserved.</span><span>Integrated Legal Services · Zimbabwe</span></div></div></footer>';
  }
  // inject mobile menu if a nav exists but no menu (so inner pages don't repeat it)
  if (document.querySelector('.nav') && !document.querySelector('.mobile-menu')) {
    var active = (location.pathname.split('/').pop() || 'index.html');
    function lk(href, label) { return '<a href="' + href + '"' + (href === active ? ' class="active"' : '') + '>' + label + '</a>'; }
    var mm = document.createElement('div');
    mm.className = 'mobile-menu';
    mm.innerHTML = lk('practice-areas.html', 'Practice Areas') + lk('mining-law.html', 'Mining Law') + lk('our-people.html', 'Our People') + lk('insights.html', 'Insights') + lk('contact.html', 'Contact');
    document.body.appendChild(mm);
  }
})();
