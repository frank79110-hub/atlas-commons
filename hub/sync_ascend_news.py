"""Collect dated public Ascend announcements without rewriting curated summaries."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen
from xml.etree import ElementTree


FEED = Path(__file__).with_name("ascend-news.json")
RSS = "https://vllm.ai/blog/rss.xml"
PROJECTS = {
    "vllm-project/vime": "vime",
    "vllm-project/vllm-omni": "vLLM-Omni",
    "sgl-project/sgl-kernel-npu": "SGLang NPU Kernel",
    "vllm-project/vllm-ascend": "vLLM-Ascend",
    "verl-project/verl": "verl",
    "sgl-project/sglang": "SGLang",
    "modelscope/ms-swift": "MS-SWIFT",
    "kvcache-ai/Mooncake": "Mooncake",
    "vllm-project/vllm": "vLLM",
}
ASCEND = re.compile(r"\b(?:ascend|torch_npu|hccl|cann)\b|昇腾", re.I)
VERSION = re.compile(r"(?:npu-)?v?\d+\.\d+\.\d+(?:[.-]?(?:rc|post|pre|beta|alpha)\d+)?", re.I)
TOPICS = [
    (r"\b(?:GRPO|PPO|RL|rollout)\b", "强化学习", "RL"),
    (r"\b(?:training|FSDP2?|Megatron)\b", "训练", "training"),
    (r"\b(?:inference|serving|decode|prefill)\b", "推理", "inference"),
    (r"\b(?:MoE|attention|kernel|kernels)\b", "算子", "kernels"),
    (r"\b(?:HCCL|transport|allreduce)\b", "通信", "communication"),
    (r"\b(?:FP8|MXFP8|W4A8|quantization)\b", "量化", "quantization"),
]


def fetch(url):
    request = Request(url, headers={"User-Agent": "Atlas-Commons-News"})
    with urlopen(request, timeout=18) as response:
        return response.read()


def releases(repo, records):
    for release in records:
        tag = release["tag_name"]
        date = release.get("published_at")
        if release.get("draft") or not date or not VERSION.fullmatch(tag):
            continue
        lines = (release.get("body") or "").strip().splitlines()
        if not lines:
            continue
        # Never attach a generic GPU benchmark to Ascend. Only classify matching lines.
        scope = " ".join(line for line in lines if ASCEND.search(line))
        if not scope and repo not in ("vllm-project/vllm-ascend", "sgl-project/sgl-kernel-npu"):
            continue
        topics = [(zh, en) for pattern, zh, en in TOPICS if re.search(pattern, scope, re.I)][:3]
        yield dict(date=date[:10], source=PROJECTS[repo], version=tag,
                   zh="昇腾相关发布说明" + ("："+"、".join(t[0] for t in topics) if topics else ""),
                   en="Ascend release notes" + (": "+", ".join(t[1] for t in topics) if topics else ""),
                   url=f"https://github.com/{repo}/releases/tag/{tag}")


def articles(xml):
    for item in ElementTree.fromstring(xml).findall("./channel/item"):
        title = " ".join(item.findtext("title", "").split())
        url = item.findtext("link", "")
        if not title or not re.fullmatch(r"https://vllm\.ai/blog/[\w.-]+", url):
            continue
        if not ASCEND.search(title+" "+item.findtext("description", "")):
            continue
        # Tutorials and benchmarks are selected for community insights after review.
        # Only explicit product announcements belong in the automatic news feed.
        if not re.search(r"\b(?:announcing|introducing|released|launching|now available|day[- ]?0 support)\b|\bv\d+\.\d+\.\d+\b", title, re.I):
            continue
        date = parsedate_to_datetime(item.findtext("pubDate")).astimezone(timezone.utc)
        yield dict(date=date.date().isoformat(), source="vLLM Blog", version="",
                   zh="昇腾专题："+title[:220], en=title[:220], url=url)


def collect(repo):
    try:
        if repo == RSS:
            return list(articles(fetch(RSS)))
        payload = fetch(f"https://api.github.com/repos/{repo}/releases?per_page=20")
        return list(releases(repo, json.loads(payload)))
    except Exception as error:
        print(f"::warning::Could not check {repo}: {type(error).__name__}")
        return None


def merge(existing, candidates, today):
    rows = existing.copy()
    urls = {r["url"] for r in rows}
    # Start after the curated snapshot, including same-day late announcements.
    for row in sorted(candidates, key=lambda r: not r["version"]):
        if not "2026-12-28" <= row["date"] <= today or row["url"] in urls:
            continue
        if row["version"]:
            if any((r["source"], r["version"]) == (row["source"], row["version"]) for r in rows):
                continue
        elif any(r["version"] and re.search(
                rf"\b{re.escape(r['source'])}\s+v?{re.escape(r['version'].lstrip('v'))}(?![\w.])",
                row["en"], re.I) for r in rows):
            continue
        rows.append(row)
        urls.add(row["url"])
    return sorted(rows, key=lambda r: r["date"], reverse=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--until", default=datetime.now(timezone.utc).date().isoformat())
    args = parser.parse_args()
    with ThreadPoolExecutor(4) as pool:
        results = list(pool.map(collect, [*PROJECTS, RSS]))
    if all(batch is None for batch in results):
        raise SystemExit("All news sources unavailable")
    current = json.loads(FEED.read_text(encoding="utf-8"))
    rows = merge(current, [r for batch in results if batch for r in batch], args.until)
    print(f"Checked {sum(b is not None for b in results)}/{len(results)} sources; added {len(rows)-len(current)}")
    for row in rows:
        if row not in current:
            print(row["date"], row["url"])
    if not args.dry_run and rows != current:
        FEED.write_text(json.dumps(rows, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
