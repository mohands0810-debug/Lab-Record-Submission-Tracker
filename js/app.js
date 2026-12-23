(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getStatusBadgeClass(status) {
    const map = {
      Verified: "badge-verified",
      Submitted: "badge-submitted",
      Pending: "badge-pending",
      Late: "badge-late"
    };
    return map[status] || "badge-neutral";
  }

  function renderSummary(records) {
    const summary = window.LabStorage.getSummary(records);
    const totalEl = document.getElementById("stat-total");
    const verifiedEl = document.getElementById("stat-verified");
    const submittedEl = document.getElementById("stat-submitted");
    const pendingEl = document.getElementById("stat-pending");
    const rateEl = document.getElementById("completion-rate");

    if (totalEl) totalEl.textContent = String(summary.total);
    if (verifiedEl) verifiedEl.textContent = String(summary.verified);
    if (submittedEl) submittedEl.textContent = String(summary.submitted);
    if (pendingEl) pendingEl.textContent = String(summary.pending + summary.late);
    if (rateEl) rateEl.textContent = summary.completionRate + "% Completed";
  }

  function renderBasicTable(records) {
    const tbody = document.getElementById("records-tbody");
    if (!tbody) return;

    if (records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No lab records found.</td></tr>';
      return;
    }

    tbody.innerHTML = records
      .map(
        (rec) =>
          "<tr>" +
          "<td>" + escapeHtml(rec.rollNo) + "</td>" +
          "<td>" + escapeHtml(rec.studentName) + "</td>" +
          "<td>" + escapeHtml(rec.subject) + "</td>" +
          "<td>" + escapeHtml(rec.experiment) + "</td>" +
          "<td>" + escapeHtml(rec.submissionDate) + "</td>" +
          '<td><span class="badge ' + getStatusBadgeClass(rec.status) + '">' + escapeHtml(rec.status) + "</span></td>" +
          '<td><span class="muted-text">PR ready</span></td>' +
          "</tr>"
      )
      .join("");
  }

  function renderSubjectFilter(records) {
    const select = document.getElementById("filter-subject");
    if (!select) return;

    const current = select.value;
    const subjects = Array.from(new Set(records.map((r) => r.subject))).sort();
    select.innerHTML =
      '<option value="ALL">All Subjects</option>' +
      subjects.map((subj) => '<option value="' + escapeHtml(subj) + '">' + escapeHtml(subj) + "</option>").join("");
    if (subjects.includes(current)) {
      select.value = current;
    }
  }

  function refreshApp() {
    const records = window.LabStorage.getRecords();
    renderSummary(records);
    renderSubjectFilter(records);
    renderBasicTable(records);
  }

  function setupModalShell() {
    const modal = document.getElementById("record-modal");
    const openBtn = document.getElementById("open-form-btn");
    const closeBtn = document.getElementById("close-modal-btn");

    if (!modal) return;

    function openModal() {
      modal.hidden = false;
    }

    function closeModal() {
      modal.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {
      if (event.target && event.target.dataset && event.target.dataset.closeModal === "true") {
        closeModal();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupModalShell();
    refreshApp();
    window.LabApp = {
      refreshApp,
      renderSummary,
      renderBasicTable,
      escapeHtml,
      getStatusBadgeClass
    };
  });
})();
