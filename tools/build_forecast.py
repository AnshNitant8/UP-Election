# Makes forecast.js, the 2027 estimate. Run: python3 tools/build_forecast.py (needs numpy). To update, edit POLLS and ASOF.
import json, pathlib, statistics as st
import numpy as np
H = pathlib.Path(__file__).parent; J = lambda p: json.loads(p.read_text())
ASOF = '1 January 2027'
# Rule, the same for every agency: its latest statewide figures for votes, published since August 2026. Nothing is dropped for its result.
# The one exception is News18-P-Value, which says it is not a vote forecast; TESTS shows what adding it does. Siddhant Sathe's September votes
# are out because his newer call (30 December) gives seats only. Fields: agency, published, NDA, SP-Congress, BSP, undecided, link, seats, sample stated, Nov-Dec.
POLLS = [
 ('Poll Track Bharat', 'Dec 2026', 42, 38, None, None, 'https://billionballots.com/opinion-polls/uttar-pradesh-2027', ['246', '144'], 1, 1),
 ('CMIE', 'Dec 2026', 48.37, 37.51, 12.73, None, 'https://cmie.com/kommon/bin/sr.php?kall=warticle&dt=20261219183747&msec=246', None, 0, 1),
 ('Jan Mat', 'Dec 2026', 33.9, 35, None, None, 'https://telugu.oneindia.com/news/india/up-uttarakhand-opinion-poll-2027-bjp-dominates-seat-projections-in-up-congress-leads-in-uttarakh-519369.html', ['258', '141'], 0, 1),
 ('SCORE', 'Nov 2026', 41.66, 39.31, 11.45, None, 'https://www.theweek.in/news/india/2026/11/26/uttar-pradesh-elections-new-pre-poll-survey-throws-up-shocking-results-for-bjp.html', ['181–226', '174–219'], 1, 1),
 ('Electoral Index', 'Nov 2026', 46, 39, 10, None, 'https://www.pollswatch.com/uttar-pradesh/assembly-2027/surveys/electoral-index', ['242', '161'], 0, 1),
 ('Survey Sarva', 'Nov 2026', 39.8, 40, 6.2, 8, 'https://warroomanalytics.com/uttar-pradesh/polls', ['192–202', '196–206'], 1, 1),
 ('Vote Vibe', 'Nov 2026', 41.9, 39.1, 6.4, 7.8, 'https://warroomanalytics.com/uttar-pradesh/polls', None, 1, 1),
 ('Ballot Trends', 'Oct 2026', 40, 39, None, None, 'https://www.pollswatch.com/uttar-pradesh/assembly-2027/surveys/ballot-trends', ['150–210', '160–180'], 0, 0),
 ('Janta Ki Awaz', 'Oct 2026', 38.5, 40, 8.5, None, 'https://warroomanalytics.com/uttar-pradesh/polls', ['183–192', '195–204'], 1, 0),
 ('Matrize', 'Sep 2026', 44, 38, 8, None, 'https://www.theweek.in/news/india/2026/09/29/new-survey-predicts-results-of-2027-uttar-pradesh-elections-decisive-victory.html', ['267', '132'], 0, 0),
 ('Spick Media', 'Sep 2026', 42.13, 39.73, 10.96, None, 'https://spickmediagroup.in/Home/2026/09/13/spick-medias-uttar-pradesh-survey-nda-projected-to-win-193-seats-india-156', ['193', '156'], 1, 0),
 ('Poll Tracker', 'Aug 2026', 42, 46.5, 2.25, None, 'https://x.com/PollTracker/status/2088661053983051826', ['160–182', '212–229'], 0, 0),
]
# Posted online only. Billion Ballots lists these as predictions, not surveys, so they are marked on the page and TESTS shows the result without them.
ONLINE = {'Poll Track Bharat', 'Electoral Index', 'Ballot Trends', 'Poll Tracker'}
# Forecasts by others that are not surveys.
MODELS = [
 ('WarRoom Analytics', 'Dec 2026', 'https://warroomanalytics.com/uttar-pradesh/polls', ['218', '184']),
 ('Genius30', 'Dec 2026', 'https://www.businesstoday.in/india/story/up-election-2027-how-a-2-voter-swing-could-change-the-political-fortunes-of-bjp-and-sp-573550-2026-12-16', ['215', '162']),
 ('Statscope', 'Nov 2026', 'https://statscope.in/research-report/uttar-pradesh-2027', ['212', '186']),
]
# Undecided voters are shared out in proportion before the medians are taken.
up = lambda p, v: v / (1 - (p[5] or 0) / 100)
lead = st.median(up(p, p[2]) - up(p, p[3]) for p in POLLS); two = st.median(up(p, p[2]) + up(p, p[3]) for p in POLLS)
bsp = st.median(up(p, p[4]) for p in POLLS if p[4] is not None)
A, B = J(H / 'forecast/ac22.json'), J(H / 'forecast/ac24.json')
SIDE = [(A, {'BJP', 'AD(S)', 'NISHAD'}, {'SP', 'RLD', 'SBSP', 'AD(K)', 'NCP'}, 43.82 - 36.60), (B, {'BJP', 'AD(S)', 'RLD', 'SBSP', 'NISHAD'}, {'SP', 'INC', 'AITC'}, .17)]
ks = [str(k) for k in range(1, 404)]; D = J(H / '../data.json'); reg = {str(k): r['n'] for r in D['R'] for k in r['s']}; RN = [r['n'] for r in D['R']]
def rel(k):  # the seat's NDA margin compared with the state, averaged over 2022 and 2024
    v = [(1 if S[k]['w'] in n else -1) * (S[k]['wp'] - S[k]['rp']) - L for S, n, i, L in SIDE if S[k]['w'] in n | i]; return sum(v) / len(v)
b = np.array([rel(k) for k in ks]); ri = np.array([RN.index(reg[k]) for k in ks])
def sim(mu, sd=7, T=20000):
    g = np.random.default_rng(7); return b + g.normal(mu, sd, (T, 1)) + g.normal(0, 2.5, (T, 6))[:, ri] + g.normal(0, 8, (T, 403)) > 0
def summ(w): n = w.sum(1); return dict(nda=round(float(n.mean())), lo=int(np.percentile(n, 10)), hi=int(np.percentile(n, 90)), p=round(float((n >= 202).mean()) * 100))
w = sim(lead); R = []
for i, r in enumerate(RN):
    c = lambda q: sum(reg[k] == r and A[k]['w'] in SIDE[0][q] for k in ks); c4 = lambda q: sum(reg[k] == r and B[k]['w'] in SIDE[1][q] for k in ks)
    R.append([r, int((ri == i).sum()), round(float(w[:, ri == i].sum(1).mean())), c(1), c4(1)])
gap = lambda p: up(p, p[2]) - up(p, p[3])
TESTS = []
for n, v in (('All %d, middle value' % len(POLLS), lead), ('All %d, plain average' % len(POLLS), st.mean(map(gap, POLLS))),
             ('Without 4 unverified online polls', st.median(gap(p) for p in POLLS if p[0] not in ONLINE)),
             ('Only those stating a sample size', st.median(gap(p) for p in POLLS if p[8])), ('Only November and December', st.median(gap(p) for p in POLLS if p[9])),
             ('All, plus News18–P-Value', st.median([*map(gap, POLLS), 66.6 - 26.4]))):
    q = summ(sim(v)); TESTS.append([n, round(v, 1), q['nda'], q['p']])
grid = [x / 2 for x in range(-12, 21)]
F = dict(asof=ASOF, lead=round(lead, 1), nda=round((two + lead) / 2, 1), ind=round((two - lead) / 2, 1), bsp=round(bsp, 1), seats=summ(w), reg=R,
  grid=[[x, round(float(sim(x, 0, 2000).sum(1).mean()))] for x in grid], polls=[[p[0], p[1] + (', unverified' if p[0] in ONLINE else ''), p[2], p[3], p[6], p[7]] for p in POLLS], models=MODELS, tests=TESTS,
  close=int((abs(b + lead) < 5).sum()))
F['oth'] = round(100 - F['nda'] - F['ind'] - F['bsp'], 1)
(H / '../forecast.js').write_text('// Written by tools/build_forecast.py. An estimate, never a result.\nconst F = ' + json.dumps(F, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(json.dumps({k: v for k, v in F.items() if k != 'polls'})); print('raw lead, no undecided split', st.median(p[2] - p[3] for p in POLLS))
for m, s in ((2.4, 7), (1.1, 7), (lead, 5), (lead, 10), (lead + 40, 0)): print(m, s, summ(sim(m, s)))
