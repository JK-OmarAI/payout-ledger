# Payout Ledger · implementation map

Check linked deposits for variance and timing. A suggestion needs one eligible deposit and one claimant.

Based on `b1139c9ef4030a3c7051771edaf4ccbb58ca2f7f`. These diagrams summarize selected source paths. They do not certify a deployed environment.

| Diagram | PNG | Editable SVG |
| --- | --- | --- |
| Workflow Light | [Open](workflow-light.png) | [Edit](workflow-light.svg) |
| Workflow Dark | [Open](workflow-dark.png) | [Edit](workflow-dark.svg) |
| Linkedin | [Open](linkedin.png) | [Edit](linkedin.svg) |

[Shared diagram data](diagram.json) defines the labels, order, branches and source keys for both themes. The SVGs retain text. The PNGs preserve the intended typography.

## Reading the arrows

The rows below pair each transition with its implementation references. Numbers refer to the source table. Dashed connectors show conditional paths or related outcomes.

| View | From | To | Condition or operation | Sources |
| --- | --- | --- | --- | --- |
| Workflow | Import CSVs | Net payouts | Deduct fees and losses | 1, 2 |
| Workflow | Net payouts | Link deposits | Reference + currency | 2, 3 |
| Workflow | Link deposits | Review rows | Export CSV or log | 2, 3, 4 |
| Branch | Import CSVs | Show error | Invalid input · Keep prior results | 1 |
| Branch | Net payouts | Reject group | Inconsistent batch · Date or currency | 2, 3 |
| Branch | Link deposits | Amount + window | No direct link · Suggest or flag | 2, 3 |
| Branch | Review rows | Unassigned | Unused bank row · Keep for review | 3, 4 |
| Overview | Load two CSV files | Calculate the net | Account for fees, disputes and refunds. | 1, 2, 3, 4 |
| Overview | Calculate the net | Inspect the difference | Review exceptions and export the trail. | 1, 2, 3, 4 |

## Source references

| Key | Responsibility | Files at the reviewed revision |
| --- | --- | --- |
| 1 | File input | [app.js L40–47](../../app.js#L40-L47) · [app.js L113–128](../../app.js#L113-L128) · [engine.js L4–23](../../engine.js#L4-L23) |
| 2 | Payout grouping | [engine.js L24–47](../../engine.js#L24-L47) |
| 3 | Matching | [engine.js L48–77](../../engine.js#L48-L77) |
| 4 | Review and export | [detail.js L1–41](../../detail.js#L1-L41) · [engine.js L79–90](../../engine.js#L79-L90) · [app.js L113–130](../../app.js#L113-L130) |

## Boundaries

- OFFLINE · CSV REVIEW. Check linked deposits for variance and timing. A suggestion needs one eligible deposit and one claimant.
