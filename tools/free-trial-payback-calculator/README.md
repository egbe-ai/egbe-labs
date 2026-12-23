# Free trial payback calculator

Four first payments bring in $80. After $20 in deductions, they cover a $60 ad bill exactly. If the bill is $60.01, the same group is one cent short. What can one pending payment change?

[Try the calculator on Egbe](https://egbe.ai/tools/free-trial-payback-calculator/)

## Reproduce the examples

From this directory, run `node check.cjs` with Node.js 22 or later. No installation of packages, account or network connection is needed. The script prints each decision and exits with an error on a mismatch. The last line should read `Passed 8 examples`. To verify file integrity, run `shasum -a 256 -c SHA256SUMS`.

[model.js](model.js) contains Egbe’s calculation from the December 23, 2026 release (v2). [examples.json](examples.json) pairs synthetic inputs with expected decisions. [check.cjs](check.cjs) compares the balances, thresholds, next steps and timing, or the issues that block a calculation. The examples contain no customer records.

## Read the result

Enter amounts as decimal strings in one currency (USD, GBP or EUR). The model uses integer hundredths internally. In the expected output, `6000` means $60.00 for a USD example. Payment counts are whole numbers.

1. For each plan, subtract refunds and first-term variable costs from gross first payments. Count each deduction once. Sum across plans to get `upper`. When `exact` is true, this is the confirmed contribution. A blank refund or deduction leaves only an upper bound. Enter zero for a known absence.
2. Subtract the full ad cost for `full.balance`. For `own.balance`, subtract the amount paid after applying the promotional credit. A negative upper bound proves a minimum shortfall. A nonnegative upper bound alone cannot prove coverage.
3. For a fixed net contribution per additional payment, `cover` counts payments needed to reach zero and `surplus` counts those needed to exceed zero. With a $15 contribution, the $60 example needs zero and one respectively. The $60.01 example needs one for each. A zero contribution gives `null` for any unmet target. Counts above `capacity` (open plus pending) are infeasible.

In the GBP example, £29 leaves a £3 gap against cash paid and an £8 gap against full cost. The single remaining trial could cover the cash gap at £3 net. It cannot cover the full bill. At 09:59 UTC on February 12, the next check is due at 10:00 UTC. At 10:00 an open trial conflicts with the stated end. Verify the status or an extension before using any figures. Clearing the end removes the timed reminder and payment thresholds.

## Scope and limits

Use one ad group and one group of trial starts. Count each start once as paid, open, pending, ended unpaid or unverified. A refunded payer stays in the paid count. Use UTC minutes for first and last starts, latest actual end including extensions, and the snapshot. A `snapshot` has outstanding checks. A `settled` group can still receive later refunds. A `stop` returns issues only.

Thresholds require complete dates and deductions, verified statuses and a fixed future net amount. They assume no other changes. The model cannot check attribution or detect offsetting duplicate and missing records in aggregates. It excludes renewals and overhead and cannot establish incremental sales or predict future conversions.
