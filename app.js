{
const $ = i => document.getElementById(i);
const MAIN = ['BJP', 'SP', 'BSP', 'INC', 'RLD', 'AD(S)'];
const HI = {'Western UP':'पश्चिमी उत्तर प्रदेश', Braj:'ब्रज', Rohilkhand:'रोहिलखंड', Awadh:'अवध', Bundelkhand:'बुंदेलखंड', Purvanchal:'पूर्वांचल'};
const NOUN = {r: 'regions', d: 'districts', s: 'seats'};
// A place is the state, a region, a district or a seat. All share the shape {k, id, n, e}.
let lim = 20, Q, cur, e = EL[4], base = null, view = 'd', mode = '', ally = false, bf = 'close', ls = false, tab = 'result', timer = 0;

const shown = () => EL.filter(x => ls || x.a);
// Change is only ever measured between two elections of the same type.
const before = x => EL.filter(y => y.a == x.a && y.y < x.y).pop() || null;
const from = () => mode && base ? base : before(e);
const periods = () => [1, 0].filter(a => a || (ls && mode != 'TO')).flatMap(a => { const [x, y, z] = EL.filter(q => !!q.a == !!a); return [[x, y], [y, z], [x, z]] });
const val = (o, x, p) => x ? p == 'TO' ? o.e[x.id].to : p[0] == '@' ? o.e[x.id].a[+(p == '@S')] : o.e[x.id].v[p] : null;
// Seats by alliance, and who leads: by party, or by alliance when that view is on. A tie goes to the side with more votes.
const sides = (s, x) => { const c = {}; for (const p in s) { const k = side2(p, x); c[k] = (c[k] || 0) + s[p] } return c };
const top = (o, x = e) => { const r = o.e[x.id]; if (!ally) return r.l; if (r.w) return side2(r.l, x); const c = sides(r.s, x); return Object.keys(c).sort((a, b) => c[b] - c[a] || (val(o, x, b) || 0) - (val(o, x, a) || 0))[0] };
const seats = (o, x = e) => { const r = o.e[x.id]; return ally ? sides(r.s, x) : r.s };
const diff = (o, x, p, b = before(x)) => { const a = val(o, b, p), c = val(o, x, p); return a == null || c == null ? null : c - a };
const sign = (n, dp = 1) => { const t = Math.abs(n).toFixed(dp); return (+t == 0 ? '' : n > 0 ? '+' : '−') + t };
const cls = n => n == null || Math.abs(n) < .05 ? '' : n > 0 ? 'u' : 'd';
const chg = n => n == null ? '<span>–</span>' : `<span class="${cls(n)}">${sign(n)}</span>`;
const sw = p => `<i class="sw" style="background:${col(p)}"></i>`;
const layer = () => view == 'r' ? Q.R : view == 'd' ? Q.D : Q.L;
const place = t => t.dataset.k ? Q.P[t.dataset.k] : null;

const winFill = o => battle() ? (BF[which()].set.has(o) ? col(o.e[e.id].l) : 'var(--up1)') : col(top(o));
const changeFill = n => `color-mix(in srgb, var(--${n > 0 ? 'up' : 'down'}) ${Math.round(Math.min(1, Math.abs(n) / lim) * 90)}%, var(--zero))`;

function draw(){
  const s = $('m'), L = layer(); s.setAttribute('viewBox', `-4 -4 1008 ${Q.h + 8}`);
  const line = (L, c) => L.map(o => `<path class="edge ${c}" d="${o.d}"/>`).join('');
  s.innerHTML = L.map(o => `<path d="${o.d}" data-k="${o.id}" ${view == 's' ? 'class="seat"' : `tabindex="0" role="button" aria-label="${esc(o.n)}"`}/>`).join('')
    + (view == 'd' ? '' : line(Q.D, view == 'r' ? 'reg' : '')) + (view == 'r' ? line(Q.R, 'rim') : '') + '<path class="sel" id="sel"/>'
    + (view == 's' ? '' : L.map(o => `<text class="lab${view == 'r' ? ' big' : ''}" x="${o.c[0]}" y="${o.c[1]}" data-l="${o.id}"></text>`).join(''));
  paint();
}

function paint(){
  const b = from();
  // The colour scale fits the largest change on the map, from 10 to 40 points.
  if (mode) { const c = layer().map(o => Math.abs(diff(o, e, mode, b) || 0)).sort((x, y) => x - y); const q = c[Math.floor(c.length * .95)]; lim = q <= 5 ? 5 : Math.min(40, Math.ceil(q / 10) * 10) }
  $('m').querySelectorAll('[data-k]').forEach(p => { const o = place(p), n = mode && diff(o, e, mode, b); p.style.fill = !mode ? winFill(o) : n == null ? 'var(--none)' : changeFill(n) });
  $('m').querySelectorAll('[data-l]').forEach(x => {
    const o = Q.P[x.dataset.l], n = mode ? diff(o, e, mode, b) : val(o, e, top(o)), t = n == null ? '' : mode ? sign(n, view == 'r' ? 1 : 0) : Math.round(n);
    x.classList.toggle('inv', !!mode && n != null && Math.abs(n) / lim < .6);
    const w = o.n.split(' ');
    x.innerHTML = view == 'r' ? [...w, t === '' ? '' : mode ? t : t + '%'].map((s, i) => `<tspan x="${o.c[0]}" dy="${i ? '1.05em' : w.length > 1 ? '-1em' : '-.5em'}">${esc(s)}</tspan>`).join('') : t;
  });
  $('sel').setAttribute('d', cur.d || '');
  $('view').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v == view));
  $('mode').value = mode || (ally ? '@' : ''); document.querySelectorAll('[data-ls],#ls').forEach(x => x.checked = ls);
  $('els').innerHTML = mode
    ? periods().map(([a, z]) => `<button data-per="${a.y}-${z.y}" aria-pressed="${a == b && z == e}"><b>${a.y}–${z.y.slice(2)}</b><span>${z.t}</span></button>`).join('')
    : shown().map(x => `<button data-e="${x.y}" aria-pressed="${x == e}" ><b>${x.y}</b><span>${x.t}</span></button>`).join('');
  head(); side();
}

function head(){
  if (battle()) return BF[which()].head();
  const L = layer(), what = NOUN[view];
  if (mode) {
    const b = from(), c = L.map(o => diff(o, e, mode, b)), ok = c.filter(n => n != null), up = ok.filter(n => n > 0).length, t = diff(Q.state, e, mode, b), miss = L.length - ok.length;
    $('ttl').textContent = `${nm(mode)}${mode == 'TO' ? '' : ' vote share'} rose in ${up == L.length ? 'all ' + up : up + ' of ' + L.length} ${what}, ${b.y} to ${e.y}`;
    $('sub').innerHTML = `${e.t} elections. Across the state ${mode == 'TO' ? 'it' : 'its share'} went from ${pc(val(Q.state, b, mode))} to ${pc(val(Q.state, e, mode))}.` + (miss ? ` Grey: the party did not stand in both elections (${miss} ${what}).` : '');
    $('key').innerHTML = `<span>Fell ${lim} points<i class="ramp"></i>Rose ${lim} points</span>` + (view == 's' ? '' : '<span class="q num">Numbers are percentage points</span>');
    return;
  }
  const c = {}; L.forEach(o => { const t = top(o), p = KEY[t] ? t : 'x'; c[p] = (c[p] || 0) + 1 });
  const [p, n] = by(c)[0], all = n == L.length ? 'all ' + n : `${n} of ${L.length}`;
  const N = ally ? 'The ' + nm(p) : nm(p), W = ally ? 'alliance' : 'party';
  $('ttl').textContent = view == 's' ? `${N} ${verb(e)} ${all} seats in ${e.y}` : `${N} led in ${all} ${what} in ${e.y}`;
  $('sub').textContent = `${e.t} election. ` + (view == 's' ? (e.a ? `Each seat has the colour of the winning ${W}.` : `Each Assembly seat has the colour of the ${W} that was ahead there.`) : `Each ${what.slice(0, -1)} has the colour of the ${W} ${e.a ? 'that won' : 'that was ahead in'} the most seats.`) + (ally ? ' ' + who(e) : '');
  $('key').innerHTML = by(c).map(([p, n]) => `<span>${sw(p)}${p == 'x' ? 'Others' : esc(nm(p))} ${n}</span>`).join('') + (view == 's' ? '' : '<span class="q num">Numbers: vote share, %</span>');
}

// ---- Details panel ----
const sinceHead = () => { const b = from(); return b ? `Change<br>since ${b.y}` : '' };

// Plain words for who stood together that year.
const list = a => a.map(sh).join(', ').replace(/, ([^,]*)$/, ' and $1');
const who = x => { const [n, s] = SIDES[x.id].map(a => a.filter(p => p != 'NCP')); return `NDA: ${list(n)}. SP side: ${s.length > 1 ? list(s) : 'the SP alone'}.` };
function alliance(o){
  const r = o.e[e.id], b = from(), S = r.mp || r.s, c = sides(S, e), T = Object.values(S).reduce((a, n) => a + n, 0), g = r.g;
  const V = [['@N', r.a[0]], ['@S', r.a[1]], ...by(r.v).filter(([p, v]) => side2(p, e) == p && v >= 1).slice(0, 3)], max = Math.max(50, ...V.map(v => v[1]));
  const rest = T - (c['@N'] || 0) - (c['@S'] || 0);
  return `<h3>Alliance vote share in ${e.y}</h3><table class="bars"><thead${b ? '' : ' class="off"'}><tr><th>Side</th><th></th><th>Share</th>${b ? `<th>Since ${b.y}</th>` : ''}</tr></thead><tbody>${V.map(([p, v]) => `<tr><th scope="row">${esc(sh(p))}</th><td class="bar"><i style="width:${v / max * 100}%;background:${col(p)}"></i></td><td class="b">${pc(v)}</td>${b ? `<td>${chg(diff(o, e, p, b))}</td>` : ''}</tr>`).join('')}</tbody></table>
    <h3>${r.mp ? 'MPs elected' : e.a ? 'Seats won' : 'Seats where each side was ahead'}</h3><table><tbody>${[['@N', c['@N'] || 0], ['@S', c['@S'] || 0], ...(rest ? [['x', rest]] : [])].map(([p, n]) => `<tr><th scope="row">${sw(p)}${p == 'x' ? 'Others' : nm(p)}</th><td class="b">${n}</td></tr>`).join('')}</tbody></table>
    <p class="note">${who(e)} ${b ? 'The partners changed between elections, so part of any change is parties switching sides.' : ''}</p>`
    + (g ? `<h3>The same votes, in today’s alliances</h3><table><thead><tr><th>2022 votes regrouped</th><th>Vote share</th><th>Seats</th></tr></thead><tbody><tr><th scope="row">${sw('@N')}NDA with RLD and SBSP</th><td class="b">${pc(g[0])}</td><td class="b">${g[2]}</td></tr><tr><th scope="row">${sw('@S')}SP and Congress</th><td class="b">${pc(g[1])}</td><td class="b">${g[3]}</td></tr></tbody></table><p class="note">This only moves past votes around. It is not a prediction: RLD and SBSP won their 2022 votes as partners of the SP.</p>` : '');
}

function result(o){
  const r = o.e[e.id], b = from();
  if (ally && o.k != 's') return alliance(o) + turnout(o);
  if (o.k == 's') { const w = r.w;
    return `<table><thead><tr><th>${e.a ? 'Candidate' : 'Lok Sabha candidate'}</th><th>Vote share</th>${b ? `<th>${sinceHead()}</th>` : ''}</tr></thead><tbody>${[[w[0], w[1], w[2]], [w[3], w[4], w[5]]].map(([c, p, v], i) => `<tr><td>${esc(c)}<small>${sw(p)}${esc(nm(p))}${i ? ', runner-up' : ''}</small></td><td class="b">${pc(v)}</td>${b ? `<td>${chg(diff(o, e, p, b))}</td>` : ''}</tr>`).join('')}</tbody></table>` + basics(o) }
  const seat = r.mp || r.s, V = by(r.v).filter(x => x[1] >= 1).slice(0, 6), top = Math.max(50, V[0][1]), W = by(seat).filter(x => x[1]).slice(0, 8);
  return `<h3>Vote share in ${e.y}</h3><table class="bars"><thead${b ? '' : ' class="off"'}><tr><th>Party</th><th></th><th>Share</th>${b ? `<th>Since ${b.y}</th>` : ''}</tr></thead><tbody>${V.map(([p, v]) => `<tr><th scope="row">${esc(sh(p))}</th><td class="bar"><i style="width:${v / top * 100}%;background:${col(p)}"></i></td><td class="b">${pc(v)}</td>${b ? `<td>${chg(diff(o, e, p, b))}</td>` : ''}</tr>`).join('')}</tbody></table>`
    + (b ? '<p class="note">Change is in percentage points.</p>' : '')
    + `<h3>${r.mp ? 'MPs elected' : e.a ? 'Seats won' : 'Seats where each party was ahead'}</h3><table><tbody>${W.map(([p, n]) => `<tr><th scope="row">${sw(p)}${esc(nm(p))}</th><td class="b">${n}</td></tr>`).join('')}</tbody></table>` + turnout(o) + (o.k == 'd' && ls ? mps(o) : '');
}

function chart(o, P, a){
  const X = EL.filter(q => !!q.a == !!a), W = 376, H = 196, x0 = 26, x1 = W - 102, y0 = 10, y1 = H - 24;
  const top = Math.max(20, Math.ceil(Math.max(...X.flatMap(q => P.map(p => val(o, q, p) || 0))) / 10) * 10), step = top > 40 ? 20 : 10;
  const x = q => x0 + (q.y - X[0].y) / (X[2].y - X[0].y) * (x1 - x0), y = v => y1 - v / top * (y1 - y0);
  let s = ''; for (let g = 0; g <= top; g += step) s += `<line ${g ? '' : 'class="base"'} x1="${x0}" x2="${x1}" y1="${y(g)}" y2="${y(g)}"/><text x="${x0 - 6}" y="${y(g) + 5}" text-anchor="end">${g}</text>`;
  X.forEach((q, i) => s += `<text x="${x(q)}" y="${H - 4}" text-anchor="${i ? 'middle' : 'start'}">${q.y}</text>`);
  const ends = [];
  P.forEach(p => { let d = '', gap = true; const v = X.map(q => val(o, q, p));
    v.forEach((n, i) => { if (n == null) { gap = true; return } d += `${gap ? 'M' : 'L'}${x(X[i])} ${y(n)}`; gap = false });
    s += `<path d="${d}" fill="none" stroke="${col(p)}" stroke-width="2" stroke-linejoin="round"/>`;
    v.forEach((n, i) => { if (n != null) s += `<circle cx="${x(X[i])}" cy="${y(n)}" r="${i == 2 || (v[i - 1] == null && v[i + 1] == null) ? 3 : 1.5}" fill="${col(p)}"/><circle cx="${x(X[i])}" cy="${y(n)}" r="11" fill="transparent"><title>${esc(nm(p))}, ${X[i].y}: ${pc(n)}</title></circle>` });
    if (v[2] != null) ends.push({p, n: v[2], y: y(v[2])}) });
  // Keep the end labels at least 16px apart without leaving the chart.
  ends.sort((m, n) => m.y - n.y); ends.forEach((m, i) => { if (i) m.y = Math.max(m.y, ends[i - 1].y + 16) });
  let floor = y1; for (let i = ends.length - 1; i >= 0; i--) { ends[i].y = Math.min(ends[i].y, floor); floor = ends[i].y - 16 }
  s += ends.map(m => `<text class="end" x="${x1 + 9}" y="${m.y + 5}" style="fill:color-mix(in srgb, ${col(m.p)} 75%, #fff)">${esc(m.p == 'INC' ? 'Congress' : m.p == 'AD(S)' ? 'AD (S)' : sh(m.p))} ${m.n.toFixed(1)}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart of ${a ? 'Assembly' : 'Lok Sabha'} vote share. The table below has the same figures.">${s}</svg>`;
}

function trend(o){
  const A = [1, 0].filter(a => a || ls), X = A.flatMap(a => EL.filter(q => !!q.a == !!a)), P = ally ? ['@N', '@S'] : MAIN.filter(p => X.some(q => (val(o, q, p) || 0) >= 2));
  const gap = i => i == 3 ? ' class="gap"' : '';
  return `<label class="chk narrow"><input type="checkbox" data-ls ${ls ? 'checked' : ''}>Include Lok Sabha</label>`
    + A.map(a => `<h3>${a ? 'Assembly' : 'Lok Sabha'} vote share, %</h3>${chart(o, P, a)}`).join('')
    + `<h3>Vote share and change</h3><table class="six"><thead>${ls ? '<tr class="grp"><th></th><th colspan="3">Assembly</th><th colspan="3" class="gap">Lok Sabha</th></tr>' : ''}<tr><th>Party</th>${X.map((q, i) => `<th${gap(i)}>${q.y}</th>`).join('')}</tr></thead><tbody>`
    + P.map(p => `<tr><th scope="row">${sw(p)}${p == 'INC' ? (ls ? 'Cong.' : 'Congress') : p == 'AD(S)' ? 'AD (S)' : sh(p)}</th>${X.map((q, i) => { const v = val(o, q, p), d = diff(o, q, p); return `<td${gap(i)}>${v == null ? '–' : v.toFixed(1)}${d == null ? '' : `<small class="${cls(d)}">${sign(d)}</small>`}</td>` }).join('')}</tr>`).join('')
    + `</tbody></table><p class="note">Second line: change in percentage points since the previous ${ls ? 'election of the same type' : 'Assembly election'}. A dash means no candidate.</p>`
    + `${ally ? '<p class="note">Each alliance is counted as it stood that year, so its partners differ.</p>' : ''}<h3>${o.k == 's' ? 'Winner' : ally ? 'Leading alliance' : 'Leading party'} in each election</h3><table><tbody>${[...shown()].reverse().map(q => { const r = o.e[q.id], w = r.w, t = top(o, q);
      return `<tr><td>${q.y}<small>${q.t}</small></td><td>${sw(t)}${esc(nm(t))}${w ? `<small>${esc(w[0])}</small>` : ''}</td><td class="b">${w ? pc(w[2]) : `${seats(o, q)[t]} of ${o.k == 'u' ? 403 : o.s.length}`}<small>${w ? 'of votes' : 'seats'}</small></td></tr>` }).join('')}</tbody></table>`;
}

function places(o){
  const b = from();
  if (o.k == 'd') return `<table><thead><tr><th>Seat and ${e.a ? 'winner' : 'party ahead'}</th><th>Vote share</th><th>Lead, votes</th></tr></thead><tbody>${o.s.map(k => { const s = Q.P['seat-' + k], r = s.e[e.id];
    return `<tr class="go" data-go="${s.id}"><td><button>${esc(s.n)}</button><small>${sw(r.l)}${esc(r.w[0])}, ${esc(sh(r.l))}</small></td><td class="b">${pc(r.w[2])}</td><td>${num(r.w[6])}</td></tr>` }).join('')}</tbody></table>`;
  const L = o.k == 'u' ? Q.R : Q.D.filter(d => d.r == o.n);
  return `<table><thead><tr><th>${o.k == 'u' ? 'Region' : 'District'} and leading ${ally ? 'side' : 'party'}</th><th>Seats</th><th>Vote share</th>${b ? `<th>${sinceHead()}</th>` : ''}</tr></thead><tbody>${L.map(x => { const t = top(x), v = val(x, e, t);
    return `<tr class="go" data-go="${x.id}"><td><button>${esc(x.n)}</button><small>${sw(t)}${esc(nm(t))}</small></td><td>${seats(x)[t]} of ${x.s.length}</td><td class="b">${v == null ? '–' : pc(v)}</td>${b ? `<td>${chg(diff(x, e, t, b))}</td>` : ''}</tr>` }).join('')}</tbody></table>`;
}

const mps = d => `<h3>Members of Parliament elected here</h3><table><thead><tr><th>Constituency</th><th>MP</th><th>Vote share</th></tr></thead><tbody>${d.mp.flatMap(m => [2, 3, 4].map(i => `<tr><td>${i == 2 ? esc(m[1]) : ''}</td><td>${esc(m[i][0])}<small>${sw(m[i][1])}${esc(sh(m[i][1]))}, ${2004 + i * 5}</small></td><td class="b">${pc(m[i][2])}</td></tr>`)).join('')}</tbody></table><p class="note">Lok Sabha constituencies can cross district borders.</p>`;

// ---- Parties: who tends to support each one. Statewide only. ----
const official = (P, x) => { const r = Q.T[x.id], o = (P.r || SMALL[P.p] || {})[x.id]; return o || (r.v[P.p] == null ? null : [r.v[P.p], (r.mp || r.s)[P.p] || 0]) };
function share(P, x, names){ const S = SURVEY[x.id], pick = g => { const k = S[g] && P.k.find(k => S[g][k] != null); return k ? [S[g][k], k] : null };
  for (const [i, g] of names.entries()) { const v = pick(g); if (v) return [String(v[0]), v[1] == 'SP-BSP-RLD' || (P.p == 'INC' && v[1] == 'INDIA') ? '*' : i ? '†' : '', v[0]] }
  if (names[0] == 'Upper castes (all)') { const v = UPPER.map(pick).filter(Boolean).map(v => v[0]); if (v.length) return [`${Math.min(...v)}–${Math.max(...v)}`, '', Math.max(...v)] }
  return null }
function groups(P, a){
  const X = EL.filter(q => !!q.a == !!a), R = ROWS[a].map(([n, ...g]) => [n, X.map(x => share(P, x, g))]), all = R.flatMap(r => r[1]).filter(Boolean).map(v => v[1]);
  return `<h4>${a ? 'Assembly' : 'Lok Sabha'} surveys: share of each group backing ${P.p == 'BJP' ? 'the BJP or its alliance' : P.p == 'SP' ? 'the SP or its alliance' : a ? 'the party' : 'the party or its alliance'}, %</h4><table class="grps"><thead><tr><th>Group</th>${X.map(x => `<th>${x.y}</th>`).join('')}</tr></thead><tbody>${R.map(([n, v]) => `<tr><th scope="row">${n}</th>${v.map(c => c ? `<td style="--f:${c[2]}%;--c:${col(P.p)}">${c[0]}${c[1]}</td>` : '<td>–</td>').join('')}</tr>`).join('')}</tbody></table>`
    + (all.includes('†') ? '<p class="note">† Kurmi and Koeri voters were counted together in 2012.</p>' : '') + (all.includes('*') ? `<p class="note">* Joint figure for the alliance: ${P.p == 'INC' ? 'SP and Congress in 2024' : 'SP, BSP and RLD in 2019'}.</p>` : '') }
function parties(){
  const X = shown(), ids = P => [...new Set([...P.l, ...(P.k ? ['s12', 's22', ...(ls ? ['s14', 's19', 's24'] : [])] : [])])];
  return `<p class="intro">Who tends to support each party across the state. No community votes as one block, so read these as tendencies.</p>`
    + PARTIES.map(P => `<details class="party" name="party" data-p="${esc(P.p)}"><summary>${sw(P.p)}<span><b>${esc(P.n)}</b>${esc(P.b)}</span></summary>${P.t.map(x => `<p>${esc(x)}</p>`).join('')}<h4>Official result</h4><table><thead><tr><th></th>${X.map(x => `<th>${x.y}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">Vote, %</th>${X.map(x => { const v = official(P, x); return `<td>${v ? v[0].toFixed(1) : '–'}</td>` }).join('')}</tr><tr><th scope="row">Seats</th>${X.map(x => { const v = official(P, x); return `<td>${v ? v[1] : '–'}</td>` }).join('')}</tr></tbody></table>`
      + (P.k || P.v ? `<details class="svy"><summary>Survey estimates by community</summary><p class="note">Estimates for the whole state from interviews after each election. They are not results and do not apply to any one district or seat.</p>${P.v ? `<p>${esc(P.v)}</p>` : ''}${P.k ? groups(P, 1) + (ls ? groups(P, 0) : '') : ''}</details>` : '<p class="note">The surveys give no separate recent figures for this party’s voters.</p>')
      + `<p class="note">Sources: ${ids(P).map(k => `<a href="${LINKS[k][1]}" target="_blank" rel="noopener">${LINKS[k][0]}</a>`).join(', ')}.</p></details>`).join('')
    + `<label class="chk"><input type="checkbox" data-ls ${ls ? 'checked' : ''}>Include Lok Sabha</label><p class="note">Group figures are estimates from Lokniti-CSDS interviews after each election, not results. Small groups such as Jats and Vaishyas have wide margins of error, and groups were not defined in exactly the same way each time. A dash means no figure.</p>`;
}

// ---- Seat basics ----
const turnout = o => `<h3>Turnout</h3><table><thead><tr>${[0, 2, 4].map(i => `<th class="c">${EL[i].y}</th>`).join('')}</tr></thead><tbody><tr>${[0, 2, 4].map(i => { const d = diff(o, EL[i], 'TO'); return `<td class="c b">${pc(o.e[EL[i].id].to)}${d == null ? '' : `<small class="${cls(d)}">${sign(d)}</small>`}</td>` }).join('')}</tr></tbody></table>`;
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const month = d => `${MON[d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
function basics(o){
  const t = today(o), c = STATUS.cands.filter(x => x[0] == +o.id.slice(5)), L = [];
  if (o.res != 'GEN') L.push(`Reserved for ${o.res == 'SC' ? 'Scheduled Caste' : 'Scheduled Tribe'} candidates.`);
  if (t.b) L.push(`By-election in ${month(t.b[1])}: ${esc(t.b[4])} (${esc(sh(t.b[3]))}) won by ${num(t.b[6])} votes.`);
  if (t.m) L.push(`${esc(t.m[3])} moved from the ${esc(t.m[1])} to the ${esc(t.m[2])}. ${esc(t.m[4])}`);
  if (o.id == 'seat-253') L.push(CHAIL);
  if (t.v) L.push(`Vacant since ${month(t.v[2])}, when the sitting MLA died.`);
  return turnout(o) + (L.length ? `<h3>About this seat</h3><ul class="plain">${L.map(x => `<li>${x}</li>`).join('')}</ul>` : '')
    + (c.length ? `<h3>Named for 2027 so far</h3><table><tbody>${c.map(x => `<tr><td>${esc(x[2])}</td><td class="pt">${sw(x[1])}${esc(sh(x[1]))}</td></tr>`).join('')}</tbody></table><p class="note">As of ${STATUS.asof}. Parties can still change names before nominations.</p>` : '');
}

// ---- 2027 status: deals, names and changes since 2022, all from status.js ----
const CHAIL = 'Pooja Pal was expelled by the SP in August 2025. She became a BJP state vice-president and was elected to the Legislative Council for the BJP on 31 December 2026.';
const src = (n, u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`;
function status(){
  const then = {}, now = {}; Q.L.forEach(o => { const a = o.e.AE2022.l, t = today(o); then[a] = (then[a] || 0) + 1; now[t.p || 'Vacant'] = (now[t.p || 'Vacant'] || 0) + 1 });
  const P = by(then).map(x => x[0]), flips = STATUS.by.filter(b => b[2] != b[3]).length, seat = k => Q.P['seat-' + k];
  const go = k => `<tr class="go" data-go="seat-${k}"><td><button>${esc(seat(k).n)}</button>`;
  const news = [...STATUS.news].sort((x, y) => y[1] - x[1] || (y[0] > x[0] ? 1 : -1));
  const story = ([d, r, h, w, f, n, u, n2, u2]) => `<article class="story"><p class="when"><span>${new Date(d + 'T12:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}</span><span><b>${r}</b>/10</span></p><h4>${esc(h)}</h4><p>${esc(w)}</p><p><b>How it could matter:</b> ${esc(f)}</p><p class="from">Source: ${src(n, u)}${n2 ? ', ' + src(n2, u2) : ''}</p></article>`;
  return `<p class="intro">Seat deals, candidates and party changes as of ${STATUS.asof}. The Election Commission has not announced the voting dates.</p>
    <h3>News that could make or break the election</h3><p class="note">The stories we rate 7 or more out of 10 for how far they could move the result. The rating and the likely effect are our judgement, not reported facts. Updated ${STATUS.newsAsof}.</p>
    ${news.slice(0, 5).map(story).join('')}<details><summary>${news.length - 5} more stories</summary>${news.slice(5).map(story).join('')}</details>
    <h3>Seat deals</h3>${STATUS.deals.map(([w, s, t, n, u, n2, u2]) => `<div class="deal"><p><b>${esc(w)}</b><span>${esc(s)}</span></p><p>${esc(t)} ${src(n, u)}${n2 ? ', ' + src(n2, u2) : ''}</p></div>`).join('')}
    <h3>Candidates named so far</h3><table><thead><tr><th>Party</th><th>Names, of 403</th></tr></thead><tbody>${STATUS.named.map(([p, n, t, s, u, s2, u2]) => `<tr><td>${sw(p)}${esc(nm(p))}<small>${esc(t)} ${src(s, u)}${s2 ? ', ' + src(s2, u2) : ''}</small></td><td class="b">${n}</td></tr>`).join('')}</tbody></table>
    <p class="note">Search for a seat to see who has been named there.</p>
    <h3>MLAs who changed party</h3><table><thead><tr><th>Seat and MLA</th><th>From</th><th>To</th></tr></thead><tbody>${STATUS.moves.map(([k, a, b, n, t]) => `${go(k)}<small>${esc(n)}. ${esc(t)}</small></td><td class="pt">${sw(a)}${esc(a)}</td><td class="pt">${sw(b)}${esc(b)}</td></tr>`).join('')}</tbody></table>
    <p class="note">${src('Hindustan Times', STATUS.moves[0][5])}. In Chail, ${CHAIL} Two whole parties also changed sides: the SBSP in 2023 and the RLD in 2024 left the SP for the NDA.</p>
    <h3>The Assembly, then and now</h3><table><thead><tr><th>Party</th><th>Won in 2022</th><th>Holds now</th></tr></thead><tbody>${[...P, 'Vacant'].map(p => `<tr><th scope="row">${p == 'Vacant' ? '' : sw(p)}${esc(nm(p))}</th><td>${then[p] || 0}</td><td class="b">${now[p] || 0}</td></tr>`).join('')}</tbody></table>
    <p class="note">Worked out from by-elections, party changes and vacancies. It matches ${src('NetaKaun’s list of MLAs', STATUS.held)}, last checked on 21 December.</p>
    <details><summary>${STATUS.by.length} by-elections since 2022, ${flips} changed party</summary><table><thead><tr><th>Seat and winner</th><th>In 2022</th><th>Won by</th></tr></thead><tbody>${[...STATUS.by].reverse().map(([k, d, a, b, n, r, m]) => `${go(k)}<small>${esc(n)}, ${month(d)}</small></td><td class="pt">${sw(a)}${esc(a == 'AD(S)' ? 'AD (S)' : a)}</td><td class="pt"><b>${sw(b)}${esc(b == 'AD(S)' ? 'AD (S)' : b)}</b><small>${num(m)} votes</small></td></tr>`).join('')}</tbody></table><p class="note">From Election Commission results. By-elections often have low turnout and do not predict a general election.</p></details>
    <details><summary>${STATUS.vacant.length} vacant seats</summary><table><tbody>${STATUS.vacant.map(([k, p, d]) => `${go(k)}<small>Since ${month(d)}</small></td><td class="pt">${sw(p)}held by the ${esc(p)}</td></tr>`).join('')}</tbody></table></details>`;
}

// ---- 2027: an estimate for the whole state, by alliance. Never shown as a result. ----
const NDA = '<i class="sw" style="background:var(--bjp)"></i>', IND = '<i class="sw" style="background:var(--sp)"></i>';
const SIGNS = [
  ['Good for the NDA', [
    ['About 70% were satisfied with Yogi Adityanath’s work in November, and 43% wanted him as Chief Minister against 35% for Akhilesh Yadav.', 'C-Voter', 'https://www.indiatoday.in/elections/assembly/story/yogi-adityanath-c-voter-survey-up-chief-minister-satisfaction-ratings-3057962-2026-12-09'],
    ['The NDA won 8 of the 10 Assembly by-elections held after the 2024 Lok Sabha election.', 'AiTimeline', 'https://aitimeline.in/up-election-2027-by-elections-tracker-7096'],
    ['In a survey of women only, 58.7% leaned to the BJP after the CM Kamal cash scheme, up from 48.6% before it.', 'Vote Vibe', 'https://www.indiatoday.in/elections/assembly/story/kamal-yojana-bjp-support-up-women-votevibe-survey-uttar-pradesh-elections-2027-itspc-3068865-2026-12-26']]],
  ['Good for the SP–Congress side', [
    ['The BJP’s support fell from 62.5% in December 2025 to 47.2% in October 2026, its lowest in that survey. It was 48.4% in November.', 'CMIE', 'https://www.cmie.com/kommon/bin/sr.php?kall=warticle&dt=20261102154533&msec=917'],
    ['Half of voters (50.2%) were unhappy with their present MLA. Slightly more people expected the SP to win than the BJP.', 'Vote Vibe', 'https://timesnownews.com/india/bjp-leads-in-vote-intent-samajwadi-party-ahead-in-perception-yogi-adityanath-tops-cm-choice-vote-vibe-survey-article-156502552'],
    ['Polls put the NDA too high in UP in 2024: C-Voter had 51% and the result was 43.7%. In 2022 they put it slightly too low.', 'Sondagio', 'https://sondagio.com/en/uttar-pradesh-election-2027']]]];
const ahead = x => x ? `the ${x > 0 ? 'NDA' : 'SP–Congress side'} is ahead by ${Math.abs(x)} point${Math.abs(x) == 1 ? '' : 's'}` : 'the two sides are level';
const whatIf = x => { const n = F.grid.find(g => g[0] == x)[1]; return `If ${ahead(x)} in votes:<b>${NDA}NDA ${n}</b><b>${IND}SP–Congress ${403 - n}</b><span>${n >= 202 ? 'NDA majority' : 'SP–Congress majority'}</span>` };
// The chance of winning decides the wording, so it stays right when the figures are updated.
const verdict = () => { const p = F.seats.p, q = Math.max(p, 100 - p), s = p >= 50 ? 'The NDA' : 'The SP–Congress side';
  return q < 60 ? `Too close to call. The NDA’s likely range is ${F.seats.lo} to ${F.seats.hi} of the 403 seats.` : `${s} is ${q < 75 ? 'ahead, but not safely' : 'the clear favourite'}.` };
function next(){
  const s = F.seats, X = n => n / 403 * 100, V = [['NDA', F.nda, 43.7, '--bjp'], ['SP–Cong.', F.ind, 43.5, '--sp'], ['BSP', F.bsp, 9.4, '--bsp'], ['Others', F.oth, 3.4, '--oth']];
  const span = (n, icon, lo, mid, hi, c) => `<div class="span"><p><b>${icon}${n}</b><b>${mid}</b><span>${lo} to ${hi}</span></p><div class="axis"><i style="left:${X(lo)}%;width:${X(hi - lo)}%;background:${c}"></i><u style="left:${X(mid)}%"></u><s style="left:${X(202)}%"></s></div></div>`;
  const row = ([n, d, a, b, l, seats]) => `<tr><th scope="row"><a href="${esc(l)}" target="_blank" rel="noopener">${esc(n)}</a><small>${d}</small></th><td>${a == null ? '–' : a.toFixed(1)}</td><td>${b == null ? '–' : b.toFixed(1)}</td><td>${seats ? seats[0] : '–'}</td><td>${seats ? seats[1] : '–'}</td></tr>`;
  return `<p class="intro">This is an estimate made on ${F.asof} from the latest polls of ${F.polls.length} agencies and past results. It is not a result.</p>
    <h3>Likely range of seats</h3>${span('NDA', NDA, s.lo, s.nda, s.hi, 'var(--bjp)')}${span('SP–Congress', IND, 403 - s.hi, 403 - s.nda, 403 - s.lo, 'var(--sp)')}
    <p class="note">The bar is the likely range and the white mark is its middle. The dashed line is 202, the majority mark. Both ranges cross it, so either side could win.</p>
    <p class="note">About ${F.close} of the 403 seats lean less than 5 points either way. <button class="inl" data-open="battle">See the closest seats of 2022</button></p>
    <h3>Expected vote share</h3><table class="bars"><thead><tr><th>Side</th><th></th><th>2027</th><th>In 2024</th></tr></thead><tbody>${V.map(([n, v, w, c]) => `<tr><th scope="row">${n}</th><td class="bar"><i style="width:${v * 2}%;background:var(${c})"></i></td><td class="b">${pc(v)}</td><td>${pc(w)}</td></tr>`).join('')}</tbody></table>
    <p class="note">Shares are for whole alliances. Seat deals are not final, so a figure for each party alone would be a guess.</p>
    <h3>Try a different vote gap</h3><label class="slide" for="gap">Move the slider to change who leads in votes, and by how much.</label><input type="range" id="gap" min="${F.grid[0][0]}" max="${F.grid.at(-1)[0]}" step=".5" value="${Math.round(F.lead * 2) / 2}"><output id="if" for="gap">${whatIf(Math.round(F.lead * 2) / 2)}</output>
    <h3>Does it depend on which polls we trust?</h3><table class="tests"><thead><tr><th>Polls used</th><th>NDA<br>lead</th><th>NDA<br>seats</th></tr></thead><tbody>${F.tests.map(([n, l, q]) => `<tr><th scope="row">${esc(n)}</th><td>${l > 0 ? '+' : ''}${l.toFixed(1)}</td><td class="b">${q}</td></tr>`).join('')}</tbody></table>
    <p class="note">One very high or very low poll cannot move the middle value much. That is why we use it.</p>
    <h3>What this assumes</h3><ul class="plain"><li>The SP and Congress fight together. Talks are going on, but no deal is signed. A split would probably help the NDA.</li><li>The RLD, Apna Dal (S), SBSP and NISHAD Party stay with the BJP.</li><li>The vote gap is the middle value of each agency’s latest poll: ${ahead(F.lead)}. Undecided voters are shared out in proportion.</li><li>Each seat leans as it did on average in 2022 and 2024, and the whole state moves together.</li><li>Polls can be badly wrong. The gap is allowed to miss by about 7 points, which is our judgement.</li><li>Candidates, rebels, the CM Kamal cash scheme and the final voter list are not counted. Seats won by other parties are not estimated, so the two sides add up to 403.</li></ul>
    <details><summary>Chance of winning, and why not to lean on it</summary><p>In 20,000 simulated elections, the NDA won a majority in ${s.p}% and SP–Congress in ${100 - s.p}%.</p><p class="note">This looks more exact than it is. It rests on our judgement of how far polls can miss, so read it as close to even.</p></details>
    <details><summary>Signs beyond the polls</summary><p class="note">These are not in the estimate. They are listed so you can weigh them yourself.</p>${SIGNS.map(([h, l]) => `<h3>${h}</h3><ul class="plain">${l.map(([x, n, u]) => `<li>${x} <a href="${esc(u)}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul>`).join('')}</details>
    <details><summary>Polls used, and other forecasts</summary><table class="polls"><thead><tr class="grp"><th></th><th colspan="2">Votes, %</th><th colspan="2">Seats</th></tr><tr><th>Agency</th><th>NDA</th><th>SP side</th><th>NDA</th><th>SP side</th></tr></thead><tbody>${F.polls.map(row).join('')}<tr><th colspan="5" class="mid">Forecasts that are not surveys, not used here</th></tr>${F.models.map(([n, d, l, z]) => row([n, d, null, null, l, z])).join('')}</tbody></table><p class="note">Seats are each agency’s own figures. News18 and P-Value (NDA 66.6%, SP side 26.4%) is left out because News18 says it does not predict votes. In that survey 65% said they voted for the BJP side in 2022, when the NDA really got 43.8%. CMIE gives the BJP alone, without allies, and the SP and Congress added together. The four marked unverified were posted online only, and one poll compiler lists them as predictions, not surveys. The table above shows the result without them. Six of the 12 do not state a sample size in the sources we read. Other YouTube and social media predictions are not used.</p></details>`;
}

// ---- Battleground: what past results say about each seat. Never a forecast for a seat. ----
const PAGE = {battle: 'Battleground seats', res: 'Reserved seats', status: '2027 status', parties: 'Who supports each party', next: '2027 prediction'};
const MAPPED = {battle: 1, res: 1}, which = () => tab == 'res' ? 'res' : bf;
let all = false;
const battle = () => MAPPED[tab] && view == 's' && (cur.k == 'u' || cur.k == 's');
const gap22 = o => o.m;
const won = o => [0, 2, 4].map(i => o.e[EL[i].id].l);
// A seat changed hands when the party changed and the two parties were not allies at the later election.
const moved = (a, b, x) => a != b && (side2(a, x) != side2(b, x));
const tally = L => { const c = {}; L.forEach(o => { const p = KEY[o.e.AE2022.l] ? o.e.AE2022.l : 'x'; c[p] = (c[p] || 0) + 1 }); return by(c) };
const keys = L => tally(L).map(([p, n]) => `<span>${sw(p)}${p == 'x' ? 'Others' : esc(nm(p))} ${n}</span>`).join('') + '<span><i class="sw" style="background:var(--up1)"></i>Other seats</span>';
const title = (t, s, L) => { $('ttl').textContent = t; $('sub').textContent = s; $('key').innerHTML = keys(L) };
const BF = {
  close: {n: 'Closest', pick: L => L.filter(o => gap22(o) < 5).sort((a, b) => gap22(a) - gap22(b)),
    head(){ title(`${this.list.length} seats were won by less than 5 points in 2022`, 'Coloured seats had the smallest winning margins. The colour is the party that won.', this.list) },
    note: 'Seats won by less than 5 percentage points in 2022, closest first.'},
  flip: {n: 'Keep changing', pick: L => L.filter(o => { const [a, b, c] = won(o); return moved(a, b, EL[2]) && moved(b, c, EL[4]) }).sort((a, b) => gap22(a) - gap22(b)),
    head(){ title(`${this.list.length} seats changed hands in both 2017 and 2022`, 'Coloured seats threw out the winning party twice in a row. The colour is the party that won in 2022.', this.list) },
    note: 'Seats where the winning party lost both times, in 2017 and again in 2022. A change between two allies does not count. Closest 2022 result first.'},
  safe: {n: 'Safe', pick: L => L.filter(o => new Set(won(o)).size == 1 && gap22(o) >= 10).sort((a, b) => gap22(b) - gap22(a)),
    head(){ title(`${this.list.length} seats have stayed firmly with one party`, 'Coloured seats were won by the same party in 2012, 2017 and 2022, the last time by 10 points or more.', this.list) },
    note: 'Seats one party won in 2012, 2017 and 2022, the last time by at least 10 points. Widest 2022 margin first.'},
  res: {pick: L => L.filter(o => o.res != 'GEN').sort((a, b) => gap22(a) - gap22(b)),
    head(){ const [p, n] = tally(this.list)[0]; title(`${nm(p)} won ${n} of the ${this.list.length} reserved seats in 2022`, 'Coloured seats are reserved for Scheduled Caste or Scheduled Tribe candidates. The colour is the party that won.', this.list) },
    note: 'In these seats only Scheduled Caste (84) or Scheduled Tribe (2) candidates can stand, but every voter can vote. Closest 2022 result first.'}};
// What has changed in a seat since 2022, worked out from STATUS.
const today = o => { const k = +o.id.slice(5), b = STATUS.by.filter(x => x[0] == k).pop(), m = STATUS.moves.find(x => x[0] == k), v = STATUS.vacant.find(x => x[0] == k); return {b, m, v, p: v ? null : m ? m[2] : b ? b[3] : o.e.AE2022.l} };
const since = o => { const t = today(o); return t.v ? '<small>Vacant now</small>' : t.p != o.e.AE2022.l ? `<small>${sw(t.p)}${esc(sh(t.p))} holds it now</small>` : '' };
function ground(){
  const w = which(), B = BF[w], flip = w == 'flip', L = all ? B.list : B.list.slice(0, 20), P = p => `${sw(p)}${esc(p == 'AD(S)' ? 'AD (S)' : p == 'Peace Party' ? 'Peace' : sh(p))}`;
  const won3 = () => { const X = [EL[0], EL[2], EL[4]], c = X.map(x => { const n = {}; B.list.forEach(o => { const p = KEY[o.e[x.id].l] ? o.e[x.id].l : 'x'; n[p] = (n[p] || 0) + 1 }); return n }), ps = [...new Set(c.flatMap(n => Object.keys(n)))].sort((a, b) => (a == 'x') - (b == 'x') || (c[2][b] || 0) - (c[2][a] || 0) || (c[0][b] || 0) - (c[0][a] || 0));
    return `<h3>Reserved seats won</h3><table><thead><tr><th>Party</th>${X.map(x => `<th>${x.y}</th>`).join('')}</tr></thead><tbody>${ps.map(p => `<tr><th scope="row">${sw(p)}${p == 'x' ? 'Others' : esc(nm(p))}</th>${c.map(n => `<td>${n[p] || 0}</td>`).join('')}</tr>`).join('')}</tbody></table><h3>Every reserved seat</h3>` };
  return (w == 'res' ? '' : `<div class="seg" role="group" aria-label="Kind of seat">${Object.entries(BF).filter(([k]) => k != 'res').map(([k, b]) => `<button data-bf="${k}" aria-pressed="${k == bf}">${b.n} <b>${b.list.length}</b></button>`).join('')}</div>`) + `<p class="intro">${B.note}</p>${w == 'res' ? won3() : ''}
    <table class="${flip ? 'flip' : ''}"><thead><tr>${flip ? '<th>Seat</th><th>2012</th><th>2017</th><th>2022</th>' : '<th>Seat and 2022 winner</th><th>Won by</th><th>Ahead in<br>2024</th>'}</tr></thead><tbody>${L.map(o => { const r = o.e.AE2022;
      return `<tr class="go" data-go="${o.id}"><td><button>${esc(o.n)}</button><small>${flip ? esc(o.p.n) : `${sw(r.l)}${esc(sh(r.l))}, ${esc(o.p.n)}`}</small>${since(o)}</td>` + (flip ? won(o).map(p => `<td class="pt">${P(p)}</td>`).join('') : `<td class="b">${gap22(o).toFixed(gap22(o) < 1 ? 2 : 1)} pts<small>${num(r.w[6])} votes</small></td><td class="pt">${P(o.e.LS2024.l)}</td>`) + '</tr>' }).join('')}</tbody></table>
    ${L.length < B.list.length ? `<button class="more" data-all="1">Show all ${B.list.length} seats</button>` : ''}
    <p class="note">These are past results, not a prediction of who will win each seat in 2027. By-elections and party changes since 2022 are marked under the seat but do not change the lists.${flip ? '' : ' “Ahead in 2024” is the Lok Sabha vote counted inside the seat.'}</p>`;
}

const about = `<details><summary>About these figures</summary><ul><li>Results are from the Election Commission of India and the TCPD dataset. Boundaries are from DataMeet.</li><li>Vote shares are for single parties unless you choose “Winning alliance”, and include NOTA. A party that leaves seats to an ally shows a lower share of its own.</li><li>If two parties win the same number of seats in a place, the one with more votes counts as leading.</li><li>Lok Sabha figures below state level count votes inside each Assembly seat and leave out postal votes.</li><li>Turnout is valid votes, with NOTA, as a share of registered voters. It can be slightly below the official figure, which also counts rejected votes.</li><li>The six regions are a grouping of districts made for this site, not official divisions.</li></ul></details>`;

const allySaid = o => { const t = top(o); return `The ${nm(t)} ${verb(e)} ${seats(o)[t]} of ${o.s.length} seats` };
function lead(o){
  const r = o.e[e.id];
  if (o.k == 's') { const w = r.w; return `${w[0]} (${sh(w[1])}) ${e.a ? 'won' : 'was ahead'} in ${e.y} by ${num(w[6])} votes.` }
  if (o.k == 'u') { const t = by(ally ? sides(r.mp || r.s, e) : r.mp || r.s)[0]; return `${ally ? 'The ' : ''}${nm(t[0])} won ${t[1]} of ${e.a ? 403 : 80} ${e.a ? 'Assembly' : 'Lok Sabha'} seats in ${e.y}.` }
  return `${ally ? allySaid(o) : said(o, e)} in ${e.y}.`;
}

function side(){
  const o = cur, page = o.k == 'u' && PAGE[tab], up = []; if (o.k != 'u' || page) up.push(Q.state); if (o.k == 's') up.push(Q.P[slug(o.p.r)], o.p); if (o.k == 'd') up.push(Q.P[slug(o.r)]);
  const T = [['result', 'Result'], ['trend', 'Trend']]; if (o.k != 's') T.push(['places', {u: 'Regions', r: 'Districts', d: 'Seats'}[o.k]]); 
  const open = $('side').querySelector('.party[open]')?.dataset.p, svy = !!$('side').querySelector('.party[open] .svy[open]');
  const t = page || T.some(x => x[0] == tab) ? tab : 'result';
  document.querySelectorAll('.links button').forEach(x => (x.dataset.open ? page && x.dataset.open == tab : !page && cur.id == 'state') ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
  $('side').innerHTML = (up.length ? `<nav class="path" aria-label="Place">${up.map(x => `<button data-go="${x.id}"${x == Q.state ? ' data-home' : ''}>${esc(x.n)}</button><span>/</span>`).join('')}${o.k == 's' && MAPPED[tab] ? `<button data-open="${tab}">${tab == 'res' ? 'Reserved seats' : 'Battleground'}</button><span>/</span>` : ''}${esc(page || o.n)}</nav>` : '')
    + `<h2 tabindex="-1">${esc(page || o.n)}${o.h && !page ? `<small lang="hi">${o.h}</small>` : ''}</h2>${page && t != 'next' ? '' : `<p class="lead">${esc(t == 'next' ? verdict() : lead(o))}</p>`}`
    + (page ? '<div class="page">' : `<div class="tabs" role="tablist">${T.map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k == t}">${n}</button>`).join('')}</div><div role="tabpanel">`) + `${{result, trend, places, parties, next, battle: ground, res: ground, status}[t](o)}</div>${about}`;
  if (t == 'parties' && open) $('side').querySelector(`[data-p="${open}"]`).open = true;
  if (svy) { const d = $('side').querySelector('.party[open] .svy'); if (d) d.open = true }
}

// ---- State and events ----
const OPEN = {parties: 'parties', next: 'prediction', battle: 'battleground', res: 'reserved', status: 'status'};
function openPage(k){ stop(); tab = k; cur = Q.state; if (MAPPED[k]) { view = 's'; mode = ''; ally = false; base = null; e = EL[4]; all = false } link(); draw(); $('side').scrollTop = 0; $('side').querySelector('h2').focus({preventScroll: true}); if (innerWidth <= 1000) (MAPPED[k] ? $('ttl') : $('side')).scrollIntoView() }
const link = () => history.replaceState(null, '', `#${cur.k == 'u' && OPEN[tab] || cur.id}-${e.y}`);
function go(o){ cur = o; link(); paint() }
function read(){ const m = location.hash.slice(1).match(/^(.*?)(?:-(\d{4}))?$/);
  cur = Q.P[m[1]] || Q.state; for (const t in OPEN) if (m[1] == OPEN[t]) tab = t; e = EL.find(x => x.y == m[2]) || e; base = null; if (!e.a) ls = true; if (mode && !before(e)) mode = '';
  if (cur.k != 'u') view = cur.k; if (MAPPED[tab] && cur.k == 'u') { view = 's'; e = EL[4]; mode = '' } }
function setLS(on){ ls = on; if (!ls && !e.a) { e = EL[4]; base = null } link(); paint() }
function setMode(m){ if (MAPPED[tab]) tab = 'result'; ally = m == '@'; mode = ally ? '' : m; base = null; if (mode && (!before(e) || (mode == 'TO' && !e.a))) e = e.a || mode == 'TO' ? EL[4] : EL[5]; link(); paint() }
const icon = on => { $('play').querySelector('path').setAttribute('d', on ? 'M2 1h6v20H2zM12 1h6v20h-6z' : 'M2 1l17 10L2 21z'); $('play').setAttribute('aria-label', on ? 'Pause' : 'Play through the elections') };
const stop = () => { clearInterval(timer); timer = 0; icon(false) };
function play(){
  if (timer) return stop();
  if (MAPPED[tab]) tab = 'result';
  const S = mode ? periods().filter(([a, z]) => before(z) == a) : shown().map(x => [null, x]); let i = S.findIndex(([a, z]) => z == e); if (i == S.length - 1) i = -1;
  const next = () => { if (++i >= S.length) return stop(); [base, e] = S[i]; link(); paint() };
  timer = setInterval(next, 2000); icon(true); next();
}

function prepare(q){
  Q = q; Q.P = {};
  const add = o => Q.P[o.id] = o;
  Q.state = add({k: 'u', id: 'state', n: 'Uttar Pradesh', h: 'उत्तर प्रदेश', e: Q.T});
  for (const x of EL) Q.T[x.id].l = by(Q.T[x.id].s)[0][0];
  Q.R.forEach(o => add(Object.assign(o, {k: 'r', c: o.n == 'Bundelkhand' ? [o.c[0] + 48, o.c[1]] : o.c, id: slug(o.n), h: HI[o.n]})));
  Q.D.forEach(o => add(Object.assign(o, {k: 'd'})));
  Q.D.forEach(d => d.s.forEach(k => { const s = Q.S[k], ev = {};
    for (const x of EL) { const w = s.e[x.id], v = {}; MAIN.forEach((p, i) => { if (w[7][i] != null) v[p] = w[7][i] }); ev[x.id] = {l: w[1], v, w, a: s.a[x.id], to: s.to[x.id]} }
    add({k: 's', id: 'seat-' + k, n: s.n, m: s.m, res: s.k, d: s.d, p: d, e: ev}) }));
  Q.L = Object.keys(Q.S).map(k => Q.P['seat-' + k]);
  for (const k in BF) { BF[k].list = BF[k].pick(Q.L); BF[k].set = new Set(BF[k].list) }
}

load().then(q => {
  prepare(q); read(); draw();
  const list = [...Q.R.map(o => [o, `${o.n} region`]), ...Q.D.map(o => [o, `${o.n} district`]), ...Q.L.map(o => [o, `${o.n} seat, ${o.p.n}`])].map(([o, t]) => ({o, t, n: o.n.toLowerCase()}));
  $('places').innerHTML = list.map(x => `<option value="${esc(x.t)}">`).join('');
  const seek = (v, loose) => { const t = v.trim().toLowerCase(); $('no').textContent = ''; if (!t) return;
    const x = list.find(y => y.t.toLowerCase() == t) || (loose && (list.find(y => y.n == t) || list.find(y => y.n.startsWith(t))));
    if (x) { $('find').value = ''; cur = x.o; view = cur.k; if (MAPPED[tab] && !battle()) tab = 'result'; link(); draw() } else if (loose) $('no').textContent = 'No place has that name. Try the first few letters.' };
  $('find').oninput = () => seek($('find').value);
  $('find').onkeydown = v => { if (v.key == 'Enter') seek($('find').value, true) };
  $('mode').onchange = () => { stop(); setMode($('mode').value) };
  $('play').onclick = play;
  $('side').addEventListener('input', v => { if (v.target.id == 'gap') $('if').innerHTML = whatIf(+v.target.value) });
  $('pres').onclick = () => { stop(); const o = document.body.classList.toggle('show'); $('pres').setAttribute('aria-pressed', o); $('pres').textContent = o ? 'Exit presentation' : 'Present' };
  document.addEventListener('change', v => { if (v.target.matches('[data-ls],#ls')) { const inner = v.target.id != 'ls'; stop(); setLS(v.target.checked); if (inner) $('side').querySelector('[data-ls]').focus({preventScroll: true}) } });
  // the focus ring is for keyboard users, so a click or tap does not draw it
  addEventListener('pointerdown', () => document.body.classList.add('mouse'), true); addEventListener('keydown', () => document.body.classList.remove('mouse'), true);
  document.addEventListener('click', v => { const b = v.target.closest('[data-e],[data-per],[data-go],[data-v],[data-t],[data-open],[data-bf],[data-all]'); if (!b) return; const D = b.dataset;
    if (D.open) return openPage(D.open);
    if (D.bf || D.all) { if (D.bf) { bf = D.bf; all = false } else all = true; paint(); $('side').querySelector(D.bf ? `[data-bf=${bf}]` : 'tbody tr:nth-child(21) button').focus({preventScroll: true}); return }
    if (D.e || D.per || D.v) { if (MAPPED[tab]) tab = 'result' }
    if (D.home != null && PAGE[tab]) tab = 'result';
    if (D.e || D.per) { stop(); const y = (D.per || D.e).split('-'); e = EL.find(x => x.y == y.at(-1)); base = D.per ? EL.find(x => x.y == y[0]) : null; link(); paint(); $('els').querySelector('[aria-pressed=true]').focus({preventScroll: true}) }
    else if (D.v) { view = D.v; link(); draw() }
    else if (D.t) { tab = D.t; link(); side(); $('side').querySelector(`[data-t=${tab}]`).focus({preventScroll: true}) }
    else { go(Q.P[D.go]); $('side').scrollTop = 0; const h = $('side').querySelector('h2'); h.focus({preventScroll: true}); const t = h.getBoundingClientRect().top; if (t < 0) h.scrollIntoView({block: 'center'}) } });
  const tap = o => go(o == cur ? Q.state : o);
  $('m').onclick = v => { const o = place(v.target); if (o) tap(o) };
  $('m').onkeydown = v => { const o = place(v.target); if (o && (v.key == 'Enter' || v.key == ' ')) { v.preventDefault(); tap(o) } };
  $('m').onpointermove = v => { const o = place(v.target), T = $('tip'); T.hidden = !o || v.pointerType == 'touch'; if (T.hidden) return;
    const r = o.e[e.id]; let h = `<b>${esc(o.n)}</b>`;
    if (mode) { const b = from(), d = diff(o, e, mode, b); h += d == null ? 'The party did not stand in both elections' : `${esc(nm(mode))}: ${pc(val(o, b, mode))} to ${pc(val(o, e, mode))}<br>Change: ${sign(d)} points` }
    else if (o.k == 's') h += `${esc(r.w[0])}, ${esc(sh(r.l))}<br>${pc(r.w[2])} of votes, ${num(r.w[6])} ahead`;
    else if (ally) h += `${esc(allySaid(o))}<br>NDA ${pc(r.a[0])}, SP side ${pc(r.a[1])}`;
    else h += `${esc(said(o, e))}<br>${by(r.v).slice(0, 3).map(([p, x]) => esc(sh(p)) + ' ' + pc(x)).join(', ')}`;
    T.innerHTML = h; T.style.left = Math.min(innerWidth - 295, v.clientX + 16) + 'px'; T.style.top = Math.min(innerHeight - 110, v.clientY + 16) + 'px' };
  $('m').onpointerleave = () => $('tip').hidden = true;
  addEventListener('hashchange', () => { read(); draw() });
}).catch(x => { console.error(x); fail($('ttl')) });
}
