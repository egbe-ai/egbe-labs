# Free trial payback calculator

Did the first payments from a group of trials cover the ads? A $200 bill and four payments worth $40 each leave a $40 gap. One more payment at the same net amount would cover it. Raise the bill by one cent and it takes two.

[Try the calculator on Egbe](https://egbe.ai/tools/free-trial-payback-calculator/)

## Run both calculations offline

From this directory, run the following commands with Node.js 22 or later. No account, package installation or network connection is needed.

```sh
shasum -a 256 -c SHA256SUMS
node check.cjs
```

[check.cjs](check.cjs) prints each result, compares it with the expected output and checks that the two methods agree on matching examples. The last line should read `Passed 12 quick examples and 8 detailed examples`.

Version 3, December 28, 2026, adds [quick.js](quick.js) and [12 quick examples](quick-examples.json). The [detailed model](model.js) and its [eight examples](examples.json) are unchanged from version 2. Both calculations come from Egbe’s [calculator script at release](https://github.com/egbe-ai/egbe-ai.github.io/blob/a342a9a38168d51681a8383d6ee42869b774dd36/public/tools/trial-payback.js). All examples are synthetic.

## Three numbers for one plan

Use one verified ad group and USD. Enter strings for cash spent after credits (`spend`), the number of confirmed first payments (`paid`) and the same amount kept from each (`net`). Subtract refunds, fees and other variable costs once. Exclude pending payments and renewals. For mixed amounts, use the detailed model.

```js
const snapshot = require('./quick.js');
const result = snapshot({spend: '200', paid: '4', net: '40'});
console.log(result.gap, result.more); // 4000n 1n
```

Amounts have up to 12 whole digits and two decimals. Use a point or comma without grouping. Counts have up to nine digits. In the results, money is in integer cents and counts are whole numbers. The functions use BigInt. The small example outputs use ordinary JSON numbers.

- Multiply the payment count by the net amount to get `kept`. Subtract this from cash spent to find `gap`. Positive means a shortfall, zero means exact coverage and negative means a surplus.
- For a positive gap and a known positive fixed net, round gap divided by net up to get `more`. Otherwise the quick model returns `null`. It cannot tell how many trials can still pay. Check the actual group before relying on that threshold.
- `tenths` is the coverage percentage rounded down to tenths of a percentage point. For example, 800 means 80%. It is null for zero spend or negative proceeds. Use the cent balance to distinguish a tiny surplus from exact coverage.
- Leave unknown net blank. With no payments, proceeds are zero. With confirmed payments, missing net suppresses the result. Enter zero only when nothing was kept. Retained fees after refunds can make net negative. A later refund can change the answer.

## Detailed check for multiple plans, credits and dates

Enter amounts as decimal strings in one currency (USD, GBP or EUR). The model uses integer hundredths internally. In the expected output, `6000` means $60.00 for a USD example. Payment counts are whole numbers.

1. For each plan, subtract refunds and first-term variable costs from gross first payments. Count each deduction once. Sum across plans to get `upper`. When `exact` is true, this is the confirmed contribution. A blank refund or deduction leaves only an upper bound. Enter zero for a known absence.
2. Subtract the full ad cost for `full.balance`. For `own.balance`, subtract the amount paid after applying the promotional credit. A negative upper bound proves a minimum shortfall. A nonnegative upper bound alone cannot prove coverage.
3. For a fixed net contribution per additional payment, `cover` counts payments needed to reach zero and `surplus` counts those needed to exceed zero. With a $15 contribution, the $60 example needs zero and one respectively. The $60.01 example needs one for each. A zero contribution gives `null` for any unmet target. Counts above `capacity` (open plus pending) are infeasible.

In the GBP example, £29 leaves a £3 gap against cash paid and an £8 gap against full cost. The single remaining trial could cover the cash gap at £3 net. It cannot cover the full bill. At 09:59 UTC on February 12, the next check is due at 10:00 UTC. At 10:00 an open trial conflicts with the stated end. Verify the status or an extension before using any figures. Clearing the end removes the timed reminder and payment thresholds.

## Scope and limits

Use one ad group and one group of trial starts. Count each start once as paid, open, pending, ended unpaid or unverified. A refunded payer stays in the paid count. Use UTC minutes for first and last starts, latest actual end including extensions, and the snapshot. A `snapshot` has outstanding checks. A `settled` group can still receive later refunds. A `stop` returns issues only.

Thresholds require complete dates and deductions, verified statuses and a fixed future net amount. They assume no other changes. The model cannot check attribution or detect offsetting duplicate and missing records in aggregates. It excludes renewals and overhead and cannot establish incremental sales or predict future conversions.
