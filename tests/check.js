"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");

function checkRequiredFiles() {
  const required = [
    "index.html",
    "css/styles.css",
    "js/storage.js",
    "js/app.js",
    "README.md",
    ".githooks/pre-commit",
    ".github/workflows/ci.yml"
  ];
  for (const rel of required) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), "Missing required file: " + rel);
  }
}

function checkJsSyntaxAndCleanliness() {
  const jsDir = path.join(ROOT, "js");
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js"));
  assert.ok(files.length > 0, "Expected at least one JS file in js/");

  for (const file of files) {
    const full = path.join(jsDir, file);
    execFileSync(process.execPath, ["--check", full]);

    const content = fs.readFileSync(full, "utf8");
    assert.ok(
      !/\bconsole\.log\s*\(|\bdebugger\b/.test(content),
      "Debug statement (console.log or debugger) found in js/" + file
    );
    assert.ok(
      !/^(<<<<<<<|=======|>>>>>>>)/m.test(content),
      "Merge conflict marker found in js/" + file
    );
  }
}

function testStorageModule() {
  const LabStorage = require(path.join(ROOT, "js", "storage.js"));

  // Start clean in memory store
  LabStorage.saveRecords([]);
  assert.strictEqual(LabStorage.getRecords().length, 0);

  // Add record
  const created = LabStorage.addRecord({
    rollNo: "CS2026-099",
    studentName: "Test Student",
    subject: "Computer Networks",
    experiment: "Exp 1 - Packet Tracer",
    submissionDate: "2026-12-23",
    status: "Submitted",
    remarks: "Initial upload"
  });
  assert.ok(created.id, "Created record should have an id");
  assert.strictEqual(LabStorage.getRecords().length, 1);

  // Update record
  const updated = LabStorage.updateRecord(created.id, { status: "Verified" });
  assert.strictEqual(updated.status, "Verified");

  // Summary calculation
  const summary = LabStorage.getSummary();
  assert.strictEqual(summary.total, 1);
  assert.strictEqual(summary.verified, 1);
  assert.strictEqual(summary.completionRate, 100);

  // Validation rejects invalid status
  assert.throws(() => {
    LabStorage.addRecord({
      rollNo: "CS2026-100",
      studentName: "Bad Status",
      subject: "DBMS",
      experiment: "Exp 1",
      submissionDate: "2026-12-23",
      status: "Unknown"
    });
  }, /Invalid status/);

  // Delete record
  assert.strictEqual(LabStorage.deleteRecord(created.id), true);
  assert.strictEqual(LabStorage.getRecords().length, 0);
}

function run() {
  checkRequiredFiles();
  checkJsSyntaxAndCleanliness();
  testStorageModule();
  process.stdout.write("All checks and tests passed.\n");
}

run();
