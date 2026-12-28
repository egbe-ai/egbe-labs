# ![Egbe Labs — Studies and experiments](assets/readme/egbe-lab-banner.svg)

[![Egbe.ai](assets/readme/company.svg)](https://egbe.ai/)
[![Egbe on LinkedIn](assets/readme/linkedin.svg)](https://www.linkedin.com/company/egbe-ai/)
[![Egbe on X](assets/readme/x.svg)](https://x.com/Egbe_ai)
[![Egbe Blog](assets/readme/blog.svg)](https://egbe.ai/blog/)

[![Browse all 101 plan snapshots](assets/readme/snapshots.svg)](studies/one-plan-100-codex-runs/data/planner-history/)

At Egbe, we build tools for people who run businesses with AI agents. Egbe Labs shares studies from that work, with the prompts, revision histories, and measurements behind our findings.

## Studies

### [Reviewing AI plan revisions](studies/reviewing-ai-plan-revisions/)

Draft 90 was five words shorter than draft 89, yet 2,393 occurrences of ten-word sequences disappeared. We checked which revisions a reviewer would miss by sorting on word count and which tasks would disappear under a one-action-per-line rule.

[See both comparisons and reproduce them offline](studies/reviewing-ai-plan-revisions/README.md)

### One Plan, 100 Codex Runs

We asked Codex to improve the same product plan 100 times. It shortened a test from seven turns to three and found ways to check whether a learner could handle an unfamiliar order in a café. By draft 100 the plan ran to **51,012 words**. The team still had to decide what to ship first.

The plan grew by 42,315 words after draft 20. The Implementation section accounted for 51.7% of that growth. Codex gave the scope of the first release **2 out of 4 at every review where it applied**. The prompt asked for a better learning experience and left the release decision open.

[![Word counts from the 101 English snapshots and six ratings at the ten reviewed drafts.](studies/one-plan-100-codex-runs/article/growth-and-ratings.png)](studies/one-plan-100-codex-runs/article/README.md)

- [Read the findings and reproduce the charts](studies/one-plan-100-codex-runs/article/README.md)
- [Follow the café example through the study](studies/one-plan-100-codex-runs/README.md)
- [Check the prompt and all 100 attempts](studies/one-plan-100-codex-runs/data/RUNS.MD)
- [Download the measurements by draft](studies/one-plan-100-codex-runs/article/by-draft.tsv)

## Tools

### Free trial payback calculator

Did first payments cover the cost of the ads that brought in those trials? [Try the calculator](https://egbe.ai/tools/free-trial-payback-calculator/) or [run 12 quick and 8 detailed examples offline](tools/free-trial-payback-calculator/README.md).

### Google Ads budget calculator

What limits your test budget, the loss you can afford or the amount your first sales could cover? [Try the calculator](https://egbe.ai/tools/google-ads-budget-calculator/) or [run 12 quick and 17 detailed examples offline](tools/google-ads-budget-calculator/README.md).

## More from Egbe

**[Egbe Marketing Skills](https://github.com/egbe-ai/marketing-skills)** — Open-source skills that help founders use AI agents to research markets, plan acquisition tests, check landing pages before sending traffic, and calculate unit economics. They work with Claude Code, Codex, and Cursor without an Egbe account.
