import { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  Database,
  ListTree,
  ChartNoAxesCombined,
  Plug,
  Search,
  ArrowUpRight,
  ChevronRight,
  BookOpen,
  CircleHelp,
  Menu,
  X,
  Check,
  RefreshCw,
  ArrowDownToLine,
} from "lucide-react";
import type { Data, Dataset } from "./types";
import { Catalog, DatasetDetails } from "./Catalog";
import Workspace from "./Workspace";
import Analysis from "./Analysis";
import ImportData from "./Import";
import { Modal } from "./Modal";
type Page = "overview" | "catalog" | "workspace" | "analysis" | "import";
const nav = [
  { id: "overview", title: "数据集总览", icon: LayoutDashboard },
  { id: "catalog", title: "数据集目录", icon: Database },
  { id: "workspace", title: "标注浏览器", icon: ListTree },
  { id: "analysis", title: "标注全景", icon: ChartNoAxesCombined },
  { id: "import", title: "数据接入", icon: Plug },
] as const;
export default function App() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState<Page>(() => {
    const value = location.hash.slice(1);
    return nav.some((n) => n.id === value) ? (value as Page) : "overview";
  });
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<Dataset | null>(null);
  const [video, setVideo] = useState<string>();
  const [toast, setToast] = useState("");
  const [help, setHelp] = useState(false);
  const [mobile, setMobile] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/data");
      if (!res.ok) throw new Error("数据接口暂时不可用");
      const result = await res.json();
      setData(result);
      setError("");
    } catch (e) {
      setError((e as Error).message);
      throw e;
    }
  }, []);
  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);
  useEffect(() => {
    const fn = () => {
      const value = location.hash.slice(1);
      if (nav.some((n) => n.id === value)) setPage(value as Page);
    };
    window.addEventListener("hashchange", fn);
    return () => window.removeEventListener("hashchange", fn);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  function notify(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 4500);
  }
  function go(next: Page) {
    setPage(next);
    location.hash = next;
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function workspace(id?: string) {
    setVideo(id);
    go("workspace");
  }
  const title = nav.find((n) => n.id === page)?.title;
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="sidebar-scrim"
          aria-label="关闭导航"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <a className="brand" href="#overview" onClick={() => go("overview")}>
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
          <span>
            Lap<span className="brand-light">Atlas</span>
            <small>腹腔镜数据图谱</small>
          </span>
        </a>
        <div className="workspace-label">
          RESEARCH WORKSPACE<span>LOCAL</span>
        </div>
        <nav aria-label="主导航">
          {nav.map((n) => (
            <button
              key={n.id}
              className={page === n.id ? "active" : ""}
              aria-current={page === n.id ? "page" : undefined}
              onClick={() => go(n.id)}
            >
              <n.icon size={18} />
              <span>{n.title}</span>
              {n.id === "catalog" && data && (
                <small>{data.datasets.length}</small>
              )}
              {page === n.id && <i />}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="sidebar-section-label">资源与支持</div>
        <button className="sidebar-resource" onClick={() => setHelp(true)}>
          <BookOpen size={17} /> 数据说明 <ArrowUpRight size={14} />
        </button>
        <button className="sidebar-resource" onClick={() => go("import")}>
          <ArrowDownToLine size={17} /> 接入指南 <ArrowUpRight size={14} />
        </button>
        <div className="sidebar-bottom">
          <div className="local-status-card">
            <span className="status-icon">
              <Database size={17} />
            </span>
            <div>
              <strong>本地研究空间</strong>
              <p>
                <span /> {data ? "数据服务已连接" : "正在连接数据服务"}
              </p>
            </div>
          </div>
          <button className="profile" onClick={() => setHelp(true)}>
            <span className="avatar">研</span>
            <span>
              <strong>手术数据研究</strong>
              <small>LapAtlas Workspace</small>
            </span>
            <CircleHelp size={17} />
          </button>
        </div>
        <span className="sidebar-version">
          LAPATLAS <i /> VERSION 1.0
        </span>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobile(true)}
              aria-label="打开导航"
            >
              <Menu size={20} />
            </button>
            <span>研究工作区</span>
            <ChevronRight size={13} />
            <strong>{title}</strong>
          </div>
          <div className="topbar-right">
            <label className="global-search">
              <Search size={16} />
              <input
                ref={searchRef}
                placeholder="搜索数据集、标注能力…"
                aria-label="搜索数据集"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (page !== "catalog" && page !== "overview") go("catalog");
                }}
              />
              <kbd>⌘ K</kbd>
              {search && (
                <button aria-label="清除搜索" onClick={() => setSearch("")}>
                  <X size={13} />
                </button>
              )}
            </label>
            <span className="local-mode">
              <span />
              本地模式
            </span>
            <button
              className="icon-button"
              onClick={() => setHelp(true)}
              aria-label="使用帮助"
            >
              <CircleHelp size={18} />
            </button>
            <span className="top-avatar">研</span>
          </div>
        </header>
        <main id="main-content">
          {!data ? (
            <div className="connection-state">
              <Database size={40} />
              <h1>{error ? "无法连接本地服务" : "正在加载手术数据图谱"}</h1>
              <p>
                {error
                  ? "请在 lap-atlas 目录运行 python3 server.py，然后重试。"
                  : "读取公开数据集资料…"}
              </p>
              {error && (
                <button
                  className="primary"
                  onClick={() => refresh().catch(() => {})}
                >
                  <RefreshCw size={16} />
                  重新连接
                </button>
              )}
            </div>
          ) : (
            <>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              {page === "overview" || page === "catalog" ? (
                <Catalog
                  data={data}
                  overview={page === "overview"}
                  search={search}
                  onSearch={setSearch}
                  onDetail={setDetail}
                  onBrowse={workspace}
                  onImport={() => go("import")}
                  onCatalog={() => go("catalog")}
                />
              ) : page === "workspace" ? (
                <Workspace
                  data={data}
                  initialDataset={video}
                  onImport={() => go("import")}
                />
              ) : page === "analysis" ? (
                <Analysis
                  data={data}
                  onBrowse={workspace}
                  onDetail={setDetail}
                />
              ) : (
                <ImportData
                  onRefresh={refresh}
                  notify={notify}
                  onWorkspace={workspace}
                />
              )}
            </>
          )}
        </main>
        <footer className="app-footer">
          <span>
            LapAtlas <i /> 让手术数据更易理解
          </span>
          <span>为探索而构建 · 可持续扩展</span>
        </footer>
      </div>
      {detail && data && (
        <DatasetDetails
          dataset={detail}
          onClose={() => setDetail(null)}
          onBrowse={workspace}
        />
      )}{" "}
      {help && (
        <Modal title="关于 LapAtlas" onClose={() => setHelp(false)}>
          <div className="help-copy">
            <p>LapAtlas 是公开腹腔镜数据集的轻量资料与标注可视化网站。</p>
            <h3>先探索，再深入</h3>
            <p>
              在目录查看官方数据规模、标注能力和资料来源；勾选卡片右上角可对比
              2–3 个数据集。视频数量只用于说明数据集规模。
            </p>
            <h3>标注内容与时间记录</h3>
            <p>
              在标注浏览器查看阶段、器械和事件词表。导入轻量 JSON
              标注后，可按时间轴和记录列表浏览具体事件。整个网站不请求或播放视频文件。
            </p>
            <h3>接入更多数据</h3>
            <p>
              在数据接入页下载 JSON
              模板。时间单位统一为相对于标注序列开头的秒。仅导入轻量资料与标注文件，数据保存在本机
              storage 目录。
            </p>
            <h3>范围与单位</h3>
            <p>
              类别数、标注帧数、阶段段数与事件条数分别展示。动作三元组与术中不良事件分开标识。器械动作不能替代器械存在标签。分割、检测与追踪目前展示目录能力，后续可扩展专门视图。
            </p>
            <div className="keyboard-hints">
              <kbd>Ctrl / ⌘ K</kbd>搜索数据集<kbd>← / →</kbd>时间轴移动 1 秒
              <kbd>Shift + ← / →</kbd>移动 10 秒
            </div>
          </div>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
          <button aria-label="关闭提示" onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
