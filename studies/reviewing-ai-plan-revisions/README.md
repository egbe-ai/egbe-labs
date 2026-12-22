# What slips through a review of an AI product plan?

Egbe Labs · 22 December 2026 · Version 1

Draft 90 of a language app plan was only **five words shorter** than draft 89. Yet 2,393 occurrences of ten-word sequences disappeared. A reviewer who opened the 20 revisions with the biggest changes in word count would have put this one last.

We used the [English archive of one plan revised with Codex](https://github.com/egbe-ai/egbe-labs/tree/3d431dd638ef49a81c3e08707659225856692c0d/studies/one-plan-100-codex-runs) to check two decisions a product owner makes during review.

| Decision | What the shortcut missed | What to try |
| --- | --- | --- |
| Which revisions should I open? | Sorting by absolute change in word count missed 16 of the 20 revisions with the most lost ten-word sequences. | Show both rankings. Read the diff when a small change in length hides extensive rewriting. |
| Which checks should I assign? | Keeping only the first action on each line dropped 8 of 65 distinct line-and-action pairs. | Within a line, merge repeats of the same action and keep each distinct check. |

These are separate counts. The first uses 98 edits over time. The second uses one annotated snapshot. We did not test whether these review practices improve a product.

For a worked example of both checks, read [How to review an AI product plan before you hand it to a developer](https://egbe.ai/blog/how-to-review-ai-plan-changes/).

## Choosing 20 revisions

We compared the baseline and 100 successive snapshots. Attempts 77 and 95 repeated the preceding text, so we left those attempts out of both rankings. Each edit uses the immediately preceding snapshot, including the repeated ones for 78 and 96.

For each physical line we case-folded the text and extracted words with Python's Unicode `\w+`. We counted all overlapping sequences of ten words within that line. For each distinct sequence we counted how many more times it occurred in the old draft than in the new one, counting only positive differences. We added those losses across sequences. For example, a sequence falling from three occurrences to one contributes two losses.

We ranked edits by absolute change in total words and separately by lost occurrences, largest first. Earlier attempts won ties. Drafts **57, 55, 74 and 78** appeared in both top twenties. The other 16 of the loss ranking's 20 entries fell outside the length shortlist. The 80% figure refers to that shortlist comparison alone.

| Edit | Word change | Lost occurrences | Rank by absolute word change | Rank by loss |
| --- | ---: | ---: | ---: | ---: |
| [89](../one-plan-100-codex-runs/data/planner-history/089.md?plain=1#L138-L141) → [90](../one-plan-100-codex-runs/data/planner-history/090.md?plain=1#L138-L141) | −5 | 2,393 | 98 | 3 |
| [56](../one-plan-100-codex-runs/data/planner-history/056.md?plain=1#L88-L90) → [57](../one-plan-100-codex-runs/data/planner-history/057.md?plain=1#L86-L91) | −1,658 | 4,771 | 1 | 1 |

Draft 90 split the review timing for two learner choices. A reviewer could ask whether succeeding at one choice should postpone practice on the other. The fragment count tells us where to look. It cannot answer that product question.

We set a working threshold of five misses out of 20 before comparing the lists. All six combinations of sequence size (5, 10 or 20 words) and tie order (earlier or later first) yielded four shared edits and 16 misses. The membership varied. Thirteen edits were missed in all six comparisons and 19 in at least one.

## Turning a line into review tasks

We located each of the 98 annotated sentences in [draft 100](../one-plan-100-codex-runs/data/planner-history/100.md). Two were outside the version-compatibility question. For the other 96 we mapped the original reader's labels to actions.

| Label | Action |
| --- | --- |
| `shipped-app` | Test that an existing user's data survives the change. |
| `draft-only` | Verify whether the feature ever shipped. |
| `unclear` | Ask for an example of the state that needs to be preserved. |

We counted a given action once per physical Markdown line. Of 57 eligible lines, 50 needed one action, six needed two, and [line 322](../one-plan-100-codex-runs/data/planner-history/100.md?plain=1#L322) needed all three. On that line the first action retained the data test and dropped both the release check and the request for an example. That explains how seven lines lost eight tasks.

| Rule | Sentences | Lines missing an action | Tasks lost | Data tests lost | Release checks lost | Requests lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Keep first | 96 | 7/57 | 8/65 | 0/4 | 4/42 | 4/19 |
| Keep last | 96 | 7/57 | 8/65 | 2/4 | 3/42 | 3/19 |
| Prefer a data test, otherwise first | 96 | 7/57 | 8/65 | 0/4 | 4/42 | 4/19 |
| Remove unclear labels, then keep first | 72 | 2/44 | 2/46 | 0/4 | 2/42 | n/a |

We asked whether even one line would lose a distinct action. The denominator for each action is the number of lines requiring it. Changing priority can change which action is lost. It cannot fix a one-action limit on a line that needs several. Prioritizing tests retained exactly the same actions as taking the first in this snapshot. Removing unclear labels changed which lines qualified and left no requests to count.

## Reproduce offline

Use the full repository at this revision with original LF endings and Python 3.9 or later. From the repository root run

```sh
python3 -B studies/reviewing-ai-plan-revisions/test_review.py
python3 -B studies/reviewing-ai-plan-revisions/reproduce.py
python3 -B studies/reviewing-ai-plan-revisions/reproduce.py --details
```

[The script](reproduce.py) uses the standard library. The default output should match the tables above. The last command prints the ordered draft numbers for all six comparisons and the line-level actions for all four rules as JSON. [Small tests](test_review.py) cover repeated phrases, line boundaries, ties, conflicting actions and missing or ambiguous matches.

The inputs come from Egbe's [published reading edition](https://github.com/egbe-ai/egbe-labs/tree/3d431dd638ef49a81c3e08707659225856692c0d/studies/one-plan-100-codex-runs/data). The script checks the SHA-256 digest of the concatenated binary SHA-256 digests of snapshots 000–100 in order, followed by [runs.tsv](../one-plan-100-codex-runs/article/runs.tsv), [reviewed-matches.tsv](../one-plan-100-codex-runs/article/reviewed-matches.tsv) and [version-rule-labels.tsv](../one-plan-100-codex-runs/article/version-rule-labels.tsv). It stops on an input or result mismatch. The script reads the existing archive in place. This study adds calculations and aggregate findings without republishing the text or changing its licensing terms.

## Checks and limits

A separate calculation rebuilt the word changes and sequence losses directly from the snapshots before consulting the published measurements. All 98 edits agreed across the three sequence sizes. A second check independently located the 98 sentences using the label file without line numbers. Locations, action groups and losses agreed across all four rules. Both calculations used the same reader's judgments. We did not independently relabel the sentences or check for unmarked ones.

These are exploratory checks on one sequence of dependent edits. The plan's overall growth and the archive's label counts were already known. Long drafts have more opportunities for loss. One word substitution can affect several overlapping sequences, and rewrapping a paragraph can change both counts and task groups. We measured neither the importance of edits nor defects, review time, financial cost or learner outcomes. The counts do not estimate error rates for other plans or models.
