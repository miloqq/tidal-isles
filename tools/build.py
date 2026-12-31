"""Rebuild the local searchable reference and validate its graph. No dependencies."""
import csv
import json
import re
from collections import Counter
from pathlib import Path
from graphlib import TopologicalSorter

ROOT = Path(__file__).resolve().parents[1]
K = ROOT / "knowledge"
SOURCES = ("stem", "human", "world")
FIELDS = "id section name principle prerequisite difficulty mode action feedback transfer requires".split()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def dump(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def build():
    books = read(K / "books.json")
    by_book = {b["id"]: b for b in books}
    assert len(books) == len(by_book) == len({b["official"] for b in books}) == 16
    assert {s + str(t) for s in "CN EN CI HI MA PH GE BI".split() for t in (1, 2)} == set(by_book)
    nodes = {}
    seen = set()
    for src in SOURCES:
        with (K / (src + ".psv")).open(encoding="utf-8-sig") as file:
            for n, line in enumerate(file, 1):
                if not line.strip() or line.startswith("#"):
                    continue
                here = f"{src}:{n}"
                vals = [v.strip() for v in line.split("|")]
                assert len(vals) == len(FIELDS) and all(vals[:-1]), (here, vals)
                info = dict(zip(FIELDS, vals))
                code = info["id"]
                assert re.fullmatch(r"[A-Z]{2}[12]-[0-9]{2}", code), (here, code)
                book = code[:3]
                assert code not in nodes and by_book[book]["sourceFile"] == src + "-sources.md", here
                assert (book, info["name"]) not in seen, (here, info["name"])
                seen.add((book, info["name"]))
                info["book"] = book
                info["difficulty"] = int(info["difficulty"])
                assert info["difficulty"] in (1, 2, 3), here
                assert info["mode"] in ("探索", "建造", "推演", "协作", "战斗", "经营"), here
                info["requires"] = [s.strip() for s in info["requires"].split(",") if s.strip()]
                assert len(set(info["requires"])) == len(info["requires"]), here
                for field in ("principle", "action", "feedback", "transfer"):
                    assert len(info[field]) >= 6, (here, field)
                nodes[code] = info
        assert "https://" in (K / (src + "-sources.md")).read_text(encoding="utf-8")
    graph = {c: v["requires"] for c, v in nodes.items()}
    for c, deps in graph.items():
        assert set(deps) <= nodes.keys(), (c, deps)
    list(TopologicalSorter(graph).static_order())
    counts = Counter(v["book"] for v in nodes.values())
    assert set(counts) == set(by_book), counts
    for b in books:
        b["count"] = counts[b["id"]]
    ordering = {book: i for i, book in enumerate(by_book)}
    points = sorted(nodes.values(), key=lambda p: (ordering[p["book"]], p["id"]))
    routefile = K / "routes.json"
    routes = read(routefile) if routefile.exists() else []
    assert len({r["id"] for r in routes}) == len(routes)
    for route in routes:
        assert route["points"] and all(c in nodes for c in route["points"]), route
        assert all(route.get(f) for f in ("name", "goal", "loop", "transfer", "state"))
    data = {"schema": 1, "grade": 8, "standard": "2022年版课标修订", "asOf": "2026-12-31",
            "scope": "湛江教材候选，精选概念与游戏化草案，非逐页摘录，未做学生实测。",
            "books": books, "points": points, "routes": routes}
    dump(K / "library.json", data)
    with (K / "知识点.csv").open("w", encoding="utf-8-sig", newline="") as out:
        wr = csv.writer(out)
        wr.writerow("编号 学科 册次 版本 章节 知识点 原理 先备经验 设计难度 玩法 操作目标 错误与反馈 迁移证据 前置编号 国家平台 教材资料说明".split())
        for p in points:
            b = by_book[p["book"]]
            wr.writerow([p["id"], b["subject"], b["term"], b["edition"],
                         *(p[k] for k in FIELDS[1:-1]), ",".join(p["requires"]), b["official"], b["sourceFile"]])
    html = (ROOT / "tools" / "library.template.html").read_text(encoding="utf-8")
    assert html.count("@@DATA@@") == 1
    packed = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    (ROOT / "知识图鉴.html").write_text(html.replace("@@DATA@@", packed), encoding="utf-8")
    print(f"{len(points)} nodes, {sum(map(len,graph.values()))} edges (DAG), {len(routes)} routes")
    print(" | ".join(f"{i}:{counts[i]}" for i in by_book))


if __name__ == "__main__":
    build()
