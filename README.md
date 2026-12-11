# LapAtlas · 腹腔镜数据图谱

**看见数据，读懂手术的每一步。**

面向手术视频研究者的本地数据集图谱：直观比较公开数据集的**手术阶段、器械类型、时间事件和标注数量**，帮助你选择适合研究任务的数据。

A local visual atlas for surgical video datasets, annotation coverage, label vocabularies, and temporal tasks.

**14 个数据集资料项 · 16 类标注任务 · 中英文标签对照 · 来源可追溯 · 无需下载视频**

[快速启动](#快速启动) · [功能预览](#功能预览) · [已收录资料](#已收录资料) · [扩展目录](#扩展目录) · [数据来源](docs/DATA_SOURCES.md)

![LapAtlas 数据集总览：公开数据集、阶段与器械标注覆盖，以及可筛选的数据集卡片](docs/overview-desktop.png)

## 用它做什么

- **选数据集**：哪些数据集提供阶段识别、器械标签或术中事件？按任务和手术领域筛选，支持 2–3 个数据集并排对比。
- **查清标注量**：区分类别、帧、实例与时间区间，查看采样粒度、子集覆盖和官方来源，导出统计 CSV。
- **读懂标签**：浏览手术阶段、动作三元组、事件等英文词表与中文释义，快速理解任务定义。
- **持续扩展**：编辑 JSON 即可新增资料；也可接入轻量时间标注，查看多轨时间轴并导出记录。

以腹腔镜为核心，覆盖神经内镜、开放手术、眼科显微手术和消化内镜。默认附带公开元数据与标签词表，只处理小体积元数据和 JSON 标注，在本机运行。

## 快速启动

需要 Node.js 20.19+ / 22.12+，以及 Python 3.7+。Python 服务仅用标准库。

```bash
git clone https://github.com/Yuxiang1990/lap-atlas.git
cd lap-atlas
npm ci
npm run build
npm start
```

打开 <http://127.0.0.1:8840>。端口可用 `python3 server.py --port 8842` 修改；默认只监听本机回环地址。

开发时开两个终端：`npm start` 启动元数据接口，`npm run dev` 启动 <http://127.0.0.1:5174>。开发代理在 `vite.config.ts` 配置。

首次打开即可浏览目录与标注统计，无需准备视频、数据库或逐条标注文件。

## 功能预览

### 1. 横向比较阶段与时间任务

在「标注全景」查看各数据集提供的阶段、步骤、动作三元组、术中事件等任务，以及对应类别与采样粒度。

![标注全景：14 个数据集、16 类任务，以及手术阶段与时间相关标注总览](docs/analysis-desktop.png)

### 2. 把标注数量和统计口径一起看

以 Endoscapes 为例，在「全部标注统计」查看分割、检测与 CVS 评估的标注量、覆盖范围和来源；未知数量保留“待核实”，不以零代替。

![Endoscapes 标注统计：类别、标注量、覆盖范围、采样粒度与官方来源](docs/annotation-statistics.png)

### 3. 浏览中英文标签与任务定义

以 CholecT50 为例，在「标注结构与词表」切换手术阶段、器械、100 类动作三元组及动作 / 目标分量，结合侧栏查看已核实的规模。

![CholecT50 标签浏览：手术阶段中英文对照与已核实标注规模](docs/label-browser.png)

截图来自当前版本的真实界面。目录统计与逐条时间记录分别展示；时间轴需要接入相应的轻量标注 JSON。

## 页面

- **总览 / 目录**：14 个数据集资料项（含 1 项原始发布待核实的动作基准），按阶段、器械、事件、分割等能力筛选，支持中英文搜索、排序、卡片/列表切换和 2–3 个数据集对比。
- **数据集档案**：官方视频规模、已核实的标注数量与单位、采样粒度、访问方式、来源链接、版本与统计口径说明。
- **标注浏览器**：默认展示全部标注统计，可切换阶段 / 步骤 / 器械 / 事件 / 场景状态 / 镜头运动等词表与中文释义；CholecT50 包含全部 100 类三元组及动作、目标分量。接入 JSON 后可查看逐条时间记录、多轨时间轴、重叠阶段、点与区间事件；支持 1–16× 缩放、方向键定位和 JSON / CSV 导出。
- **标注全景**：全部 14 个数据集的视频阶段与时间任务总览；16 类任务的完整核对（38 项已提供任务），可按数据集、任务、提供状态与文本筛选，导出当前统计 CSV。另含能力矩阵及规模图表。未核实数量不填零，视频规模不跨数据集相加。
- **数据接入**：下载格式模板，校验并导入轻量 JSON，持久化到 `storage/`。

## 已收录资料

Cholec80、CholecT50、MultiBypass140、CholecTrack20、AutoLaparo、Endoscapes、M2CAI16 Workflow、M2CAI16 Tool，以及根据 SurgMotion 支持列表新增的 PmLR50、PitVis-2023、EgoSurgery、OphNet2024、SurgicalActions160、PolypDiag。新增条目按腹腔镜、神经内镜、开放手术、眼科显微手术和消化内镜标明领域；目录可筛选“SurgMotion 新增”。主要依据 CAMMA 和数据集官方项目资料，核对日期为 2026-12-11；完整来源与数据口径见 [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md)。这是可持续维护的首批目录，不声称穷尽所有公开数据集。

### 数量与标注语义

- 类别数、标注帧数、实例 / 区域数、阶段段数、事件条数使用各自单位，不混计。
- Cholec80 的 `CleaningCoagulation` 是阶段；AutoLaparo 的 `Suturing` 也是阶段。不能把它们当作独立动作或事件次数。
- CholecT50 的动作三元组与 MultiBypass140 的术中不良事件分开表示。
- 部分数据集之间存在视频重叠；目录不推算独立病例总量。
- 未取得或核实的标注实例总数不作猜测。默认仅附公开元数据和已核实词表；未接入逐条时间标注时明确显示空状态。
- 不加载像素数据。检测框、掩膜、器械追踪目前仅展示任务能力，后续可增加专门的数据字段和视图。

## 扩展目录

编辑 `catalog/datasets.json` 增加对象即可。前端和 API 自动展示；修改元数据后刷新页面即可，无需重建。每项包含：

- `id / name / year / procedure / organization / videoCount`
- `capabilities`：phase、tool、event、action、step、tracking、segmentation、box、cvs、scene、motion、operator、activity、diagnosis、gaze、procedure、review
- `domain / videoUnit / collection`（可选）：视频领域、例 / 段单位、发现来源；`videoCount: null` 表示原始规模尚未核实，不填零。
- `metrics`：`label / value / unit`，例如“分割图像 / 1800 / 帧”
- `taxonomy`：按标注类型组织的英文词表；可用 `verb` / `target` 增加三元组分量，不重复计为独立任务
- `annotationTasks`：逐任务统计；`kind / status / classes / coverage / sampling / temporal / volume / note / source`。`provided` 为官方提供，`not_listed` 为核对发布未列出；类别或数量未知用 null，不填 0。连续信号可设 `classDescription`，避免显示为未知类别。`volume` 每项保留名称、数值与单位。
- `taxonomyNotes`（可选）：按任务说明类别、采样、子集或评分语义，标注浏览器随选项卡展示
- `sampling / access / notes / sources / verifiedAt`

不要把视频文件、签名下载地址或登录信息放进目录。新的中文释义可加到 `src/taxonomy.ts`。

## 接入逐条时间记录

页面可下载模板；完整协议见 [docs/annotation.schema.json](docs/annotation.schema.json)。最小示例：

```json
{
  "schemaVersion": "1.0",
  "dataset": { "id": "cholec80", "name": "Cholec80" },
  "sequences": [{
    "id": "video01",
    "title": "Cholec80 · video01",
    "duration": 120,
    "precision": "1 秒",
    "annotations": [
      { "kind": "phase", "label": "示例阶段", "start": 0, "end": 60 },
      { "kind": "event", "label": "示例事件", "start": 35, "end": null }
    ]
  }]
}
```

上面是格式示意，不能作为真实病例数据。`duration` 与时间坐标均以秒为单位；`end` 可以省略或为 null，表示一个采样点。阶段必须有有效起止区间。当前统一协议保留到原始 JSON 的数值精度，列表中的 `HH:MM:SS` 为便于阅读向下取整显示；JSON/CSV 导出保留数值精度。

`dataset.id` 对应目录中的已有 ID 时，标注序列归入该公开数据集，不改变官方资料；使用新 ID 时创建自定义资料项。新序列可以追加，重复序列 ID 会被拒绝，已有记录不覆盖。导入来源始终标为“文件导入”，不自动推断为官方验证数据。

单次导入上限 20 MB、2,000 个序列、每序列 200,000 条标注，适用于轻量探索。更大规模应先按序列拆分；海量标注的服务端分页与虚拟化可后续扩展。

### Cholec80 文本转换器

只读取官方 `*-phase.txt` / `*-tool.txt`，不读媒体。时长需要从数据说明取得并显式传入：

```bash
python3 adapters/cholec80.py \
  --phases /path/to/video01-phase.txt \
  --tools /path/to/video01-tool.txt \
  --fps 25 --duration 120 --id video01 \
  --output /tmp/video01-annotations.json
```

连续同类阶段帧合并为右开区间；缺失帧不补齐。器械标注保持采样点，不从 1 fps 标签推断持续存在区间。合并后的阶段“段数”不能当成原始标注“帧数”。

## 数据与服务

```text
catalog/datasets.json  官方资料目录
src/                  React + TypeScript 视图
server.py             Python 标准库接口与静态文件服务
adapters/             轻量标注格式转换器
storage/              用户导入文件（默认空；JSON 文件被 git 忽略）
tests/                数据校验 / 转换器测试与明确标识的格式样例
docs/                 来源、协议与验证截图
```

`GET /api/data` 返回统一目录与已导入序列；`GET /api/health` 检查服务；`POST /api/import` 校验并导入标准 JSON。写入要求 JSON Content-Type，同源 Origin 校验；文件名从受限 dataset ID 生成，使用临时文件原子写入。

可通过环境变量 `LAPATLAS_STORAGE` 指定独立存储位置。无需数据库或云服务。网站默认不发起任何第三方网络请求，只有用户点击来源链接后才访问外部页面。

## 验证

```bash
npm test
npm run build
```

测试覆盖：目录与上级原有数据隔离、公开数据集标注追加与去重、派生词表与数量、非法时间 / 路径 / 类型拒绝、帧采样转换与缺失帧保留。浏览器验证覆盖搜索、筛选、对比弹窗、中文词表、真实文件上传、时间轴点 / 区间 / 重叠 / 缩放、响应式布局和零视频资源请求。截图保存在 `docs/`，`timeline-format-test.png` 使用的是明确标识的合成格式样例。

## 参与完善

欢迎通过 [Issue](https://github.com/Yuxiang1990/lap-atlas/issues) 推荐新的公开数据集、补充官方来源或纠正统计口径，也欢迎提交 Pull Request。数据集扩展方式见上方「扩展目录」。

如果 LapAtlas 帮助你更快找到了合适的数据集，欢迎点一个 **Star**，也欢迎分享给做手术视频理解的同学。
