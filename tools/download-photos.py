#!/usr/bin/env python3
"""
Hearthwood — download all Unsplash photos into the template and switch every
page to the local copies (so the site works fully offline / without the CDN).

Usage (from the template root, Python 3.8+, no extra packages needed):

    python3 tools/download-photos.py

What it does
1. Finds every https://images.unsplash.com/photo-... URL in the HTML pages.
2. Downloads each size once into assets/images/photos/ (as .jpg).
3. Rewrites src / href / data-* attributes in the HTML to the local files.
   Absolute meta URLs (og:image, JSON-LD) are left untouched.

Run it again any time; already-downloaded files are skipped.
Photos are free to use under the Unsplash License (https://unsplash.com/license).
"""
import hashlib
import html
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images" / "photos"
URL_RE = re.compile(r'https://images\.unsplash\.com/photo-[0-9a-f-]+\?[^"\'\s<>]+')
SKIP_ATTR = re.compile(r'(property="og:image"|"image":)')


def local_name(url: str) -> str:
    raw = html.unescape(url)
    pid = re.search(r"photo-([0-9a-f-]+)", raw).group(1)
    w = re.search(r"[?&]w=(\d+)", raw)
    h = re.search(r"[?&]h=(\d+)", raw)
    size = (w.group(1) if w else "x") + ("x" + h.group(1) if h else "")
    tag = hashlib.md5(raw.encode()).hexdigest()[:6]
    return f"{pid}-{size}-{tag}.jpg"


def download(url: str, dest: pathlib.Path) -> bool:
    if dest.exists() and dest.stat().st_size > 0:
        return True
    raw = html.unescape(url).replace("auto=format", "fm=jpg")
    req = urllib.request.Request(raw, headers={"User-Agent": "Mozilla/5.0 (Hearthwood template)"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            dest.write_bytes(r.read())
        return True
    except Exception as exc:  # keep going; the page keeps its CDN URL + local fallback
        print(f"  ! failed: {raw} ({exc})")
        return False


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    pages = sorted(ROOT.glob("*.html"))
    urls = set()
    for p in pages:
        for line in p.read_text(encoding="utf-8").splitlines():
            if not SKIP_ATTR.search(line):
                urls.update(URL_RE.findall(line))
    print(f"Found {len(urls)} photo URLs in {len(pages)} pages.")
    mapping = {}
    for i, u in enumerate(sorted(urls), 1):
        name = local_name(u)
        print(f"[{i}/{len(urls)}] {name}")
        if download(u, OUT / name):
            mapping[u] = f"assets/images/photos/{name}"
    changed = 0
    for p in pages:
        lines = p.read_text(encoding="utf-8").splitlines(keepends=True)
        new = []
        for line in lines:
            if not SKIP_ATTR.search(line):
                line = URL_RE.sub(lambda m: mapping.get(m.group(0), m.group(0)), line)
            new.append(line)
        text = "".join(new)
        if text != p.read_text(encoding="utf-8"):
            p.write_text(text, encoding="utf-8")
            changed += 1
    print(f"Done: {len(mapping)}/{len(urls)} photos saved to {OUT.relative_to(ROOT)}, {changed} pages updated.")
    return 0 if len(mapping) == len(urls) else 1


if __name__ == "__main__":
    sys.exit(main())
