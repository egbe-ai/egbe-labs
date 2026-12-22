"""Reproduce the two review checks with Python 3.9+ and the local English archive."""

import argparse
import csv
import hashlib
import io
import json
import re
from collections import Counter, defaultdict
from pathlib import Path


ARCHIVE = Path(__file__).resolve().parents[1] / "one-plan-100-codex-runs"
INPUT_DIGEST = "7aaabb5ca67623849a2d4bf06e934b85a92497367c5d6d0f73b4c0aec353bf1c"
SIZES = (5, 10, 20)
ACTIONS = {"shipped-app": "test", "draft-only": "release", "unclear": "clarify"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def inputs():
    """Identify the exact 101 snapshots and three tables before any calculations."""
    paths = [ARCHIVE / "data/planner-history" / f"{n:03}.md" for n in range(101)]
    paths.extend(ARCHIVE / "article" / name for name in
                 ("runs.tsv", "reviewed-matches.tsv", "version-rule-labels.tsv"))
    raw = [path.read_bytes() for path in paths]
    digest = hashlib.sha256(b"".join(hashlib.sha256(b).digest() for b in raw))
    require(digest.hexdigest() == INPUT_DIGEST, "Archive changed. Check revision and LF endings.")
    texts = [b.decode("utf-8") for b in raw]
    tables = [list(csv.DictReader(io.StringIO(t), delimiter="\t")) for t in texts[101:]]
    return texts[:101], *tables


def tokenize(text):
    return [re.findall(r"\w+", line.casefold()) for line in text.splitlines()]


def windows(lines, size):
    return Counter(tuple(line[start:start + size]) for line in lines
                   for start in range(len(line) - size + 1))


def measure(plans, runs):
    """Check all edited transitions against the published per-run measurements."""
    require(len(plans) == len(runs) == 101, "Incomplete sequence")
    edits = {}
    before = {}
    previous = 0
    for i, (text, row) in enumerate(zip(plans, runs)):
        status = {0: "baseline", 77: "failed", 95: "failed"}.get(i, "edited")
        require(int(row["run"]) == i and row["status"] == status, "Unexpected run order")
        if status == "failed":
            require(text == plans[i - 1], "A failed attempt changed the text")
        lines = tokenize(text)
        words = sum(map(len, lines))
        require(words == int(row["words"]), f"Word count at {i}")
        delta = words - previous
        loss = {}
        for width in SIZES:
            after = windows(lines, width)
            if status == "edited":
                loss[width] = sum((before[width] - after).values())
                require(loss[width] == int(row[f"lost_windows_{width}"]), f"Loss at {i}")
            before[width] = after
        if status == "edited":
            require(delta == int(row["delta_words"]), f"Delta at {i}")
            edits[i] = (delta, loss)
        previous = words
    require(len(edits) == 98, "Unexpected number of edits")
    return edits


def compare(edits, width, reverse_ties, budget=20):
    def rank(score):
        return sorted(edits, key=lambda i: (-score(i), -i if reverse_ties else i))

    length = rank(lambda i: abs(edits[i][0]))
    loss = rank(lambda i: edits[i][1][width])
    chosen = set(length[:budget])
    overlap = [i for i in loss[:budget] if i in chosen]
    missed = [i for i in loss[:budget] if i not in chosen]
    return length, loss, overlap, missed


def locate(text, sentence):
    pos = text.find(sentence)
    require(sentence and pos >= 0 and text.find(sentence, pos + 1) == -1, "Ambiguous or absent match")
    return text.count("\n", 0, pos) + 1, pos


def recover(text, matches, labels):
    """Recover physical lines from the unnumbered text, then check the line table."""
    require(len(matches) == len(labels) == 98, "Missing annotations")
    end = 0
    records = []
    for n, (match, label) in enumerate(zip(matches, labels), 1):
        require(int(label["n"]) == n and label.items() <= match.items(), f"Annotation {n}")
        line, pos = locate(text, label["sentence"])
        require(pos >= end and line == int(match["line"]), f"Location {n}")
        end = pos + len(label["sentence"])
        if label["label"] != "not-a-version-rule":
            records.append((line, ACTIONS[label["label"]]))
    return records


def route(records, mode):
    groups = defaultdict(list)
    for line, action in records:
        if mode != "omit unclear" or action != "clarify":
            groups[line].append(action)
    needed, missed = Counter(), Counter()
    details = []
    for line, actions in groups.items():
        keep = actions[-1] if mode == "last" else actions[0]
        if mode == "test first" and "test" in actions:
            keep = "test"
        distinct = set(actions)
        dropped = distinct - {keep}
        needed.update(distinct)
        missed.update(dropped)
        details.append(dict(line=line, actions=actions, kept=keep, lost=sorted(dropped)))
    counts = [sum(map(len, groups.values())), len(groups), sum(bool(d["lost"]) for d in details),
              sum(needed.values()), sum(missed.values())]
    for action in ACTIONS.values():
        counts.extend([missed[action], needed[action]])
    return counts, details


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--details", action="store_true", help="Print rankings and line actions as JSON")
    args = parser.parse_args()
    plans, runs, matches, labels = inputs()
    edits = measure(plans, runs)
    records = recover(plans[-1], matches, labels)
    summary = ["Edited transitions: 98", "Words | Tie order | Shared | Missed"]
    results = {"rankings": {}, "lines": {}}
    skipped = []
    for width in SIZES:
        for tie in ("earlier", "later"):
            length, loss, overlap, missed = compare(edits, width, tie == "later")
            require((len(overlap), len(missed)) == (4, 16), "Shortlist counts changed")
            skipped.append(set(missed))
            summary.append(f"{width} | {tie} | {len(overlap)} | {len(missed)}")
            results["rankings"][f"{width} {tie}"] = dict(length=length, loss=loss, shared=overlap, missed=missed)
    primary = results["rankings"]["10 earlier"]
    require(primary["shared"] == [57, 55, 74, 78], "Primary overlap changed")
    require((len(set.intersection(*skipped)), len(set.union(*skipped))) == (13, 19), "Sensitivity changed")
    summary.append("Draft | Word change | Lost occurrences | Length rank | Loss rank")
    for run in (90, 57):
        delta, losses = edits[run]
        a, b = (primary[key].index(run) + 1 for key in ("length", "loss"))
        summary.append(f"{run} | {delta} | {losses[10]} | {a} | {b}")

    summary.append("Rule | Sentences | Lines | Affected | Required | Lost | Test | Release | Clarify")
    expected = {
        "first":        [96, 57, 7, 65, 8, 0, 4, 4, 42, 4, 19],
        "last":         [96, 57, 7, 65, 8, 2, 4, 3, 42, 3, 19],
        "test first":   [96, 57, 7, 65, 8, 0, 4, 4, 42, 4, 19],
        "omit unclear": [72, 44, 2, 46, 2, 0, 4, 2, 42, 0, 0],
    }
    for mode, target in expected.items():
        counts, details = route(records, mode)
        require(counts == target, f"Routing counts changed for {mode}")
        results["lines"][mode] = details
        rates = [f"{n}/{d}" if d else "n/a" for n, d in zip(counts[5::2], counts[6::2])]
        summary.append(" | ".join([mode, *map(str, counts[:5]), *rates]))
    require(results["lines"]["first"] == results["lines"]["test first"], "Different selected actions")
    print(json.dumps(results, indent=2) if args.details else "\n".join(summary))


if __name__ == "__main__":
    main()
