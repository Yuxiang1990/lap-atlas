import { useEffect, useState } from "react";
import {
  Layers3,
  ScanLine,
  Waypoints,
  Info,
  ArrowUpRight,
  ArrowRight,
  Search,
  Download,
  FileJson,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Scissors,
  Grip,
  Zap,
  Crosshair,
} from "lucide-react";
import type { Annotation, TaxonomyKind, Data, Kind } from "./types";
import {
  colors,
  download,
  exportSequence,
  fmt,
  labels,
  num,
  videoScale,
} from "./types";
import Timeline from "./Timeline";
import AnnotationInventory from "./AnnotationInventory";
import { translateLabel } from "./taxonomy";
export default function Explorer({
  data,
  initialDataset,
  onImport,
}: {
  data: Data;
  initialDataset?: string;
  onImport: () => void;
}) {
  const [datasetId, setDatasetId] = useState(initialDataset || "cholec80");
  const [mode, setMode] = useState("statistics");
  const [kind, setKind] = useState<TaxonomyKind>("phase");
  const [search, setSearch] = useState("");
  const [sequenceId, setSequenceId] = useState("");
  const [time, setTime] = useState(0);
  const [selected, setSelected] = useState("");
  const [recordKind, setRecordKind] = useState("all");
  useEffect(() => {
    if (initialDataset) {
      setDatasetId(initialDataset);
      setKind(initialDataset === "multibypass140" ? "event" : "phase");
    }
  }, [initialDataset]);
  const dataset =
    data.datasets.find((d) => d.id === datasetId) || data.datasets[0];
  const sequences = data.sequences.filter((v) => v.datasetId === dataset.id);
  const sequence = sequences.find((s) => s.id === sequenceId) || sequences[0];
  const available: TaxonomyKind[] = [
    ...dataset.capabilities,
    ...(["verb", "target", "auxiliary"] as const).filter(
      (key) => dataset.taxonomy[key]?.length,
    ),
  ];
  const active = available.includes(kind) ? kind : available[0];
  const taxonomy = dataset.taxonomy[active] || [];
  const continuousLabel = dataset.annotationTasks?.find(
    (t) => t.kind === active,
  )?.classDescription;
  useEffect(() => {
    setTime(0);
    setSelected("");
  }, [sequence?.id]);
  const filtered = taxonomy.filter((s) =>
    `${s} ${translateLabel(s)}`.toLowerCase().includes(search.toLowerCase()),
  );
  const select = (a: Annotation) => {
    setTime(a.start);
    setSelected(a.id);
  };
  const records =
    sequence?.annotations
      .filter(
        (a) =>
          (recordKind === "all" || a.kind === recordKind) &&
          `${a.label} ${a.description}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      )
      .sort((a, b) => a.start - b.start) || [];
  function exportCsv() {
    if (!sequence) return;
    const cell = (v: unknown) =>
      '"' + String(v ?? "").replaceAll('"', '""') + '"';
    download(
      sequence.id.replaceAll(":", "-") + ".csv",
      "\uFEFF" +
        [
          [
            "kind",
            "label",
            "start_seconds",
            "end_seconds",
            "source",
            "description",
          ],
          ...sequence.annotations.map((a) => [
            a.kind,
            a.label,
            a.start,
            a.end,
            a.source,
            a.description,
          ]),
        ]
          .map((row) => row.map(cell).join(","))
          .join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">EXPLORE THE ANNOTATION LANDSCAPE</div>
          <h1>标注浏览器</h1>
          <p>查看标签词表、标注粒度与时间记录，无需加载视频。</p>
        </div>
        <select
          className="standalone-select"
          aria-label="选择标注数据集"
          value={dataset.id}
          onChange={(e) => {
            setDatasetId(e.target.value);
            setSearch("");
          }}
        >
          {data.datasets.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
      <section className="dataset-summary-banner">
        <div
          className="dataset-symbol"
          style={{ background: dataset.accent + "18", color: dataset.accent }}
        >
          {dataset.abbr}
        </div>
        <div>
          <h2>
            {dataset.name}
            <span className="subtle-badge">{dataset.procedure}</span>
          </h2>
          <p>
            {dataset.domain || "腹腔镜"} · {dataset.subtitle} ·{" "}
            {videoScale(dataset)}
            {dataset.videoCount !== null && "视频"}的标注资料
          </p>
        </div>
        <button className="text-button" onClick={onImport}>
          <PlusIcon /> 接入标注文件
        </button>
      </section>
      <div className="explorer-tabs">
        <button
          className={mode === "statistics" ? "active" : ""}
          onClick={() => {
            setMode("statistics");
            setSearch("");
          }}
        >
          <Layers3 size={16} /> 全部标注统计
        </button>
        <button
          className={mode === "structure" ? "active" : ""}
          onClick={() => {
            setMode("structure");
            setSearch("");
          }}
        >
          <Layers3 size={16} />
          标注结构与词表
        </button>
        <button
          className={mode === "records" ? "active" : ""}
          onClick={() => {
            setMode("records");
            setSearch("");
          }}
        >
          <Clock3 size={16} />
          时间戳记录
          {sequences.length > 0 && (
            <span className="count-pill">{sequences.length}</span>
          )}
        </button>
        <span>轻量资料 · 无视频加载</span>
      </div>
      {mode === "statistics" ? (
        <AnnotationInventory datasets={[dataset]} />
      ) : mode === "structure" ? (
        <div className="explorer-layout">
          <section className="panel taxonomy-panel">
            <div className="section-heading">
              <div>
                <h2>标签内容</h2>
                <p>原始英文标签与中文释义对照</p>
              </div>
              <label className="annotation-search">
                <Search size={14} />
                <input
                  aria-label="搜索标签词表"
                  placeholder="搜索标签…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>
            <div className="annotation-tabs taxonomy-tabs">
              {available.map((k) => (
                <button
                  className={active === k ? "active" : ""}
                  key={k}
                  onClick={() => {
                    setKind(k);
                    setSearch("");
                  }}
                >
                  {labels[k]}
                  {dataset.taxonomy[k] && (
                    <span>{dataset.taxonomy[k]!.length}</span>
                  )}
                </button>
              ))}
            </div>
            {taxonomy.length ? (
              <div
                className={`taxonomy-cards ${active === "tool" ? "tool-cards" : ""}`}
              >
                {filtered.map((item, i) => {
                  const Icon =
                    active === "event"
                      ? Waypoints
                      : active === "tool"
                        ? [Grip, Zap, Crosshair, Scissors, ScanLine][i % 5]
                        : Layers3;
                  return (
                    <div className="taxonomy-item" key={item}>
                      <span
                        className="taxonomy-index"
                        style={{
                          background: colors[i % colors.length] + "18",
                          color: colors[i % colors.length],
                        }}
                      >
                        {active === "phase" ? (
                          String(taxonomy.indexOf(item) + 1).padStart(2, "0")
                        ) : (
                          <Icon size={22} />
                        )}
                      </span>
                      <div>
                        <strong>{translateLabel(item)}</strong>
                        <code>{item}</code>
                      </div>
                      <span className={`tag ${active}`}>{labels[active]}</span>
                    </div>
                  );
                })}
                {!filtered.length && (
                  <div className="empty-state small">
                    <Search />
                    <p>没有匹配的标签。</p>
                    <button
                      className="text-button"
                      onClick={() => setSearch("")}
                    >
                      清除搜索
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-state">
                <Layers3 size={30} />
                <h3>
                  {continuousLabel
                    ? "连续信号标注"
                    : dataset.sourceStatus === "original_pending"
                      ? "基准提供此任务，完整词表待核实"
                      : "官方提供此任务，完整词表待核实"}
                </h3>
                <p>
                  {dataset.taxonomyNotes?.[active] ||
                    "当前已收录标注能力与规模；未核实的原始类别编码不作推测。"}
                </p>
                <button
                  className="text-button"
                  onClick={() => setMode("statistics")}
                >
                  查看已核实的标注统计 <ArrowRight size={14} />
                </button>
                <button className="secondary" onClick={onImport}>
                  接入轻量标注文件 <ArrowRight size={14} />
                </button>
              </div>
            )}
            <div className="info-note">
              <Info size={15} />
              <span>
                {dataset.taxonomyNotes?.[active] ||
                  (active === "phase"
                    ? "序号用于词表展示，不表示某个病例的阶段时间、实际顺序或持续时长。"
                    : active === "tool"
                      ? "器械类别描述标签词表；器械出现、定位和使用动作是不同标注任务。"
                      : active === "box"
                        ? dataset.id === "cholect50"
                          ? "检测类别与器械词表对应；CholecT50 仅 5 例视频提供器械尖端框，框数量与器械类别数分别统计。"
                          : "此处展示检测类别；标注图像数、检测框实例数与类别数分别统计，框坐标需读取对应标注文件。"
                        : active === "segmentation"
                          ? "此处展示分割类别；标注图像数、区域实例数与类别数分别统计，掩膜需读取对应标注文件。"
                          : active === "cvs"
                            ? "此处展示安全关键视野评估标准；具体评分、标注者与评估帧数以对应发布文件为准。"
                            : active === "verb" || active === "target"
                              ? "动作与目标是三元组的组成分量；null_verb / null_target 表示空动作或空目标，不是独立的临床事件。"
                              : active === "event"
                                ? "此处展示事件类别，不代表事件次数。具体起止时间与严重度需从标注文件读取。"
                                : "三元组类别描述器械、动作和目标的组合；其语义区别于术中不良事件。")}
              </span>
            </div>
          </section>
          <aside className="explorer-aside">
            <section className="panel">
              <div className="section-heading">
                <h2>已核实标注规模</h2>
                <span className="subtle-badge">官方资料</span>
              </div>
              <div className="quantity-list">
                {dataset.metrics.map((m) => (
                  <div key={m.label}>
                    <span>{m.label}</span>
                    <strong>
                      {typeof m.value === "number" ? num(m.value) : m.value}
                      <small>{m.unit}</small>
                    </strong>
                  </div>
                ))}
              </div>
              <div className="panel-note">
                类别数与实例数不混计；未核实的总标注条数不作推测。
              </div>
            </section>
            <section className="panel">
              <h3>标注粒度</h3>
              <p className="sampling-text">{dataset.sampling}</p>
              <h3>获取方式</h3>
              <p className="sampling-text">{dataset.access}</p>
              {dataset.sources[0] && (
                <a
                  className="inline-link"
                  target="_blank"
                  rel="noreferrer"
                  href={dataset.sources[0].url}
                >
                  查看官方来源 <ArrowUpRight size={14} />
                </a>
              )}
            </section>
            <section className="extension-panel">
              <div>
                <Waypoints size={17} />
                <h3>从事件名称，找到数据</h3>
              </div>
              <p>
                出血 → MultiBypass140 不良事件
                <br />
                夹闭 / 切断 → Cholec80 阶段
                <br />
                缝合 → AutoLaparo 阶段
                <br />
                细粒度器械动作 → CholecT50 三元组
              </p>
              <span className="semantic-note">
                以上对应不同标注层级，并非都提供独立事件时间点。
              </span>
            </section>
          </aside>
        </div>
      ) : (
        <>
          <div className="records-heading">
            <div>
              <h2>时间标注记录</h2>
              <p>用户导入的轻量标注 · 时间单位为相对于记录起点的秒。</p>
            </div>
            {sequence && (
              <div className="header-actions">
                <button className="secondary" onClick={exportCsv}>
                  <Download size={14} /> CSV
                </button>
                <button
                  className="secondary"
                  onClick={() => exportSequence(sequence, dataset)}
                >
                  <Download size={14} /> JSON
                </button>
              </div>
            )}
          </div>
          {sequence ? (
            <>
              <div className="sequence-control">
                <label>
                  标注序列
                  <select
                    aria-label="选择标注序列"
                    value={sequence.id}
                    onChange={(e) => setSequenceId(e.target.value)}
                  >
                    {sequences.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </label>
                <span>
                  {sequence.annotations.length} 条 / 段记录 ·{" "}
                  {fmt(sequence.duration)} · 精度 {sequence.precision}
                </span>
              </div>
              <div className="scrub-control">
                <button
                  className="icon-button"
                  aria-label="标注时间后退 10 秒"
                  onClick={() => setTime((t) => Math.max(0, t - 10))}
                >
                  <ChevronLeft size={18} />
                </button>
                <span>{fmt(time)}</span>
                <input
                  type="range"
                  aria-label="标注时间定位"
                  min={0}
                  max={sequence.duration}
                  step={1}
                  value={time}
                  onChange={(e) => setTime(Number(e.target.value))}
                />
                <span>{fmt(sequence.duration)}</span>
                <button
                  className="icon-button"
                  aria-label="标注时间前进 10 秒"
                  onClick={() =>
                    setTime((t) => Math.min(sequence.duration, t + 10))
                  }
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              <Timeline
                sequence={sequence}
                time={time}
                seek={setTime}
                selected={selected}
                onSelect={select}
                visible={
                  new Set<Kind>(["phase", "tool", "event", "action", "review"])
                }
              />
              <section className="panel records-table">
                <div className="section-heading">
                  <h2>记录列表</h2>
                  <div className="header-actions">
                    <input
                      aria-label="搜索时间记录"
                      placeholder="搜索标注内容…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                      aria-label="筛选时间记录类型"
                      value={recordKind}
                      onChange={(e) => setRecordKind(e.target.value)}
                    >
                      <option value="all">全部类型</option>
                      {(
                        ["phase", "tool", "event", "action", "review"] as Kind[]
                      ).map((k) => (
                        <option value={k} key={k}>
                          {labels[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>标签</th>
                        <th>类型</th>
                        <th>起点</th>
                        <th>终点</th>
                        <th>说明</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((a) => (
                        <tr
                          key={a.id}
                          className={selected === a.id ? "selected-row" : ""}
                        >
                          <td>
                            <button
                              className="video-name-link"
                              onClick={() => select(a)}
                            >
                              {a.label}
                            </button>
                          </td>
                          <td>
                            <span className={`tag ${a.kind}`}>
                              {labels[a.kind]}
                            </span>
                          </td>
                          <td>{fmt(a.start)}</td>
                          <td>{a.end === null ? "时间点" : fmt(a.end)}</td>
                          <td>{a.description || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!records.length && (
                  <p className="muted">没有匹配的标注记录。</p>
                )}
              </section>
            </>
          ) : (
            <section className="panel empty-records">
              <div className="empty-state">
                <FileJson size={38} />
                <h3>尚未接入该数据集的逐条时间标注</h3>
                <p>
                  目录已提供官方标注规模与词表。接入轻量 JSON 后，
                  <br />
                  可按阶段区间、器械标签与事件时间点浏览，无需任何视频文件。
                </p>
                <button className="primary" onClick={onImport}>
                  查看标注接入方式 <ArrowRight size={15} />
                </button>
              </div>
              <div className="record-format">
                <span>支持的记录结构</span>
                <code>阶段 / 器械区间 → start + end</code>
                <code>事件时间点 → start</code>
                <code>复盘说明 → description</code>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
function PlusIcon() {
  return (
    <span aria-hidden="true" style={{ fontSize: 16 }}>
      ＋
    </span>
  );
}
