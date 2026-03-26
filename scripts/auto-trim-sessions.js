#!/usr/bin/env node
/**
 * Auto-trim all session files to keep only the last N messages
 * Runs before container starts to reduce token consumption
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data', 'sessions');
const KEEP_COUNT = parseInt(process.env.SESSION_KEEP_COUNT || '50', 10);
const DRY_RUN = process.env.DRY_RUN === 'true';

function trimSessionFile(sessionFile) {
  const lines = fs.readFileSync(sessionFile, 'utf-8')
    .split('\n')
    .filter(line => line.trim());

  const totalMessages = lines.length;

  if (totalMessages <= KEEP_COUNT) {
    return { trimmed: false, total: totalMessages };
  }

  if (DRY_RUN) {
    console.log(`[DRY RUN] Would trim ${sessionFile}: ${totalMessages} -> ${KEEP_COUNT}`);
    return { trimmed: false, total: totalMessages, wouldTrim: totalMessages - KEEP_COUNT };
  }

  // Keep the last N messages
  const trimmedLines = lines.slice(-KEEP_COUNT);

  // Backup original file
  const backupFile = sessionFile + '.backup-' + Date.now();
  fs.copyFileSync(sessionFile, backupFile);

  // Write trimmed session
  fs.writeFileSync(sessionFile, trimmedLines.join('\n') + '\n');

  return {
    trimmed: true,
    total: totalMessages,
    kept: KEEP_COUNT,
    removed: totalMessages - KEEP_COUNT,
    backup: backupFile
  };
}

function findSessionFiles(groupDir) {
  const sessions = [];
  const projectsDir = path.join(groupDir, '.claude', 'projects', '-workspace-group');

  if (!fs.existsSync(projectsDir)) {
    return sessions;
  }

  for (const file of fs.readdirSync(projectsDir)) {
    if (file.endsWith('.jsonl') && !file.includes('.backup-')) {
      sessions.push(path.join(projectsDir, file));
    }
  }

  return sessions;
}

function main() {
  console.log(`Auto-trim sessions: keep last ${KEEP_COUNT} messages per session`);

  if (!fs.existsSync(DATA_DIR)) {
    console.log('No sessions directory found');
    return;
  }

  let totalTrimmed = 0;
  let totalRemoved = 0;

  for (const groupName of fs.readdirSync(DATA_DIR)) {
    const groupDir = path.join(DATA_DIR, groupName);

    if (!fs.statSync(groupDir).isDirectory()) {
      continue;
    }

    const sessionFiles = findSessionFiles(groupDir);

    if (sessionFiles.length === 0) {
      continue;
    }

    console.log(`\nGroup: ${groupName} (${sessionFiles.length} sessions)`);

    for (const sessionFile of sessionFiles) {
      const result = trimSessionFile(sessionFile);

      if (result.trimmed) {
        console.log(`  ✓ Trimmed ${path.basename(sessionFile)}: ${result.total} -> ${result.kept} messages (removed ${result.removed})`);
        totalTrimmed++;
        totalRemoved += result.removed;
      } else if (result.wouldTrim) {
        console.log(`  - Would trim ${path.basename(sessionFile)}: ${result.total} -> ${KEEP_COUNT} messages`);
      }
    }
  }

  if (totalTrimmed > 0) {
    console.log(`\n✓ Trimmed ${totalTrimmed} sessions, removed ${totalRemoved} old messages`);
  } else {
    console.log('\n✓ No sessions need trimming');
  }
}

main();
