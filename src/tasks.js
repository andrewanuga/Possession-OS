'use strict';
// Reads a Kiro spec tasks.md and counts checkbox progress.
// Kiro writes tasks as "- [ ] 1. Title" / "- [x] 1.1 Sub-task"; "- [-]" means in progress.

const fs = require('fs');

function parseTasks(markdown) {
  const re = /^\s*[-*]\s*\[( |x|X|-)\]/gm;
  let done = 0;
  let total = 0;
  let m;
  while ((m = re.exec(String(markdown || ''))) !== null) {
    total += 1;
    if (m[1] === 'x' || m[1] === 'X') done += 1;
  }
  return { done, total };
}

function readTasksFile(filePath) {
  try {
    return parseTasks(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return null; // file missing or unreadable: feature simply stays off
  }
}

module.exports = { parseTasks, readTasksFile };
