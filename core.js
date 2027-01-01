// Shared helpers for the UP district dashboard
const EL = [
  {id:'AE2012', y:'2012', t:'Assembly', a:1}, {id:'LS2014', y:'2014', t:'Lok Sabha'},
  {id:'AE2017', y:'2017', t:'Assembly', a:1}, {id:'LS2019', y:'2019', t:'Lok Sabha'},
  {id:'AE2022', y:'2022', t:'Assembly', a:1}, {id:'LS2024', y:'2024', t:'Lok Sabha'}];
const NAMES = {TO:'Turnout', '@N':'NDA', '@S':'SP side', APNDLK:'Apna Dal (K)', BJP:'BJP', SP:'Samajwadi Party', BSP:'BSP', INC:'Congress', RLD:'RLD', 'AD(S)':'Apna Dal (S)', SBSP:'SBSP', NISHAD:'NISHAD Party', IND:'Independents', 'ASP(KR)':'ASP (Kanshi Ram)', AITC:'Trinamool Congress', 'JSD(L)':'Jansatta Dal (L)'};
const SHORT = {'@N':'NDA', '@S':'SP side', INC:'Congress', IND:'Independent', APNDLK:'Apna Dal (K)', 'AD(S)':'Apna Dal (S)'};
// Alliances as they fought each election. Keep in step with SIDES in tools/build_data.py.
const SIDES = {AE2012:[['BJP'],['SP']], LS2014:[['BJP','AD(S)'],['SP']], AE2017:[['BJP','AD(S)','SBSP'],['SP','INC']], LS2019:[['BJP','AD(S)'],['SP','BSP','RLD']],
  AE2022:[['BJP','AD(S)','NISHAD'],['SP','RLD','SBSP','APNDLK','NCP']], LS2024:[['BJP','AD(S)','RLD','SBSP'],['SP','INC','AITC']]};
const side2 = (p, x) => { const i = SIDES[x.id].findIndex(s => s.includes(p)); return i < 0 ? p : i ? '@S' : '@N' };
const REG = ['Western UP','Braj','Rohilkhand','Awadh','Bundelkhand','Purvanchal'];
const KEY = {'@N':'bjp', '@S':'sp', BJP:'bjp', SP:'sp', BSP:'bsp', INC:'inc', RLD:'rld', 'AD(S)':'ad'};
const col = p => `var(--${KEY[p] || 'oth'})`;
const nm = p => NAMES[p] || p, sh = p => SHORT[p] || p;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = n => Number(n).toLocaleString('en-IN');
const pc = n => Number(n).toFixed(1) + '%';
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');
const by = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
const verb = e => e.a ? 'won' : 'led in';
const seatsText = (d, e) => { const r = d.e[e.id]; return `${r.s[r.l]} of ${d.s.length} seats` };
// Sentence for one district and election. A tie in seats is decided by votes, and says so.
const said = (d, e) => { const r = d.e[e.id];
  return `${nm(r.l)} ${verb(e)} ${seatsText(d, e)}` + (r.x ? ', level on seats but ahead on votes' : '') };
async function load(){ const r = await fetch('data.json'); if(!r.ok) throw Error('data ' + r.status);
  const d = await r.json(); d.D.forEach(x => { x.id = slug(x.n); x.s.sort((a, b) => a - b) }); return d }
const fromHash = D => D.find(d => d.id === location.hash.slice(1));
function fail(el){ el.textContent = 'The election data did not load. Reload the page to try again.' }
