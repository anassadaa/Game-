# Boardroom: The Turnaround
Version 0.1.1 public playtest. A fictional twelve-month CEO rescue strategy game, designed to test whether a substantial, replayable simulation is worth a future purchase.

## Run locally
```sh
node --test engine.test.cjs ui.test.cjs
python3 -m http.server 8000
```
Open http://localhost:8000/ in a browser. No package installation or backend is necessary.

The JavaScript engine tracks cash, receivables, debt, operating profit, morale, quality and trust. The scenario contains three business segments, 12 market conditions, nine strategic actions, price and collection policies, and three endings. Seeds make events reproducible. Saves are local to the browser. Simplified fictional accounting omits taxes and depreciation. No payment or login.

Production uses index.html, engine.js, ui.js, and three optional nonbinding interest-confirmation pages. Web Analytics may count anonymous page visits; no individual identity is collected by the game.

Version 0.1.1 preserves committed pricing/payment terms on resume, confirms replacing a saved campaign, and adds an adjacent cash/commit control on narrow screens. The simulation engine and save format are unchanged.
