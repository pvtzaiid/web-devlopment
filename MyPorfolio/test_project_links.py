"""Offline portfolio card-link regression; does not open external websites."""
import pathlib
import unittest
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

ROOT = pathlib.Path(__file__).resolve().parents[1]
PAGE = ROOT / "MyPorfolio" / "My-Portfolio.html"
EXPECTED = (
    "E-Commerce/bags.html",
    "MyPorfolio/My-Portfolio.html",
    "Color-Match/index.html",
)

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and "project-link" in a.get("class", "").split():
            self.cards.append(a)

class PortfolioLinks(unittest.TestCase):
    def setUp(self):
        p = Links()
        p.feed(PAGE.read_text(encoding="utf-8-sig"))
        self.links = p.cards

    def test_three_cards_have_demo_and_source(self):
        self.assertEqual(len(self.links), 6)

    def test_demo_portable_paths(self):
        for i, expected in enumerate(EXPECTED):
            with self.subTest(expected=expected):
                href = self.links[2*i]["href"]
                parsed = urlsplit(href)
                self.assertFalse(parsed.scheme or parsed.netloc, "demo must be repository-relative")
                target = (PAGE.parent / unquote(parsed.path)).resolve()
                self.assertEqual(target, ROOT / expected)
                self.assertTrue(target.is_file())

    def test_source_exact_owner_and_repo_tree(self):
        for i, expected in enumerate(EXPECTED):
            with self.subTest(expected=expected):
                self.assertEqual(self.links[2*i+1]["href"],
                    "https://github.com/pvtzaiid/web-devlopment/blob/main/" + expected)
                self.assertTrue((ROOT / expected).is_file())

    def test_new_tab_safe(self):
        for index, link in enumerate(self.links):
            with self.subTest(index=index):
                self.assertEqual(link.get("target"), "_blank")
                self.assertIn("noopener", link.get("rel", "").split())
                self.assertIn("noreferrer", link.get("rel", "").split())

if __name__ == "__main__":
    unittest.main(verbosity=2)
