"""Small offline examples for the two review rules."""
import unittest

from reproduce import compare, locate, route, tokenize, windows


class ReviewTests(unittest.TestCase):
    def test_duplicates_and_case(self):
        old = windows(tokenize("A a a a"), 2)
        new = windows(tokenize("a A"), 2)
        self.assertEqual(sum((old - new).values()), 2)
        self.assertEqual(sum((new - old).values()), 0)

    def test_line_break(self):
        self.assertFalse(windows(tokenize("a b\nc d"), 3))

    def test_tied_loss_and_absolute_change(self):
        edits = {1: (1, {5: 9}), 2: (-4, {5: 9}), 3: (2, {5: 0})}
        self.assertEqual(compare(edits, 5, False, 1)[2:], ([], [1]))
        self.assertEqual(compare(edits, 5, True, 1)[2:], ([2], []))

    def test_position(self):
        self.assertEqual(locate("abc\ndef", "ef"), (2, 5))
        for term in ("", "bc", "aa"):
            with self.assertRaises(ValueError):
                locate("aaa", term)

    def test_one_line_three_actions(self):
        rows = [(1, "release"), (1, "release"), (1, "test"), (1, "clarify")]
        counts, groups = route(rows, "first")
        self.assertEqual(counts[:5], [4, 1, 1, 3, 2])
        self.assertEqual(groups[0]["lost"], ["clarify", "test"])
        self.assertEqual(route(rows, "test first")[1][0]["kept"], "test")
        self.assertEqual(route(rows, "last")[1][0]["kept"], "clarify")

    def test_no_eligible_line(self):
        self.assertEqual(route([(1, "clarify")], "omit unclear"), ([0] * 11, []))


if __name__ == "__main__":
    unittest.main()
