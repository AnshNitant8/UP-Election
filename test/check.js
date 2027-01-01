// Browser check. Serve the site on port 8123 first.
const {chromium}=require(process.env.PLAYWRIGHT||'/opt/node-tools/node_modules/playwright');const A=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost'}:undefined});
await Promise.all([[1366,768],[760,1000],[390,844]].map(async([w,h])=>{const g=await(await b.newContext({viewport:{width:w,height:h}})).newPage();let errs=[];g.on('pageerror',e=>errs.push(e.message));
const T=s=>g.textContent(s),over=async n=>A.equal(await g.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,n+w),shot=async n=>{await g.waitForTimeout(550);return g.screenshot({path:`/tmp/h-${n}-${w}.png`,fullPage:w<1000})};
await g.goto('http://localhost:8123/index.html');await g.waitForTimeout(1500);A.match(await T('#side h2'),/Uttar Pradesh/);A.match(await T('#side [role=tabpanel]'),/BJP255/);await over('a');await shot('home');
// every change view must have colour and figures, from every starting election
for(const y of ['2012','2017','2022'])for(const v of 'rds')for(const m of ['BJP','SP','BSP','INC']){await g.selectOption('#mode','');await g.click(`#view [data-v=${v}]`);await g.click(`#els [data-e="${y}"]`);await g.selectOption('#mode',m);
 const r=await g.evaluate(()=>[document.querySelectorAll('#m [data-k]').length,[...document.querySelectorAll('#m [data-k]')].filter(p=>p.style.fill=='var(--none)').length]);A(r[1]<r[0]*(v=='s'&&m=='INC'?.9:v=='s'?.4:.3),[y,v,m,r].join());A.equal(await g.locator('#els button').count(),3);A(!/undefined|NaN/.test(await T('body')))}
await g.selectOption('#mode','BJP');await g.click('#view [data-v=r]');await g.click('[data-per="2012-2022"]');A.match(await T('#ttl'),/rose in all 6 regions, 2012 to 2022/);A.match(await T('#side'),/Since 2012/);await shot('change');
await g.selectOption('#mode','');await g.fill('#find','varanasi district');A.match(await T('#side h2'),/Varanasi/);await g.click('[data-t=trend]');await shot('trend');
await g.check('#ls');A.equal(await g.locator('.chart').count(),2);A.equal(await g.locator('#els button').count(),6);await over('b');await shot('trendls');
await g.click('#els [data-e="2024"]');await g.click('[data-t=result]');A.match(await T('#side'),/Narendra Modi/);await g.click('[data-t=places]');await shot('seats');
await g.click('#side tr.go >> nth=3');A.match(await T('#side h2'),/Rohaniya/);await over('c');await g.click('#view [data-v=s]');await shot('seat');
await g.uncheck('#ls');A(g.url().endsWith('-2022'));await g.click('.path button >> nth=1');A.match(await T('#side h2'),/Purvanchal/);
await g.fill('#find','zzz');await g.press('#find','Enter');A.match(await T('#no'),/No place/);await g.fill('#find','');
await g.click('#who');A.equal(await g.locator('.party').count(),10);await shot('parties');await g.click('[data-p=SP] summary');A.match(await T('[data-p=SP]'),/Muslim394679/);await over('p');await shot('sp');
await g.click('#els [data-e="2017"]');A(await g.evaluate(()=>document.querySelector('[data-p=SP]').open));await g.check('#ls');A.match(await T('[data-p=SP]'),/Muslim5873\*92/);await g.click('[data-p=INC] summary');A(!/undefined|NaN/.test(await T('#side')));await over('q');await shot('inc');await g.uncheck('#ls');await g.click('#els [data-e="2022"]');A(/#parties-20/.test(g.url()));
if(w==1366){await g.click('.links [data-go=state]');await g.click('#pres');await g.click('#view [data-v=d]');await shot('present');await g.click('#play');await g.waitForTimeout(300);A.match(await T('#ttl'),/2012/);await g.waitForTimeout(2000);A.match(await T('#ttl'),/2017/);await g.click('#pres')}
A.deepEqual(errs,[]);console.log(w,'ok')}));await b.close()})().catch(e=>{console.error(e);process.exit(1)})
