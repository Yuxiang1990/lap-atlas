#!/usr/bin/env python3
"""Convert Cholec80 text annotations only. No video or image access."""
import argparse
import json
import math
from pathlib import Path


def read_table(path):
    if path is None:
        return [], []
    with Path(path).open(encoding='utf-8-sig') as stream:
        lines = [line.strip() for line in stream if line.strip()]
    if not lines:
        raise ValueError('标注文件为空')
    rows = [line.split() for line in lines]
    if rows[0][0].lower() != 'frame':
        raise ValueError('标注首列需为 Frame')
    header, body = rows[0], rows[1:]
    previous = -1
    for row in body:
        if len(row) != len(header) or not row[0].isdigit() or int(row[0]) <= previous:
            raise ValueError('帧索引需严格递增，且每行列数需与表头相同')
        previous = int(row[0])
    return header, body


def convert(phase_path, tool_path, fps, duration, sequence_id):
    if not math.isfinite(fps) or fps <= 0 or not math.isfinite(duration) or duration <= 0:
        raise ValueError('fps 与 duration 必须为有限正数')
    phase_header, phases = read_table(phase_path)
    tool_header, tools = read_table(tool_path)
    if phases and len(phase_header) != 2:
        raise ValueError('阶段文件需包含 Frame 与 Phase 两列')
    annotations = []
    previous_frame = None
    for row in phases:
        frame, label = int(row[0]), row[1]
        start = frame / fps
        if start >= duration:
            raise ValueError('帧索引超出指定 duration')
        end = min(duration, (frame + 1) / fps)
        if annotations and annotations[-1]['label'] == label and previous_frame == frame - 1:
            annotations[-1]['end'] = end
        else:
            annotations.append({'kind': 'phase', 'label': label, 'start': start, 'end': end,
                                'description': '连续同类逐帧标签合并；end 为右开边界，缺失帧不补齐。'})
        previous_frame = frame
    for row in tools:
        start = int(row[0]) / fps
        if start >= duration:
            raise ValueError('器械采样帧超出指定 duration')
        for label, present in zip(tool_header[1:], row[1:]):
            if present not in ('0', '1'):
                raise ValueError('器械出现标签必须为 0 或 1')
            if present == '1':
                annotations.append({'kind': 'tool', 'label': label, 'start': start, 'end': None,
                                    'description': '该采样帧器械出现；不推断采样间隔内的持续存在。'})
    return {'schemaVersion': '1.0', 'dataset': {'id': 'cholec80', 'name': 'Cholec80'},
            'sequences': [{'id': sequence_id, 'title': 'Cholec80 · ' + sequence_id,
                           'duration': duration, 'precision': '帧索引 / {} fps；器械保留采样点'.format(fps),
                           'annotations': annotations}]}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--phases', type=Path, help='官方 videoXX-phase.txt')
    parser.add_argument('--tools', type=Path, help='官方 videoXX-tool.txt')
    parser.add_argument('--fps', type=float, default=25, help='原始帧率（非器械采样频率），默认 25')
    parser.add_argument('--duration', type=float, required=True, help='该序列总时长（秒），从资料取得，不读取媒体')
    parser.add_argument('--id', required=True, help='例如 video01')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if not args.phases and not args.tools:
        parser.error('至少提供 --phases 或 --tools')
    try:
        result = convert(args.phases, args.tools, args.fps, args.duration, args.id)
        args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
        print('已导出 {} 条 / 段轻量标注：{}'.format(len(result['sequences'][0]['annotations']), args.output))
    except ValueError as error:
        parser.error(str(error))
