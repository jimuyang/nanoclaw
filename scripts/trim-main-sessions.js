#!/usr/bin/env node
/**
 * Trim only the main session (stored in database) for each group
 * Keeps the last N messages to reduce token consumption
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(PROJECT_ROOT, 'data', 'sessions');
const DB_PATH = path.join(PROJECT_ROOT, 'store', 'messages.db');
const KEEP_COUNT = parseInt(process.env.SESSION_KEEP_COUNT || '50', 10);
const DRY_RUN = process.env.DRY_RUN === 'true';

function trimSessionFile(sessionFile, totalMessages) {
  if (totalMessages <= KEEP_COUNT) {
    return { trimmed: false, total: totalMessages };
  }

  if (DRY_RUN) {
    console.log(`[DRY RUN] Would trim ${path.basename(sessionFile)}: ${totalMessages} -> ${KEEP_COUNT}`);
    return { trimmed: false, total: totalMessages, wouldTrim: totalMessages - KEEP_COUNT };
  }

  // Read all lines
  const lines = fs.readFileSync(sessionFile, 'utf-8')
    .split('\n')
    .filter(line => line.trim());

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

function main() {
  console.log(`Trim main sessions: keep last ${KEEP_COUNT} messages per session`);

  // Open database
  if (!fs.existsSync(DB_PATH)) {
    console.error(`Database not found: ${DB_PATH}`);
    process.exit(1);
  }

  const db = new Database(DB_PATH);

  // Get all main sessions from database
  const sessions = db.prepare('SELECT group_folder, session_id FROM sessions').all();
  db.close();

  if (sessions.length === 0) {
    console.log('No sessions found in database');
    return;
  }

  console.log(`Found ${sessions.length} main sessions in database\n`);

  let totalTrimmed = 0;
  let totalRemoved = 0;

  for (const { group_folder, session_id } of sessions) {
    const sessionFile = path.join(
      DATA_DIR,
      group_folder,
      '.claude',
      'projects',
      '-workspace-group',
      `${session_id}.jsonl`
    );

    if (!fs.existsSync(sessionFile)) {
      console.log(`Group: ${group_folder}`);
      console.log(`  ✗ Session file not found: ${session_id}.jsonl`);
      continue;
    }

    // Count messages
    const lines = fs.readFileSync(sessionFile, 'utf-8')
      .split('\n')
      .filter(line => line.trim());
    const totalMessages = lines.length;

    console.log(`Group: ${group_folder}`);
    console.log(`  Session: ${session_id}.jsonl (${totalMessages} messages)`);

    const result = trimSessionFile(sessionFile, totalMessages);

    if (result.trimmed) {
      console.log(`  ✓ Trimmed: ${result.total} -> ${result.kept} messages (removed ${result.removed})`);
      console.log(`  ✓ Backup: ${path.basename(result.backup)}`);
      totalTrimmed++;
      totalRemoved += result.removed;
    } else if (result.wouldTrim) {
      console.log(`  - Would trim: ${result.total} -> ${KEEP_COUNT} messages`);
    } else {
      console.log(`  ✓ No trimming needed (${totalMessages} <= ${KEEP_COUNT})`);
    }
    console.log();
  }

  if (totalTrimmed > 0) {
    console.log(`✓ Trimmed ${totalTrimmed} main sessions, removed ${totalRemoved} old messages`);
  } else {
    console.log('✓ No sessions need trimming');
  }
}

main();
