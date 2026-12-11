import { useRef, useState } from "react";
import {
  Upload,
  FileJson,
  Check,
  ArrowRight,
  Download,
  Plug,
  ShieldCheck,
  Code2,
  ExternalLink,
  FolderOpen,
  X,
} from "lucide-react";
import { apiPost, download } from "./types";
const template = {
  schemaVersion: "1.0",
  dataset: {
    id: "my-laparoscopy",
    name: "我的腹腔镜数据集（格式示例）",
    procedure: "自定义手术",
    description: "格式示例：请替换为真实标注记录。",
  },
  sequences: [
    {
      id: "record-001",
      title: "格式示例 · 非真实数据",
      duration: 120,
      precision: "1 秒",
      annotations: [
        {
          kind: "phase",
          label: "示例阶段",
          start: 0,
          end: 60,
          description: "此记录仅说明文件格式",
        },
        { kind: "tool", label: "示例器械", start: 10, end: 40 },
        { kind: "event", label: "示例事件", start: 35, end: null },
      ],
    },
  ],
};
export default function ImportData({
  onRefresh,
  notify,
  onWorkspace,
}: {
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onWorkspace: (id: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [payload, setPayload] = useState<unknown>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(false);
  const [importedId, setImportedId] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  async function choose(f: File) {
    setError("");
    setResult(false);
    setPayload(null);
    setFile(f);
    if (f.size > 20 * 1024 * 1024) {
      setError("文件超过 20 MB，请拆分后导入。");
      return;
    }
    try {
      const parsed = JSON.parse(await f.text());
      if (
        parsed.schemaVersion !== "1.0" ||
        !parsed.dataset ||
        typeof parsed.dataset.name !== "string" ||
        !Array.isArray(parsed.sequences) ||
        !parsed.sequences.length ||
        parsed.sequences.some(
          (s: unknown) =>
            !s ||
            typeof s !== "object" ||
            !Array.isArray((s as { annotations: unknown }).annotations),
        )
      )
        throw new Error(
          "请使用 schemaVersion 为 1.0 的标准格式，可先下载模板。",
        );
      setPayload(parsed);
    } catch (e) {
      setError(
        e instanceof SyntaxError
          ? "JSON 格式无效，请检查逗号、引号和括号。"
          : (e as Error).message,
      );
    }
  }
  async function submit() {
    if (!payload) return;
    setBusy(true);
    setError("");
    try {
      const response = await apiPost("/api/import", payload);
      setImportedId(response.datasetId);
      await onRefresh();
      setResult(true);
      notify("数据集已导入并保存");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const preview = payload as typeof template | null;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">AN OPEN, EXTENSIBLE WORKSPACE</div>
          <h1>数据接入</h1>
          <p>同一种时间语言，连接更多公开标注。</p>
        </div>
        <button
          className="secondary"
          onClick={() =>
            download(
              "lap-atlas-template.json",
              JSON.stringify(template, null, 2),
            )
          }
        >
          <Download size={16} /> 下载 JSON 模板
        </button>
      </div>
      <div className="import-banner">
        <div className="import-banner-icon">
          <Plug size={27} />
        </div>
        <div>
          <h2>让你的数据，成为图谱的一部分。</h2>
          <p>
            接入阶段区间、器械出现与时间点事件，通过轻量记录浏览多轨时间轴。
          </p>
        </div>
        <span className="version-badge">SCHEMA V1.0</span>
      </div>
      <div className="import-grid">
        <section className="panel import-panel">
          <div className="step-heading">
            <span>01</span>
            <div>
              <h2>导入标准标注文件</h2>
              <p>JSON 格式 · 最大 20 MB · 自动校验时间范围</p>
            </div>
          </div>
          <div
            className={`drop-zone ${drag ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              if (e.dataTransfer.files[0]) choose(e.dataTransfer.files[0]);
            }}
          >
            <span className="upload-icon">
              <Upload size={27} />
            </span>
            <h3>将标注文件拖到这里</h3>
            <p>或选择本机的 .json 文件</p>
            <button className="primary" onClick={() => input.current?.click()}>
              <FolderOpen size={16} /> 选择标注文件
            </button>
            <input
              ref={input}
              type="file"
              className="visually-hidden"
              accept=".json,application/json"
              aria-label="选择标注 JSON 文件"
              onChange={(e) => {
                if (e.target.files?.[0]) choose(e.target.files[0]);
                e.target.value = "";
              }}
            />
            <small>
              填写已有数据集 id（如 cholec80），可向其追加新的标注序列
            </small>
          </div>
          {file && (
            <div className="file-preview">
              <FileJson size={23} />
              <div>
                <strong>{file.name}</strong>
                <small>
                  {(file.size / 1024).toFixed(1)} KB
                  {preview && ` · ${preview.sequences.length} 段标注序列`}
                </small>
              </div>
              <button
                aria-label="移除待导入文件"
                className="icon-button"
                onClick={() => {
                  setFile(null);
                  setPayload(null);
                  setError("");
                  setResult(false);
                }}
              >
                <X size={17} />
              </button>
            </div>
          )}
          {preview && !result && (
            <div className="import-preview">
              <h3>{preview.dataset.name}</h3>
              <p>
                {preview.sequences.length} 段标注序列 ·{" "}
                {preview.sequences.reduce(
                  (n, v) =>
                    n +
                    (Array.isArray(v.annotations) ? v.annotations.length : 0),
                  0,
                )}{" "}
                条 / 段标注
              </p>
              <button className="primary" onClick={submit} disabled={busy}>
                {busy ? "校验并导入中…" : "校验并导入数据集"}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {result && (
            <div className="import-success">
              <Check size={22} />
              <div>
                <strong>数据集已成功接入</strong>
                <p>标注已保存到本地，统计已更新。</p>
              </div>
              <button
                className="primary"
                onClick={() => onWorkspace(importedId)}
              >
                浏览标注 <ArrowRight size={15} />
              </button>
            </div>
          )}
        </section>
        <section className="panel schema-panel">
          <div className="step-heading">
            <span>02</span>
            <div>
              <h2>统一数据结构</h2>
              <p>清晰的数据协议，便于持续扩展</p>
            </div>
          </div>
          <pre>{`{
  "schemaVersion": "1.0",
  "dataset": {
    "id": "your-dataset",
    "name": "数据集名称"
  },
  "sequences": [{
    "id": "record-001",
    "duration": 120,
    "annotations": [{
      "kind": "event",
      "label": "出血",
      "start": 35,
      "end": null
    }]
  }]
}`}</pre>
          <div className="schema-key">
            <code>phase</code>
            <span>阶段区间 · 需要起止时间</span>
            <code>tool</code>
            <span>器械区间或出现时间点</span>
            <code>event</code>
            <span>出血、施夹、凝血、缝合等事件</span>
            <code>action</code>
            <span>动作或器械—动作—目标三元组</span>
            <code>review</code>
            <span>关键复盘点与观察记录</span>
          </div>
        </section>
      </div>
      <div className="integration-cards">
        <section className="panel">
          <Code2 size={23} />
          <h3>现有数据，轻松转换</h3>
          <p>
            内置 Cholec80
            阶段与器械标注转换器。将官方帧索引换算为秒，保留器械标注的采样粒度。
          </p>
          <code>python3 adapters/cholec80.py --help</code>
        </section>
        <section className="panel">
          <ShieldCheck size={23} />
          <h3>文件持久化，原始数据独立</h3>
          <p>
            导入的轻量标注保存在
            storage/。文件独立保存；本网站不读取现有的视频或采集目录。
          </p>
          <span className="tag tool">轻量资料 · 无视频依赖</span>
        </section>
        <section className="panel">
          <Plug size={23} />
          <h3>面向新的标注任务</h3>
          <p>
            目录、数据适配器和可视化视图独立组织。可逐步扩展检测框、分割掩膜与器械追踪视图。
          </p>
          <a
            className="inline-link"
            href="/api/data"
            target="_blank"
            rel="noreferrer"
          >
            查看统一数据接口 <ExternalLink size={14} />
          </a>
        </section>
      </div>
    </>
  );
}
