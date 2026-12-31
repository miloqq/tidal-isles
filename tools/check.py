"""Verify the committed deliverables by rebuilding in a temporary directory."""
from pathlib import Path
from tempfile import TemporaryDirectory
import csv
import re
import shutil
import subprocess
import sys
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parents[1]
outputs = (
    "潮汐邮局.html", "知识图鉴.html", "knowledge/library.json",
    "knowledge/知识点.csv", "knowledge/学年覆盖审计.csv", "docs/学年蓝图.md",
)


def check_design():
    """Keep the M0 review packet navigable; external sources need human review."""
    m0 = root / "docs/m0"
    pages = [root / "README.md", root / "docs/游戏设计.md", *sorted(m0.glob("*.md"))]
    for page in pages:
        for href in re.findall(r"\]\(([^)\s]+)\)", page.read_text(encoding="utf-8")):
            url = urlsplit(href)
            if url.scheme or url.netloc or not url.path:
                continue
            target = (page.parent / unquote(url.path)).resolve()
            if not target.is_relative_to(root) or not target.exists():
                raise SystemExit(f"失效的仓库链接：{page.name} → {href}")
    board = (m0 / "05-board.html").read_text(encoding="utf-8")
    scripts = re.findall(r"<script>(.*?)</script>", board, flags=re.DOTALL)
    if len(scripts) != 1:
        raise SystemExit("美术对照板应包含一个独立的内联脚本")
    subprocess.run(["node", "--check", "-"], input=scripts[0].encode("utf-8"), check=True)
    for script in ("audit_m0", "test_slice"):
        subprocess.run([sys.executable, f"tools/{script}.py"], cwd=root, check=True)


def verify():
    if not __debug__:
        raise SystemExit("请关闭 Python 优化模式以启用断言")
    with (root / "docs/试玩记录.csv").open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.reader(f))
        header = ("匿名轮次 设备类别 任务版本 有无光学基础 基线表现 首次转镜秒数 独立首封 误操作描述 "
                  "是否自选继续 自选支线 雾中首次命中 辅助使用 错误后策略 能否画法线 即时变式证据 "
                  "延迟天数 延迟变式证据 观察者分歧 下次改动").split()
        if rows != [header]:
            raise SystemExit("试玩记录只允许保留空白模板。请将实际数据移到仓库外。")
    with TemporaryDirectory() as tmp:
        stage = Path(tmp)
        for folder in ("tools", "game", "knowledge", "docs"):
            (stage / folder).mkdir()
        for pattern in ("tools/*.py", "tools/*.html", "game/*.js", "game/*.css",
                        "game/index.html", "knowledge/*.psv", "knowledge/*-sources.md",
                        "knowledge/books.json", "knowledge/routes.json"):
            for path in root.glob(pattern):
                shutil.copyfile(path, stage / path.relative_to(root))
        for tool in ("build", "year", "game"):
            subprocess.run([sys.executable, f"tools/{tool}.py"], cwd=stage, check=True)
        stale = [p for p in outputs if not (root / p).is_file()
                 or (root / p).read_bytes() != (stage / p).read_bytes()]
        if stale:
            raise SystemExit("需重新生成：" + "、".join(stale))
    for path in sorted((root / "game").glob("*.js")):
        subprocess.run(["node", "--check", str(path)], check=True)
    subprocess.run(["node", "tests/test-optics.cjs"], cwd=root, check=True)
    check_design()
    print("PASS: generated files, empty playtest template, JS, optics and M0 checks")


if __name__ == "__main__":
    verify()
