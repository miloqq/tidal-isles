"""Read-only M0 scope audit. Counts refer to indexed proposals, never student results."""
import csv
import json
import re
from collections import Counter
from graphlib import TopologicalSorter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SUBJECTS = {
    "CN": ("语文", "统编版", 12), "MA": ("数学", "人教版", 20),
    "EN": ("英语", "人教版", 12), "PH": ("物理", "人教版", 20),
    "GE": ("地理", "人教版", 15), "BI": ("生物学", "北师大版", 13),
    "HI": ("中国历史", "统编版", 15), "CI": ("道德与法治", "统编版", 12),
}


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def unique(rows, key):
    result = {}
    for row in rows:
        code = row[key]
        check(code not in result, f"重复编号：{code}")
        result[code] = row
    return result


def table(text, header):
    """Only take the contiguous Markdown table, never IDs in neighbouring prose."""
    lines = text.splitlines()
    starts = [n for n, line in enumerate(lines) if line.startswith(f"| {header} |")]
    check(len(starts) == 1, f"缺少或重复表头：{header}")
    rows = []
    for line in lines[starts[0]+2:]:
        if not line.startswith("|"):
            break
        cells = [part.strip() for part in line.strip("|").split("|")]
        check(all(cells), f"空单元格：{line}")
        rows.append(cells)
    return unique(rows, 0)


def pilot_ids(design):
    section = re.split(r"(?m)^## 7\. ", design)
    check(len(section) == 2, "游戏设计第 7 节缺失或重复")
    chapter = re.split(r"(?m)^#{1,2} ", section[1], maxsplit=1)[0]
    sub = re.split(r"(?m)^### 首个两周港区[^\n]*\n", chapter)
    check(len(sub) == 2, "首个两周港区小节缺失或重复")
    rows = table(re.split(r"(?m)^#{1,3} ", sub[1], maxsplit=1)[0], "委托")
    pilot = {}
    for name, pair, _, _ in rows.values():
        ids = pair.split("、")
        check(len(ids) == 2 and ids[0][:2] == ids[1][:2], f"每委托须为同科两点：{name}")
        for key in ids:
            check(key not in pilot, f"重复试点：{key}")
            pilot[key] = name
    check(Counter(i[:2] for i in pilot) == {s: 2 for s in SUBJECTS}, "试点应为八科各两项")
    return pilot


def audit(root):
    kb = root / "knowledge"
    docs = root / "docs"
    data = json.loads((kb / "library.json").read_text(encoding="utf-8"))
    points = unique(data["points"], "id")
    books = unique(data["books"], "id")
    counts = Counter(p["book"] for p in points.values())
    source = json.loads((kb / "books.json").read_text(encoding="utf-8"))
    check(data["books"] == [dict(b, count=counts[b["id"]]) for b in source], "书目与生成库不符")
    check(set(books) == {s+t for s in SUBJECTS for t in "12"}, "须八科各上下两册")
    check(len({b["official"] for b in source}) == 16, "教材链接重复")
    for code, b in books.items():
        name, edition, n = SUBJECTS[code[:2]]
        term = "上册" if code.endswith("1") else "下册"
        check((b["subject"], b["edition"], b["term"], counts[code]) == (name, edition, term, n),
              f"{code} 科目、版本、册次或卡数不符")
        check(b["official"] in (kb / b["sourceFile"]).read_text(encoding="utf-8"), f"{code} 来源未对应")

    # Cross-check source identities and dependencies before trusting generated edges.
    seen = set()
    for group in ("stem", "human", "world"):
        for line in (kb / f"{group}.psv").read_text(encoding="utf-8-sig").splitlines():
            if not line.strip() or line.startswith("#"):
                continue
            row = [v.strip() for v in line.split("|")]
            i = row[0]
            check(len(row) == 11 and i not in seen and re.fullmatch(r"[A-Z]{2}[12]-\d{2}", i),
                  f"源记录格式或编号重复：{i}")
            p = points[i]
            check(p["book"] == i[:3] and books[p["book"]]["sourceFile"] == group+"-sources.md",
                  f"归属错误：{i}")
            check(row[1:3] == [p["section"], p["name"]] and
                  [x.strip() for x in row[-1].split(",") if x.strip()] == p["requires"],
                  f"源章节、名称或先修与生成库不符：{i}")
            seen.add(i)
    check(seen == set(points), "源卡与生成库编号集合不同")
    graph = {i: p["requires"] for i, p in points.items()}
    for i, deps in graph.items():
        check(set(deps) <= seen and len(set(deps)) == len(deps), f"未知或重复先修：{i}")
    upstream = {}
    for i in TopologicalSorter(graph).static_order():
        upstream[i] = set(graph[i]).union(*(upstream[d] for d in graph[i]))
    check(sum(map(len, graph.values())) == 220, "先修边基线变化")

    routes = unique(data["routes"], "id")
    check(data["routes"] == json.loads((kb / "routes.json").read_text(encoding="utf-8")),
          "任务样例未同步到生成库")
    check(set(routes) == {f"R{n:02}" for n in range(1, 13)}, "样例编号变化")
    refs = {i: [] for i in points}
    for rid, r in routes.items():
        items = r["points"]
        check(items and len(items) == len(set(items)) and set(items) <= seen, f"样例引用错误：{rid}")
        check(r["state"] == ("四站可玩" if rid == "R01" else "设计提案"), f"{rid} 状态变化")
        for i in items:
            refs[i].append(rid)
    linked = {i for i in points if refs[i]}
    check(set(routes["R01"]["points"]) == {"PH1-10", "PH1-11"}, "试玩范围变化")
    check((sum(map(len, refs.values())), len(linked)) == (37, 36), "样例引用量变化")
    with (kb / "学年覆盖审计.csv").open(encoding="utf-8-sig", newline="") as stream:
        yearly = unique(csv.DictReader(stream), "编号")
    check(set(yearly) == seen, "学年表与卡片集合不符")
    order = {i: (int(r["首次窗口"]), int(r["周内顺序"])) for i, r in yearly.items()}
    check(len(set(order.values())) == len(order), "首次窗口与顺序重复")
    for i, r in yearly.items():
        state = {"PH1-10": "试玩涉及，未独立测", "PH1-11": "试玩核心"}.get(i)
        check(r["落地程度"] == (state or ("任务设计" if refs[i] else "知识卡草案"))
              and r["学生证据"] == "未实测", f"{i} 落地或证据标记变化")
        check(r["任务案例ID"] == ",".join(refs[i]) and r["先修ID"] == ",".join(graph[i])
              and all(order[d] < order[i] for d in graph[i]), f"{i} 年表引用或先后错误")

    pilot = pilot_ids((docs / "游戏设计.md").read_text(encoding="utf-8"))
    coverage = (docs / "m0/06-coverage.md").read_text(encoding="utf-8")
    learning = (docs / "m0/07-learning.md").read_text(encoding="utf-8")
    detail, evidence = table(coverage, "试点 ID"), table(learning, "试点 ID")
    check(pilot.keys() == detail.keys() == evidence.keys() and set(pilot) <= seen,
          "第 7 节、06、07 或库中的试点不一致")
    for i, name in pilot.items():
        check(detail[i] == [i, name, points[i]["name"], "、".join(sorted(refs[i])) or "—",
                            "、".join(sorted(upstream[i])) or "—", str(order[i][0])],
              f"{i} 的 06 逐点对账表过期")
        check(len(evidence[i]) == 4, f"{i} 的 07 观察表字段缺失")
    totals = table(coverage, "科目")
    check(len(totals) == 8, "06 科目表不完整")
    for s, (subject, edition, _) in SUBJECTS.items():
        cells = []
        for subset in (seen, linked, pilot):
            per_book = Counter(i[:3] for i in subset)
            cells.append(f"{per_book[s+'1']} / {per_book[s+'2']}")
        check(totals[subject] == [subject, edition, *cells], f"06 {subject} 册别统计过期")
        print(f"{s} {subject} 上/下：卡片 {cells[0]}；有案例 {cells[1]}；试点 {cells[2]}")

    targets = set(pilot)
    direct = set().union(*(graph[i] for i in targets))
    closure = targets.union(*(upstream[i] for i in targets))
    hits = {rid for i in targets for rid in refs[i]}
    imported = set().union(*(routes[rid]["points"] for rid in hits))
    expanded = closure.union(imported, *(upstream[i] for i in imported))
    edges = sum(len(graph[i]) for i in closure)
    check((len(direct), len(direct-targets), len(closure), edges) == (12, 10, 33, 22),
          "试点先修闭包变化")
    missing = targets - linked
    check(missing == {"MA1-02", "BI2-06", "BI2-08"}, "无案例试点清单变化")
    check((len(hits), len(imported), len(expanded)) == (9, 27, 60), "整包依赖范围变化")
    print(f"试点 {len(targets)} 点；共 {len(closure)} 点 / {edges} 边；额外先修：",
          "、".join(sorted(closure-targets)))
    print(f"样例命中 {len(hits)} 条 / {len(targets & linked)} 点；整包闭包 {len(expanded)}；无案例：",
          "、".join(sorted(missing)))
    print("M0 PASS：8 科 16 册，238 卡 / 220 边，12 样例 / 36 点；仅 R01 试玩，未实测。")


if __name__ == "__main__":
    try:
        audit(ROOT)
    except (ValueError, KeyError, TypeError, OSError, csv.Error) as exc:
        raise SystemExit(f"M0 FAIL：{exc}") from exc
