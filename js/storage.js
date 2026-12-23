(function (global) {
  "use strict";

  const STORAGE_KEY = "lab_record_tracker_v1";
  const VALID_STATUSES = ["Pending", "Submitted", "Verified", "Late"];

  const SEED_RECORDS = [
    {
      id: "rec-101",
      rollNo: "CS2026-001",
      studentName: "Asha Nair",
      subject: "Data Structures",
      experiment: "Exp 1 - Array Operations",
      submissionDate: "2026-12-10",
      status: "Verified",
      remarks: "Clean implementation and viva completed"
    },
    {
      id: "rec-102",
      rollNo: "CS2026-002",
      studentName: "Rohan Verma",
      subject: "Data Structures",
      experiment: "Exp 1 - Array Operations",
      submissionDate: "2026-12-11",
      status: "Submitted",
      remarks: "Awaiting faculty sign-off"
    },
    {
      id: "rec-103",
      rollNo: "CS2026-003",
      studentName: "Meera Krishnan",
      subject: "DBMS",
      experiment: "Exp 2 - SQL Joins",
      submissionDate: "2026-12-14",
      status: "Pending",
      remarks: "Record notebook not submitted yet"
    },
    {
      id: "rec-104",
      rollNo: "CS2026-004",
      studentName: "Arjun Rao",
      subject: "Operating Systems",
      experiment: "Exp 2 - CPU Scheduling",
      submissionDate: "2026-12-09",
      status: "Late",
      remarks: "Submitted 2 days after deadline"
    }
  ];

  function createId() {
    return "rec-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
  }

  function validateRecordInput(record) {
    if (!record || typeof record !== "object") {
      throw new Error("Record must be an object.");
    }
    const required = ["rollNo", "studentName", "subject", "experiment", "submissionDate", "status"];
    for (const field of required) {
      if (!record[field] || String(record[field]).trim() === "") {
        throw new Error("Missing required field: " + field);
      }
    }
    if (!VALID_STATUSES.includes(record.status)) {
      throw new Error("Invalid status: " + record.status);
    }
    return true;
  }

  function getMemoryStore() {
    if (!global.__LAB_TRACKER_MEMORY__) {
      global.__LAB_TRACKER_MEMORY__ = SEED_RECORDS.map((item) => ({ ...item }));
    }
    return global.__LAB_TRACKER_MEMORY__;
  }

  function hasLocalStorage() {
    try {
      return typeof global.localStorage !== "undefined" && global.localStorage !== null;
    } catch (_err) {
      return false;
    }
  }

  function getRecords() {
    if (!hasLocalStorage()) {
      return getMemoryStore().map((item) => ({ ...item }));
    }
    const raw = global.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveRecords(SEED_RECORDS);
      return SEED_RECORDS.map((item) => ({ ...item }));
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveRecords(records) {
    if (!Array.isArray(records)) {
      throw new Error("Records must be an array.");
    }
    if (!hasLocalStorage()) {
      global.__LAB_TRACKER_MEMORY__ = records.map((item) => ({ ...item }));
      return;
    }
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  function addRecord(input) {
    validateRecordInput(input);
    const records = getRecords();
    const newRecord = {
      id: createId(),
      rollNo: String(input.rollNo).trim(),
      studentName: String(input.studentName).trim(),
      subject: String(input.subject).trim(),
      experiment: String(input.experiment).trim(),
      submissionDate: String(input.submissionDate).trim(),
      status: input.status,
      remarks: input.remarks ? String(input.remarks).trim() : ""
    };
    records.unshift(newRecord);
    saveRecords(records);
    return newRecord;
  }

  function updateRecord(id, patch) {
    const records = getRecords();
    const index = records.findIndex((item) => item.id === id);
    if (index === -1) {
      return null;
    }
    const updated = { ...records[index], ...patch, id };
    validateRecordInput(updated);
    records[index] = updated;
    saveRecords(records);
    return updated;
  }

  function deleteRecord(id) {
    const records = getRecords();
    const filtered = records.filter((item) => item.id !== id);
    if (filtered.length === records.length) {
      return false;
    }
    saveRecords(filtered);
    return true;
  }

  function getSummary(records) {
    const list = Array.isArray(records) ? records : getRecords();
    const summary = {
      total: list.length,
      verified: 0,
      submitted: 0,
      pending: 0,
      late: 0,
      completionRate: 0
    };
    for (const rec of list) {
      if (rec.status === "Verified") summary.verified += 1;
      else if (rec.status === "Submitted") summary.submitted += 1;
      else if (rec.status === "Late") summary.late += 1;
      else summary.pending += 1;
    }
    if (summary.total > 0) {
      summary.completionRate = Math.round(((summary.verified + summary.submitted) / summary.total) * 100);
    }
    return summary;
  }

  const LabStorage = {
    STORAGE_KEY,
    VALID_STATUSES,
    SEED_RECORDS,
    validateRecordInput,
    getRecords,
    saveRecords,
    addRecord,
    updateRecord,
    deleteRecord,
    getSummary
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = LabStorage;
  }
  global.LabStorage = LabStorage;
})(typeof window !== "undefined" ? window : globalThis);
