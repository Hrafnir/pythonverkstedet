import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_PROJECT_BYTES, parseProject, serializeProject } from '../app/lib/projectArchive.ts';

const files = [
  { id: 'lagret-fil-1', name: 'hjelp.py', code: 'def les():\n    return open("Vår måling.csv").read()\n' },
  { id: 'lagret-fil-2', name: 'Kjør meg.py', code: 'from hjelp import les\nprint(les())\n' },
];
const project = {
  id: 'lagret-prosjekt', name: 'Vær på Bjørnsveen', files,
  code: files[1].code, activeFileId: files[1].id, updatedAt: new Date(0).toISOString(),
};
const csv = 'sted;temperatur\r\nBjørnsveen;12\r\n';
const dataFiles = [
  { name: 'Vår måling.csv', content: csv, size: Buffer.byteLength(csv) },
  { name: 'tom.txt', content: '', size: 0 },
];
const text = serializeProject(project, dataFiles);
const archive = JSON.parse(text);

test('hele prosjektet beholder innhold, filrekkefølge og åpen fil, men får nye ID-er', () => {
  const restored = parseProject(text);
  assert.equal(restored.project.name, project.name);
  assert.deepEqual(restored.project.files.map(({ name, code }) => ({ name, code })),
    files.map(({ name, code }) => ({ name, code })));
  assert.equal(restored.project.activeFileId, restored.project.files[1].id);
  assert.equal(restored.project.code, files[1].code);
  assert.deepEqual(restored.dataFiles, dataFiles);
  assert.equal(serializeProject(restored.project, restored.dataFiles), text);
  assert.doesNotMatch(text, /lagret-prosjekt|lagret-fil/);
  const copies = [project, restored.project, parseProject(text).project];
  const ids = copies.flatMap(copy => [copy.id, ...copy.files.map(file => file.id)]);
  assert.equal(new Set(ids).size, ids.length);
});

test('et eldre prosjekt uten filliste kan også eksporteres', () => {
  const legacy = { ...project, files: undefined, activeFileId: undefined, code: '' };
  const saved = parseProject(serializeProject(legacy, []));
  assert.equal(saved.project.files[0].name, 'Vær på Bjørnsveen.py');
  assert.equal(saved.project.files[0].code, '');
  assert.deepEqual(saved.dataFiles, []);
});

test('import ignorerer lokale lagringsmål og beregner størrelse på nytt', () => {
  const saved = parseProject(JSON.stringify({
    ...archive, filePath: '/temp/gammel.py', id: project.id,
    files: files.map(file => ({ ...file, filePath: '/temp/gammel.py' })),
    dataFiles: dataFiles.map(file => ({ ...file, size: -1 })),
  }));
  assert.equal(saved.project.filePath, undefined);
  assert.equal(saved.project.files[0].filePath, undefined);
  assert.notEqual(saved.project.id, project.id);
  assert.deepEqual(saved.dataFiles, dataFiles);
});

test('ugyldige eller ufullstendige prosjekter avvises i sin helhet', () => {
  assert.throws(() => parseProject('{'), /Kunne ikke lese/);
  for (const change of [
    { version: 2 }, { format: 'annet' }, { name: '../sti' }, { files: [] },
    { activeFile: 'mangler.py' }, { dataFiles: null }, { dataFiles: [null] },
    { files: [files[0], { ...files[1], code: false }] },
    { dataFiles: [{ name: 'tom.csv', content: 1 }] },
  ]) {
    assert.throws(() => parseProject(JSON.stringify({ ...archive, ...change })), /prosjekt|tekstinnhold/i);
  }
});

test('filstier, feil filtyper og doble navn avvises ved både eksport og import', () => {
  for (const name of ['../fil.py', 'mappe\\fil.py', 'fil\0.py', 'fil.txt', 'KJØR MEG.PY']) {
    const changed = [{ ...files[0], name }, files[1]];
    assert.throws(() => serializeProject({ ...project, files: changed }, []), /filnavn|filtype|Flere filer/);
    assert.throws(() => parseProject(JSON.stringify({ ...archive, files: changed })), /filnavn|filtype|Flere filer/);
  }
  for (const name of ['/test.csv', 'test.py', 'VÅR MÅLING.CSV'.normalize('NFD')]) {
    const changed = [dataFiles[0], { ...dataFiles[1], name }];
    assert.throws(() => serializeProject(project, changed), /filnavn|filtype|Flere filer/);
    assert.throws(() => parseProject(JSON.stringify({ ...archive, dataFiles: changed })), /filnavn|filtype|Flere filer/);
  }
});

test('filgrenser måles i UTF-8-byte, uavhengig av oppgitt størrelse', () => {
  const large = { ...dataFiles[1], content: 'ø'.repeat(5 * 1024 * 512 + 1) };
  assert.throws(() => serializeProject(project, [large]), /5 MB/);
  assert.throws(() => parseProject(JSON.stringify({ ...archive, dataFiles: [large] })), /5 MB/);
  assert.throws(() => parseProject(' '.repeat(MAX_PROJECT_BYTES + 1)), /25 MB/);
  const many = Array.from({ length: 6 }, (_, i) => ({
    name: `fil${i}.txt`, content: large.content.slice(1), size: 0,
  }));
  assert.throws(() => serializeProject(project, many), /25 MB/);
  assert.throws(() => serializeProject(project, Array(200).fill(dataFiles[0])), /200 filer/);
});
