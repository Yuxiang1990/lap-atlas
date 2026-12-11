# 公开资料来源与数据口径

核对日期：2026-12-11（Asia/Shanghai）。网站为首批可扩展目录，并非完整的系统综述。

| 数据集 | 规模与已核实内容 | 官方来源 |
|---|---|---|
| Cholec80 | 80 例；视频和阶段 25 fps，器械存在 1 fps；7 阶段、7 器械 | [CAMMA Datasets](https://camma.unistra.fr/datasets/) |
| CholecT50 | 50 例；1 fps；7 阶段、100 三元组、6 器械、10 动作、15 目标类别；约 100.9K 阶段标注帧、151.0K 三元组实例、13.0K 器械框；5 例有器械尖端框 | [官方仓库](https://github.com/CAMMA-public/cholect50)、[格式说明](https://github.com/CAMMA-public/cholect50/blob/master/docs/README-Format.md) |
| MultiBypass140 | 140 例，两个中心；12 阶段、46 步骤、5 类 IAE；严重度 1–5，0 为无 IAE | [官方仓库与版本修正记录](https://github.com/CAMMA-public/MultiBypass140) |
| CholecTrack20 | 20 例；多类别、多器械追踪，以及阶段、视觉挑战与术者标签 | [CAMMA Datasets](https://camma.unistra.fr/datasets/) |
| AutoLaparo | 21 例，1,388 分钟；7 阶段；300 个 10 秒运动片段；1,800 张分割图像；4 类器械及子宫解剖，操作端与杆部单独标注；5,936 区域 | [官方项目页与表 1–3](https://autolaparo.github.io/) |
| Endoscapes（官方发布名 Endoscapes2023） | 201 例；6 类分割 / 检测、3 项 CVS；CVS201 11,090 帧，BBox201 1,933 帧，Seg50 50 例 / 493 帧 | [官方仓库](https://github.com/CAMMA-public/Endoscapes)、[官方 6 类配置](https://github.com/CAMMA-public/SurgLatentGraph/blob/main/configs/datasets/endoscapes/endoscapes_instance.py)、[技术报告](https://arxiv.org/html/2312.12429) |
| M2CAI16 Workflow | 41 例；手术阶段工作流挑战；部分视频来自 Cholec80 | [CAMMA Datasets](https://camma.unistra.fr/datasets/) |
| M2CAI16 Tool | 15 例；手术器械检测挑战；部分视频来自 Cholec80 | [CAMMA Datasets](https://camma.unistra.fr/datasets/) |

Cholec80 的公开标准词表用于类别展示；若具体发布版本有变化，应按取得的标注文件核对。其他未在来源中逐项核实的词表不补猜。

MultiBypass140 在 2023-12-20 发布，2025-04-29 集成 IAE；2025-09-03 修正 IAE 病例编号，2025-09-19 修正 BBP04 帧与标签对齐。五类 IAE 是出血、机械损伤、热损伤、缺血性损伤和吻合口闭合不全。阶段、步骤、事件“类别数”不等于记录条数。应采用官方 corrected 发布。

AutoLaparo 的分割 1,800 帧来自 300 段片段各抽取 6 帧。5,936 是标注区域总数，不能当成 5,936 张图像，也不能与逐帧阶段标注数相加。

CholecT50 的器械、动作与目标类别数由[官方加载器的类别向量维度](https://github.com/CAMMA-public/cholect50/blob/master/dataloader_pth.py)交叉核对。这些是词表类别数，不是帧、实例或时间事件数。

CholecT50 的 50 例中，45 例来自 Cholec80，5 例来自内部 Cholec120。CholecT45 是其子集。当前目录不跨数据集求视频数之和，不据此声称独立病例总量。

当前未下载任何公开数据集视频，也未把上级目录中的任何采集标注接入网站。目录不含虚构的逐条临床事件或时间线。时间戳视图等待轻量标注文件接入；测试样例单独标为合成格式验证。

元数据中 `verifiedAt` 是资料阅读核对日期，不是对全量标注或病例的独立验证日期。目录可以持续维护，来源有变化时同步更新日期、数值和说明。


CholecT50 补充核对：类别与标注量来自[官方 Downloads 发布统计表](https://github.com/CAMMA-public/cholect50/blob/master/docs/README-Downloads.md)，K 为官方四舍五入的千位数量，不能视为精确计数。阶段、器械、动作、目标与全部 100 类三元组词表逐项读取官方链接的 `CholecT50-Challenge-Validation.zip` 中 `labels/VID68.json` 的 `categories` 字典；仅以 HTTP Range 读取 ZIP 索引与该轻量 JSON，没有下载图像或视频，也没有把验证集片段的时间记录充当完整 50 例的数据。该验证集类别字典与完整发布统计表的类别维度一致。

阶段保留原始拼写 `carlot-triangle-dissection`，中文释义为肝胆三角解剖；不会把 Cholec80 的英文标签名当作 CholecT50 原始编码。10 动作及 15 目标含 `null_verb`、`null_target` 占位类别。每个三元组由器械、动作、目标组成，这三个分量的实例数不能再次相加为总标注量。词表序号仅用于展示，不代替官方从 0 开始的类别 ID。


Endoscapes 补充核对日期：2026-12-11。官方仓库和技术报告名称为 **Endoscapes2023**，当前未核实单独的 Endoscapes2024 官方发布。本条不按未确认的版本名更改官方统计。

6 类原始标签来自官方基准配置的 `metainfo.classes`：`cystic_plate`、`calot_triangle`、`cystic_artery`、`cystic_duct`、`gallbladder`、`tool`。其中 `calot_triangle` 表示肝胆三角解剖区域，`tool` 为所有器械的统一类别，不是细分器械类型。此顺序只用于词表展示，不声明跨检测和语义分割的类别 ID 相同；语义分割另含背景，检测和实例分割忽略背景。

CVS 按技术报告展示 C1: Two Structures、C2: Hepatocystic Triangle Dissection、C3: Cystic Plate。CVS201 为 11,090 个图像帧（201 例），每帧由 3 位专家评估三项标准；COCO 中保存专家评分均值，小数表示分歧，论文评测采用多数票，不将两者混同。BBox201 为 1,933 个检测标注帧（201 例）；Seg50 为 493 个分割标注帧（50 例），且是 BBox201 的严格子集。帧数不是框 / 区域实例数，各子集帧数不作去重后的总量相加。私有 Seg201 全量分割（1,933 帧）不属于当前公开 Seg50。

关注区间以 1 fps 采样共 58,813 帧，CVS 每 5 秒标注一帧，检测与分割每 30 秒标注一帧。它是解剖阶段内、任何 CVS 标准开始可评估至首次对胆囊管 / 胆囊动脉施夹前的区间，不能当作完整手术的阶段 / 事件时间轴。本次只阅读官方文本资料，无图像或视频下载。


## 2026-12-11 全目录时间任务核对

本轮覆盖目录内全部 8 个公开数据集，按 12 类任务保存 `annotationTasks`，共 24 项已提供任务。全景页提供时间任务总览和可筛选、导出的任务明细；标注浏览器默认展示单数据集全部统计。全部核对项目都保留 `provided` / `not_listed` 状态。`null` 表示已提供但数量尚待核实，不表示 0。这里统计官方提供的任务，不代表已经在本站载入逐条时间标注。

- **Cholec80**：官方 CAMMA 页确认阶段 25 fps、器械存在性 1 fps；80 例覆盖。未从视频时长估算精确帧数、阶段区间数或事件次数。
- **CholecT50**：沿用已核实的 7 阶段、6 器械、100 三元组及 5 例器械框子集，保留官方约数。10 动词、15 目标是三元组分量，不作为独立任务重复计实例。
- **MultiBypass140**：[官方阶段表](https://github.com/CAMMA-public/MultiBypass140/blob/main/tables/phase.csv)有 14 个编码，其中前 12 个为手术阶段，`out_of_body` 和 `severe_index` 单独列为辅助编码；[步骤表](https://github.com/CAMMA-public/MultiBypass140/blob/main/tables/step.csv)有 46 个编码，包含 `s0_null_step`。原始映射保留英文编码并提供中文释义。官方基准为 1 fps，140 例、两中心。
- **MultiBypass140 IAE**：[官方仓库](https://github.com/CAMMA-public/MultiBypass140)确认 5 类、1–5 严重度及修正发布；[IAE 扩展论文](https://arxiv.org/html/2504.16749)确认事件起止时间。2023 阶段论文 1 fps 总帧量为 464,794 + 305,907；2025 IAE 论文的相应表为 464,973 + 316,646，不能跨版本混用。IAE 论文正文称 1,594 帧为 IAE，但其表 2 的阳性帧计数不一致，也不能直接作为事件段数。本站将修正版精确总量标为待核实，没有执行远程 pickle 文件。
- **CholecTrack20**：[官方仓库](https://github.com/CAMMA-public/CholecTrack20)确认 20 例、1 fps、约 35K 帧 / 65K 器械实例，7 器械类型，3 种轨迹定义，4 个操作者编码（含 NULL），以及手术阶段身份。检测基准表列出 8 种视觉挑战：Bleeding、Blur、Smoke、Crowded、Occluded、Reflection、Foul Lens、Trocar。出血 / 烟雾为逐帧场景状态，不当作 IAE 发作次数。阶段词表与逐类计数待发布标签核对，避免直接套用 Cholec80。
- **AutoLaparo**：[官方任务表](https://autolaparo.github.io/)确认 21 例、1,388 分钟、原视频 25 fps、每帧阶段标签；300 个各 10 秒运动片段，时刻 T=5 秒，7 类含静止。表 2 的各类别总列为 Up 22、Down 45、Left 20、Right 54、Zoom-in 44、Zoom-out 44、Static 78，实际相加为 307，与正文声明的 300 及训练 / 验证 / 测试列不一致；本站保留官方声明的 300 段，逐类计数待标签核对，不据此计算分布比例。分割为每片段 t=0–5 秒、1 fps，共 1,800 图像 / 5,936 区域；4 种器械各操作端/杆部 + 子宫，共 9 个前景标签。它不等于对完整 21 例的逐帧器械存在性标注。
- **Endoscapes**：沿用前次已核实的 6 类空间标签、3 项 CVS 与各子集数量。它提供关注区间帧级 CVS 评分，未在所核对公开发布列出全手术阶段识别或独立 IAE 时间任务。
- **M2CAI16**：[官方挑战定义](https://camma.unistra.fr/m2cai2016/index.php/program-challenge/)确认 Workflow 8 阶段、41 例（27 训练 / 14 测试），要求在线模式时刻 t 不访问未来帧；Tool 为 7 种器械的图像级存在性、15 例（10 训练 / 5 测试），官方明确不考察定位。原始频率、精确总帧数和 Workflow 原始阶段编码待发布文件核对，不使用推测数值。

本轮新增仅为轻量元数据、词表和官方统计视图，没有下载或加载视频，也没有接入上级本地采集标注。

## 2026-12-11 SurgMotion 支持数据集扩展

依据 [SurgMotion README 的 Supported Datasets](https://github.com/CAIR-HKISI/SurgMotion#supported-datasets)逐项比对：Cholec80、AutoLaparo、M2CAI2016 已有；其余 6 项作为本轮新增。目录现在共有 14 个资料项、16 种任务、38 项已提供任务。发现来源 `collection: SurgMotion` 不表示数据由 SurgMotion 原创。SurgMotion-15M 是含公共和私有来源的预训练集合，本次没有将其作为一个可独立下载的公开标注数据集；本轮范围为 README 明确支持的九项数据，不将引用模型的全部训练数据连带算作 SurgMotion 的直接支持列表。

| 新增资料 | 采用口径 | 资料依据 |
|---|---|---|
| PmLR50 | 50 例中的 50 段选取过程，25,037 采样帧；5 阶段、2 类阻断有效性、肝缺血区域框 | [原论文](https://arxiv.org/html/2408.10538v1)、[原作者发布](https://github.com/RascalGdd/PmNet) |
| PitVis-2023 | 25 例公开训练视频；14 步骤、19 器械识别类别（含无器械）；原始发布 24 fps、标签 1 fps | [挑战论文](https://arxiv.org/html/2409.01184v1)、[官方仓库](https://github.com/dreets/pitvis)、[数据 DOI](https://doi.org/10.5522/04/26531686) |
| EgoSurgery | Phase：21 例、9 阶段、约 15 小时、0.5 fps 公开去标识帧及眼动；Tool：15 器械、超过 49K 器械框、46K 手框 | [原作者发布](https://github.com/Fujiry0/EgoSurgery)、[Phase 论文](https://arxiv.org/html/2405.19644v1)、[Tool 论文](https://arxiv.org/abs/2406.03095) |
| OphNet2024 | 1,969 例术式标签；743 例有时间边界；原始 CSV 实测 96 阶段、232 操作、78 个术式 ID | [原作者发布与版本说明](https://github.com/minghu0830/OphNet-benchmark)、[原始时间边界 CSV](https://github.com/minghu0830/OphNet-benchmark/blob/main/annotation/OphNet2024_loca_all.csv)、[术式 CSV](https://github.com/minghu0830/OphNet-benchmark/blob/main/annotation/OphNet2024_surgery.csv) |
| SurgicalActions160 | SurgMotion 配置确认 16 类动作；原始总片段清单 / 入口未核实，`videoCount: null` | [动作预处理](https://github.com/CAIR-HKISI/SurgMotion/blob/main/data_process/surgicalactions160_prepare.py)、[16 类配置](https://github.com/CAIR-HKISI/SurgMotion/blob/main/configs/foundation_model_probing/surgmotion/Surgical-Action-160/surgmotion_vitl_64f_surgical-action-160.yaml) |
| PolypDiag | 163 训练段（61 正常 / 102 异常），90 测试段（30 正常 / 60 异常）；训练视频级、测试帧级二分类 | [原作者仓库](https://github.com/tianyu0207/weakly-polyp)、[MICCAI 2022 论文](https://arxiv.org/html/2203.12121)、[Endo-FM 对应名称与来源](https://github.com/med-air/Endo-FM#datasets) |

### 必须区分的时间与版本口径

- **PmLR50**：原论文选取片段时，Knotting / Releasing 使用 3 fps，其他阶段 0.33 fps。官方生成脚本统一写入 `fps=1` 是处理元数据，不能作为原始采样间隔。阻断有效性是 `valid / invalid`，原论文有 6 例无效阻断；这个病例数不是不良事件发作数。框明确指肝组织缺血变化区域，不能当作器械框。
- **PitVis**：公开的是 25 例，8 例挑战测试为私有。原始 14 步骤中，11 / 13 因样本稀少未用于评测；体外 -1 也被排除，最终评测 12 类。19 类包含无器械 0，-1 / -2 不是额外器械。步骤名称取自 SurgMotion 的 `PHASE_MAPPING`，原始字段为 `int_step`，因此归于步骤任务，避免重复加一个同义阶段任务。SurgMotion 的 `operation_ended` 不是对原始 -1 体外标签的可靠临床命名，本站不把它加入步骤词表。
- **EgoSurgery**：原始录制 25 fps，公开去标识后 0.5 fps，并删除含身份信息的画面。原数据约 15 小时，不套用 SurgMotion 预训练用量。Phase 与 Tool 互为关联数据，不能把框数和视频数直接合并为新的患者规模。眼动是连续信号，不设离散类别数。
- **OphNet2024**：本次直接读取公开 CSV，不下载视频。`OphNet2024_loca_all.csv` 17,508 行、743 个视频 ID，96 个 phase_id（0–95）、232 个 operation_id（0–231）。阶段名称对应 SurgMotion 96 类映射；操作名称仍待官方中英表逐项核对。17,508 是阶段 / 操作联合区间，不能作为独立阶段次数。`OphNet2024_loca_challenge_phase.csv` 为 14,674 段、52 个阶段 ID（0–51，含 Others），是稀有类别合并后的不同口径。`OphNet2024_surgery.csv` 有 1,969 个视频；拆分逗号分隔多标签后实际出现 78 个术式 ID（范围 0–79，含缺号），348 种组合不代表 348 类。早期项目页 2,278 例 / 102 阶段 / 150 操作等规模不替换当前版本实测值。CSV 行数、列的 distinct 计数和内容 SHA256 保存于 [surgmotion-source-audit.json](surgmotion-source-audit.json)，没有保存病例级时间数据。
- **SurgicalActions160**：`Phase_GT` 是 SurgMotion 为多数据集统一的字段名；动作短片标签不因此变成完整手术阶段。160 为基准名称的一部分，本次未取得原始清单，不把命名中的数字当作已验证全量视频数。16 来自公开 `num_classes` 配置，完整英文动作词表待原始目录核对。
- **PolypDiag**：原始论文将 Hyper-Kvasir 与 LDPolypVideo 组合为弱监督息肉帧检测数据。训练阳性视频不代表每帧都有息肉；超过一百万帧是数据规模下界，不是已标注训练帧数量。无 / 有息肉二分类不表示病理分型，也不是术中不良事件标签。

新增领域通过 `domain` 明示；腹腔镜仍为主目录的一部分，同时可筛选“SurgMotion 新增”、神经内镜、开放手术、眼科显微手术与消化内镜。视频规模保留例 / 段单位，未知规模在表格和图表中不当作零。所有内容均为轻量资料；未接入本地原始视频、未下载媒体、未把论文示例当作临床时间记录。
