(function (global) {
  "use strict";

  const STATUS_ORDER = ["Pending", "Submitted", "Verified", "Late"];
  const SORTABLE_COLUMNS = [
    "rollNo",
    "studentName",
    "subject",
    "experiment",
    "submissionDate",
    "status"
  ];

  const sortState = {
    key: null,
    direction: "asc"
  };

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

  function getStatusBadgeClass(status) {
    if (global.LabApp && typeof global.LabApp.getStatusBadgeClass === "function") {
      return global.LabApp.getStatusBadgeClass(status);
    }
    const map = {
      Verified: "badge-verified",
      Submitted: "badge-submitted",
      Pending: "badge-pending",
      Late: "badge-late"
    };
    return map[status] || "badge-neutral";
  }

  function getNextStatus(currentStatus) {
    const index = STATUS_ORDER.indexOf(currentStatus);
    if (index === -1) {
      return STATUS_ORDER[0];
    }
    return STATUS_ORDER[(index + 1) % STATUS_ORDER.length];
  }

  function getElements() {
    if (typeof document === "undefined") {
      return {};
    }
    return {
      searchInput: document.getElementById("search-input"),
      subjectFilter: document.getElementById("filter-subject"),
      statusFilter: document.getElementById("filter-status"),
      tbody: document.getElementById("records-tbody")
    };
  }

  function getAllRecords(providedRecords) {
    if (Array.isArray(providedRecords)) {
      return providedRecords.slice();
    }
    if (global.LabStorage && typeof global.LabStorage.getRecords === "function") {
      return global.LabStorage.getRecords();
    }
    return [];
  }

  function getFilterValues() {
    const { searchInput, subjectFilter, statusFilter } = getElements();
    return {
      query: searchInput ? String(searchInput.value || "").trim().toLowerCase() : "",
      subject: subjectFilter ? String(subjectFilter.value || "ALL") : "ALL",
      status: statusFilter ? String(statusFilter.value || "ALL") : "ALL"
    };
  }

  function hasActiveFilters() {
    const filters = getFilterValues();
    return (
      filters.query !== "" ||
      (filters.subject !== "" && filters.subject !== "ALL") ||
      (filters.status !== "" && filters.status !== "ALL")
    );
  }

  function sortRecords(records) {
    if (!sortState.key) {
      return records;
    }
    const key = sortState.key;
    const factor = sortState.direction === "desc" ? -1 : 1;

    return records.slice().sort(function (a, b) {
      if (key === "status") {
        const indexA = STATUS_ORDER.indexOf(a.status);
        const indexB = STATUS_ORDER.indexOf(b.status);
        const diff = (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB);
        if (diff !== 0) return diff * factor;
      }
      const valA = String(a[key] || "").toLowerCase();
      const valB = String(b[key] || "").toLowerCase();
      if (valA < valB) return -1 * factor;
      if (valA > valB) return 1 * factor;
      return 0;
    });
  }

  function getFilteredRecords(records) {
    const list = getAllRecords(records);
    const { query, subject, status } = getFilterValues();

    const filtered = list.filter(function (rec) {
      if (!rec) return false;
      if (subject && subject !== "ALL" && rec.subject !== subject) {
        return false;
      }
      if (status && status !== "ALL" && rec.status !== status) {
        return false;
      }
      if (query) {
        const rollNo = String(rec.rollNo || "").toLowerCase();
        const studentName = String(rec.studentName || "").toLowerCase();
        const experiment = String(rec.experiment || "").toLowerCase();
        return (
          rollNo.includes(query) ||
          studentName.includes(query) ||
          experiment.includes(query)
        );
      }
      return true;
    });

    return sortRecords(filtered);
  }

  function renderEmptyState(tbody, totalCount) {
    if (totalCount === 0) {
      tbody.innerHTML =
        '<tr><td colspan="7" class="empty-state">' +
        'No lab records yet. Click <strong>+ Add Submission</strong> to add your first record.' +
        "</td></tr>";
      return;
    }

    tbody.innerHTML =
      '<tr><td colspan="7" class="empty-state">' +
      "<p style=\"margin:0 0 0.65rem;\">No lab records match your current search or filters.</p>" +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-filters">Clear Filters</button>' +
      "</td></tr>";
  }

  function buildRowHtml(rec) {
    const safeId = escapeHtml(rec.id || "");
    const safeStatus = escapeHtml(rec.status || "Pending");
    const nextStatus = getNextStatus(rec.status);
    const badgeClass = getStatusBadgeClass(rec.status);
    const remarksTitle = rec.remarks
      ? ' title="' + escapeHtml(rec.remarks) + '"'
      : "";

    return (
      "<tr>" +
      "<td>" + escapeHtml(rec.rollNo || "") + "</td>" +
      "<td>" + escapeHtml(rec.studentName || "") + "</td>" +
      "<td>" + escapeHtml(rec.subject || "") + "</td>" +
      "<td" + remarksTitle + ">" + escapeHtml(rec.experiment || "") + "</td>" +
      "<td>" + escapeHtml(rec.submissionDate || "") + "</td>" +
      "<td>" +
      '<button type="button" class="badge ' + badgeClass + '"' +
      ' data-action="toggle-status" data-id="' + safeId + '"' +
      ' title="Click to change status to ' + escapeHtml(nextStatus) + '"' +
      ' aria-label="Status ' + safeStatus + '. Click to change to ' + escapeHtml(nextStatus) + '"' +
      ' style="border:1px solid transparent;cursor:pointer;font-family:inherit;white-space:nowrap;">' +
      safeStatus + " &#8635;</button>" +
      "</td>" +
      "<td>" +
      '<div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;">' +
      '<button type="button" class="btn btn-secondary btn-sm"' +
      ' data-action="edit" data-id="' + safeId + '"' +
      ' aria-label="Edit record for ' + escapeHtml(rec.studentName || "") + '">Edit</button>' +
      '<button type="button" class="btn btn-secondary btn-sm"' +
      ' data-action="delete" data-id="' + safeId + '"' +
      ' aria-label="Delete record for ' + escapeHtml(rec.studentName || "") + '"' +
      ' style="color:var(--late-text);border-color:var(--late-bg);">Delete</button>' +
      "</div>" +
      "</td>" +
      "</tr>"
    );
  }

  function renderFilteredTable(records) {
    const { tbody } = getElements();
    if (!tbody) return [];

    const allRecords = getAllRecords(records);
    const filteredRecords = getFilteredRecords(allRecords);

    if (filteredRecords.length === 0) {
      renderEmptyState(tbody, allRecords.length);
      return filteredRecords;
    }

    tbody.innerHTML = filteredRecords.map(buildRowHtml).join("");
    return filteredRecords;
  }

  function refreshDashboard() {
    if (global.LabApp && typeof global.LabApp.refreshApp === "function") {
      global.LabApp.refreshApp();
      return;
    }
    renderFilteredTable();
  }

  function cycleStatus(id) {
    if (!id || !global.LabStorage || typeof global.LabStorage.updateRecord !== "function") {
      return null;
    }
    const record = getAllRecords().find(function (item) {
      return item.id === id;
    });
    if (!record) return null;

    const nextStatus = getNextStatus(record.status);
    const updated = global.LabStorage.updateRecord(id, { status: nextStatus });
    if (updated) {
      refreshDashboard();
    }
    return updated;
  }

  function handleEdit(id) {
    if (!id) return;
    if (global.LabForm && typeof global.LabForm.openEditModal === "function") {
      global.LabForm.openEditModal(id);
      return;
    }
    if (typeof global.alert === "function") {
      global.alert("Edit form is currently unavailable.");
    }
  }

  function handleDelete(id) {
    if (!id) return false;
    if (global.LabForm && typeof global.LabForm.handleDelete === "function") {
      return global.LabForm.handleDelete(id);
    }
    if (!global.LabStorage || typeof global.LabStorage.deleteRecord !== "function") {
      return false;
    }
    if (
      typeof global.confirm === "function" &&
      !global.confirm("Are you sure you want to delete this lab record?")
    ) {
      return false;
    }
    const deleted = global.LabStorage.deleteRecord(id);
    if (deleted) {
      refreshDashboard();
    }
    return deleted;
  }

  function resetFilters() {
    const { searchInput, subjectFilter, statusFilter } = getElements();
    if (searchInput) searchInput.value = "";
    if (subjectFilter) subjectFilter.value = "ALL";
    if (statusFilter) statusFilter.value = "ALL";
    return renderFilteredTable();
  }

  function handleTableClick(event) {
    const target = event.target && typeof event.target.closest === "function"
      ? event.target.closest("[data-action]")
      : null;
    if (!target) return;

    const action = target.getAttribute("data-action");
    const id = target.getAttribute("data-id");

    if (action === "toggle-status") {
      cycleStatus(id);
    } else if (action === "edit") {
      handleEdit(id);
    } else if (action === "delete") {
      handleDelete(id);
    } else if (action === "reset-filters") {
      resetFilters();
    }
  }

  function updateSortIndicators(headerCells) {
    headerCells.forEach(function (th, index) {
      const key = SORTABLE_COLUMNS[index];
      const baseLabel = th.getAttribute("data-base-label") || th.textContent.trim();
      if (!th.getAttribute("data-base-label")) {
        th.setAttribute("data-base-label", baseLabel);
      }

      if (sortState.key === key) {
        const arrow = sortState.direction === "asc" ? " ▲" : " ▼";
        th.textContent = baseLabel + arrow;
        th.setAttribute("aria-sort", sortState.direction === "asc" ? "ascending" : "descending");
      } else {
        th.textContent = baseLabel;
        th.setAttribute("aria-sort", "none");
      }
    });
  }

  function toggleSort(columnKey, headerCells) {
    if (sortState.key === columnKey) {
      if (sortState.direction === "asc") {
        sortState.direction = "desc";
      } else {
        sortState.key = null;
        sortState.direction = "asc";
      }
    } else {
      sortState.key = columnKey;
      sortState.direction = "asc";
    }
    updateSortIndicators(headerCells);
    renderFilteredTable();
  }

  function bindSortHeaders() {
    if (typeof document === "undefined") return;
    const headerCells = Array.from(
      document.querySelectorAll(".records-table thead th")
    ).slice(0, SORTABLE_COLUMNS.length);

    headerCells.forEach(function (th, index) {
      const key = SORTABLE_COLUMNS[index];
      th.style.cursor = "pointer";
      th.style.userSelect = "none";
      th.setAttribute("role", "button");
      th.setAttribute("tabindex", "0");
      th.setAttribute("title", "Click to sort by " + th.textContent.trim());
      th.setAttribute("aria-sort", "none");

      th.addEventListener("click", function () {
        toggleSort(key, headerCells);
      });
      th.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleSort(key, headerCells);
        }
      });
    });
  }

  function integrateWithLabApp() {
    if (!global.LabApp) {
      return;
    }

    global.LabApp.renderBasicTable = renderFilteredTable;

    if (
      typeof global.LabApp.refreshApp === "function" &&
      !global.LabApp.refreshApp.__labTableWrapped
    ) {
      const originalRefreshApp = global.LabApp.refreshApp;
      const wrappedRefreshApp = function () {
        originalRefreshApp();
        renderFilteredTable();
      };
      wrappedRefreshApp.__labTableWrapped = true;
      global.LabApp.refreshApp = wrappedRefreshApp;
    }
  }

  function bindEvents() {
    const { searchInput, subjectFilter, statusFilter, tbody } = getElements();

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        renderFilteredTable();
      });
      searchInput.addEventListener("search", function () {
        renderFilteredTable();
      });
    }

    if (subjectFilter) {
      subjectFilter.addEventListener("change", function () {
        renderFilteredTable();
      });
    }

    if (statusFilter) {
      statusFilter.addEventListener("change", function () {
        renderFilteredTable();
      });
    }

    if (tbody) {
      tbody.addEventListener("click", handleTableClick);
    }

    bindSortHeaders();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", function () {
      integrateWithLabApp();
      bindEvents();
      renderFilteredTable();
    });
  }

  const LabTable = {
    STATUS_ORDER,
    getNextStatus,
    hasActiveFilters,
    getFilteredRecords,
    renderFilteredTable,
    cycleStatus,
    resetFilters
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = LabTable;
  }
  global.LabTable = LabTable;
})(typeof window !== "undefined" ? window : globalThis);
