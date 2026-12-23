(function (global) {
  "use strict";

  function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function getElements() {
    return {
      modal: document.getElementById("record-modal"),
      modalTitle: document.getElementById("modal-title"),
      form: document.getElementById("record-form"),
      openBtn: document.getElementById("open-form-btn"),
      recordId: document.getElementById("record-id"),
      rollNo: document.getElementById("roll-no"),
      studentName: document.getElementById("student-name"),
      subject: document.getElementById("subject"),
      experiment: document.getElementById("experiment"),
      submissionDate: document.getElementById("submission-date"),
      status: document.getElementById("status"),
      remarks: document.getElementById("remarks"),
      formError: document.getElementById("form-error")
    };
  }

  function showError(message) {
    const { formError } = getElements();
    if (!formError) return;
    formError.textContent = message;
    formError.hidden = false;
  }

  function clearError() {
    const { formError } = getElements();
    if (!formError) return;
    formError.textContent = "";
    formError.hidden = true;
  }

  function closeModal() {
    const { modal, form, recordId } = getElements();
    if (form) form.reset();
    if (recordId) recordId.value = "";
    clearError();
    if (modal) modal.hidden = true;
  }

  function openAddModal() {
    const els = getElements();
    if (!els.modal || !els.form) return;

    els.form.reset();
    if (els.recordId) els.recordId.value = "";
    if (els.modalTitle) els.modalTitle.textContent = "Add Lab Record";
    if (els.submissionDate) els.submissionDate.value = getTodayDateString();
    if (els.status) els.status.value = "Pending";
    clearError();

    els.modal.hidden = false;
    if (els.rollNo) els.rollNo.focus();
  }

  function resolveRecord(recordOrId) {
    if (!recordOrId) return null;
    if (typeof recordOrId === "object") return recordOrId;
    if (!global.LabStorage || typeof global.LabStorage.getRecords !== "function") return null;
    return global.LabStorage.getRecords().find((item) => item.id === recordOrId) || null;
  }

  function openEditModal(recordOrId) {
    const record = resolveRecord(recordOrId);
    const els = getElements();
    if (!record || !els.modal || !els.form) return;

    if (els.modalTitle) els.modalTitle.textContent = "Edit Lab Record";
    if (els.recordId) els.recordId.value = record.id || "";
    if (els.rollNo) els.rollNo.value = record.rollNo || "";
    if (els.studentName) els.studentName.value = record.studentName || "";
    if (els.subject) els.subject.value = record.subject || "";
    if (els.experiment) els.experiment.value = record.experiment || "";
    if (els.submissionDate) els.submissionDate.value = record.submissionDate || getTodayDateString();
    if (els.status) els.status.value = record.status || "Pending";
    if (els.remarks) els.remarks.value = record.remarks || "";
    clearError();

    els.modal.hidden = false;
    if (els.rollNo) els.rollNo.focus();
  }

  function validateFormValues(els) {
    const requiredFields = [
      { el: els.rollNo, label: "Roll Number" },
      { el: els.studentName, label: "Student Name" },
      { el: els.subject, label: "Subject" },
      { el: els.experiment, label: "Experiment Title" },
      { el: els.submissionDate, label: "Submission Date" },
      { el: els.status, label: "Status" }
    ];

    for (const field of requiredFields) {
      const value = field.el ? String(field.el.value).trim() : "";
      if (!value) {
        if (field.el) field.el.focus();
        return field.label + " is required.";
      }
    }

    const statusValue = String(els.status.value).trim();
    const validStatuses =
      global.LabStorage && Array.isArray(global.LabStorage.VALID_STATUSES)
        ? global.LabStorage.VALID_STATUSES
        : ["Pending", "Submitted", "Verified", "Late"];

    if (!validStatuses.includes(statusValue)) {
      if (els.status) els.status.focus();
      return "Invalid status selected. Choose Pending, Submitted, Verified, or Late.";
    }

    return null;
  }

  function refreshDashboard() {
    if (global.LabApp && typeof global.LabApp.refreshApp === "function") {
      global.LabApp.refreshApp();
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    const els = getElements();
    const validationError = validateFormValues(els);
    if (validationError) {
      showError(validationError);
      return;
    }

    const payload = {
      rollNo: String(els.rollNo.value).trim(),
      studentName: String(els.studentName.value).trim(),
      subject: String(els.subject.value).trim(),
      experiment: String(els.experiment.value).trim(),
      submissionDate: String(els.submissionDate.value).trim(),
      status: String(els.status.value).trim(),
      remarks: els.remarks ? String(els.remarks.value).trim() : ""
    };

    const existingId = els.recordId ? String(els.recordId.value).trim() : "";

    try {
      if (existingId) {
        const updated = global.LabStorage.updateRecord(existingId, payload);
        if (!updated) {
          showError("Could not find the selected record to update.");
          return;
        }
      } else {
        global.LabStorage.addRecord(payload);
      }
    } catch (err) {
      showError(err && err.message ? err.message : "Failed to save lab record.");
      return;
    }

    closeModal();
    refreshDashboard();
  }

  function handleDelete(id) {
    if (!id || !global.LabStorage || typeof global.LabStorage.deleteRecord !== "function") {
      return false;
    }

    const record = resolveRecord(id);
    const label = record
      ? record.studentName + " (" + record.experiment + ")"
      : "this lab record";

    if (!global.confirm("Are you sure you want to delete the record for " + label + "?")) {
      return false;
    }

    const deleted = global.LabStorage.deleteRecord(id);
    if (deleted) {
      refreshDashboard();
    }
    return deleted;
  }

  function bindFormEvents() {
    const els = getElements();
    if (els.openBtn) {
      els.openBtn.addEventListener("click", openAddModal);
    }
    if (els.form) {
      els.form.addEventListener("submit", handleFormSubmit);
    }
    if (els.modal) {
      els.modal.addEventListener("click", function (event) {
        if (
          event.target &&
          ((event.target.dataset && event.target.dataset.closeModal === "true") ||
            event.target.id === "close-modal-btn")
        ) {
          clearError();
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        const { modal } = getElements();
        if (modal && !modal.hidden) {
          closeModal();
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindFormEvents();
  });

  global.LabForm = {
    openAddModal,
    openEditModal,
    handleDelete
  };
})(typeof window !== "undefined" ? window : globalThis);

