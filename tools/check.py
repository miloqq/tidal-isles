"""Verify the committed deliverables by rebuilding in a temporary directory."""
from pathlib import Path
from tempfile import TemporaryDirectory
import csv
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
outputs = (
    "潮汐邮局.html", "知识图鉴.html", "knowledge/library.json",
    "knowledge/知识点.csv", "knowledge/学年覆盖审计.csv", "docs/学年蓝图.md",
)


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
    print("PASS: generated files, empty playtest template, JavaScript and optics")


if __name__ == "__main__":
    verify()
