# Google Ads test budget · calculation v2

[Try the Google Ads budget calculator on Egbe](https://egbe.ai/tools/google-ads-budget-calculator/).

Suppose you can afford to lose $45 if nobody buys. You keep $10 per first sale after costs and reserves. Three sales would cover $30, so the entire test has a **$30 ceiling**. With a target of five sales the $45 loss limit takes over.

How much of a $30 test can go to ads after $5 of setup and one 10% fee? If the fee applies only to ads, the ceiling is **$22.72**. If it also applies to setup, the ceiling falls to **$22.27**. In either case, raising ad spend by one cent brings total cost to $30.01.

These are synthetic checks of a planning rule. They provide no evidence of campaign performance, actual fees or savings. See [Egbe's first-sales example](https://egbe.ai/blog/ai-agent-google-ads/#loss-limit) for the reasoning behind the loss limit.

## Reproduce offline

With Node.js 24 installed, run this command in the directory containing this file. No package installation, network, browser, account or external data is required.

```sh
node verify.cjs
```

Expected output on success (exit code 0)

```text
PASS 12 quick examples
PASS 17 detailed examples
PASS 11466 comparisons of the two ceilings
PASS 48 examples and invalid inputs, 4928 cent enumeration checks
```

[verify.cjs](verify.cjs) overlays each change in [examples.json](examples.json) on the same defaults and compares [calculate.cjs](calculate.cjs) with the fixed rows in [expected.json](expected.json). Monetary outputs are integer USD cents. A null means no value was returned. [test.cjs](test.cjs) also checks invalid inputs and compares the formula with a search over possible cent amounts. Some boundary checks repeat. To verify the file inventory separately, run `shasum -a 256 -c SHA256SUMS`.

## Quick estimate from three numbers

[quick.js](quick.js) compares what you can lose with what the target sales would cover. [quick-examples.json](quick-examples.json) includes the three possible outcomes, one-cent differences, missing values and cases where the ceiling is zero.

```js
const ceiling = require('./quick.js');
const result = ceiling({risk: '45', net: '10', target: '3'});
console.log(result.cap, result.binding); // 3000n sales
```

Use one plan and USD. Enter strings for the maximum loss you can absorb at zero sales (`risk`), the amount kept from one representative first order (`net`) and a hypothetical count of first sales (`target`). Deduct refunds, sales tax, payment and delivery costs and any reserve once. Exclude renewals. Supply up to nine whole digits and two decimals with a point or comma. Omit grouping and currency symbols. Only net can be negative. Use a whole count from 1 to 999999.

Multiply net by the target count. The smaller of this amount and the loss limit sets the total ceiling, with a floor of zero. The result uses integer cents as BigInt. The `binding` field identifies the lower amount (`risk` or `sales`) or a tie (`both`). A zero ceiling means stop, even if the arithmetic is complete. A blank string means unknown and suppresses the estimate.

Setup and fees must fit inside the ceiling. The quick estimate provides neither a daily budget nor an allocation for ads. If net varies or averaging would lose fractions of a cent, use the detailed method below. The checks compare both methods over 11,466 small scenarios where every sale has the same whole-cent contribution.

## Detailed allocation after fees

Pass the fields in `examples.json` as strings. Use one plan and currency. Enter nonnegative USD amounts with a decimal point if needed, at most nine digits before it and two after it. Counts are whole numbers from 1 to 999999.

1. From first payments net of refunds and sales tax (`sales`), subtract all variable costs for the paid term (`costs`) and the per-sale reserve times first buyers (`reserve × buyers`). A nonpositive balance stops the test.
2. Divide this balance by `buyers`, multiply by the number of sales required to cover the test (`target`), then round down to cents. The all-in ceiling B is the smaller of this amount and the owner's maximum acceptable loss (`risk`). The target specifies how many sales should cover the test. Actual sales can differ.
3. Include all incremental fixed costs once as S (`setup`). Enter one fee percentage (`rate`, 0–100 with up to two decimals). Let r be the rate in basis points. Use F = 0 for `base=media` or F = S for `base=both`. Use a zero rate and `media` for no fee. Leave unknown costs blank or use `base=unknown` for an unknown basis.
4. In cents, cost at ad spend a is `S + a + ceil((a + F) × r / 10000)`. When one cent fits, the maximum a equals `floor(((B − S) × 10000 − F × r) / (10000 + r))`. The calculation checks that total cost fits and the next cent fails. Rounding can leave unused cents.

## Reading the result

- `draft` means the user reported a total campaign cap for the test dates (`limit=total`). The function cannot verify that declaration.
- `hold` means only a daily average is available (`daily`) or the control is unconfirmed (`unknown`). The amount is an arithmetic bound only.
- `missing`, `zero` and `exhausted` withhold the allocation for incomplete or invalid inputs, no positive ceiling, or insufficient room after setup and fees. Inspect `errors` for input issues.

No result authorizes spending. Tiered fees, multiple charges, unknown taxes and other unpriced costs are outside the model. Check [Google's total budget rules](https://support.google.com/google-ads/answer/15137812?hl=en) and [spending limits](https://support.google.com/google-ads/answer/10486637?hl=en) before applying it.

## Provenance and version

Egbe Labs · December 28, 2026 · v2. Both calculations come from the [published calculator script at release](https://github.com/egbe-ai/egbe-ai.github.io/blob/62a397c1dee9dbe18903f5e99bb3471d1d5ae2ca/public/tools/ads-budget.js). Version 2 adds the three-input estimate and comparison tests. The detailed function and its 17 examples are unchanged from [v1.1](https://github.com/egbe-ai/egbe-labs/tree/38ace1e3f860bc3c848a08c51e39ad9116e2addb/tools/google-ads-budget-calculator), so the detailed fixtures retain that version label. The interface and agent brief are outside this package. The examples use invented orders, fee schedules and boundary cases. No customer data, provider exports or third-party code are included.
