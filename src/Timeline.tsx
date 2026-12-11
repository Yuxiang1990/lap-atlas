import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { Layers3, ZoomIn, ZoomOut, Crosshair } from "lucide-react";
import type { Annotation, Sequence, Kind } from "./types";
import { colors, eventColor, fmt, labels, sourceLabel } from "./types";
function packPhases(annotations: Annotation[]) {
  const lanes: Annotation[][] = [];
  for (const a of [...annotations].sort((a, b) => a.start - b.start)) {
    const lane = lanes.find((l) => l[l.length - 1].end! <= a.start);
    if (lane) lane.push(a);
    else lanes.push([a]);
  }
  return lanes;
}
export default function Timeline({
  sequence,
  time,
  seek,
  selected,
  onSelect,
  visible,
}: {
  sequence: Sequence;
  time: number;
  seek: (n: number) => void;
  selected: string;
  onSelect: (a: Annotation) => void;
  visible: Set<Kind>;
}) {
  const [zoom, setZoom] = useState(1);
  const [follow, setFollow] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const phases = sequence.annotations.filter((a) => a.kind === "phase");
  const phaseNames = [...new Set(phases.map((a) => a.label))];
  const phaseColor = (a: Annotation) =>
    colors[phaseNames.indexOf(a.label) % colors.length];
  const events = sequence.annotations.filter((a) => a.kind === "event");
  const names = [...new Set(events.map((a) => a.label))];
  const lanes = packPhases(phases);
  const point = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    seek(
      Math.max(
        0,
        Math.min(
          sequence.duration,
          ((e.clientX - rect.left) / rect.width) * sequence.duration,
        ),
      ),
    );
  };
  const locate = () => {
    if (ref.current) {
      const width = ref.current.clientWidth;
      ref.current.scrollLeft =
        (time / sequence.duration) * (width - 100) * zoom - width * 0.42;
    }
  };
  useEffect(() => {
    if (!follow || !ref.current) return;
    const node = ref.current;
    const x = (time / sequence.duration) * (node.scrollWidth - 104);
    if (
      x < node.scrollLeft + 100 ||
      x > node.scrollLeft + node.clientWidth - 40
    ) {
      node.scrollLeft = Math.max(0, x - node.clientWidth * 0.35);
    }
  }, [time, follow]);
  const block = (a: Annotation, color: string) => (
    <button
      key={a.id}
      title={`${a.label} · ${fmt(a.start)}${a.end !== null ? " – " + fmt(a.end) : ""} · ${sourceLabel(a.source)}`}
      className={`timeline-block ${selected === a.id ? "selected" : ""}`}
      style={{
        left: `${(a.start / sequence.duration) * 100}%`,
        width: `${Math.max(0.15, (((a.end ?? a.start) - a.start) / sequence.duration) * 100)}%`,
        background: color,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(a);
      }}
      aria-label={`${a.label} ${fmt(a.start)}`}
    >
      {a.label}
    </button>
  );
  const marker = (a: Annotation, color: string) => (
    <button
      key={a.id}
      title={`${a.label} · ${fmt(a.start)} · ${sourceLabel(a.source)}`}
      aria-label={`${a.label} ${fmt(a.start)}`}
      className={`timeline-marker ${selected === a.id ? "selected" : ""}`}
      style={{
        left: `${(a.start / sequence.duration) * 100}%`,
        background: color,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(a);
      }}
    />
  );
  return (
    <section className="timeline-panel">
      <div className="timeline-header">
        <h3>
          <Layers3 size={16} /> 多轨标注时间轴
        </h3>
        <div>
          <label className="follow-control">
            <input
              type="checkbox"
              checked={follow}
              onChange={(e) => setFollow(e.target.checked)}
            />
            跟随定位
          </label>
          <button
            title="缩小时间轴"
            aria-label="缩小时间轴"
            className="icon-button"
            disabled={zoom === 1}
            onClick={() => setZoom((z) => Math.max(1, z / 2))}
          >
            <ZoomOut size={16} />
          </button>
          <span className="zoom-value">{zoom}×</span>
          <button
            title="放大时间轴"
            aria-label="放大时间轴"
            className="icon-button"
            disabled={zoom === 16}
            onClick={() => setZoom((z) => Math.min(16, z * 2))}
          >
            <ZoomIn size={16} />
          </button>
          <button className="text-button" onClick={() => setZoom(1)}>
            全览
          </button>
          <button
            className="icon-button"
            aria-label="定位当前时间位置"
            title="定位当前时间位置"
            onClick={locate}
          >
            <Crosshair size={16} />
          </button>
        </div>
      </div>
      <div
        className="timeline-scroll"
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label="多轨标注时间轴，左右方向键跳转，Shift 调整十秒"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            seek(
              Math.max(
                0,
                Math.min(
                  sequence.duration,
                  time +
                    (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 10 : 1),
                ),
              ),
            );
          }
        }}
      >
        <div className="timeline-content" style={{ width: `${zoom * 100}%` }}>
          <div className="timeline-ruler">
            <span className="track-label">序列时间</span>
            <div className="track-area ruler" onClick={point}>
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} style={{ left: `${i * 12.5}%` }}>
                  {fmt((sequence.duration * i) / 8)}
                </span>
              ))}
            </div>
          </div>
          {visible.has("phase") &&
            (lanes.length ? (
              lanes.map((lane, i) => (
                <div className="timeline-row" key={i}>
                  <span className="track-label">
                    {i === 0 ? "手术阶段" : "重叠阶段"}
                  </span>
                  <div className="track-area" onClick={point}>
                    {lane.map((a) => block(a, phaseColor(a)))}
                  </div>
                </div>
              ))
            ) : (
              <div className="timeline-row">
                <span className="track-label">手术阶段</span>
                <div className="track-area no-annotations" onClick={point}>
                  未提供阶段标注
                </div>
              </div>
            ))}
          {visible.has("event") &&
            names.map((name) => (
              <div className="timeline-row event-track" key={name}>
                <span className="track-label">
                  <i style={{ background: eventColor(name) }} />
                  {name}
                </span>
                <div className="track-area" onClick={point}>
                  {events
                    .filter((a) => a.label === name)
                    .map((a) =>
                      a.end !== null
                        ? block(a, eventColor(name))
                        : marker(a, eventColor(name)),
                    )}
                </div>
              </div>
            ))}
          {(["tool", "action", "review"] as Kind[])
            .filter((k) => visible.has(k))
            .map((kind) => {
              const rows = sequence.annotations.filter((a) => a.kind === kind);
              return (
                <div className="timeline-row" key={kind}>
                  <span className="track-label">{labels[kind]}</span>
                  <div
                    className={`track-area ${!rows.length ? "no-annotations" : ""}`}
                    onClick={point}
                  >
                    {rows.length
                      ? rows.map((a) =>
                          a.end !== null
                            ? block(a, kind === "tool" ? "#7fa5b6" : "#a28bb4")
                            : marker(a, "#a28bb4"),
                        )
                      : "未提供此类标注"}
                  </div>
                </div>
              );
            })}
          <div className="playhead-layer">
            <div
              className="playhead"
              style={{ left: `${(time / sequence.duration) * 100}%` }}
            >
              <span />
            </div>
          </div>
        </div>
      </div>
      <div className="timeline-footer">
        <span>
          <i className="legend-line" />
          当前时间位置
        </span>
        <span>点击标注跳转 · 空白处定位 · ← / → 调整 1 秒</span>
      </div>
    </section>
  );
}
