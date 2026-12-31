# 潮汐群岛 · 湛江八年级游戏项目

在一片会随玩家决策变化的海湾里，借光送信、调查旧港、重建航线。目标是让学科知识成为游戏操作本身。当前为**设计与玩法验证阶段**，已有四站光学样机，并非完整八科游戏。

**第一次试玩：** 在 GitHub 点击 **Code → Download ZIP**，解压后用浏览器打开根目录的 `潮汐邮局.html`。打开 `知识图鉴.html` 可检索设计资料。无需启动服务器。

[任务列表](https://github.com/miloqq/tidal-isles/issues) · [里程碑](https://github.com/miloqq/tidal-isles/milestones) · [提交变更](https://github.com/miloqq/tidal-isles/pulls)

## 项目管理

当前为 [M0 · 产品与技术架构定型](https://github.com/miloqq/tidal-isles/milestone/2)，8 项首轮材料待评审。[游戏设计第 7 节](docs/游戏设计.md#milestone-zero)统一记录目标、依赖和验收。[M1 港区试点](https://github.com/miloqq/tidal-isles/issues/1)保留，尚未开工。后续请从已合入前置工作的 `main` 建短分支，每个 PR 聚焦一个改动。

先看 [15 分钟首局《消失的北栈桥》](docs/m0/03-gdd.md) · [两套美术对照板](docs/m0/05-board.html)（下载后浏览器打开）· [16 项先修与缺口](docs/m0/06-coverage.md) · [怎样判断真的学会](docs/m0/07-learning.md)。首局是设计稿，美术板是风格对照，实际可玩的仍是上方四站光学样机。

提交前运行 `python3 tools/check.py`（Python 3.10+、Node 18+）。检查在临时目录重建并对照六份产物，再核对试玩模板、光路、M0 文档链接、八科审计与广播规则。改动交互时另做浏览器回归。详见[工程规范](docs/m0/08-engineering.md)。

**公开资料边界：** 试玩记录 CSV 仅作空白模板，填写前请复制到仓库外。仓库、Issue 和 PR 中均勿上传学生记录、可识别截图、凭据、教材全文或未取得发布许可的素材。

## 从这里开始

- [长期游戏设计](docs/游戏设计.md) → [学年容量蓝图](docs/学年蓝图.md) → [238 项覆盖审计](knowledge/学年覆盖审计.csv)。
- [知识图鉴](知识图鉴.html)：浏览八科 16 册，按学科、册次、玩法、难度、任务线筛选。用 PH1-11、采访、对称、候鸟等关键词寻找玩法。选择任务线时会清空旧筛选，任务按主知识点优先列出。图鉴为设计工具，不给儿童派题。
- [试玩《潮汐邮局》](潮汐邮局.html)：用现代浏览器打开即可。按方向键或点按、拖动转镜，送光信到红顶灯塔。可以先拿邮票。第四站送达后可换风向。离线可玩，无安装、联网或账号要求。存储可用时仅本机保留已送达站点与邮票，可从邮册清除。
- [调研与验证](docs/调研与验证.md) 与[匿名试玩记录空表](docs/试玩记录.csv)。当前只有软件测试，没有学生试玩结论。

## 知识库范围

[机器可读 JSON](knowledge/library.json) 与[表格](knowledge/知识点.csv)收录 238 个精选概念、220 条无环先修边；[任务配置](knowledge/routes.json)含 12 个案例，只有 R01 有可玩样机。年度排程覆盖现有 238 条，不构成全教材完备性承诺。按科追溯：[数物](knowledge/stem-sources.md)、[语英道](knowledge/human-sources.md)、[史地生](knowledge/world-sources.md)。

选用依据：[吴川市 2025 初中同步教辅](https://www.gdwc.gov.cn/zjwcjyj/attachment/0/259/259060/2083284.pdf)、[湛江数字教材课例](https://www.zhanjiang.gov.cn/attachment/0/246/246841/2027463.pdf)、[北师大版生物学市级培训](https://zjyzpcxx.com/category.php?t=20250831092344)。属于湛江高可信版本组合，仍按学校实际发书复核。16 册对应的国家平台条目与辅助目录在 [books.json](knowledge/books.json)；书目日期指平台更新日，不是纸书印次。项目不包含教材 PDF、课文或出版物插图。

### 维护

内容源：knowledge 下 3 个 .psv，UTF-8，每行按半角竖线分隔：编号、定位、名称、原理、先备经验、设计难度 1–3、玩法、动作、错误反馈、迁移任务、前置编号（逗号分隔，可空）。编号中 1/2 分别为上下册；CN 语文、MA 数学、EN 英语、PH 物理、GE 地理、BI 生物学、HI 中国历史、CI 道德与法治。不要手工覆盖生成文件。任何增补都要重新核验版本、前置、授权及产能，年度脚本有意锁住首版范围。

在项目根目录执行（Python 3.10+，Node 18+）：

```sh
python3 tools/build.py         # 校验知识卡、依赖和任务，生成图鉴、JSON、CSV
python3 tools/year.py          # 校验年度容量与先后约束，生成学年蓝图和覆盖表
python3 tools/game.py          # 将 game/ 目录合并为单文件试玩
node tests/test-optics.cjs     # 反射与关卡穷举，无外部依赖
node tests/smoke.cjs --library # 可选：另需 Playwright 与 Chromium，CHROME 可指定浏览器路径
```

[game/index.html](game/index.html) 直接引用源文件，供本地迭代；根目录两个 HTML 可独立打开，跨页及资料链接需保持目录结构。
