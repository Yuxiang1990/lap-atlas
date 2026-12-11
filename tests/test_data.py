import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import server
spec = importlib.util.spec_from_file_location('cholec80', str(ROOT / 'adapters/cholec80.py'))
adapter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(adapter)


def payload(dataset_id='cholec80', sequence_id='test-001'):
    return {'schemaVersion': '1.0', 'dataset': {'id': dataset_id, 'name': '测试标注'},
            'sequences': [{'id': sequence_id, 'duration': 120, 'annotations': [
                {'kind': 'phase', 'label': '测试阶段', 'start': 10, 'end': 50},
                {'kind': 'event', 'label': '测试事件', 'start': 35}]}]}


class DataTests(unittest.TestCase):
    def test_isolated_catalog_has_no_legacy_or_media_data(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(server, 'STORAGE', Path(folder)):
            data = server.load_data()
        self.assertEqual(len(data['datasets']), len(json.loads((ROOT / 'catalog/datasets.json').read_text())))
        self.assertEqual(data['sequences'], [])
        self.assertTrue(all(d['scope'] == 'public' for d in data['datasets']))
        self.assertNotIn('surgsmart', json.dumps(data).lower())
        self.assertNotIn('mediaUrl', json.dumps(data))

    def test_triplet_components_resolve_to_catalog_vocabularies(self):
        catalog = json.loads((ROOT / 'catalog/datasets.json').read_text())
        dataset = next(d for d in catalog if d['id'] == 'cholect50')
        taxonomy = dataset['taxonomy']
        for triplet in taxonomy['action']:
            tool, verb, target = triplet.split(',')
            self.assertIn(tool, taxonomy['tool'])
            self.assertIn(verb, taxonomy['verb'])
            self.assertIn(target, taxonomy['target'])
        self.assertEqual(len(taxonomy['action']), len(set(taxonomy['action'])))
        for label, key in [('手术阶段', 'phase'), ('器械类型', 'tool'),
                           ('动作三元组', 'action'), ('动作类别', 'verb'), ('目标类别', 'target')]:
            metric = next(m for m in dataset['metrics'] if m['label'] == label)
            self.assertEqual(metric['value'], len(taxonomy[key]))

    def test_endoscapes_tasks_have_consistent_label_and_subset_metadata(self):
        catalog = json.loads((ROOT / 'catalog/datasets.json').read_text())
        dataset = next(d for d in catalog if d['id'] == 'endoscapes')
        for task in dataset['capabilities']:
            self.assertTrue(dataset['taxonomy'].get(task), task)
            self.assertTrue(dataset['taxonomyNotes'].get(task), task)
            self.assertEqual(len(dataset['taxonomy'][task]), len(set(dataset['taxonomy'][task])))
        self.assertEqual(dataset['taxonomy']['box'], dataset['taxonomy']['segmentation'])
        metrics = {m['label']: m for m in dataset['metrics']}
        self.assertEqual(metrics['分割 / 检测类别']['value'], len(dataset['taxonomy']['box']))
        self.assertEqual(metrics['CVS 评估标准']['value'], len(dataset['taxonomy']['cvs']))
        self.assertLess(metrics['Seg50 标注帧']['value'], metrics['BBox201 标注帧']['value'])
        for key in ['Seg50 标注帧', 'BBox201 标注帧', 'CVS201 标注帧']:
            self.assertEqual(metrics[key]['unit'], '帧')

    def test_all_public_tasks_are_audited_without_zero_filling(self):
        catalog = json.loads((ROOT / 'catalog/datasets.json').read_text())
        expected = {'phase', 'step', 'action', 'event', 'tool', 'tracking', 'scene',
                    'motion', 'operator', 'segmentation', 'box', 'cvs', 'activity', 'diagnosis', 'gaze', 'procedure'}
        for dataset in catalog:
            with self.subTest(dataset=dataset['id']):
                tasks = dataset['annotationTasks']
                self.assertEqual({t['kind'] for t in tasks}, expected)
                self.assertEqual(len(tasks), len(expected))
                self.assertEqual({t['kind'] for t in tasks if t['status'] == 'provided'},
                                 set(dataset['capabilities']))
                for task in tasks:
                    self.assertTrue(task['source'].startswith('https://'))
                    if task['status'] == 'not_listed':
                        self.assertIsNone(task['classes'])
                        self.assertEqual(task['volume'], [])
                    else:
                        self.assertTrue(task['sampling'])
                        self.assertTrue(task['coverage'])
                        if dataset['taxonomy'].get(task['kind']):
                            self.assertEqual(task['classes'], len(dataset['taxonomy'][task['kind']]))
                        for volume in task['volume']:
                            self.assertTrue(volume['unit'])
                            if volume['value'] is not None:
                                self.assertTrue(volume['value'])
        multibypass = next(d for d in catalog if d['id'] == 'multibypass140')
        self.assertNotIn('out_of_body', multibypass['taxonomy']['phase'])
        self.assertIn('out_of_body', multibypass['taxonomy']['auxiliary'])
        track = next(d for d in catalog if d['id'] == 'cholec-track20')
        self.assertIn('Bleeding', track['taxonomy']['scene'])
        self.assertNotIn('event', track['capabilities'])

    def test_surgmotion_datasets_preserve_domains_and_annotation_units(self):
        catalog = {d['id']: d for d in json.loads((ROOT / 'catalog/datasets.json').read_text())}
        added = {'pmlr50', 'pitvis', 'egosurgery', 'ophnet2024', 'surgicalactions160', 'polypdiag'}
        self.assertEqual({k for k, d in catalog.items() if d.get('collection') == 'SurgMotion'}, added)
        self.assertEqual(catalog['pitvis']['videoCount'], 25)  # Excludes eight private test videos.
        self.assertEqual(len(catalog['pitvis']['taxonomy']['step']), 14)  # Twelve are evaluated.
        pmlr = catalog['pmlr50']
        self.assertIn('3 fps', pmlr['sampling'])
        self.assertIn('0.33 fps', pmlr['sampling'])
        self.assertEqual(pmlr['taxonomy']['scene'], ['valid', 'invalid'])
        self.assertEqual(pmlr['taxonomy']['box'], ['liver ischemia region'])
        self.assertIsNone(catalog['surgicalactions160']['videoCount'])  # No verified original manifest.
        self.assertNotIn('phase', catalog['surgicalactions160']['capabilities'])
        self.assertNotIn('phase', catalog['polypdiag']['capabilities'])
        self.assertEqual(catalog['polypdiag']['videoCount'], 163 + 90)
        self.assertEqual(catalog['egosurgery']['domain'], '开放手术')
        self.assertIn('0.5 fps', catalog['egosurgery']['sampling'])
        oph = catalog['ophnet2024']
        self.assertEqual(oph['videoCount'], 1969)
        self.assertEqual(len(oph['taxonomy']['phase']), 96)
        counts = {t['kind']: t['classes'] for t in oph['annotationTasks']}
        self.assertEqual((counts['phase'], counts['step'], counts['procedure']), (96, 232, 78))
        self.assertTrue(all(len(d['annotationTasks']) == 16 for d in catalog.values()))

    def test_import_public_dataset_attaches_without_duplicate_catalog(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(server, 'STORAGE', Path(folder)):
            server.save_import(payload())
            server.save_import(payload(sequence_id='test-002'))
            data = server.load_data()
            self.assertEqual(len(data['datasets']), len(json.loads((ROOT / 'catalog/datasets.json').read_text())))
            self.assertEqual(len(data['sequences']), 2)
            self.assertEqual(next(d for d in data['datasets'] if d['id'] == 'cholec80')['videoCount'], 80)
            with self.assertRaises(ValueError):
                server.save_import(payload())
            self.assertEqual(len(server.load_data()['sequences']), 2)

    def test_import_new_dataset_derives_taxonomy_and_volume(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(server, 'STORAGE', Path(folder)):
            server.save_import(payload('custom-test'))
            data = server.load_data()
            dataset = next(d for d in data['datasets'] if d['id'] == 'custom-test')
            self.assertEqual(dataset['taxonomy']['event'], ['测试事件'])
            self.assertEqual(dataset['metrics'][0]['value'], 2)
            self.assertEqual(data['sequences'][0]['annotations'][0]['source'], 'imported')

    def test_reject_invalid_times_and_payloads(self):
        for item in [None, [], {'kind': 'event', 'label': 'X', 'start': float('nan')},
                     {'kind': 'phase', 'label': 'X', 'start': 3, 'end': 1},
                     {'kind': 'phase', 'label': 'X', 'start': 3},
                     {'kind': 'event', 'label': 'X', 'start': 121},
                     {'kind': 'event', 'label': 'X', 'start': True},
                     {'kind': 'unknown', 'label': 'X', 'start': 0}]:
            with self.subTest(item=item), self.assertRaises(ValueError):
                server.validate_annotation(item, 120)
        for value in [None, {}, [], {'schemaVersion': '1.0', 'dataset': None}]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                server.validate_import(value)
        bad = payload(); bad['dataset']['id'] = '../../escape'
        with self.assertRaises(ValueError):
            server.validate_import(bad)
        bad = payload(); bad['sequences'][0]['precision'] = {'bad': 'object'}
        with self.assertRaises(ValueError):
            server.validate_import(bad)

    def test_missing_frames_are_not_filled_and_tools_remain_points(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            phases, tools = folder / 'phase.txt', folder / 'tool.txt'
            phases.write_text('Frame\tPhase\n0\tPreparation\n1\tPreparation\n3\tPreparation\n4\tClippingCutting\n')
            tools.write_text('Frame\tGrasper\tHook\n0\t1\t0\n25\t1\t1\n')
            result = adapter.convert(phases, tools, 25, 10, 'example')
        rows = result['sequences'][0]['annotations']
        phase = [a for a in rows if a['kind'] == 'phase']
        tool = [a for a in rows if a['kind'] == 'tool']
        self.assertEqual(len(phase), 3)
        self.assertAlmostEqual(phase[0]['end'], 2 / 25)
        self.assertAlmostEqual(phase[1]['start'], 3 / 25)
        self.assertEqual(len(tool), 3)
        self.assertTrue(all(a['end'] is None for a in tool))
        self.assertEqual(tool[-1]['start'], 1)
        self.assertEqual(server.validate_import(result)['dataset']['id'], 'cholec80')


if __name__ == '__main__':
    unittest.main()
