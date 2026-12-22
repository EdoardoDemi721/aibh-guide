import tempfile
import unittest
from pathlib import Path

from scripts.build_site import build_site


class BuildSiteTests(unittest.TestCase):
    def test_versions_static_and_dynamic_local_asset_urls(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            source = Path(temporary_directory)
            (source / "css").mkdir()
            (source / "js").mkdir()
            (source / "data").mkdir()
            (source / "index.html").write_text(
                '<html><head><link rel="stylesheet" href="css/style.css"></head>'
                '<body><script src="js/app.js"></script></body></html>',
                encoding="utf-8",
            )
            (source / "js" / "app.js").write_text(
                'fetch(`data/${file}.json`);'
                'fetch("https://example.com/data.json");',
                encoding="utf-8",
            )
            (source / "css" / "style.css").write_text(
                'body { background: url("../images/bg.svg"); }',
                encoding="utf-8",
            )
            (source / "data" / "config.json").write_text("{}", encoding="utf-8")

            output = source / "_site"
            build_site(source, "abc123", output)

            html = (output / "index.html").read_text(encoding="utf-8")
            javascript = (output / "js" / "app.js").read_text(encoding="utf-8")
            stylesheet = (output / "css" / "style.css").read_text(encoding="utf-8")
            self.assertIn("css/style.css?v=abc123", html)
            self.assertIn("js/app.js?v=abc123", html)
            self.assertIn("const expectedVersion = 'abc123';", html)
            self.assertIn('new URL("version.json", document.baseURI)', html)
            self.assertIn('fetch(manifestUrl, { cache: "no-store" })', html)
            self.assertIn("data/${file}.json?v=abc123", javascript)
            self.assertIn("https://example.com/data.json", javascript)
            self.assertIn("../images/bg.svg?v=abc123", stylesheet)
            self.assertTrue((output / "data" / "config.json").exists())
            self.assertEqual((output / "version.json").read_text(encoding="utf-8"), "abc123")
            self.assertFalse((output / "README.md").exists())

    def test_replaces_existing_version_without_losing_other_query_parameters(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            source = Path(temporary_directory)
            (source / "index.html").write_text(
                '<script src="js/app.js?lang=it&v=old"></script>',
                encoding="utf-8",
            )

            build_site(source, "new", source / "_site")

            html = (source / "_site" / "index.html").read_text(encoding="utf-8")
            self.assertIn("js/app.js?lang=it&v=new", html)
            self.assertNotIn("v=old", html)


if __name__ == "__main__":
    unittest.main()
