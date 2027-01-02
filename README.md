# UP election map room

An interactive map of Uttar Pradesh election results: 75 districts, 403 Assembly seats and six elections from 2012 to 2024.

It is a static site with no build step. Serve this folder with any web server, for example `python3 -m http.server`, and open `index.html`.

| File | What it holds |
|---|---|
| `index.html`, `style.css` | The page and its styles |
| `app.js` | The map, the details panel and all interaction |
| `core.js`, `base.css` | Shared helpers and party names |
| `data.json` | Results and map shapes |
| `tools/build_data.py` | Makes `data.json` from the cleaned results tables (not included here; edit the paths at the top) |
| `test/check.js` | Browser check at three screen sizes (needs Playwright; serve the site on port 8123) |

## How to read the figures

- The leading party in a district is the one with the most Assembly seats. If parties are level on seats, the one with more votes leads.
- In Lok Sabha years the map shows which party was ahead inside each Assembly seat. Those figures leave out postal votes.
- Vote shares are for single parties unless “Winning alliance” is chosen, and the base includes NOTA. Alliances are counted as they fought each election (`SIDES` in `tools/build_data.py` and `core.js`; keep both in step).
- Change in vote share is in percentage points, against the previous election of the same type.
- The six regions are a grouping of districts made for this site, not official divisions.
- To link to a view, use `#place-year`, for example `#varanasi-2022` or `#purvanchal-2017`.

Sources: Election Commission of India and TCPD results data; DataMeet boundaries.

## Parties tab

`parties.js` holds each party's reported support base, its sources and the Lokniti-CSDS post-poll figures. The figures are statewide survey estimates, often for alliances, and must not be shown by district or seat. `tools/build_survey.py` rewrites them from the report's source list.

## Battleground seats

Built in `app.js` from official results only. Closest: won by less than 5 points in 2022. Keep changing: the winner lost in both 2017 and 2022, not counting swaps between allies. Safe: one party won 2012, 2017 and 2022, the last time by 10 points or more. These are past results, never a forecast for a seat.

## 2027 tab

`forecast.js` holds an estimate of the 2027 Assembly election, never a result. `python3 tools/build_forecast.py` writes it; edit the poll list and date at the top of that script when a new statewide poll or seat deal appears. It takes the median vote gap of each agency's latest poll, applies it to how each seat leaned in 2022 and 2024, and runs 20,000 simulations. The error sizes are a judgement. Figures are for alliances only.

## 2027 status and reserved seats

`status.js` is the one file to edit when election news changes: seat deals, candidates named, MLAs who changed party, vacancies and by-elections. Update `asof` at the same time and give every line a source. The "Holds now" table, the notes on seat pages and the marks in the battleground lists are worked out from it. In-charges are not candidates unless the party says so.

Turnout is valid votes (with NOTA) as a share of registered voters, for Assembly elections only.

## Make-or-break news

`news` in `status.js` feeds the top of the 2027 status page. Each evening: rate the day's stories from 1 to 10 for how far they could move the result, add only those at 7 or more, open the source first, and keep what happened apart from the likely effect. Cover every party, give the other side's reply where one is reported, and merge follow-ups into the existing story. Re-rate older stories and remove those below 7. Aim for about 12. Then update `newsAsof`. `asof` covers the rest of the page.
