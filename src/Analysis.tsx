import { useState } from "react";
import {
  BarChart3,
  Layers3,
  Waypoints,
  Database,
  Info,
  ArrowUpRight,
  Download,
  Check,
  Minus,
} from "lucide-react";
import type { Capability, Data, Dataset } from "./types";
import {
  colors,
  labels,
  num,
  download,
  taskKinds,
  temporalTaskKinds,
  videoScale,
} from "./types";
import AnnotationInventory, { TemporalOverview } from "./AnnotationInventory";
export default function Analysis({
  data,
  onBrowse,
  onDetail,
}: {
  data: Data;
  onBrowse: (id: string) => void;
  onDetail: (d: Dataset) => void;
}) {
  const [filter, setFilter] = useState("all");
  const [quantity, setQuantity] = useState("videos");
  const publicData = data.datasets.filter((d) => d.scope === "public");
  const capabilities = taskKinds;
  const datasets = publicData.filter(
    (d) => filter === "all" || d.capabilities.includes(filter as Capability),
  );
  const value = (d: Dataset) =>
    quantity === "videos"
      ? d.videoCount
      : d.annotationTasks?.find(
          (t) => t.kind === quantity && t.status === "provided",
        )?.classes;
  const quantitative = datasets
    .map((d) => ({ dataset: d, value: value(d) }))
    .filter((r) => typeof r.value === "number")
    .sort((a, b) => (b.value as number) - (a.value as number));
  const max = Math.max(1, ...quantitative.map((r) => r.value as number));
  const procedureCount = new Set(publicData.map((d) => d.procedure)).size;
  function exportSummary() {
    download(
      "lap-atlas-public-catalog.json",
      JSON.stringify(
        {
          schemaVersion: "1.0",
          description:
            "公开手术与内镜视频数据集资料；数量单位分别保留，视频规模不可相加为独立病例。",
          datasets,
        },
        null,
        2,
      ),
    );
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">COMPARE COVERAGE. UNDERSTAND SCALE.</div>
          <h1>标注全景</h1>
          <p>横向对比公开数据集的标注能力、规模与粒度。</p>
        </div>
        <button className="secondary" onClick={exportSummary}>
          <Download size={15} /> 导出目录资料
        </button>
      </div>
      <div className="stats-grid">
        {[
          {
            label: "数据集资料",
            n: publicData.length,
            unit: "个",
            icon: Database,
            note: "含待核实原始发布的基准条目",
          },
          {
            label: "手术类型",
            n: procedureCount,
            unit: "种",
            icon: Layers3,
            note: "按目录所列手术 / 检查类型去重",
          },
          {
            label: "标注任务",
            n: capabilities.filter((c) =>
              publicData.some((d) => d.capabilities.includes(c)),
            ).length,
            unit: "种",
            icon: BarChart3,
            note: "时间、空间与语义标注",
          },
          {
            label: "帧 / 时间标注数据集",
            n: publicData.filter((d) =>
              d.annotationTasks?.some(
                (t) =>
                  t.status === "provided" && temporalTaskKinds.includes(t.kind),
              ),
            ).length,
            unit: "个",
            icon: Waypoints,
            note: "含帧级器械、CVS 与跨帧状态",
          },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-top">
              {s.label}
              <span className="stat-icon green">
                <s.icon size={17} />
              </span>
            </div>
            <div className="stat-number">
              {num(s.n)}
              <span>{s.unit}</span>
            </div>
            <p>{s.note}</p>
          </div>
        ))}
      </div>
      <TemporalOverview datasets={publicData} onBrowse={onBrowse} />
      <AnnotationInventory datasets={datasets} onBrowse={onBrowse} />
      <section className="panel capability-matrix">
        <div className="section-heading">
          <div>
            <h2>数据集 × 标注能力</h2>
            <p>选择任务可筛选数据集；点击数据集名称查看词表与标注内容。</p>
          </div>
          <select
            aria-label="按标注任务筛选"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">全部任务</option>
            {capabilities.map((c) => (
              <option value={c} key={c}>
                {labels[c]}
              </option>
            ))}
          </select>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>公开数据集</th>
                <th>视频规模</th>
                {capabilities.map((c) => (
                  <th key={c}>{labels[c]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {datasets.map((d) => (
                <tr key={d.id}>
                  <td>
                    <button
                      className="matrix-name"
                      onClick={() => onBrowse(d.id)}
                    >
                      <span style={{ background: d.accent }} />
                      {d.name}
                      <ArrowUpRight size={12} />
                    </button>
                    <small>{d.procedure}</small>
                  </td>
                  <td>{videoScale(d)}</td>
                  {capabilities.map((c) => (
                    <td key={c} className="matrix-cell">
                      {d.capabilities.includes(c) ? (
                        <span
                          className={`matrix-check ${c}`}
                          title={`提供${labels[c]}`}
                        >
                          <Check size={15} />
                          <span className="visually-hidden">提供</span>
                        </span>
                      ) : (
                        <span className="matrix-none" title="官方资料未列出">
                          <Minus size={12} />
                          <span className="visually-hidden">未列出</span>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="matrix-legend">
          <span>
            <Check size={13} />
            官方资料提供
          </span>
          <span>
            <Minus size={13} />
            未在本目录来源中列出
          </span>
          <span>标注覆盖可能因子集而异</span>
        </div>
      </section>
      <div className="analysis-grid">
        <section className="panel distribution-panel">
          <div className="section-heading">
            <div>
              <h2>
                {quantity === "videos"
                  ? "数据集视频规模"
                  : "已核实的标注类别数"}
              </h2>
              <p>
                {quantity === "videos"
                  ? "每个数据集分别展示，不跨数据集求和"
                  : "仅纳入官方资料已核实的类别数；缺失不视为零"}
              </p>
            </div>
            <select
              aria-label="选择规模统计口径"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            >
              <option value="videos">视频规模 / 各自单位</option>
              {taskKinds.map((k) => (
                <option value={k} key={k}>
                  {labels[k]} / 类
                </option>
              ))}
            </select>
          </div>
          <div className="distribution-scroll">
            {quantitative.map(({ dataset: d, value: n }, i) => (
              <button
                className="horizontal-bar chart-button"
                key={d.id}
                onClick={() => onDetail(d)}
              >
                <span>{d.name}</span>
                <div>
                  <i
                    style={{
                      width: `${((n as number) / max) * 100}%`,
                      background: colors[i % colors.length],
                    }}
                  />
                </div>
                <strong>
                  {n}
                  {quantity === "videos" ? ` ${d.videoUnit || "例"}` : ""}
                </strong>
              </button>
            ))}
            {!quantitative.length && (
              <div className="empty-state small">
                <p>当前筛选暂无已核实的此项数量。</p>
              </div>
            )}
          </div>
        </section>
        <section className="panel quantity-highlights">
          <div className="section-heading">
            <div>
              <h2>相同的“量”，不同的单位</h2>
              <p>以 AutoLaparo 官方统计为例</p>
            </div>
          </div>
          <div className="quantity-example">
            <span>
              手术阶段词表
              <strong>
                7<small>类</small>
              </strong>
            </span>
            <span>
              器械类型词表
              <strong>
                4<small>类</small>
              </strong>
            </span>
            <span>
              分割抽样图像
              <strong>
                1,800<small>帧</small>
              </strong>
            </span>
            <span>
              分割区域标注
              <strong>
                5,936<small>个</small>
              </strong>
            </span>
          </div>
          <p className="info-note">
            <Info size={15} />
            <span>
              一帧可包含多个标注区域。类别数、图像数和标注实例数表达不同含义。
            </span>
          </p>
          <button
            className="inline-link"
            onClick={() => onBrowse("autolaparo")}
          >
            查看 AutoLaparo 标注说明 <ArrowUpRight size={14} />
          </button>
        </section>
      </div>
      <div className="catalog-footnote">
        <Info size={14} />
        <span>
          Cholec80、CholecT50 与 M2CAI
          等存在视频重叠。这里展示各数据集自身规模，不推算独立病例总量。
        </span>
      </div>
    </>
  );
}
