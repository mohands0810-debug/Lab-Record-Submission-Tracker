(function (global) {
  "use strict";

  const CSV_HEADERS = [
    "Roll No",
    "Student Name",
    "Subject",
    "Experiment",
    "Submission Date",
    "Status",
    "Remarks"
  ];

  function escapeCsvCell(value) {
    const str = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function escapeHtml(value) {
    if (global.LabApp && typeof global.LabApp.escapeHtml === "function") {
      return global.LabApp.escapeHtml(value);
    }
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSubjectStats(records) {
    const list = Array.isArray(records) ? records : [];
    const bySubject = new Map();

    for (const rec of list) {
      const subject = rec && rec.subject ? String(rec.subject).trim() : "General";
      if (!bySubject.has(subject)) {
        bySubject.set(subject, {
          subject,
          total: 0,
          verified: 0,
          submitted: 0,
          pending: 0,
          late: 0,
          completed: 0,
          completionRate: 0
        });
      }
      const entry = bySubject.get(subject);
      entry.total += 1;
      if (rec.status === "Verified") entry.verified += 1;
      else if (rec.status === "Submitted") entry.submitted += 1;
      else if (rec.status === "Late") entry.late += 1;
      else entry.pending += 1;
      entry.completed = entry.verified + entry.submitted;
      entry.completionRate = entry.total > 0 ? Math.round((entry.completed / entry.total) * 100) : 0;
    }

    return Array.from(bySubject.values()).sort((a, b) => a.subject.localeCompare(b.subject));
  }

  function buildCsv(records) {
    const list = Array.isArray(records) ? records : [];
    const lines = [CSV_HEADERS.map(escapeCsvCell).join(",")];

    for (const rec of list) {
      const row = [
        rec.rollNo || "",
        rec.studentName || "",
        rec.subject || "",
        rec.experiment || "",
        rec.submissionDate || "",
        rec.status || "",
        rec.remarks || ""
      ];
      lines.push(row.map(escapeCsvCell).join(","));
    }

    return lines.join("\r\n");
  }

  function renderAnalytics(records) {
    const list = Array.isArray(records)
      ? records
      : global.LabStorage
        ? global.LabStorage.getRecords()
        : [];

    if (global.LabApp && typeof global.LabApp.renderSummary === "function") {
      global.LabApp.renderSummary(list);
    }

    const container = document.getElementById("subject-progress");
    if (!container) return;

    const stats = getSubjectStats(list);
    if (stats.length === 0) {
      container.innerHTML =
        '<p class="muted-text">Progress bars will appear here as lab records are added.</p>';
      return;
    }

    container.innerHTML = stats
      .map(
        (item) =>
          '<div class="progress-row">' +
          '<div class="progress-meta">' +
          "<span>" + escapeHtml(item.subject) + "</span>" +
          "<span>" + item.completed + "/" + item.total + " completed (" + item.completionRate + "%)</span>" +
          "</div>" +
          '<div class="progress-track" role="progressbar" aria-valuenow="' + item.completionRate + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(item.subject) + ' completion">' +
          '<div class="progress-fill" style="width: ' + item.completionRate + '%"></div>' +
          "</div>" +
          "</div>"
      )
      .join("");
  }

  function exportCsv() {
    if (!global.LabStorage || typeof global.LabStorage.getRecords !== "function") {
      return "";
    }
    const records = global.LabStorage.getRecords();
    const csv = buildCsv(records);

    if (typeof document !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined") {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "lab-record-submissions.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    return csv;
  }

  function attachAnalyticsHooks() {
    const exportBtn = document.getElementById("export-csv-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", exportCsv);
    }

    if (global.LabApp && typeof global.LabApp.refreshApp === "function") {
      const baseRefresh = global.LabApp.refreshApp;
      global.LabApp.refreshApp = function () {
        baseRefresh();
        renderAnalytics(global.LabStorage.getRecords());
      };
    }

    renderAnalytics();
  }

  const LabAnalytics = {
    getSubjectStats,
    buildCsv,
    renderAnalytics,
    exportCsv
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = LabAnalytics;
  }
  global.LabAnalytics = LabAnalytics;

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", attachAnalyticsHooks);
  }
})(typeof window !== "undefined" ? window : globalThis);
