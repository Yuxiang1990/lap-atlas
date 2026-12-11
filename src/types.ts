export type Kind = "phase" | "tool" | "event" | "action" | "review";
export type Capability =
  | Kind
  | "step"
  | "tracking"
  | "segmentation"
  | "box"
  | "cvs"
  | "scene"
  | "motion"
  | "operator"
  | "activity"
  | "diagnosis"
  | "gaze"
  | "procedure";
export type TaxonomyKind = Capability | "verb" | "target" | "auxiliary";
export interface Annotation {
  id: string;
  kind: Kind;
  label: string;
  start: number;
  end: number | null;
  source: string;
  description: string;
}
export interface Sequence {
  id: string;
  datasetId: string;
  title: string;
  duration: number;
  precision: string;
  annotations: Annotation[];
}
export interface AnnotationTask {
  kind: Capability;
  status: "provided" | "not_listed";
  classes: number | null;
  classDescription?: string;
  coverage: string;
  sampling: string;
  temporal: string;
  volume: { label: string; value: number | string | null; unit: string }[];
  note: string;
  source: string;
}
export const taskKinds: Capability[] = [
  "phase",
  "step",
  "action",
  "event",
  "tool",
  "tracking",
  "scene",
  "motion",
  "operator",
  "segmentation",
  "box",
  "cvs",
  "activity",
  "diagnosis",
  "gaze",
  "procedure",
];
export const temporalTaskKinds: Capability[] = [
  "phase",
  "step",
  "action",
  "event",
  "tool",
  "tracking",
  "scene",
  "motion",
  "operator",
  "cvs",
  "activity",
  "diagnosis",
  "gaze",
];
export interface Dataset {
  id: string;
  name: string;
  subtitle: string;
  year: number | null;
  procedure: string;
  organization: string;
  scope: "public" | "imported";
  videoCount: number | null;
  videoUnit?: string;
  domain?: string;
  collection?: string;
  sourceStatus?: "original_pending";
  description: string;
  capabilities: Capability[];
  metrics: { label: string; value: string | number; unit: string }[];
  taxonomy: Partial<Record<TaxonomyKind, string[]>>;
  annotationTasks?: AnnotationTask[];
  taxonomyNotes?: Partial<Record<TaxonomyKind, string>>;
  sampling: string;
  access: string;
  notes: string[];
  sources: { label: string; url: string }[];
  verifiedAt: string | null;
  accent: string;
  abbr: string;
}
export interface Data {
  schemaVersion: string;
  datasets: Dataset[];
  sequences: Sequence[];
}
export const labels: Record<TaxonomyKind, string> = {
  activity: "动作识别",
  diagnosis: "诊断分类",
  gaze: "眼动注视",
  procedure: "术式分类",
  auxiliary: "辅助编码",
  scene: "场景状态",
  motion: "镜头运动",
  operator: "操作者",
  verb: "动作分量",
  target: "目标分量",
  phase: "手术阶段",
  tool: "器械类型",
  event: "事件标注",
  action: "动作三元组",
  review: "复盘点",
  step: "手术步骤",
  tracking: "器械追踪",
  segmentation: "场景分割",
  box: "目标检测",
  cvs: "CVS 评估",
};
export const colors = [
  "#599e85",
  "#889dc0",
  "#c69c66",
  "#9c86b6",
  "#63a6b2",
  "#bf8592",
  "#9ca85e",
  "#b89276",
  "#6e9d9b",
  "#8b8eba",
];
export const eventColor = (label: string) =>
  /出血|bleed/i.test(label)
    ? "#d37978"
    : /夹|clip/i.test(label)
      ? "#619cbe"
      : /缝|吻|sutur/i.test(label)
        ? "#9b80b6"
        : /凝|coagul/i.test(label)
          ? "#c49b58"
          : "#5a9c8b";
export const fmt = (seconds: number) => {
  const n = Math.max(0, Math.floor(seconds));
  return [Math.floor(n / 3600), Math.floor((n % 3600) / 60), n % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
};
export const num = (n: number) => n.toLocaleString("zh-CN");
export const videoScale = (d: Dataset) =>
  d.videoCount === null
    ? "规模待核实"
    : `${num(d.videoCount)} ${d.videoUnit || "例"}`;
export const count = (sequences: Sequence[], kind: Kind) =>
  sequences.reduce(
    (n, v) => n + v.annotations.filter((a) => a.kind === kind).length,
    0,
  );
export const sourceLabel = (source: string) =>
  ({ imported: "文件导入" })[source] || source;
export function download(
  name: string,
  text: string,
  type = "application/json",
) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportSequence(video: Sequence, dataset: Dataset) {
  download(
    `${dataset.id}-${video.id.replaceAll(":", "-")}.json`,
    JSON.stringify(
      {
        schemaVersion: "1.0",
        dataset: {
          id: `${dataset.id.slice(0, 50)}-export`,
          name: dataset.name + " · 导出",
          procedure: dataset.procedure,
          description: dataset.description,
        },
        sequences: [
          {
            id: video.id.replaceAll(":", "-"),
            title: video.title,
            duration: video.duration,
            precision: video.precision,
            annotations: video.annotations,
          },
        ],
      },
      null,
      2,
    ),
  );
}
export async function apiPost(path: string, data: unknown) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "请求失败");
  return result;
}
