export type ProjectFile = { id: string; name: string; code: string };
export type PythonDataFile = { name: string; content: string; size: number };
export type LocalProject = {
  id: string;
  name: string;
  code: string;
  updatedAt: string;
  files?: ProjectFile[];
  activeFileId?: string;
};

export const MAX_PROJECT_BYTES = 25 * 1024 * 1024;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_FILES = 200;
const encoder = new TextEncoder();

function checkArchiveSize(bytes: number) {
  if (bytes > MAX_PROJECT_BYTES) throw new Error("Prosjektfilen er større enn 25 MB.");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function checkedName(name: unknown): string {
  if (typeof name !== "string" || !name || name !== name.trim() || /^[.]+$/.test(name)
    || /[\\/:*?"<>|\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(name)
    || encoder.encode(name).length > 255) {
    throw new Error("Ugyldig prosjekt- eller filnavn. Bruk et kort navn uten mappesti eller spesialtegn.");
  }
  return name;
}

// Velg bare feltene som skal følge med mellom enheter, i begge retninger.
function checkedArchive(value: unknown) {
  if (!isRecord(value) || value.format !== "skolepython" || value.version !== 1) {
    throw new Error("Ukjent prosjektformat. Velg en støttet .skolepython-fil.");
  }
  const name = checkedName(value.name);
  if (!Array.isArray(value.files) || !value.files.length || !Array.isArray(value.dataFiles)) {
    throw new Error("Prosjektet mangler en Python-fil eller en gyldig filliste.");
  }
  if (value.files.length + value.dataFiles.length > MAX_FILES) {
    throw new Error(`Prosjektet kan ha høyst ${MAX_FILES} filer.`);
  }

  const names = new Set<string>();
  let contentBytes = 0;
  function readFile(file: unknown, field: "code" | "content") {
    if (!isRecord(file)) throw new Error("Prosjektet inneholder en ugyldig fil.");
    const name = checkedName(file.name);
    const extension = field === "code" ? /^.+\.py$/i : /^.+\.(txt|csv)$/i;
    if (!extension.test(name)) throw new Error(`«${name}» har feil filtype.`);
    const key = name.normalize("NFC").toLowerCase();
    if (names.has(key)) throw new Error(`Flere filer heter «${name}». Gi filene ulike navn.`);
    names.add(key);
    const content = file[field];
    if (typeof content !== "string") throw new Error(`«${name}» mangler tekstinnhold.`);
    const size = encoder.encode(content).length;
    if (size > MAX_FILE_BYTES) throw new Error(`«${name}» er større enn 5 MB.`);
    contentBytes += size;
    checkArchiveSize(contentBytes);
    return { name, content, size };
  }

  const files = value.files.map(file => {
    const { name, content } = readFile(file, "code");
    return { name, code: content };
  });
  const dataFiles = value.dataFiles.map(file => readFile(file, "content"));
  const activeFile = value.activeFile;
  if (typeof activeFile !== "string" || !files.some(file => file.name === activeFile)) {
    throw new Error("Den aktive Python-filen finnes ikke i prosjektet.");
  }
  return { format: "skolepython", version: 1, name, activeFile, files, dataFiles };
}

export function serializeProject(project: LocalProject, dataFiles: PythonDataFile[]): string {
  const files = project.files?.length ? project.files : [
    { id: `${project.id}-main`, name: `${project.name}.py`, code: project.code },
  ];
  const active = project.activeFileId ? files.find(file => file.id === project.activeFileId) : files[0];
  const archive = checkedArchive({
    format: "skolepython", version: 1, name: project.name, activeFile: active?.name, files, dataFiles,
  });
  const text = JSON.stringify(archive);
  checkArchiveSize(encoder.encode(text).length);
  return text;
}

export function parseProject(text: string) {
  checkArchiveSize(text.length);
  checkArchiveSize(encoder.encode(text).length);
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("Kunne ikke lese prosjektfilen. Velg en gyldig .skolepython-fil.");
  }
  const archive = checkedArchive(value);
  const files = archive.files.map(file => ({ ...file, id: crypto.randomUUID() }));
  const active = files.find(file => file.name === archive.activeFile)!;
  const project = {
    id: crypto.randomUUID(), name: archive.name, files, activeFileId: active.id,
    code: active.code, updatedAt: new Date().toISOString(),
  };
  return { project, dataFiles: archive.dataFiles };
}
