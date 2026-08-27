#!/usr/bin/env node
/**
 * Audits an npm package directory for the mechanical practices in the
 * making-npm-packages-agent-readable skill.
 *
 * Usage:  node audit-package.mjs [package-dir] [--json]
 *
 * Only checks what can be verified by reading files. Judgement calls — whether a
 * doc comment is useful, whether an error message names the fix — stay with the
 * reader. Every finding carries the practice identifier it comes from.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { execFileSync } from 'node:child_process';

const TIER_ORDER = { first: 0, next: 1, note: 2 };

/** Reads and parses a JSON file, returning null when it is absent or invalid. */
const readJsonFile = (path) => {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
};

/** Reads a text file, returning null when it is absent. */
const readTextFile = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : null);

/** Lists every file under a directory, skipping node_modules and .git. */
const listFilesRecursively = (root) => {
  const found = [];
  const walk = (current) => {
    let entries;
    try {
      entries = readdirSync(current);
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry === 'node_modules' || entry === '.git') continue;
      const full = join(current, entry);
      const stats = statSync(full);
      if (stats.isDirectory()) walk(full);
      else found.push(full);
    }
  };
  walk(root);
  return found;
};

/** Finds the README, whatever case the author used. */
const findReadme = (dir) => {
  const match = (readdirSync(dir) ?? []).find((entry) => /^readme\.(md|markdown)$/i.test(entry));
  return match ? join(dir, match) : null;
};

/** Asks npm which files the tarball would contain; returns null when npm fails. */
const listPackedFiles = (dir) => {
  try {
    const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const parsed = JSON.parse(raw);
    const files = parsed?.[0]?.files ?? null;
    return files ? files.map((entry) => entry.path) : null;
  } catch {
    return null;
  }
};

/** Collects every declaration file in the package. */
const collectDeclarationFiles = (dir) =>
  listFilesRecursively(dir).filter((path) => path.endsWith('.d.ts') || path.endsWith('.d.cts') || path.endsWith('.d.mts'));

/**
 * Counts exported declarations and how many carry a preceding doc comment.
 * A doc comment is a block ending with a closing marker on one of the two lines above.
 */
const measureDocCoverage = (source) => {
  const lines = source.split('\n');
  const exportPattern = /^\s*export\s+(declare\s+)?(abstract\s+)?(function|class|const|let|var|type|interface|enum|async)\b/;
  let exported = 0;
  let documented = 0;
  lines.forEach((line, index) => {
    if (!exportPattern.test(line)) return;
    exported += 1;
    const above = [lines[index - 1] ?? '', lines[index - 2] ?? ''];
    if (above.some((candidate) => candidate.trim().endsWith('*/'))) documented += 1;
  });
  return { exported, documented };
};

/** Returns the first fenced code block in a Markdown document, or null. */
const firstCodeBlock = (markdown) => {
  const match = markdown.match(/```[a-zA-Z]*\n([\s\S]*?)```/);
  return match ? match[1] : null;
};

/** Extracts relative link targets from Markdown link syntax. */
const relativeLinkTargets = (markdown) => {
  const targets = [];
  const pattern = /\]\(([^)\s]+)\)/g;
  let match = pattern.exec(markdown);
  while (match !== null) {
    const target = match[1];
    if (!/^([a-z]+:|#|\/\/)/i.test(target)) targets.push(target.split('#')[0]);
    match = pattern.exec(markdown);
  }
  return targets;
};

/** Walks an exports map and reports whether every condition block nests a types entry first. */
const inspectExportsMap = (exportsField) => {
  const problems = [];
  let subpaths = 0;
  const visit = ({ node, path }) => {
    if (typeof node === 'string' || node === null) return;
    const keys = Object.keys(node);
    const isConditions = keys.some((key) => ['import', 'require', 'default', 'node', 'browser', 'types'].includes(key));
    if (isConditions) {
      if (!keys.includes('types')) problems.push(`${path} has no "types" condition`);
      else if (keys.indexOf('types') > Math.min(...['import', 'require', 'default'].map((key) => (keys.includes(key) ? keys.indexOf(key) : Infinity))))
        problems.push(`${path} lists "types" after a code condition; put it first`);
    }
    keys.forEach((key) => {
      if (key.startsWith('.')) subpaths += 1;
      visit({ node: node[key], path: `${path}${key.startsWith('.') ? key.slice(1) : `/${key}`}` });
    });
  };
  if (typeof exportsField === 'object' && exportsField !== null) visit({ node: exportsField, path: 'exports' });
  return { problems, subpaths };
};

/** Runs every check and returns the findings. */
const auditPackage = (dir) => {
  const findings = [];
  /** Records one finding. */
  const report = ({ tier, ids, surface, detail, fix }) => findings.push({ tier, ids, surface, detail, fix });

  const manifest = readJsonFile(join(dir, 'package.json'));
  if (manifest === null) {
    report({ tier: 'first', ids: '—', surface: 'packaging', detail: 'No readable package.json at this path.', fix: 'Point the checker at the package root.' });
    return findings;
  }

  // --- package.json -------------------------------------------------------
  if (manifest.exports === undefined) {
    report({ tier: 'first', ids: 'K1', surface: 'packaging', detail: 'No "exports" map. Only "main" and "types" describe the entry points.', fix: 'Declare a subpath exports map, one entry per real capability.' });
  } else {
    const { problems, subpaths } = inspectExportsMap(manifest.exports);
    problems.forEach((problem) => report({ tier: 'first', ids: 'K4', surface: 'packaging', detail: problem, fix: 'Nest a "types" condition inside each module condition, before the code conditions.' }));
    if (subpaths <= 1) report({ tier: 'note', ids: 'K1', surface: 'packaging', detail: 'The exports map has a single entry. Confirm the package really has one capability.', fix: 'Give every importable capability its own subpath.' });
  }

  const keywords = manifest.keywords ?? [];
  if (keywords.length === 0) {
    report({ tier: 'first', ids: 'K11', surface: 'packaging', detail: 'No "keywords". npm relevance search matches title, description, README, and keywords — one of four fields is empty.', fix: 'List the category, the problem, and the alternatives someone might search instead of your name.' });
  } else if (keywords.length < 4) {
    report({ tier: 'note', ids: 'K11', surface: 'packaging', detail: `Only ${keywords.length} keyword(s).`, fix: 'Add the category, the language, and the problem.' });
  }

  const description = manifest.description ?? '';
  if (description === '') report({ tier: 'first', ids: 'K9', surface: 'packaging', detail: 'No "description".', fix: 'One third-person sentence: what it does, and when to use it.' });
  else if (/\b(fastest|blazing|easy|simple|just works|magical|awesome|battle-tested|zero-config)\b/i.test(description))
    report({ tier: 'note', ids: 'K9', surface: 'packaging', detail: `The description evaluates rather than states: "${description}"`, fix: 'Replace each adjective with what the package does and when to use it.' });

  if (manifest.files === undefined) report({ tier: 'note', ids: 'K2', surface: 'packaging', detail: 'No "files" allowlist; publication falls back to .npmignore or ships everything.', fix: 'Declare "files" and confirm it against npm pack --dry-run.' });
  if (manifest.repository === undefined) report({ tier: 'next', ids: 'M1', surface: 'retrieval', detail: 'No "repository" field. Three index services key off the public repository.', fix: 'Add the repository URL.' });
  if (manifest.license === undefined) report({ tier: 'note', ids: '—', surface: 'packaging', detail: 'No "license" field.', fix: 'Declare the license.' });

  const isEsmOnly = manifest.type === 'module' && !JSON.stringify(manifest.exports ?? {}).includes('require');
  if (isEsmOnly && manifest.engines?.node === undefined)
    report({ tier: 'first', ids: 'K5', surface: 'packaging', detail: 'ESM-only with no "engines.node". A consumer\'s compiler reports nothing under some resolution settings, so the failure appears only at run time.', fix: 'Set engines.node and state the floor in the README\'s first section.' });

  // --- files the manifest promises ---------------------------------------
  ['main', 'types', 'module'].forEach((field) => {
    const target = manifest[field];
    if (typeof target === 'string' && !existsSync(join(dir, target)))
      report({ tier: 'first', ids: 'K12', surface: 'packaging', detail: `"${field}" points at ${target}, which does not exist here.`, fix: 'Build before publishing, and run publint plus attw in CI.' });
  });

  const packed = listPackedFiles(dir);

  // --- README -------------------------------------------------------------
  const readmePath = findReadme(dir);
  if (readmePath === null) {
    report({ tier: 'first', ids: 'RM1', surface: 'readme', detail: 'No README. This file is what the registry renders and what an agent greps in node_modules.', fix: 'Add one, opening with a runnable example.' });
  } else {
    const readme = readTextFile(readmePath);
    const block = firstCodeBlock(readme);
    if (block === null) {
      report({ tier: 'first', ids: 'RM1', surface: 'readme', detail: 'The README has no fenced code block.', fix: 'Put one complete, runnable example first.' });
    } else if (!/\b(import|require|from)\b/.test(block)) {
      report({ tier: 'first', ids: 'RM1', surface: 'readme', detail: 'The first code block has no import line, so it does not run as pasted.', fix: 'Include every import in the first block, and run the block in CI.' });
    }
    const firstFenceIndex = readme.indexOf('```');
    const linesBeforeExample = firstFenceIndex < 0 ? Infinity : readme.slice(0, firstFenceIndex).split('\n').length;
    if (linesBeforeExample > 25)
      report({ tier: 'note', ids: 'RM1', surface: 'readme', detail: `The first code block starts ${linesBeforeExample} lines in.`, fix: 'Move the runnable example above the feature list and badges.' });

    relativeLinkTargets(readme).forEach((target) => {
      const onDisk = existsSync(join(dir, target));
      const shipped = packed === null ? null : packed.includes(target.replace(/^\.\//, ''));
      if (!onDisk) report({ tier: 'first', ids: 'K2', surface: 'readme', detail: `The README links to ${target}, which does not exist in the package directory.`, fix: 'Ship the file, or link to its URL on the documentation site.' });
      else if (shipped === false) report({ tier: 'first', ids: 'K2', surface: 'readme', detail: `The README links to ${target}, which exists here but is excluded from the tarball.`, fix: 'Add it to "files", or link to the hosted copy.' });
    });
  }

  // --- the type surface ---------------------------------------------------
  const declarations = collectDeclarationFiles(dir);
  if (declarations.length === 0) {
    report({ tier: 'first', ids: 'T1, V5', surface: 'types', detail: 'No declaration files. The channel an agent reads first does not exist.', fix: 'Ship first-party .d.ts inside the package.' });
  } else {
    let exported = 0;
    let documented = 0;
    let examples = 0;
    let deprecated = 0;
    let throwsTags = 0;
    let seeTags = 0;
    let enums = 0;
    let wideSignatures = 0;
    let codeField = false;
    let errorClasses = 0;
    let barrelOnly = 0;

    declarations.forEach((path) => {
      const source = readTextFile(path) ?? '';
      const coverage = measureDocCoverage(source);
      exported += coverage.exported;
      documented += coverage.documented;
      examples += (source.match(/@example/g) ?? []).length;
      deprecated += (source.match(/@deprecated/g) ?? []).length;
      throwsTags += (source.match(/@throws/g) ?? []).length;
      seeTags += (source.match(/@see/g) ?? []).length;
      enums += (source.match(/^\s*export\s+(declare\s+)?enum\b/gm) ?? []).length;
      errorClasses += (source.match(/^\s*export\s+declare\s+class\s+\w*Error\b/gm) ?? []).length;
      if (/\bcode\s*[:?]\s*(string|'[^']+'|"[^"]+")/.test(source)) codeField = true;
      (source.match(/\((?:[^()]*)\)\s*:/g) ?? []).forEach((signature) => {
        const depth = signature.split(',').length;
        if (depth >= 3) wideSignatures += 1;
      });
      const entryTarget = typeof manifest.types === 'string' ? join(dir, manifest.types) : null;
      const isEntry = path === entryTarget || /(^|\/)index\.d\.(ts|cts|mts)$/.test(path);
      const bodyLines = source.split('\n').filter((line) => line.trim() !== '');
      if (isEntry && bodyLines.length > 0 && bodyLines.every((line) => /^\s*export\s+(\*|\{)/.test(line))) barrelOnly += 1;
    });

    const coveragePercent = exported === 0 ? 0 : Math.round((documented / exported) * 100);
    if (coveragePercent < 80)
      report({ tier: 'first', ids: 'T1, T15', surface: 'types', detail: `${documented} of ${exported} exported declarations carry a doc comment (${coveragePercent}%).`, fix: 'Write each comment as a tool description: what it does, when to use it, when not to.' });
    if (examples === 0)
      report({ tier: 'first', ids: 'T2', surface: 'types', detail: 'No @example anywhere in the declaration files.', fix: 'Add a runnable @example to every public export.' });
    if (throwsTags === 0 && exported > 5)
      report({ tier: 'next', ids: 'T11', surface: 'types', detail: 'No @throws. Preconditions the type cannot express have no other carrier.', fix: 'State each precondition with @throws — units, required fields, valid ranges.' });
    if (seeTags === 0 && exported > 5)
      report({ tier: 'next', ids: 'T13', surface: 'types', detail: 'No @see cross-links between related exports.', fix: 'Link each export to the ones a caller needs next.' });
    if (enums > 0)
      report({ tier: 'next', ids: 'T6', surface: 'types', detail: `${enums} exported enum(s).`, fix: 'Prefer a string literal union or an as-const object, so a wrong value names the accepted set in the error.' });
    if (wideSignatures > 0)
      report({ tier: 'next', ids: 'T4', surface: 'types', detail: `${wideSignatures} signature(s) appear to take three or more parameters.`, fix: 'Collapse them into one named options object.' });
    if (barrelOnly > 0)
      report({ tier: 'note', ids: 'K15, P1', surface: 'types', detail: 'The entry declaration file only re-exports, so an agent that opens it first learns nothing about the API.', fix: 'Keep the re-exports, and name one canonical deep import path in the first example.' });
    if (errorClasses === 0)
      report({ tier: 'next', ids: 'E1', surface: 'errors', detail: 'No exported class whose name ends in Error.', fix: 'Export a named error class per failure mode, so callers can branch on the type.' });
    else if (!codeField)
      report({ tier: 'next', ids: 'E4', surface: 'errors', detail: 'Error classes are exported, but no declaration carries a "code" property.', fix: 'Attach a short stable code beside the prose, and keep it stable across releases.' });
    if (deprecated > 0)
      report({ tier: 'note', ids: 'T3, V1', surface: 'types', detail: `${deprecated} @deprecated tag(s). The compiler stays silent on these — the tag reaches hover only.`, fix: 'Pair each one with a runtime warning naming the replacement.' });
  }

  // --- published output ---------------------------------------------------
  const javascriptFiles = listFilesRecursively(dir).filter((path) => ['.js', '.mjs', '.cjs'].includes(extname(path)) && !path.includes('/src/'));
  const minified = javascriptFiles.filter((path) => {
    const source = readTextFile(path) ?? '';
    const longest = source.split('\n').reduce((max, line) => Math.max(max, line.length), 0);
    return longest > 1000;
  });
  if (minified.length > 0)
    report({ tier: 'next', ids: 'P1', surface: 'tarball', detail: `${minified.length} published JavaScript file(s) look minified (lines over 1000 characters).`, fix: 'Publish unmangled output so a grep for an exported name finds it.' });

  if (existsSync(join(dir, 'llms.txt')))
    report({ tier: 'note', ids: 'M3', surface: 'tarball', detail: 'llms.txt ships inside the package. Zero of about 40 inspected packages do this, and the specification scopes itself to website roots.', fix: 'Serve it from the documentation domain instead, and verify the response body.' });

  return findings;
};

// --- output ---------------------------------------------------------------

const TIER_LABEL = {
  first: 'DO FIRST — channels you own outright (R1, R2, R6)',
  next: 'DO NEXT',
  note: 'WORTH KNOWING',
};

/** Prints the findings as grouped text. */
const printReport = ({ findings, dir }) => {
  console.log(`\nagent-readability audit — ${dir}\n`);
  if (findings.length === 0) {
    console.log('No mechanical findings. The judgement checks remain: read the .d.ts as an agent would, and reproduce one wrong call.\n');
    return;
  }
  const sorted = [...findings].sort((left, right) => TIER_ORDER[left.tier] - TIER_ORDER[right.tier]);
  let currentTier = null;
  sorted.forEach((finding) => {
    if (finding.tier !== currentTier) {
      currentTier = finding.tier;
      console.log(`\n${TIER_LABEL[currentTier]}\n${'-'.repeat(TIER_LABEL[currentTier].length)}`);
    }
    console.log(`\n  [${finding.ids}] ${finding.surface}`);
    console.log(`  ${finding.detail}`);
    console.log(`  Fix: ${finding.fix}`);
  });
  const firstCount = findings.filter((finding) => finding.tier === 'first').length;
  console.log(`\n\n${findings.length} finding(s); ${firstCount} in the do-first tier.`);
  console.log('Practice identifiers resolve in references/practices.md.\n');
};

const args = process.argv.slice(2);
const wantsJson = args.includes('--json');
const targetDir = args.find((arg) => !arg.startsWith('--')) ?? process.cwd();
const results = auditPackage(targetDir);

if (wantsJson) console.log(JSON.stringify({ dir: relative(process.cwd(), targetDir) || '.', findings: results }, null, 2));
else printReport({ findings: results, dir: targetDir });

process.exit(results.some((finding) => finding.tier === 'first') ? 1 : 0);
