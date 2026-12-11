import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  SlidersHorizontal,
  Grid2X2,
  List,
  ExternalLink,
  Database,
  Layers3,
  ScanLine,
  Waypoints,
  Plus,
  Info,
  X,
  GitCompareArrows,
  ShieldCheck,
} from "lucide-react";
import type { Dataset, Data, Capability, TaxonomyKind } from "./types";
import { labels, num, taskKinds, videoScale } from "./types";
import { Modal } from "./Modal";
import { translateLabel } from "./taxonomy";
export function DatasetDetails({
  dataset: d,
  onClose,
  onBrowse,
}: {
  dataset: Dataset;
  onClose: () => void;
  onBrowse: (id: string) => void;
}) {
  return (
    <Modal title="数据集档案" onClose={onClose} wide>
      <div className="detail-title">
        <div
          className="dataset-symbol"
          style={{ background: d.accent + "15", color: d.accent }}
        >
          {d.abbr}
        </div>
        <div>
          <div className="eyebrow">
            {d.scope === "public" ? "PUBLIC DATASET" : "IMPORTED METADATA"} ·{" "}
            {d.year || (d.scope === "public" ? "年份待核实" : "自定义")}
          </div>
          <h2>{d.name}</h2>
          <p>{d.organization}</p>
        </div>
      </div>
      <p className="detail-description">{d.description}</p>
      <div className="detail-metrics">
        <div>
          <strong>
            {d.videoCount === null ? "待核实" : num(d.videoCount)}
          </strong>
          <span>
            数据集视频规模 / {d.videoUnit || "例"} · {d.domain || "腹腔镜"}
          </span>
        </div>
        {d.metrics.map((m) => (
          <div key={m.label}>
            <strong>
              {typeof m.value === "number" ? num(m.value) : m.value}
              <small>{m.unit}</small>
            </strong>
            <span>{m.label}</span>
          </div>
        ))}
      </div>
      <div className="tag-row">
        {d.capabilities.map((c) => (
          <span className={`tag ${c}`} key={c}>
            {labels[c]}
          </span>
        ))}
      </div>
      <div className="detail-columns">
        <section>
          <h3>标注粒度与访问</h3>
          <dl>
            <dt>手术类型</dt>
            <dd>{d.procedure}</dd>
            <dt>采样 / 时间精度</dt>
            <dd>{d.sampling}</dd>
            <dt>获取方式</dt>
            <dd>{d.access}</dd>
          </dl>
          <button
            className="primary"
            onClick={() => {
              onClose();
              onBrowse(d.id);
            }}
          >
            浏览标注内容 <ArrowRight size={16} />
          </button>
        </section>
        <section>
          <h3>标注词表</h3>
          {Object.entries(d.taxonomy).length ? (
            Object.entries(d.taxonomy).map(([kind, items]) => (
              <div key={kind} className="taxonomy">
                <span>{labels[kind as TaxonomyKind]}</span>
                <div>
                  {items?.map((item) => (
                    <code key={item} title={item}>
                      {translateLabel(item)}
                    </code>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="muted">
              完整词表以官方发布文件为准。当前目录不推测未核实的类别名称或数量。
            </p>
          )}
        </section>
      </div>
      <section className="notes">
        <h3>
          <Info size={16} /> 数据口径
        </h3>
        {d.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </section>
      <section className="sources">
        <h3>资料来源</h3>
        {d.sources.length ? (
          d.sources.map((s) => (
            <a href={s.url} target="_blank" rel="noreferrer" key={s.url}>
              {s.label}
              <ExternalLink size={14} />
            </a>
          ))
        ) : (
          <p className="muted">用户导入的标准 JSON 文件</p>
        )}
        {d.verifiedAt && (
          <small>
            资料核对日期 {d.verifiedAt} · 类别数、标注帧数、事件条数分别统计
          </small>
        )}
      </section>
    </Modal>
  );
}
export function Compare({
  datasets,
  onClose,
}: {
  datasets: Dataset[];
  onClose: () => void;
}) {
  const capabilities = taskKinds;
  return (
    <Modal title="数据集对比" onClose={onClose} wide>
      <p className="muted">
        按官方资料对比标注能力。类别数、帧数、事件条数使用各自单位。
      </p>
      <div className="table-scroll">
        <table className="compare-table">
          <thead>
            <tr>
              <th>对比项目</th>
              {datasets.map((d) => (
                <th key={d.id}>{d.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>视频规模</td>
              {datasets.map((d) => (
                <td key={d.id}>{videoScale(d)}</td>
              ))}
            </tr>
            <tr>
              <td>手术类型</td>
              {datasets.map((d) => (
                <td key={d.id}>{d.procedure}</td>
              ))}
            </tr>
            {capabilities.map((c) => (
              <tr key={c}>
                <td>{labels[c]}</td>
                {datasets.map((d) => (
                  <td key={d.id}>
                    {d.capabilities.includes(c) ? (
                      <span className="yes">
                        <Check size={15} /> 提供
                      </span>
                    ) : (
                      <span className="muted">未列出</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td>已核实标注量</td>
              {datasets.map((d) => (
                <td key={d.id}>
                  {d.metrics.map((m) => (
                    <div key={m.label}>
                      {m.label} · {m.value}
                      {m.unit}
                    </div>
                  ))}
                </td>
              ))}
            </tr>
            <tr>
              <td>标注粒度</td>
              {datasets.map((d) => (
                <td key={d.id}>{d.sampling}</td>
              ))}
            </tr>
            <tr>
              <td>访问方式</td>
              {datasets.map((d) => (
                <td key={d.id}>{d.access}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="info-note">
        <Info size={16} />
        同一能力的覆盖范围可能因子集而异，具体见数据集档案。部分数据集存在视频重叠。
      </p>
    </Modal>
  );
}
export function Catalog({
  data,
  overview,
  search,
  onSearch,
  onDetail,
  onBrowse,
  onImport,
  onCatalog,
}: {
  data: Data;
  overview: boolean;
  search: string;
  onSearch: (v: string) => void;
  onDetail: (d: Dataset) => void;
  onBrowse: (id?: string) => void;
  onImport: () => void;
  onCatalog: () => void;
}) {
  const [filter, setFilter] = useState("all");
  const [domain, setDomain] = useState("all");
  const [view, setView] = useState("grid");
  const [sort, setSort] = useState("recommended");
  const [selected, setSelected] = useState<string[]>([]);
  const [compare, setCompare] = useState(false);
  const publicDatasets = data.datasets.filter((d) => d.scope === "public");
  const datasets = data.datasets
    .filter(
      (d) =>
        (filter === "all" || d.capabilities.includes(filter as Capability)) &&
        (domain === "all" ||
          (domain === "SurgMotion"
            ? d.collection === "SurgMotion"
            : (d.domain || "腹腔镜") === domain)) &&
        (!search ||
          `${d.name} ${d.domain || "腹腔镜"} ${d.collection || ""} ${d.subtitle} ${d.procedure} ${d.description} ${Object.values(
            d.taxonomy,
          )
            .flat()
            .map((t) => t + " " + translateLabel(t))
            .join(" ")} ${d.capabilities.map((c) => labels[c]).join(" ")}`
            .toLowerCase()
            .includes(search.toLowerCase())),
    )
    .sort((a, b) =>
      sort === "videos"
        ? (b.videoCount ?? -1) - (a.videoCount ?? -1)
        : sort === "year"
          ? (b.year || 0) - (a.year || 0)
          : 0,
    );
  const visible =
    overview && !search && filter === "all"
      ? datasets.filter((d) => d.scope === "public").slice(0, 4)
      : datasets;
  const capabilityRows = (
    ["phase", "tool", "event", "action", "segmentation"] as Capability[]
  ).map(
    (k) =>
      [
        k,
        publicDatasets.filter((d) => d.capabilities.includes(k)).length,
      ] as const,
  );
  const toggle = (id: string) =>
    setSelected((s) =>
      s.includes(id)
        ? s.filter((x) => x !== id)
        : s.length < 3
          ? [...s, id]
          : s,
    );
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">THE LAPAROSCOPIC DATA LANDSCAPE</div>
          <h1>{overview ? "数据集总览" : "探索数据集"}</h1>
          <p>从数据规模到每一种手术标注，让公开数据更易理解。</p>
        </div>
        <button className="secondary" onClick={onImport}>
          <Plus size={16} /> 扩展数据源
        </button>
      </div>
      {overview && (
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span /> CONNECT DATA. UNDERSTAND SURGERY.
            </div>
            <h2>
              看见数据，
              <br />
              读懂手术的每一步。
            </h2>
            <p>
              探索公开腹腔镜数据集的标注全貌。
              <br />
              手术阶段、器械类型、关键事件，在这里清晰呈现。
            </p>
            <button
              onClick={() => onBrowse("cholec80")}
              className="hero-button"
            >
              探索标注内容 <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="art-center">
              <ScanLine size={30} />
            </div>
            <div className="art-node node-one">
              <Layers3 size={16} />
              <span>手术阶段</span>
              <i />
            </div>
            <div className="art-node node-two">
              <Waypoints size={16} />
              <span>关键事件</span>
              <i />
            </div>
            <div className="art-node node-three">
              <ScanLine size={16} />
              <span>器械类型</span>
              <i />
            </div>
            <div className="art-wave">
              {Array.from({ length: 33 }, (_, i) => (
                <span
                  key={i}
                  style={{ height: 12 + Math.sin(i * 0.8) * 15 + (i % 5) * 7 }}
                />
              ))}
            </div>
            <span className="art-caption">A CLEARER VIEW OF SURGICAL DATA</span>
          </div>
        </section>
      )}
      <div className="stats-grid">
        {[
          {
            label: "已收录数据集资料",
            value: publicDatasets.length,
            unit: "个",
            note: "发布资料 · 来源可追溯",
            icon: Database,
            color: "green",
          },
          {
            label: "支持手术阶段",
            value: publicDatasets.filter((d) =>
              d.capabilities.includes("phase"),
            ).length,
            unit: "个数据集",
            note: "阶段类别与时序工作流",
            icon: Layers3,
            color: "blue",
          },
          {
            label: "支持器械标注",
            value: publicDatasets.filter((d) => d.capabilities.includes("tool"))
              .length,
            unit: "个数据集",
            note: "存在性、三元组或空间标注",
            icon: ScanLine,
            color: "purple",
          },
          {
            label: "包含术中不良事件",
            value: publicDatasets.filter((d) =>
              d.capabilities.includes("event"),
            ).length,
            unit: "个数据集",
            note: "区别于手术动作与阶段",
            icon: Waypoints,
            color: "orange",
          },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-top">
              <span>{s.label}</span>
              <span className={`stat-icon ${s.color}`}>
                <s.icon size={17} />
              </span>
            </div>
            <div className="stat-number">
              {num(s.value)}
              <span>{s.unit}</span>
            </div>
            <p>{s.note}</p>
          </div>
        ))}
      </div>
      <div className={`catalog-layout ${overview ? "" : "full"}`}>
        <section className="catalog-main">
          <div className="section-heading">
            <div>
              <h2>
                {overview ? "精选公开数据集" : "数据集目录"}
                <span className="count-pill">
                  {overview && !search && filter === "all"
                    ? publicDatasets.length
                    : datasets.length}
                </span>
              </h2>
              <p>
                {overview
                  ? "从经典基准到细粒度手术理解"
                  : "按标注能力筛选，找到适合研究的数据"}
              </p>
            </div>
            <div className="view-toggle">
              <button
                aria-label="卡片视图"
                className={view === "grid" ? "active" : ""}
                onClick={() => setView("grid")}
              >
                <Grid2X2 size={16} />
              </button>
              <button
                aria-label="列表视图"
                className={view === "list" ? "active" : ""}
                onClick={() => setView("list")}
              >
                <List size={17} />
              </button>
            </div>
          </div>
          <div className="filter-bar">
            <div className="filter-tabs">
              {[["all", "全部"], ...taskKinds.map((k) => [k, labels[k]])].map(
                ([value, label]) => (
                  <button
                    key={value}
                    className={filter === value ? "selected" : ""}
                    onClick={() => setFilter(value)}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
            <label className="sort-label">
              <select
                aria-label="按视频领域筛选"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              >
                <option value="all">全部视频领域</option>
                <option value="SurgMotion">SurgMotion 新增</option>
                {[
                  ...new Set(data.datasets.map((d) => d.domain || "腹腔镜")),
                ].map((v) => (
                  <option value={v} key={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="sort-label">
              <SlidersHorizontal size={14} />
              <select
                aria-label="数据集排序"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="recommended">推荐排序</option>
                <option value="year">最新发布</option>
                <option value="videos">视频规模</option>
              </select>
            </label>
          </div>
          {search && (
            <div className="search-result">
              搜索 “{search}” · {datasets.length} 个结果
              <button onClick={() => onSearch("")}>
                <X size={14} />
                清除
              </button>
            </div>
          )}
          <div className={`dataset-grid ${view === "list" ? "list-view" : ""}`}>
            {visible.map((d) => (
              <article className="dataset-card" key={d.id}>
                <div className="dataset-card-top">
                  <div
                    className="dataset-symbol"
                    style={{ color: d.accent, background: d.accent + "12" }}
                  >
                    {d.abbr}
                  </div>
                  <span
                    className={`scope-badge ${d.scope === "public" ? "" : "local"}`}
                  >
                    <span />
                    {d.sourceStatus === "original_pending"
                      ? "原始发布待核实"
                      : d.scope === "public"
                        ? "公开数据集"
                        : "自定义资料"}
                  </span>
                  <button
                    className={`compare-check ${selected.includes(d.id) ? "checked" : ""}`}
                    aria-label={`${selected.includes(d.id) ? "取消对比" : "对比"} ${d.name}`}
                    aria-pressed={selected.includes(d.id)}
                    disabled={!selected.includes(d.id) && selected.length >= 3}
                    onClick={() => toggle(d.id)}
                  >
                    {selected.includes(d.id) ? (
                      <Check size={12} />
                    ) : (
                      <Plus size={12} />
                    )}
                  </button>
                </div>
                <button className="dataset-title" onClick={() => onDetail(d)}>
                  <h3>{d.name}</h3>
                  <ArrowUpRight size={17} />
                </button>
                <p className="dataset-subtitle">{d.subtitle}</p>
                <div className="dataset-meta">
                  <span>{d.procedure}</span>
                  <i />
                  {d.year || (d.scope === "public" ? "年份待核实" : "自定义")}
                  <i />
                  <strong>{videoScale(d)}</strong>
                  {d.videoCount !== null && "视频"} · {d.domain || "腹腔镜"}
                </div>
                <div className="tag-row">
                  {d.capabilities.slice(0, 4).map((c) => (
                    <span className={`tag ${c}`} key={c}>
                      {labels[c]}
                    </span>
                  ))}
                </div>
                <div className="card-footer">
                  <span>
                    {d.metrics
                      .slice(0, 2)
                      .map((m) => `${m.label} ${m.value}${m.unit}`)
                      .join(" · ") || d.organization}
                  </span>
                  <button
                    onClick={() => onDetail(d)}
                    aria-label={`查看 ${d.name} 详情`}
                  >
                    查看详情 <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!visible.length && (
            <div className="empty-state">
              <Database size={32} />
              <h3>没有匹配的数据集</h3>
              <p>尝试其他关键词，或更改标注能力筛选。</p>
              <button
                className="secondary"
                onClick={() => {
                  onSearch("");
                  setFilter("all");
                }}
              >
                重置筛选
              </button>
            </div>
          )}
          {overview && !search && filter === "all" && (
            <button className="browse-all" onClick={onCatalog}>
              查看全部 {publicDatasets.length} 个数据集资料{" "}
              <ArrowRight size={15} />
            </button>
          )}
          <div className="catalog-footnote">
            <Info size={14} />
            <span>
              视频数描述数据集规模，无需下载视频。类别数、标注帧数和事件条数采用独立口径。
            </span>
          </div>
        </section>
        {overview && (
          <aside className="overview-aside">
            <section className="panel event-panel">
              <div className="section-heading">
                <h2>标注能力分布</h2>
                <span className="subtle-badge">
                  {publicDatasets.length} 个数据集
                </span>
              </div>
              <p className="panel-intro">一个数据集可同时覆盖多种标注任务</p>
              {capabilityRows.map(([kind, n], i) => (
                <button
                  className="mini-bar capability-bar"
                  key={kind}
                  onClick={() => setFilter(kind)}
                >
                  <div>
                    <span>
                      <i
                        style={{
                          background: [
                            "#6e9a8c",
                            "#8c9fba",
                            "#c5aa7d",
                            "#b19bbd",
                            "#72a5aa",
                          ][i],
                        }}
                      />
                      {labels[kind]}
                    </span>
                    <strong>{n}</strong>
                  </div>
                  <div className="bar-track">
                    <span
                      style={{
                        width: `${(n / publicDatasets.length) * 100}%`,
                        background: [
                          "#6e9a8c",
                          "#8c9fba",
                          "#c5aa7d",
                          "#b19bbd",
                          "#72a5aa",
                        ][i],
                      }}
                    />
                  </div>
                </button>
              ))}
            </section>
            <section className="panel event-discovery">
              <span className="event-discovery-icon">
                <Waypoints size={19} />
              </span>
              <span className="eyebrow">FIND THE RIGHT LABELS</span>
              <h3>
                出血、施夹、缝合，
                <br />
                该看哪一种标注？
              </h3>
              <p>
                不良事件、器械动作与手术阶段有不同语义。查看词表与时间粒度，找到真正匹配的标注。
              </p>
              <button onClick={() => onBrowse("multibypass140")}>
                探索事件标注 <ArrowUpRight size={15} />
              </button>
            </section>
            <section className="extension-panel">
              <div>
                <span className="extension-icon">
                  <ShieldCheck size={18} />
                </span>
                <h3>有据可查，持续扩展</h3>
              </div>
              <p>
                官方来源、统计单位与版本说明。
                <br />
                轻量 JSON 接口，为新数据预留空间。
              </p>
              <button onClick={onImport}>
                查看扩展方式 <ArrowUpRight size={15} />
              </button>
            </section>
          </aside>
        )}
      </div>
      {selected.length > 0 && (
        <div className="compare-dock">
          <span>
            <GitCompareArrows size={18} />
            <strong>{selected.length}</strong> / 3 个数据集已选择
          </span>
          <button className="text-button" onClick={() => setSelected([])}>
            清空
          </button>
          <button
            className="primary"
            disabled={selected.length < 2}
            onClick={() => setCompare(true)}
          >
            开始对比 <ArrowRight size={15} />
          </button>
        </div>
      )}
      {compare && (
        <Compare
          datasets={data.datasets.filter((d) => selected.includes(d.id))}
          onClose={() => setCompare(false)}
        />
      )}
    </>
  );
}
