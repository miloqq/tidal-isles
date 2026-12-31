"""Simulate authoring capacity. This is neither a school calendar nor a learner model."""
import csv
import json
from pathlib import Path
from collections import Counter

root = Path(__file__).resolve().parents[1]
kb = root / 'knowledge'
docs = root / 'docs'
j = json.loads((kb / "library.json").read_text(encoding="utf-8"))
by_id = {p["id"]: p for p in j["points"]}
books = {b["id"]: b for b in j["books"]}
routes = {k: [r["id"] for r in j["routes"] if k in r["points"]] for k in by_id}
subjects = 'CN MA EN PH GE BI HI CI'.split()
# Six acts. Revisit slots are deliberately separate from first encounters.
acts = [
 ("复航日","确定首批航线，修复临时码头，发行第一份港报。","让两条临时航线在换乘码头关停后仍能协作。"),
 ("雾中来信","恢复岸边信号，组建跨岛船队，重演失联夜航。","调换收发地，撤掉预览，重建夜航信号。"),
 ("海湾冬集","把海货、老照片和岛民故事运到冬集；保留湿地岸线。","低潮封路时，保住集市与湿地的最低需求。"),
 ("浮城船坞","重装机械鳐和浮城吊臂，追查一批年代混乱的展品。","换材料与证人视角，重新核对展品与承载方案。"),
 ("候鸟归港","开放旧港展，协调物流、候鸟栖息地与跨岛居民出行。","换港口与栖息时段，不照搬上一轮路线。"),
 ("明日邮局","公开港口变迁展，让岛民决定下一年的公共空间与船班。","用新需求复盘一年中最有代价的一次改造。")
]
# Per term: 15 opening windows plus three open-world festival weeks.
# The lists vary the allocation for books of unequal lengths, not difficulty.
def amount(s,t,w):
    more = {'MA':{2,4,7,10,13}, 'PH':{3,5,8,11,14}, 'GE':{6,9} if t==2 else set()}
    less = {'CN':{5,10,15 if t==1 else 6}, 'EN':{2,7,11}, 'CI':{4,8,13},
            'BI':{3,14 if t==1 else 9}, 'GE':{14,15} if t==2 else set()}
    return 1+int(w in more.get(s,()))-int(w in less.get(s,()))

schedule = {}
for t in (1,2):
    seq = Counter()
    for w in range(1,16):
        week = (t-1)*18+w+(w-1)//5
        todo = []
        for s in subjects:
            for _ in range(amount(s,t,w)):
                seq[s]+=1
                todo.append(f"{s}{t}-{seq[s]:02d}")
        assert len(todo)<=8
        schedule[week]=todo
    for offset in (6,12,18):
        schedule[(t-1)*18+offset]=[]

assignments = {}
for w in sorted(schedule):
    for n,key in enumerate(schedule[w]):
        assert key in by_id and key not in assignments, key
        for dep in by_id[key]["requires"]:
            assert dep in assignments, f"{key} before {dep}"
        assignments[key]=(w,n+1)
assert set(assignments)==set(by_id)
assert len(schedule)==36 and len(assignments)==238
for act in range(6):
    assert {k[:2] for k,(w,n) in assignments.items() if (w-1)//6==act}==set(subjects)
firsts=Counter(w for w,n in assignments.values())
with (kb/'学年覆盖审计.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f)
    writer.writerow('篇章 首次窗口 周内顺序 编号 学科 册次 单元或章节 知识点 先修ID 原创操作提案 任务案例ID 落地程度 复现建议周 迁移建议周 观察标准 学生证据'.split())
    for k,(w,n) in assignments.items():
        p=by_id[k];b=books[p['book']]
        state=('试玩核心' if k=='PH1-11' else '试玩涉及，未独立测' if k=='PH1-10'
               else '任务设计' if routes[k] else '知识卡草案')
        writer.writerow([acts[(w-1)//6][0],w,n,k,b['subject'],b['term'],p['section'],p['name'],
                         ','.join(p['requires']),p['action'],','.join(routes[k]),state,w+1,
                         w+3 if w<=33 else f'学年后+{w+3-36}周',p['transfer'],'未实测'])
lines=['# 八年级｜36 周内容容量推演','',
       '**用于回答“产能够不够”，不是学校教学进度表，也不是给孩子派作业。** 一行是一周的制作槽位。每册内数字为知识点编号后两位，如上学期物理 11 = PH1-11；可在[图鉴](../知识图鉴.html)直接输入编号。', '',
       '每个学期 15 个新内容窗口，另留 3 个回访周。各篇覆盖八科，每窗上限 8 次初遇，可编在 4 段冒险的不同场景。某格空白表示本周没有新增，不排除旧能力继续发挥作用。高难任务可拆跨周；不得为赶表合并测量。', '',
       '实际制作：一项对应一个可独立观察的动作，不是一道题或一张关卡。下表只排现有选集，非完整教材。先修先出现不代表玩家已经学会；进入任务前还需核实准备度。', '']
for i,(act,goal,after) in enumerate(acts):
    weeks=range(6*i+1,6*i+7)
    lines += [f'## 第{i+1}篇 · {act}（{"上" if i<3 else "下"}册，{sum(firsts[w] for w in weeks)} 个初遇点）','',
              goal,'','| 周 | 语文 | 数学 | 英语 | 物理 | 地理 | 生物 | 历史 | 道法 |',
              '|---|---|---|---|---|---|---|---|---|']
    for w in list(weeks)[:-1]:
        cells=['、'.join(k[-2:] for k in schedule[w] if k.startswith(s)) or '—' for s in subjects]
        lines.append('| '+str(w)+' | '+' | '.join(cells)+' |')
    lines+=['',f'第 {weeks[-1]} 周不加新点：{after}','']
lines+=['## 对账','',
        f'238 个初遇点（上、下各 119），{sum(len(p["requires"]) for p in by_id.values())} 条先修关系的先后次序已核验。12 个示例任务涉及 {sum(bool(v) for v in routes.values())} 个不同点，其中只做了一个反射试玩，其他是设计。学年排期不等于游戏已实现。','',
        '如果每个点至少独立复现 1 次，再完成 1 次新情境迁移，则还需 476 次观察机会。CSV 将 +1、+3 周作为检查窗口，跨年尾项延续到下一年，不提前判定掌握。实际复习由学生经历调整，不叠加欠债。一个长任务可包含多个小观察，不能将一次成功复制给多个学科。','',
        '课堂未教、前置不稳、设备不便时，降级为伙伴协助、保留独立回访；教材换版或增补后重新评估容量并据实调整本脚本。']
(docs/'学年蓝图.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print('PASS: 36 weeks; 6 arcs with 8 subjects each;',len(assignments),'unique opportunities; no unmet predecessor in ordering')
