#!/usr/bin/env node
/**
 * Trim session history to keep only the last N messages
 * Usage: node trim-session.js <session-file> [keep-count]
 */
const fs = require('fs');
const path = require('path');

const sessionFile = process.argv[2];
const keepCount = parseInt(process.argv[3] || '50', 10);

if (!sessionFile) {
  console.error('Usage: node trim-session.js <session-file> [keep-count]');
  process.exit(1);
}

if (!fs.existsSync(sessionFile)) {
  console.error(`File not found: ${sessionFile}`);
  process.exit(1);
}

const lines = fs.readFileSync(sessionFile, 'utf-8')
  .split('\n')
  .filter(line => line.trim());

const totalMessages = lines.length;

if (totalMessages <= keepCount) {
  console.log(`Session has ${totalMessages} messages, no trimming needed (keep ${keepCount})`);
  process.exit(0);
}

// Keep the last N messages
const trimmedLines = lines.slice(-keepCount);

// Backup original file
const backupFile = sessionFile + '.backup-' + Date.now();
fs.copyFileSync(sessionFile, backupFile);
console.log(`Backed up to: ${backupFile}`);

// Write trimmed session
fs.writeFileSync(sessionFile, trimmedLines.join('\n') + '\n');

console.log(`Trimmed session from ${totalMessages} to ${keepCount} messages`);
console.log(`Removed ${totalMessages - keepCount} old messages`);
