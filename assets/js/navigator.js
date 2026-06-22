/* DBN Zimbabwe Mining & Investment Law Navigator — DEMOED rules-driven slice.
   Runs fully offline. Authored from DBN's real practice scope + named Zim statutes. */
(function () {
  var root = document.querySelector('[data-navigator]');
  if (!root) return;

  var STEPS = [
    { key: 'deal', q: 'What are you planning in Zimbabwe?', hint: 'Pick the shape of the transaction closest to yours.',
      opts: [
        { v: 'greenfield', t: 'New mining project', d: 'Greenfield exploration or development' },
        { v: 'brownfield', t: 'Acquire / expand a mine', d: 'Brownfield, existing claim or operation' },
        { v: 'jv', t: 'Joint venture / equity', d: 'Partner with a local holder' },
        { v: 'corporate', t: 'Corporate acquisition', d: 'Buy or merge a Zimbabwean company' }
      ] },
    { key: 'mineral', q: 'Which sector or mineral?', hint: 'This sets the licensing and strategic-mineral rules in play.',
      opts: [
        { v: 'lithium', t: 'Lithium', d: 'Battery minerals, export-restricted' },
        { v: 'pgm', t: 'Platinum group', d: 'PGMs, strategic' },
        { v: 'gold', t: 'Gold', d: 'Fidelity sale rules apply' },
        { v: 'other', t: 'Other / non-mining', d: 'Chrome, coal, or a corporate deal' }
      ] },
    { key: 'origin', q: 'Where is the capital coming from?', hint: 'Drives exchange-control and investment-treaty treatment.',
      opts: [
        { v: 'foreign', t: 'Foreign investor', d: 'Offshore-domiciled capital' },
        { v: 'diaspora', t: 'Zimbabwean diaspora', d: 'Returning / dual-status capital' },
        { v: 'fund', t: 'PE / institutional fund', d: 'Private equity or DFI' },
        { v: 'local', t: 'Local entity', d: 'Zimbabwe-resident capital' }
      ] },
    { key: 'stake', q: 'What stake and staffing do you need?', hint: 'Tests indigenisation thresholds and expatriate permits.',
      opts: [
        { v: 'majority', t: 'Majority / control', d: '50%+ ownership' },
        { v: 'minority', t: 'Minority stake', d: 'Under 50%' },
        { v: 'full', t: '100% buy-out', d: 'Full ownership' },
        { v: 'expat', t: 'With expat management', d: 'Foreign staff on the ground' }
      ] }
  ];

  // statute + route rules (curated from DBN's Mining/Investment/Corporate scope)
  function buildRoute(a) {
    var statutes = ['Mines and Minerals Act'];
    var route = [];
    route.push({ t: 'Title & licensing review', d: 'Verify the mining title, claims and special grants under the Mines and Minerals Act before any capital moves.' });
    if (a.deal === 'greenfield') route.push({ t: 'Apply for prospecting / special grant', d: 'Initial purchase, survey and special-grant application; statutory licensing.' });
    if (a.deal === 'brownfield' || a.deal === 'corporate' || a.deal === 'jv') route.push({ t: 'Due diligence', d: 'Corporate and title due diligence on the target, claims and liabilities (DBN leads these).' });
    if (a.mineral === 'lithium' || a.mineral === 'pgm') { statutes.push('Base Minerals Export Control Act'); route.push({ t: 'Export & beneficiation check', d: 'Strategic-mineral export restrictions and local-beneficiation conditions apply; structure for compliance.' }); }
    if (a.mineral === 'gold') { statutes.push('Gold Trade Act'); route.push({ t: 'Gold marketing route', d: 'Sale-to-Fidelity and gold-trade licensing conditions.' }); }
    if (a.origin === 'foreign' || a.origin === 'fund' || a.origin === 'diaspora') { statutes.push('Exchange Control Act'); statutes.push('Zimbabwe Investment & Development Agency Act'); route.push({ t: 'Exchange control & ZIDA', d: 'Inbound-capital registration, repatriation rights and investment-licence path via ZIDA.' }); }
    if (a.stake === 'majority' || a.stake === 'full') { statutes.push('Indigenisation & Economic Empowerment framework'); route.push({ t: 'Ownership / empowerment structuring', d: 'Align the holding with the indigenisation and Community/Employee Share Ownership framework.' }); }
    if (a.stake === 'expat') { statutes.push('Immigration Act'); route.push({ t: 'Expatriate permits', d: 'Work and residence permits for foreign management and technical staff.' }); }
    statutes.push('Environmental Management Act');
    route.push({ t: 'Environmental compliance', d: 'EMA registration, EIA, and mine closure / rehabilitation obligations.' });
    route.push({ t: 'Deal structuring & close', d: 'Negotiate, draft and register the agreements; capital raising and project finance as needed.' });

    // partner routing
    var partner = 'Munyaradzi Nzarayapenga, Managing Partner';
    var area = 'Corporate & Commercial';
    if (a.deal !== 'corporate') { area = 'Mining Law'; partner = 'Kwame Mutumanje, Mining Trends Analyst, with the Mining Law team'; }
    if (a.origin === 'foreign' || a.origin === 'fund') area = 'Investment Law & Mining Law';

    return { statutes: statutes.filter(function (s, i, arr) { return arr.indexOf(s) === i; }), route: route, partner: partner, area: area };
  }

  var answers = {};
  var step = 0;
  var stepsEl = root.querySelector('[data-nt-steps]');
  var resultEl = root.querySelector('[data-nt-result]');
  var progressEl = root.querySelector('[data-nt-progress]');

  // build progress dots
  progressEl.innerHTML = STEPS.map(function () { return '<i></i>'; }).join('');

  function render() {
    stepsEl.innerHTML = '';
    resultEl.classList.remove('active');
    var s = STEPS[step];
    var wrap = document.createElement('div');
    wrap.className = 'nt-step active';
    wrap.innerHTML = '<div class="nt-q">' + s.q + '</div><div class="nt-hint">' + s.hint + '</div>';
    var grid = document.createElement('div'); grid.className = 'nt-opts';
    s.opts.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'nt-opt' + (answers[s.key] === o.v ? ' sel' : '');
      b.innerHTML = '<span class="ot">' + o.t + '</span><span class="od">' + o.d + '</span>';
      b.addEventListener('click', function () {
        answers[s.key] = o.v;
        if (step < STEPS.length - 1) { step++; render(); }
        else showResult();
      });
      grid.appendChild(b);
    });
    wrap.appendChild(grid);
    // nav row
    var navrow = document.createElement('div'); navrow.className = 'nt-nav';
    var back = document.createElement('button'); back.className = 'link-cta'; back.textContent = step === 0 ? '' : '← Back';
    if (step > 0) back.addEventListener('click', function () { step--; render(); });
    var cnt = document.createElement('span'); cnt.className = 'mono'; cnt.style.color = 'var(--muted-light)';
    cnt.textContent = 'Step ' + (step + 1) + ' / ' + STEPS.length;
    navrow.appendChild(back); navrow.appendChild(cnt);
    wrap.appendChild(navrow);
    stepsEl.appendChild(wrap);
    // progress
    Array.prototype.forEach.call(progressEl.children, function (i, idx) { i.classList.toggle('on', idx <= step); });
  }

  function showResult() {
    var r = buildRoute(answers);
    Array.prototype.forEach.call(progressEl.children, function (i) { i.classList.add('on'); });
    stepsEl.innerHTML = '';
    var routeHTML = r.route.map(function (item, i) {
      return '<div class="ri"><span class="rn">' + String(i + 1).padStart(2, '0') + '</span><div><div class="rt">' + item.t + '</div><div class="rd">' + item.d + '</div></div></div>';
    }).join('');
    var statHTML = r.statutes.map(function (s) { return '<span>' + s + '</span>'; }).join('');
    resultEl.innerHTML =
      '<div class="nt-q">Your Zimbabwe route map</div>' +
      '<div class="nt-hint">A first-pass orientation, built from your answers. DBN tailors this to your facts in a consultation.</div>' +
      '<h5>Statutes & approvals your deal touches</h5><div class="nt-statutes">' + statHTML + '</div>' +
      '<h5>Likely sequence of steps</h5><div class="route">' + routeHTML + '</div>' +
      '<div class="nt-handoff"><div><span class="hp">Routed to</span><div style="font-weight:600;margin-top:4px">' + r.area + '</div><div style="color:var(--muted);font-size:14px;margin-top:2px">' + r.partner + '</div></div>' +
      '<a class="btn btn-gold" href="contact.html">Request the full assessment <span class="arr">→</span></a></div>' +
      '<div class="nt-nav"><button class="link-cta" data-nt-restart>← Start over</button></div>' +
      '<p class="nt-disclaim">This Navigator gives a general first-pass orientation drawn from Zimbabwean statute and is not legal advice. Your route depends on your specific facts; book a consultation for tailored advice.</p>';
    resultEl.classList.add('active');
    var rs = resultEl.querySelector('[data-nt-restart]');
    if (rs) rs.addEventListener('click', function () { answers = {}; step = 0; resultEl.classList.remove('active'); render(); });
  }

  render();
})();
