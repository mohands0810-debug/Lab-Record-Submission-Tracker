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

function testAnalyticsModule() {
  const LabAnalytics = require(path.join(ROOT, "js", "analytics.js"));

  const sample = [
    {
      rollNo: "CS2026-001",
      studentName: "Asha Nair",
      subject: "DBMS",
      experiment: "Exp 1",
      submissionDate: "2026-12-10",
      status: "Verified",
      remarks: 'Good, "neat"'
    },
    {
      rollNo: "CS2026-002",
      studentName: "Rohan Verma",
      subject: "DBMS",
      experiment: "Exp 1",
      submissionDate: "2026-12-11",
      status: "Pending",
      remarks: ""
    },
    {
      rollNo: "CS2026-003",
      studentName: "Meera Krishnan",
      subject: "Data Structures",
      experiment: "Exp 2",
      submissionDate: "2026-12-12",
      status: "Submitted",
      remarks: "Uploaded"
    }
  ];

  const stats = LabAnalytics.getSubjectStats(sample);
  assert.strictEqual(stats.length, 2);
  assert.strictEqual(stats[0].subject, "Data Structures");
  assert.strictEqual(stats[0].completionRate, 100);
  assert.strictEqual(stats[1].subject, "DBMS");
  assert.strictEqual(stats[1].completed, 1);
  assert.strictEqual(stats[1].total, 2);
  assert.strictEqual(stats[1].completionRate, 50);

  const csv = LabAnalytics.buildCsv(sample);
  const lines = csv.split("\r\n");
  assert.strictEqual(lines.length, 4);
  assert.ok(lines[0].startsWith("Roll No,Student Name,Subject"));
  assert.ok(lines[1].includes('"Good, ""neat"""'), "CSV should escape commas and quotes");
}

function run() {
  checkRequiredFiles();
  checkJsSyntaxAndCleanliness();
  testStorageModule();
  testAnalyticsModule();
  process.stdout.write("All checks and tests passed.\n");
}

run();
