# Payout Ledger

![A payout with a short deposit and a separate split settlement](docs/overview.png)

**13 · Settlement review** · [Desktop view](docs/desktop.png) · [Mobile view](docs/mobile.png) · [Activity](examples/activity.csv) · [Bank statement](examples/bank.csv)

Trace store activity to bank deposits without sending a transaction anywhere. The reviewer can distinguish a real fee difference from a split transfer or a plausible match with no reference.

**Try it.** [Download the application](https://github.com/JK-OmarAI/payout-ledger/raw/refs/heads/main/dist/index.html) and open the saved HTML file locally. If your browser displays source, save the link as an HTML file. Or download the repository ZIP, extract it and open the root `index.html`. No account or installation is required.

1. Select **PO-8101**. Charges of $1,250 less a $150 refund and $37.50 in fees leave $1,062.50. A $1,050 deposit leaves a $12.50 shortfall.
2. Check **PO-8102**. Two deposits share its reference and together match the expected $2,376.50.
3. Check **PO-8103**. A single unreferenced transfer matches one payout. Review the IDs, enter a reviewer and note, then approve or flag the proposal.
4. Search for **PO-8104**. Two payouts compete for the same $291 deposit. Both stay ambiguous and the bank row remains unassigned.
5. Export the reconciliation and the JSON audit log before resetting the session.

<!-- BW-VA1 -->
## Workflow map

Check linked deposits for variance and timing. A suggestion needs one eligible deposit and one claimant.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/visual-architecture/workflow-dark.png">
  <img src="docs/visual-architecture/workflow-light.png" alt="Payout Ledger · Import CSVs → Net payouts → Link deposits → Review rows" width="100%">
</picture>

[Light SVG](docs/visual-architecture/workflow-light.svg) · [Dark SVG](docs/visual-architecture/workflow-dark.svg) · [Source references](docs/visual-architecture/SOURCES.md) · [Editable data](docs/visual-architecture/diagram.json)

<!-- /BW-VA1 -->

## Decision rules

The model works in integer cents. For each payout it subtracts refunds, disputes and all fees from charges. It groups bank entries by currency and exact payout reference. Split deposits count together. A variance takes priority over a date warning. A matching total outside the window is marked Timing.

Only bank entries with a blank reference and nonzero amount enter the second pass. A suggestion requires exactly one eligible partner on both sides for the same currency, signed amount and date window. Suggestions reserve their bank entry but stay open until approved. Conflicting references never fall back to amount matching. Each bank line appears once in the results.

The date window begins on the payout date and includes the selected number of calendar days afterward. Default delay is 3 days. Results retain the original rule even after review. The CSV includes the most recent decision. The JSON includes the result rows, options and every saved review action in order. Names are self-entered and the log can be edited outside the app. The count of open items includes unassigned bank rows.

## CSV contract

| File | Required fields |
| --- | --- |
| [activity.csv](examples/activity.csv) | id, payout, date, currency, type, amount, fee |
| [bank.csv](examples/bank.csv) | id, date, currency, amount, reference |

- Use a unique line ID within each file. Payout IDs are case-sensitive. Use the same settlement date and currency across a payout group. A bank reference is an exact payout ID or empty.
- Dates are real calendar dates in YYYY-MM-DD from 2000 to 2099. Supported two-decimal currencies are USD, EUR, GBP, CAD, AUD and EGP. No conversion occurs.
- Activity types are charge, refund and dispute. Amounts and fees are unsigned decimal magnitudes. Bank amounts may be negative. Use up to eight whole digits and two decimal digits with a period separator.
- Normalize provider exports to the templates. There is no bank login, automatic posting, FX matching or transaction execution. Multiple payouts sharing a single bank deposit require separate review.

## Developer checks

Use Node.js 24 from the repository root.

```sh
node --test
node cli.js examples/activity.csv examples/bank.csv > results.csv
node build.js
```

The CLI runs the matching engine without reviewer actions. [Decision code](engine.js) · [Regression checks](tests/match.test.js).

## Privacy and verification

Sample data is synthetic. Imports stay in memory and disappear on reload. Keep downloaded reports and working data private. The app makes no network requests. CSV export protects formula-like free text. Open reports as data and check your spreadsheet's import settings for identifiers with leading zeros.

Use UTF-8 with comma separators, up to 2 MB and 5,000 data rows per file. A failed import preserves the previous results. Exports cover the complete run regardless of active filters. Use the source folder for development. Rebuild the single file after changing the app, guide or fonts.

Optional UI regression checks use Playwright with Chromium installed separately. From this directory run `node qa/ui.cjs` after building. Set CHROME_SHELL to a compatible headless executable if needed. The check uses an isolated offline context and regenerates the screenshots. Space Grotesk and JetBrains Mono are bundled with their OFL notices in [fonts](fonts/).
