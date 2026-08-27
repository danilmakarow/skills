#!/usr/bin/env node

// Ships this repository's skills to every AI harness on this machine.
//
// Three harnesses read skills three different ways:
//
//   Claude Code  a plugin installed from this directory registered as a
//                marketplace. The install COPIES the files, and
//                `claude plugin update` only copies again when the version
//                changes, so this script bumps the patch version first.
//   Codex        the same plugin and marketplace format, declared as TOML
//                blocks in ~/.codex/config.toml. Codex ships no CLI, so the
//                blocks are appended as text and Codex is restarted by hand.
//   Pi           a list of skill directories in ~/.pi/agent/settings.json.
//                Pi reads the directory live, so it needs registering once
//                and never needs shipping again.
//
// The script reads its own plugin and marketplace names from
// .claude-plugin/, so the same file works unchanged in every skills
// repository. It has no dependencies.
//
// Usage:
//   ./ship                 bump the patch version, then ship everywhere
//   ./ship --dry-run       report what would change, write nothing
//   ./ship --no-bump       ship without bumping (Claude Code will skip)
//   ./ship --only pi       ship to one harness (claude | codex | pi)
//   ./ship --status        report registration state, change nothing

import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOME = homedir();
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN_FILE = join(ROOT, '.claude-plugin', 'plugin.json');
const MARKETPLACE_FILE = join(ROOT, '.claude-plugin', 'marketplace.json');
const SKILLS_DIR = join(ROOT, 'skills');
const CODEX_CONFIG = join(HOME, '.codex', 'config.toml');
const PI_SETTINGS = join(HOME, '.pi', 'agent', 'settings.json');
const CLAUDE_CACHE = join(HOME, '.claude', 'plugins', 'cache');
const HARNESSES = ['claude', 'codex', 'pi'];
const KEEP_VERSIONS = 2;
const SEMVER_DIR = /^\d+\.\d+\.\d+$/;

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

const writeJson = (file, value) => {
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};

const backup = (file) => {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const target = `${file}.backup-${stamp}`;
  copyFileSync(file, target);
  return target;
};

const tildePath = (path) =>
  path.startsWith(HOME) ? `~${path.slice(HOME.length)}` : path;

const run = (command, args) => {
  try {
    const stdout = execFileSync(command, args, { encoding: 'utf8' });
    return { ok: true, stdout };
  } catch (error) {
    const stdout = error.stdout ?? '';
    const stderr = error.stderr ?? String(error.message);
    return { ok: false, stdout, stderr };
  }
};

const hasCommand = (command) => run('which', [command]).ok;

const parseFlags = (argv) => {
  const flags = {
    dryRun: false,
    bump: true,
    status: false,
    help: false,
    only: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') flags.dryRun = true;
    else if (arg === '--no-bump') flags.bump = false;
    else if (arg === '--status') flags.status = true;
    else if (arg === '--help' || arg === '-h') flags.help = true;
    else if (arg === '--only') {
      const value = argv[++i];
      if (!HARNESSES.includes(value)) {
        throw new Error(
          `--only takes one of ${HARNESSES.join(', ')}, got "${value}"`,
        );
      }
      flags.only = value;
    } else throw new Error(`unknown flag "${arg}"`);
  }
  return flags;
};

const readIdentity = () => {
  const plugin = readJson(PLUGIN_FILE);
  const marketplace = readJson(MARKETPLACE_FILE);
  const entry = marketplace.plugins.find((it) => it.name === plugin.name);
  if (!entry) {
    throw new Error(
      `marketplace.json lists no plugin named "${plugin.name}"`,
    );
  }
  if (entry.version !== plugin.version) {
    throw new Error(
      `version disagreement: plugin.json says ${plugin.version}, ` +
        `marketplace.json says ${entry.version}`,
    );
  }
  return {
    pluginName: plugin.name,
    marketplaceName: marketplace.name,
    version: plugin.version,
    id: `${plugin.name}@${marketplace.name}`,
  };
};

const bumpPatch = (identity, flags) => {
  const [major, minor, patch] = identity.version.split('.').map(Number);
  const next = `${major}.${minor}.${patch + 1}`;
  if (flags.dryRun) {
    console.log(`  would bump ${identity.version} -> ${next}`);
    return next;
  }
  const plugin = readJson(PLUGIN_FILE);
  const marketplace = readJson(MARKETPLACE_FILE);
  plugin.version = next;
  marketplace.metadata.version = next;
  for (const entry of marketplace.plugins) {
    if (entry.name === identity.pluginName) entry.version = next;
  }
  writeJson(PLUGIN_FILE, plugin);
  writeJson(MARKETPLACE_FILE, marketplace);
  console.log(`  version ${identity.version} -> ${next}`);
  return next;
};

const countSkills = () => {
  if (!existsSync(SKILLS_DIR)) return 0;
  return readdirSync(SKILLS_DIR, { withFileTypes: true }).filter(
    (entry) => entry.isDirectory(),
  ).length;
};

const pruneClaudeVersions = (identity, flags) => {
  const dir = join(CLAUDE_CACHE, identity.marketplaceName,
    identity.pluginName);
  if (!existsSync(dir)) return;
  const versions = readdirSync(dir)
    .filter((name) => SEMVER_DIR.test(name))
    .sort((a, b) => {
      const left = a.split('.').map(Number);
      const right = b.split('.').map(Number);
      for (let i = 0; i < 3; i++) {
        if (left[i] !== right[i]) return right[i] - left[i];
      }
      return 0;
    });
  const stale = versions.slice(KEEP_VERSIONS);
  for (const version of stale) {
    if (flags.dryRun) console.log(`  would prune cached ${version}`);
    else {
      rmSync(join(dir, version), { recursive: true, force: true });
      console.log(`  pruned cached ${version}`);
    }
  }
};

const claudeState = (identity) => {
  const markets = run('claude', ['plugin', 'marketplace', 'list', '--json']);
  const plugins = run('claude', ['plugin', 'list', '--json']);
  const marketNames = markets.ok
    ? JSON.parse(markets.stdout).map((it) => it.name)
    : [];
  const pluginIds = plugins.ok
    ? JSON.parse(plugins.stdout).map((it) => it.id)
    : [];
  return {
    marketplaceRegistered: marketNames.includes(identity.marketplaceName),
    pluginInstalled: pluginIds.includes(identity.id),
  };
};

const shipClaude = (identity, flags) => {
  console.log('claude code');
  if (!hasCommand('claude')) {
    console.log('  skipped: the claude CLI is not on PATH');
    return;
  }
  const state = claudeState(identity);
  if (!state.marketplaceRegistered) {
    if (flags.dryRun) {
      console.log(`  would add marketplace ${identity.marketplaceName}`);
    } else {
      const added = run('claude',
        ['plugin', 'marketplace', 'add', ROOT]);
      console.log(added.ok
        ? `  added marketplace ${identity.marketplaceName}`
        : `  FAILED to add marketplace: ${added.stderr.trim()}`);
      if (!added.ok) return;
    }
  } else if (flags.dryRun) {
    console.log(`  would refresh marketplace ${identity.marketplaceName}`);
  } else {
    const updated = run('claude',
      ['plugin', 'marketplace', 'update', identity.marketplaceName]);
    console.log(updated.ok
      ? `  refreshed marketplace ${identity.marketplaceName}`
      : `  FAILED to refresh marketplace: ${updated.stderr.trim()}`);
  }

  if (!state.pluginInstalled) {
    if (flags.dryRun) console.log(`  would install ${identity.id}`);
    else {
      const installed = run('claude', ['plugin', 'install', identity.id]);
      console.log(installed.ok
        ? `  installed ${identity.id}`
        : `  FAILED to install: ${installed.stderr.trim()}`);
    }
  } else if (flags.dryRun) {
    console.log(`  would update ${identity.id}`);
  } else {
    const updated = run('claude', ['plugin', 'update', identity.id]);
    const line = updated.stdout.trim().split('\n').pop() ?? '';
    console.log(updated.ok
      ? `  ${line.replace(/^[✔✘]\s*/, '')}`
      : `  FAILED to update: ${updated.stderr.trim()}`);
  }
  pruneClaudeVersions(identity, flags);
  console.log('  restart Claude Code to load the new copy');
};

const codexBlocks = (identity) => {
  const marketplace = [
    `[marketplaces.${identity.marketplaceName}]`,
    'source_type = "local"',
    `source = "${ROOT}"`,
  ].join('\n');
  const plugin = [
    `[plugins."${identity.id}"]`,
    'enabled = true',
  ].join('\n');
  return { marketplace, plugin };
};

const shipCodex = (identity, flags) => {
  console.log('codex');
  if (!existsSync(CODEX_CONFIG)) {
    console.log(`  skipped: ${tildePath(CODEX_CONFIG)} does not exist`);
    return;
  }
  const config = readFileSync(CODEX_CONFIG, 'utf8');
  const blocks = codexBlocks(identity);
  const missing = [];
  if (!config.includes(`[marketplaces.${identity.marketplaceName}]`)) {
    missing.push(blocks.marketplace);
  }
  if (!config.includes(`[plugins."${identity.id}"]`)) {
    missing.push(blocks.plugin);
  }
  if (missing.length === 0) {
    console.log('  already registered; Codex re-reads the directory itself');
    return;
  }
  if (flags.dryRun) {
    console.log(`  would append to ${tildePath(CODEX_CONFIG)}:`);
    const preview = missing.join('\n\n').split('\n');
    for (const line of preview) console.log(`    ${line}`);
    return;
  }
  const saved = backup(CODEX_CONFIG);
  const addition = `\n${missing.join('\n\n')}\n`;
  writeFileSync(CODEX_CONFIG, `${config.trimEnd()}\n${addition}`);
  console.log(`  registered in ${tildePath(CODEX_CONFIG)}`);
  console.log(`  backup: ${tildePath(saved)}`);
  console.log('  restart Codex to load it');
};

const shipPi = (flags) => {
  console.log('pi');
  if (!existsSync(PI_SETTINGS)) {
    console.log(`  skipped: ${tildePath(PI_SETTINGS)} does not exist`);
    return;
  }
  const settings = readJson(PI_SETTINGS);
  const entry = tildePath(SKILLS_DIR);
  const registered = Array.isArray(settings.skills)
    ? settings.skills.includes(entry)
    : false;
  if (registered) {
    console.log(`  already registered: ${entry}`);
    console.log(`  pi reads it live; ${countSkills()} skills visible`);
    return;
  }
  if (flags.dryRun) {
    console.log(`  would add ${entry} to skills[]`);
    return;
  }
  const saved = backup(PI_SETTINGS);
  const skills = Array.isArray(settings.skills) ? settings.skills : [];
  writeJson(PI_SETTINGS, { ...settings, skills: [...skills, entry] });
  console.log(`  registered ${entry}`);
  console.log(`  backup: ${tildePath(saved)}`);
  console.log('  pi reads it live; no further shipping needed');
};

const reportStatus = (identity) => {
  console.log(`${identity.id} v${identity.version}`);
  console.log(`  source: ${tildePath(ROOT)}`);
  console.log(`  skills: ${countSkills()}`);
  const claude = hasCommand('claude')
    ? claudeState(identity)
    : { marketplaceRegistered: false, pluginInstalled: false };
  console.log(`  claude marketplace: ${claude.marketplaceRegistered}`);
  console.log(`  claude plugin:      ${claude.pluginInstalled}`);
  const codex = existsSync(CODEX_CONFIG)
    ? readFileSync(CODEX_CONFIG, 'utf8').includes(`[plugins."${identity.id}"]`)
    : false;
  console.log(`  codex plugin:       ${codex}`);
  const pi = existsSync(PI_SETTINGS)
    ? (readJson(PI_SETTINGS).skills ?? []).includes(tildePath(SKILLS_DIR))
    : false;
  console.log(`  pi skills entry:    ${pi}`);
};

const main = () => {
  const flags = parseFlags(process.argv.slice(2));
  if (flags.help) {
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8')
      .split('\n')
      .filter((line) => line.startsWith('//'))
      .map((line) => line.slice(3))
      .join('\n'));
    return;
  }
  const identity = readIdentity();
  if (flags.status) {
    reportStatus(identity);
    return;
  }
  console.log(`shipping ${identity.id} from ${tildePath(ROOT)}`);
  if (countSkills() === 0) {
    console.log('warning: skills/ holds no skill directories yet');
  }
  const wantsClaude = flags.only === null || flags.only === 'claude';
  if (flags.bump && wantsClaude) bumpPatch(identity, flags);
  const shipped = readIdentity();
  if (wantsClaude) shipClaude(shipped, flags);
  if (flags.only === null || flags.only === 'codex') {
    shipCodex(shipped, flags);
  }
  if (flags.only === null || flags.only === 'pi') shipPi(flags);
};

try {
  main();
} catch (error) {
  console.error(`ship: ${error.message}`);
  process.exit(1);
}
