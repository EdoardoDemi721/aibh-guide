#!/usr/bin/env python3
"""Prepare the static site with commit-specific asset URLs."""

import argparse
import re
import shutil
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit


ASSET_SUFFIXES = (
    ".js",
    ".css",
    ".json",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".svg",
    ".webp",
    ".ico",
    ".woff",
    ".woff2",
    ".ttf",
    ".otf",
)
ASSET_PATTERN = "|".join(re.escape(suffix[1:]) for suffix in ASSET_SUFFIXES)
HTML_URL = re.compile(
    r"""(?P<attribute>\b(?:src|href)\s*=\s*)(?P<quote>["'])(?P<url>[^"']*)(?P=quote)""",
    re.IGNORECASE,
)
STRING_URL = re.compile(
    rf"""(?P<quote>["'`])(?P<url>[^"'`\r\n]*\.(?:{ASSET_PATTERN})(?:\?[^"'`\r\n]*)?(?:#[^"'`\r\n]*)?)(?P=quote)""",
    re.IGNORECASE,
)


def versioned_url(value: str, version: str) -> str:
    parts = urlsplit(value)
    if (
        parts.scheme
        or parts.netloc
        or not parts.path
        or not parts.path.lower().endswith(ASSET_SUFFIXES)
    ):
        return value

    query = [(key, item) for key, item in parse_qsl(parts.query) if key != "v"]
    query.append(("v", version))
    return urlunsplit(
        (parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment)
    )


def rewrite_content(path: Path, version: str) -> None:
    content = path.read_text(encoding="utf-8")
    if path.suffix.lower() == ".html":
        content = HTML_URL.sub(
            lambda match: (
                match.group("attribute")
                + match.group("quote")
                + versioned_url(match.group("url"), version)
                + match.group("quote")
            ),
            content,
        )
    elif path.suffix.lower() in {".js", ".css"}:
        content = STRING_URL.sub(
            lambda match: (
                match.group("quote")
                + versioned_url(match.group("url"), version)
                + match.group("quote")
            ),
            content,
        )
    path.write_text(content, encoding="utf-8")


def add_version_check(path: Path, version: str) -> None:
    content = path.read_text(encoding="utf-8")
    bootstrap = f"""<script>
(() => {{
  const expectedVersion = {version!r};
  const manifestUrl = new URL("version.json", document.baseURI);
  manifestUrl.searchParams.set("check", Date.now());
  fetch(manifestUrl, {{ cache: "no-store" }})
    .then((response) => {{
      if (!response.ok) throw new Error(`Version check failed: ${{response.status}}`);
      return response.text();
    }})
    .then((latestVersion) => {{
      if (latestVersion.trim() === expectedVersion) return;
      const currentUrl = new URL(location.href);
      currentUrl.searchParams.set("v", latestVersion.trim());
      location.replace(currentUrl.href);
    }})
    .catch((error) => console.warn("Unable to check for a newer site version.", error));
}})();
</script>
"""
    content = re.sub(r"</head>", bootstrap + "</head>", content, count=1, flags=re.IGNORECASE)
    path.write_text(content, encoding="utf-8")


def build_site(source: Path, version: str, output: Path) -> None:
    source = source.resolve()
    output = output.resolve()
    if output.parent != source or output == source or output.name != "_site":
        raise ValueError("Output must be the _site directory inside the source root")
    if output.is_symlink():
        raise ValueError("Refusing to replace a symlink at the output path")

    if output.exists():
        shutil.rmtree(output)
    shutil.copytree(
        source,
        output,
        ignore=shutil.ignore_patterns(
            ".git", ".gitignore", ".github", "scripts", "tests", "_site", "README.md"
        ),
    )
    for path in output.rglob("*"):
        if path.is_file() and path.suffix.lower() in {".html", ".js", ".css"}:
            rewrite_content(path, version)
            if path.suffix.lower() == ".html":
                add_version_check(path, version)
    (output / "version.json").write_text(version, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", required=True, help="Unique version for this build")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9._-]+", args.version):
        parser.error("version must contain only letters, numbers, '.', '_' or '-'")
    build_site(Path.cwd(), args.version, Path.cwd() / "_site")


if __name__ == "__main__":
    main()
