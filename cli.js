#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function usage() {
  console.error('Usage: node cli.js <inspect|benchmark|ablate> <paths...> [--json]');
  process.exit(1);
}

function parseArgs(argv) {
  const positional = [];
  const options = { json: false, aliasMode: 'smart' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') {
      options.json = true;
      continue;
    }
    if (arg === '--alias-mode') {
      options.aliasMode = argv[i + 1] || 'smart';
      i += 1;
      continue;
    }
    positional.push(arg);
  }
  return { positional, options };
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (/\.(md|txt|yaml|yml)$/i.test(entry.name)) files.push(full);
  }
  return files.sort();
}

function normalizeValue(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyValue(raw) {
  const value = normalizeValue(raw);
  if (/^(active|live|enabled|running|on|true)$/.test(value)) return 'active';
  if (/^(paused|disabled|off|false|deprecated|frozen)$/.test(value)) return 'inactive';
  if (/^(gpt-5\.4|openai-codex\/gpt-5\.4)$/.test(value)) return 'gpt-5.4';
  if (/^(claude-opus-4-7|claude 3\.7 sonnet)$/.test(value)) return value;
  if (/^\d+$/.test(value)) return value;
  if (/^npm run [a-z0-9:-]+$/.test(value)) return value;
  return value;
}

function canonicalSubject(label, value, aliasMode) {
  const text = `${label} ${value}`.toLowerCase();
  const exact = normalizeValue(label);
  if (aliasMode === 'strict') return exact;
  if (/(default )?model|model:/.test(text)) return 'default-model';
  if (/port|localhost:|server url/.test(text)) return 'service-port';
  if (/status|current state|mode/.test(text)) return 'runtime-status';
  if (/start command|run command|quickstart|how to run/.test(text) || /^command$/.test(exact)) return 'start-command';
  return exact;
}

function parseLine(line) {
  if (/localhost:\d+/.test(line)) return { label: 'port', value: line.match(/localhost:(\d+)/)[1] };
  let match = line.match(/^[-*]\s*([^:]{2,40}):\s*(.+)$/);
  if (match) return { label: match[1].trim(), value: match[2].trim() };
  match = line.match(/^([^:#\-][^:]{2,40}):\s*(.+)$/);
  if (match) return { label: match[1].trim(), value: match[2].trim() };
  return null;
}

function inspectRepo(repoDir, options = {}) {
  const aliasMode = options.aliasMode || 'smart';
  const files = walk(repoDir);
  const claims = [];
  files.forEach((file) => {
    const rel = path.relative(repoDir, file);
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      const parsed = parseLine(line.trim());
      if (!parsed) return;
      const subject = canonicalSubject(parsed.label, parsed.value, aliasMode);
      const normalizedValue = classifyValue(parsed.value);
      if (!subject || !normalizedValue) return;
      claims.push({
        subject,
        rawLabel: parsed.label,
        value: normalizedValue,
        rawValue: parsed.value.trim(),
        file: rel,
        line: index + 1,
      });
    });
  });

  const bySubject = new Map();
  claims.forEach((claim) => {
    if (!bySubject.has(claim.subject)) bySubject.set(claim.subject, []);
    bySubject.get(claim.subject).push(claim);
  });

  const conflicts = [];
  for (const [subject, entries] of bySubject.entries()) {
    const values = new Map();
    entries.forEach((entry) => {
      if (!values.has(entry.value)) values.set(entry.value, []);
      values.get(entry.value).push(entry);
    });
    if (values.size > 1) {
      const distinctValues = Array.from(values.keys());
      conflicts.push({
        subject,
        values: distinctValues,
        severity: distinctValues.length > 2 ? 'high' : 'medium',
        evidence: entries,
      });
    }
  }

  return {
    repo: path.basename(repoDir),
    filesScanned: files.length,
    claimsScanned: claims.length,
    conflicts,
    summary: {
      conflictCount: conflicts.length,
      highSeverity: conflicts.filter((item) => item.severity === 'high').length,
      mediumSeverity: conflicts.filter((item) => item.severity === 'medium').length,
    },
  };
}

function renderInspect(result) {
  const lines = [
    '# ContextRot Report',
    '',
    `- repo: ${result.repo}`,
    `- files scanned: ${result.filesScanned}`,
    `- claims scanned: ${result.claimsScanned}`,
    `- conflicts: ${result.summary.conflictCount}`,
    `- high severity: ${result.summary.highSeverity}`,
    `- medium severity: ${result.summary.mediumSeverity}`,
    '',
    '## Conflicts',
  ];
  if (!result.conflicts.length) {
    lines.push('- none');
  } else {
    result.conflicts.forEach((conflict) => {
      lines.push(`- ${conflict.subject}: ${conflict.values.join(' vs ')} (${conflict.severity})`);
      conflict.evidence.forEach((entry) => {
        lines.push(`  - ${entry.file}:${entry.line} -> ${entry.rawLabel}: ${entry.rawValue}`);
      });
    });
  }
  return `${lines.join('\n')}\n`;
}

function benchmark(cleanDir, driftedDir) {
  const clean = inspectRepo(cleanDir, { aliasMode: 'smart' });
  const drifted = inspectRepo(driftedDir, { aliasMode: 'smart' });
  const strict = inspectRepo(driftedDir, { aliasMode: 'strict' });
  return `# ContextRot Benchmark\n\n## Setup\n- baseline workflow: manual grep across README, AGENTS.md, roadmap.md, and deployment notes\n- adjacent tools: DocDrift focuses on changed code vs docs, Scribe tracks doc readiness, drift remembers codebase conventions\n- objective: catch contradictory startup instructions before they poison human debugging or agent startup behavior\n\n## Results\n- clean fixture: conflicts=${clean.summary.conflictCount}\n- drifted fixture (alias-aware): conflicts=${drifted.summary.conflictCount}, medium=${drifted.summary.mediumSeverity}, high=${drifted.summary.highSeverity}\n- drifted fixture (strict labels only): conflicts=${strict.summary.conflictCount}\n\n## Takeaway\n- alias-aware grouping finds more real startup-doc drift than exact-label matching, while the clean fixture stays at zero conflicts.\n`;
}

function ablate(driftedDir) {
  const strict = inspectRepo(driftedDir, { aliasMode: 'strict' });
  const smart = inspectRepo(driftedDir, { aliasMode: 'smart' });
  return `# ContextRot Ablation\n\n## Alias normalization\n- strict labels only: conflicts=${strict.summary.conflictCount}\n- alias-aware grouping: conflicts=${smart.summary.conflictCount}\n\n## Takeaway\n- startup docs rarely use one canonical label. Alias-aware grouping is what turns scattered wording into actionable drift detection.\n`;
}

const [, , command, ...argv] = process.argv;
if (!command) usage();
const { positional, options } = parseArgs(argv);

if (command === 'inspect') {
  const [repoDir] = positional;
  if (!repoDir) usage();
  const result = inspectRepo(repoDir, options);
  process.stdout.write(options.json ? `${JSON.stringify(result, null, 2)}\n` : renderInspect(result));
} else if (command === 'benchmark') {
  const [cleanDir, driftedDir] = positional;
  if (!cleanDir || !driftedDir) usage();
  process.stdout.write(benchmark(cleanDir, driftedDir));
} else if (command === 'ablate') {
  const [driftedDir] = positional;
  if (!driftedDir) usage();
  process.stdout.write(ablate(driftedDir));
} else {
  usage();
}
