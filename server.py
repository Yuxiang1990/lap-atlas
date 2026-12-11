#!/usr/bin/env python3
"""LapAtlas metadata API and static site. No media access. Python 3.7+ stdlib."""
import argparse
import json
import math
import mimetypes
import os
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
STORAGE = Path(os.environ.get('LAPATLAS_STORAGE', str(ROOT / 'storage'))).resolve()
LOCK = threading.RLock()
MAX_BODY = 20 * 1024 * 1024
KINDS = {'phase', 'tool', 'event', 'action', 'review'}


def read_json(path, default):
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else default


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False), encoding='utf-8')
    os.replace(str(temp), str(path))


def finite_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def validate_annotation(item, duration):
    if not isinstance(item, dict):
        raise ValueError('每条标注必须是 JSON 对象')
    if item.get('kind') not in KINDS:
        raise ValueError('kind 仅支持 phase / tool / event / action / review')
    label = item.get('label')
    if not isinstance(label, str) or not label.strip() or len(label) > 300:
        raise ValueError('标注名称不能为空，且不能超过 300 字符')
    start, end = item.get('start'), item.get('end')
    if not finite_number(start) or start < 0 or start > duration:
        raise ValueError('标注起点必须位于序列时间范围内')
    if end is not None and (not finite_number(end) or end < start or end > duration):
        raise ValueError('标注终点必须不早于起点且位于序列时间范围内')
    if item['kind'] == 'phase' and (end is None or end <= start):
        raise ValueError('阶段标注需要有效的起止区间')
    description = item.get('description', '')
    if not isinstance(description, str) or len(description) > 5000:
        raise ValueError('说明必须是 5000 字符以内的文本')
    return {'id': '', 'kind': item['kind'], 'label': label.strip(), 'start': start,
            'end': end, 'source': 'imported', 'description': description}


def validate_import(payload):
    if not isinstance(payload, dict) or payload.get('schemaVersion') != '1.0':
        raise ValueError('需要 schemaVersion: "1.0" 的标准 JSON 文件')
    dataset = payload.get('dataset')
    if not isinstance(dataset, dict):
        raise ValueError('缺少 dataset 对象')
    dataset_id = dataset.get('id', '')
    if not isinstance(dataset_id, str) or not re.fullmatch(r'[a-z0-9][a-z0-9_-]{1,63}', dataset_id):
        raise ValueError('数据集 id 需为 2–64 位小写字母、数字、连字符或下划线')
    if not isinstance(dataset.get('name'), str) or not dataset['name'].strip() or len(dataset['name']) > 150:
        raise ValueError('数据集名称不能为空，且不能超过 150 字符')
    sequences = payload.get('sequences')
    if not isinstance(sequences, list) or not sequences or len(sequences) > 2000:
        raise ValueError('sequences 需包含 1–2000 个标注序列')
    ids, normalized = set(), []
    for sequence in sequences:
        if not isinstance(sequence, dict):
            raise ValueError('每个标注序列必须是 JSON 对象')
        sid = sequence.get('id')
        if not isinstance(sid, str) or not re.fullmatch(r'[a-zA-Z0-9_-]{1,100}', sid) or sid in ids:
            raise ValueError('序列 id 仅允许字母、数字、下划线和连字符，且不能重复')
        ids.add(sid)
        duration = sequence.get('duration')
        if not finite_number(duration) or duration <= 0:
            raise ValueError('序列 duration 必须是正数秒数')
        annotations = sequence.get('annotations', [])
        if not isinstance(annotations, list) or len(annotations) > 200000:
            raise ValueError('annotations 必须是数组，且每序列不超过 200000 条')
        title, precision = sequence.get('title', sid), sequence.get('precision', '由导入文件决定')
        if not isinstance(title, str) or len(title) > 300 or not isinstance(precision, str) or len(precision) > 300:
            raise ValueError('title 和 precision 必须是 300 字符以内的文本')
        rows = []
        for i, item in enumerate(annotations):
            row = validate_annotation(item, duration)
            row['id'] = '{}:{}:{}'.format(dataset_id, sid, i)
            rows.append(row)
        normalized.append({'id': dataset_id + ':' + sid, 'datasetId': dataset_id, 'title': title,
                           'duration': duration, 'annotations': rows, 'precision': precision})
    capabilities = sorted({a['kind'] for s in normalized for a in s['annotations'] if a['kind'] != 'review'})
    new_dataset = {'id': dataset_id, 'name': dataset['name'].strip(), 'subtitle': '自定义标注资料',
                   'year': None, 'procedure': str(dataset.get('procedure', '自定义手术'))[:100],
                   'organization': '用户导入', 'scope': 'imported', 'videoCount': len(normalized),
                   'description': str(dataset.get('description', '通过标准 JSON 接入的标注资料。'))[:3000],
                   'capabilities': capabilities, 'metrics': [], 'taxonomy': {}, 'sampling': '由导入文件决定',
                   'access': '用户导入文件', 'notes': ['标注来源为用户导入的轻量 JSON 文件。'],
                   'sources': [], 'verifiedAt': None, 'accent': '#627f92', 'abbr': 'JSON'}
    return {'dataset': new_dataset, 'sequences': normalized}


def load_data():
    datasets = read_json(ROOT / 'catalog/datasets.json', [])
    sequences = []
    for imported in sorted(STORAGE.glob('import-*.json')):
        saved = read_json(imported, {})
        if not any(d['id'] == saved['dataset']['id'] for d in datasets):
            dataset = saved['dataset']
            dataset['videoCount'] = len(saved['sequences'])
            dataset['capabilities'] = sorted({a['kind'] for s in saved['sequences'] for a in s['annotations']})
            dataset['taxonomy'] = {k: sorted({a['label'] for s in saved['sequences'] for a in s['annotations'] if a['kind'] == k}) for k in dataset['capabilities']}
            dataset['metrics'] = [{'label': '已导入标注', 'value': sum(len(s['annotations']) for s in saved['sequences']), 'unit': '条 / 段'}]
            datasets.append(dataset)
        sequences.extend(saved['sequences'])
    return {'schemaVersion': '1.0', 'datasets': datasets, 'sequences': sequences}


def save_import(payload):
    imported = validate_import(payload)
    path = STORAGE / ('import-' + imported['dataset']['id'] + '.json')
    existing = read_json(path, None)
    if existing:
        existing_ids = {s['id'] for s in existing['sequences']}
        if any(s['id'] in existing_ids for s in imported['sequences']):
            raise ValueError('该数据集已有相同的序列 id，请使用不同序列 id；原记录不会被覆盖')
        imported['sequences'] = existing['sequences'] + imported['sequences']
    write_json(path, imported)
    return imported['dataset']['id']


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, payload):
        raw = json.dumps(payload, ensure_ascii=False, allow_nan=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path == '/api/data':
            with LOCK:
                return self.reply(200, load_data())
        if path == '/api/health':
            return self.reply(200, {'ok': True, 'app': 'LapAtlas'})
        if path.startswith('/api/'):
            return self.reply(404, {'error': 'API 不存在'})
        base = (ROOT / 'dist').resolve()
        file = (base / path.lstrip('/')).resolve()
        if base not in file.parents and file != base:
            return self.reply(403, {'error': '无效路径'})
        if path == '/':
            file = base / 'index.html'
        if not file.is_file():
            return self.reply(404, {'error': '文件不存在；前端请先运行 npm run build'})
        self.send_response(200)
        self.send_header('Content-Type', mimetypes.guess_type(str(file))[0] or 'application/octet-stream')
        self.send_header('Content-Length', str(file.stat().st_size))
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cache-Control', 'no-cache')
        self.end_headers()
        try:
            self.wfile.write(file.read_bytes())
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_POST(self):
        origin = self.headers.get('Origin')
        if origin and (urlsplit(origin).hostname not in ('127.0.0.1', 'localhost', '::1') or urlsplit(origin).netloc != self.headers.get('Host')):
            return self.reply(403, {'error': '仅允许同源本地写入'})
        if self.headers.get('Content-Type', '').split(';')[0].strip() != 'application/json':
            return self.reply(415, {'error': '请使用 application/json'})
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if length <= 0 or length > MAX_BODY:
                return self.reply(413, {'error': '请求为空或超过 20 MB'})
            payload = json.loads(self.rfile.read(length).decode('utf-8'))
            if urlsplit(self.path).path != '/api/import':
                return self.reply(404, {'error': 'API 不存在'})
            with LOCK:
                dataset_id = save_import(payload)
                return self.reply(201, {'ok': True, 'datasetId': dataset_id})
        except (ValueError, UnicodeDecodeError) as error:
            return self.reply(400, {'error': str(error)})
        except Exception as error:
            self.log_error('Import error: %s', error)
            return self.reply(500, {'error': '本地文件读取或写入失败，请检查服务端日志'})


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='LapAtlas 公开手术数据集图谱')
    parser.add_argument('--port', type=int, default=8840)
    parser.add_argument('--host', default='127.0.0.1')
    args = parser.parse_args()
    STORAGE.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print('LapAtlas: http://{}:{} (Ctrl+C 停止)'.format(args.host, args.port), flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nLapAtlas stopped.')
    finally:
        server.server_close()
