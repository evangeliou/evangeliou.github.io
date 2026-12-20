#!/usr/bin/env python3
"""Regenerate the public sitemap after publishing or removing a page.
Run from any directory: python3 tools/update_sitemap.py
Optionally pass --chiography-dir /path/to/chiography.project to refresh its image URLs.
"""
from pathlib import Path
import argparse
import json
import re
from urllib.parse import quote
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://vangelisevangeliou.site"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
IMG = "http://www.google.com/schemas/sitemap-image/1.1"
CHI = DOMAIN + "/chiography.project/"
ET.register_namespace("", NS)
ET.register_namespace("image", IMG)
tag = lambda n: f"{{{NS}}}{n}"
itag = lambda n: f"{{{IMG}}}{n}"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--chiography-dir", type=Path)
args = parser.parse_args()
out = ROOT / "sitemap.xml"
old_chi = []
if out.exists():
    for node in ET.parse(out).getroot().findall(tag("url")):
        if node.findtext(tag("loc")) == CHI:
            old_chi = [i.text for i in node.findall(f"{itag('image')}/{itag('loc')}") if i.text]
pages = {}
for path in ROOT.rglob("index.html"):
    rel = path.relative_to(ROOT)
    if any(part.startswith(".") or part in {"tools", "assets", "_site", "vendor", "node_modules"} for part in rel.parts):
        continue
    head = re.split(r"</head>", path.read_text(encoding="utf-8"), maxsplit=1, flags=re.I)[0]
    if re.search(r'<meta\b[^>]*http-equiv=["\']refresh["\']', head, re.I) or re.search(r'<meta\b[^>]*name=["\']robots["\'][^>]*noindex', head, re.I):
        continue
    url = DOMAIN + "/" + ("" if rel.parent == Path(".") else quote(rel.parent.as_posix(), safe="/") + "/")
    canonical = re.search(r'<link\b[^>]*rel=["\']canonical["\'][^>]*href=["\']([^"\']+)', head, re.I)
    if canonical and canonical.group(1) != url:
        continue
    image = re.search(r'<meta\b[^>]*property=["\']og:image["\'][^>]*content=["\']([^"\']+)', head, re.I)
    pages[url] = [image.group(1)] if image and image.group(1).startswith(DOMAIN + "/") else []
if args.chiography_dir:
    chi = args.chiography_dir
    photos = json.loads((chi / "photos.json").read_text(encoding="utf-8"))
    old_chi = [CHI + quote(p, safe="/") for p in dict.fromkeys(["001.jpg"] + [p["src"] for p in photos if p.get("src")]) if (chi / p).is_file()]
pages[CHI] = old_chi
root = ET.Element(tag("urlset"))
for url, images in sorted(pages.items()):
    node = ET.SubElement(root, tag("url"))
    ET.SubElement(node, tag("loc")).text = url
    for image in images:
        ET.SubElement(ET.SubElement(node, itag("image")), itag("loc")).text = image
ET.indent(root, space="  ")
ET.ElementTree(root).write(out, encoding="utf-8", xml_declaration=True)
print(f"{len(pages)} canonical pages -> {out}")
