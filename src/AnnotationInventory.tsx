import { useState } from "react";
import { ArrowUpRight, Download, Info } from "lucide-react";
import type { AnnotationTask, Dataset } from "./types";
import { download, labels, num, taskKinds, temporalTaskKinds } from "./types";
const quantityText = (task: AnnotationTask) =>
  task.volume
    .map(
      (v) =>
        `${v.label}：${v.value === null ? "待核实" : typeof v.value === "number" ? num(v.value) : v.value}${v.value === null ? "" : " " + v.unit}`,
    )
    .join("；");
export function TemporalOverview({
  datasets,
  onBrowse,
}: {
  datasets: Dataset[];
  onBrowse: (id: string) => void;
}) {
  return (
    <section className="panel temporal-overview">
      <div className="section-heading">
        <div>
          <h2>视频阶段与时间相关标注总览</h2>
          <p>
            覆盖全部数据集的帧标签、时间事件与跨帧轨迹；空间标注数量见下方统计表。
          </p>
        </div>
      </div>
      <div className="table-scroll">
        <table className="temporal-table">
          <thead>
            <tr>
              <th>数据集</th>
              {temporalTaskKinds.map((k) => (
                <th key={k}>{labels[k]}</th>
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
                    {d.name}
                    <ArrowUpRight size={14} />
                  </button>
                </td>
                {temporalTaskKinds.map((k) => {
                  const t = d.annotationTasks?.find((t) => t.kind === k);
                  return (
                    <td key={k}>
                      {t?.status === "provided" ? (
                        <>
                          <strong>
                            {t.classes === null
                              ? t.classDescription || "已提供 · 类别待核实"
                              : `${t.classes} ${k === "motion" ? "类运动" : "类"}`}
                          </strong>
                          <small>{t.sampling}</small>
                        </>
                      ) : (
                        <span className="audit-unknown">官方未列出</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="inventory-footnote">
        <Info size={15} />
        表格可左右滑动。“官方未列出”指所核对发布没有列出此任务；“待核实”指已提供但计数或编码尚未确认，均不当作零。
      </p>
    </section>
  );
}
export default function AnnotationInventory({
  datasets,
  onBrowse,
}: {
  datasets: Dataset[];
  onBrowse?: (id: string) => void;
}) {
  const [datasetId, setDatasetId] = useState("all");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("provided");
  const [search, setSearch] = useState("");
  const rows = datasets
    .flatMap((dataset) =>
      (dataset.annotationTasks || []).map((task) => ({ dataset, task })),
    )
    .filter(
      ({ dataset, task }) =>
        (datasetId === "all" || dataset.id === datasetId) &&
        (kind === "all" || task.kind === kind) &&
        (status === "all" || task.status === status) &&
        `${dataset.name} ${dataset.domain || "腹腔镜"} ${dataset.collection || ""} ${labels[task.kind]} ${task.coverage} ${task.temporal} ${task.note}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    );
  const provided = datasets.reduce(
    (n, d) =>
      n +
      (d.annotationTasks?.filter((t) => t.status === "provided").length || 0),
    0,
  );
  function exportCsv() {
    const cell = (v: unknown) =>
      '"' + String(v ?? "").replaceAll('"', '""') + '"';
    const result = [
      [
        "数据集",
        "标注任务",
        "官方提供状态",
        "类别数",
        "标注量与单位",
        "覆盖范围",
        "采样频率",
        "时间结构",
        "统计说明",
        "官方来源",
        "核对日期",
      ],
      ...rows.map(({ dataset: d, task: t }) => [
        d.name,
        labels[t.kind],
        t.status === "provided" ? "已提供" : "官方未列出",
        t.status === "provided"
          ? (t.classes ?? t.classDescription ?? "待核实")
          : "不适用",
        quantityText(t),
        t.coverage,
        t.sampling,
        t.temporal,
        t.note,
        t.source,
        d.verifiedAt,
      ]),
    ];
    download(
      "lap-atlas-annotation-statistics.csv",
      "\uFEFF" + result.map((row) => row.map(cell).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }
  return (
    <section className="panel annotation-inventory">
      <div className="section-heading">
        <div>
          <h2>全部标注任务与数量</h2>
          <p>
            {datasets.length} 个数据集 · {provided} 项已提供任务 ·
            标注量保留原始单位
          </p>
        </div>
        <button className="secondary" onClick={exportCsv}>
          <Download size={15} />
          导出当前统计 CSV
        </button>
      </div>
      <div className="inventory-filters">
        {datasets.length > 1 && (
          <label>
            数据集
            <select
              aria-label="统计数据集"
              value={datasetId}
              onChange={(e) => setDatasetId(e.target.value)}
            >
              <option value="all">全部数据集</option>
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          标注任务
          <select
            aria-label="统计标注任务"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="all">全部任务</option>
            {taskKinds.map((k) => (
              <option key={k} value={k}>
                {labels[k]}
              </option>
            ))}
          </select>
        </label>
        <label>
          提供状态
          <select
            aria-label="统计提供状态"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="provided">已提供</option>
            <option value="not_listed">官方未列出</option>
            <option value="all">全部核对项目</option>
          </select>
        </label>
        <label className="inventory-search">
          内容检索
          <input
            aria-label="搜索标注统计"
            placeholder="如出血、缝合、片段…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      {datasets.every((d) => !d.annotationTasks) ? (
        <p className="muted">
          自定义数据集的已导入数量见右侧规模与时间记录；当前没有官方统计审计资料。
        </p>
      ) : (
        <>
          <div className="inventory-result-count" role="status">
            当前 {rows.length} 项 · CSV 导出遵循当前筛选
          </div>
          <div className="table-scroll">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>数据集 / 任务</th>
                  <th>状态 / 类别</th>
                  <th>标注量</th>
                  <th>覆盖与时间粒度</th>
                  <th>统计说明与来源</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ dataset: d, task: t }) => (
                  <tr key={d.id + ":" + t.kind}>
                    <td>
                      {onBrowse ? (
                        <button
                          className="matrix-name"
                          onClick={() => onBrowse(d.id)}
                        >
                          {d.name}
                          <ArrowUpRight size={13} />
                        </button>
                      ) : (
                        <strong>{d.name}</strong>
                      )}
                      <span className={`tag ${t.kind}`}>{labels[t.kind]}</span>
                      <small>{d.domain || "腹腔镜"}</small>
                    </td>
                    <td>
                      <span
                        className={
                          t.status === "provided"
                            ? "audit-provided"
                            : "audit-unknown"
                        }
                      >
                        {t.status === "provided" ? "已提供" : "官方未列出"}
                      </span>
                      <strong>
                        {t.status === "provided"
                          ? t.classes === null
                            ? t.classDescription || "类别数待核实"
                            : `${t.classes} ${t.kind === "cvs" ? "项标准" : t.kind === "tracking" ? "种轨迹定义" : "类"}`
                          : "不适用"}
                      </strong>
                    </td>
                    <td>
                      {t.volume.length
                        ? t.volume.map((v, i) => (
                            <div className="inventory-volume" key={i}>
                              <small>{v.label}</small>
                              <strong>
                                {v.value === null
                                  ? "待核实"
                                  : typeof v.value === "number"
                                    ? num(v.value)
                                    : v.value}{" "}
                                {v.value !== null && <small>{v.unit}</small>}
                              </strong>
                            </div>
                          ))
                        : "不适用"}
                    </td>
                    <td>
                      <strong>{t.coverage}</strong>
                      <small>{t.sampling}</small>
                      <small>{t.temporal}</small>
                    </td>
                    <td>
                      <p>{t.note}</p>
                      <a
                        className="inline-link"
                        href={t.source}
                        target="_blank"
                        rel="noreferrer"
                      >
                        官方来源 <ArrowUpRight size={13} />
                      </a>
                      <small>核对 {d.verifiedAt}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!rows.length && <p className="muted">没有符合当前筛选的项目。</p>}
        </>
      )}
      <p className="inventory-footnote">
        <Info size={15} />
        <span>
          类别数、采样帧、阳性帧、事件段数、器械实例与时间长度分别统计；未核实数量不填零。当前为官方资料统计，逐条病例时间记录仍以接入的轻量标注文件为准。
        </span>
      </p>
    </section>
  );
}
