const DEFAULT_PATIENTS = [
  {
    id: "PT-26-001",
    name: "Halima Yusuf",
    age: 29,
    sex: "Female",
    bloodGroup: "O+",
    allergies: "Penicillin",
    phone: "0803 441 9012",
    emergencyContact: "Malam Yusuf (0809 112 3344)"
  },
  {
    id: "PT-26-002",
    name: "Emeka Nwosu",
    age: 41,
    sex: "Male",
    bloodGroup: "A+",
    allergies: "None",
    phone: "0812 667 8890",
    emergencyContact: "Chioma Nwosu (0812 667 8891)"
  },
  {
    id: "PT-26-003",
    name: "Ibrahim Garba",
    age: 8,
    sex: "Male",
    bloodGroup: "B+",
    allergies: "Peanuts",
    phone: "0706 550 2319",
    emergencyContact: "Amina Garba (0706 550 2320)"
  }
];

const DEFAULT_APPOINTMENTS = [
  {
    apptId: "APT-101",
    patientId: "PT-26-001",
    patientName: "Halima Yusuf",
    date: "2026-11-23",
    time: "09:30",
    department: "General Outpatient",
    clinician: "Dr. S. Ibrahim",
    reason: "Persistent headache & fatigue",
    status: "Checked-In"
  },
  {
    apptId: "APT-102",
    patientId: "PT-26-002",
    patientName: "Emeka Nwosu",
    date: "2026-11-23",
    time: "11:00",
    department: "Internal Medicine",
    clinician: "Dr. A. Bello",
    reason: "Routine blood pressure review",
    status: "Scheduled"
  },
  {
    apptId: "APT-103",
    patientId: "PT-26-003",
    patientName: "Ibrahim Garba",
    date: "2026-11-23",
    time: "13:15",
    department: "Pediatrics",
    clinician: "Dr. F. Danjuma",
    reason: "Seasonal fever & throat check",
    status: "In Consultation"
  }
];

const DEFAULT_RECORDS = [
  {
    recId: "ENC-501",
    patientId: "PT-26-001",
    patientName: "Halima Yusuf",
    date: "2026-11-23",
    clinician: "Dr. S. Ibrahim",
    vitals: "BP 118/76 mmHg • Temp 36.8°C • Pulse 74 bpm",
    diagnosis: "Mild dehydration & tension headache",
    notes: "Advised oral hydration, rest, and screen breaks. Checked penicillin allergy prior to prescribing analgesia.",
    prescription: "Paracetamol 500mg PRN, Oral Rehydration Salts",
    prescriptionStatus: "Pending Dispense",
    labOrders: [
      { id: "LAB-1", test: "Full Blood Count (FBC)", status: "Ordered", result: "" },
      { id: "LAB-2", test: "Electrolytes & Hydration Panel", status: "Completed", result: "Normal" }
    ]
  },
  {
    recId: "ENC-502",
    patientId: "PT-26-002",
    patientName: "Emeka Nwosu",
    date: "2026-11-22",
    clinician: "Dr. A. Bello",
    vitals: "BP 132/84 mmHg • Temp 36.6°C • Pulse 78 bpm",
    diagnosis: "Borderline hypertension follow-up",
    notes: "Sodium reduction and regular brisk walking discussed; repeat BP check scheduled.",
    prescription: "Lifestyle & dietary log; Amlodipine 5mg daily",
    prescriptionStatus: "Dispensed",
    labOrders: [
      { id: "LAB-3", test: "Fasting Lipid Profile", status: "Completed", result: "Within target" }
    ]
  }
];

let patients = JSON.parse(localStorage.getItem("hms_patients_v2") || "null") || structuredClone(DEFAULT_PATIENTS);
let appointments = JSON.parse(localStorage.getItem("hms_appts_v2") || "null") || structuredClone(DEFAULT_APPOINTMENTS);
let records = JSON.parse(localStorage.getItem("hms_records_v2") || "null") || structuredClone(DEFAULT_RECORDS);

function saveHmsState() {
  localStorage.setItem("hms_patients_v2", JSON.stringify(patients));
  localStorage.setItem("hms_appts_v2", JSON.stringify(appointments));
  localStorage.setItem("hms_records_v2", JSON.stringify(records));
}

// View Navigation
const VIEW_META = {
  patients: {
    title: "Patient Registry",
    subtitle: "Register patients, check blood group/allergies, and open medical charts."
  },
  appointments: {
    title: "Appointments & Triage Queue",
    subtitle: "Schedule clinic visits and update patient status across triage and consultation."
  },
  records: {
    title: "Medical Records, Labs & Pharmacy",
    subtitle: "Review encounters, track lab test orders, and manage prescription fulfillment."
  }
};

function switchView(viewName) {
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  document.querySelectorAll(".view-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `view-${viewName}`));
  document.getElementById("viewTitle").textContent = VIEW_META[viewName].title;
  document.getElementById("viewSubtitle").textContent = VIEW_META[viewName].subtitle;
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

// KPIs
function updateHmsKpis() {
  const activeVisits = appointments.filter((a) => a.status === "Checked-In" || a.status === "In Consultation").length;
  let pendingLabs = 0;
  let pendingRx = 0;

  records.forEach((r) => {
    if (r.prescriptionStatus !== "Dispensed") pendingRx += 1;
    (r.labOrders || []).forEach((l) => {
      if (l.status !== "Completed") pendingLabs += 1;
    });
  });

  document.getElementById("kpiPatients").textContent = patients.length;
  document.getElementById("navPatientCount").textContent = patients.length;

  document.getElementById("kpiAppointments").textContent = appointments.length;
  document.getElementById("navApptCount").textContent = appointments.length;
  document.getElementById("kpiCheckedIn").textContent = `${activeVisits} checked in / active`;

  document.getElementById("kpiPendingLabs").textContent = pendingLabs;
  document.getElementById("kpiPendingRx").textContent = pendingRx;
  document.getElementById("navRecordCount").textContent = records.length;
}

// Render Patients
function renderPatients() {
  const sexFilter = document.getElementById("patientSexFilter").value;
  const bloodFilter = document.getElementById("patientBloodFilter").value;
  const q = document.getElementById("patientSearchInput").value.trim().toLowerCase();

  const filtered = patients.filter((p) => {
    const matchSex = sexFilter === "all" || p.sex === sexFilter;
    const matchBlood = bloodFilter === "all" || p.bloodGroup === bloodFilter;
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q);
    return matchSex && matchBlood && matchQ;
  });

  document.getElementById("patientsTableBody").innerHTML = filtered
    .map((p) => {
      const hasAllergy = p.allergies && p.allergies.toLowerCase() !== "none";
      return `
        <tr>
          <td><strong>${p.id}</strong></td>
          <td><strong>${p.name}</strong></td>
          <td>${p.age} yrs &bull; ${p.sex}</td>
          <td>
            <strong>${p.bloodGroup}</strong>
            <span class="badge ${hasAllergy ? "badge-allergy" : "badge-none"}">
              ${hasAllergy ? `Allergy: ${p.allergies}` : "No Known Allergy"}
            </span>
          </td>
          <td>${p.phone}</td>
          <td><button type="button" class="btn btn-outline btn-sm" data-open-chart="${p.id}">Open Chart</button></td>
        </tr>
      `;
    })
    .join("");
}

// Render Appointments
const NEXT_STATUS = {
  Scheduled: { label: "Check In", next: "Checked-In" },
  "Checked-In": { label: "Start Consult", next: "In Consultation" },
  "In Consultation": { label: "Complete", next: "Completed" }
};

function renderAppointments() {
  const deptFilter = document.getElementById("apptDeptFilter").value;
  const statusFilter = document.getElementById("apptStatusFilter").value;

  const filtered = appointments.filter((a) => {
    const matchDept = deptFilter === "all" || a.department === deptFilter;
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    return matchDept && matchStatus;
  });

  document.getElementById("appointmentsTableBody").innerHTML = filtered
    .map((a) => {
      const statusCss = "badge-" + a.status.replace(/\s+/g, "-");
      const step = NEXT_STATUS[a.status];
      return `
        <tr>
          <td><strong>${a.apptId}</strong></td>
          <td><strong>${a.patientName}</strong><br><small class="muted-text">${a.patientId}</small></td>
          <td>${a.date}<br><small class="muted-text">${a.time}</small></td>
          <td>${a.department}<br><small class="muted-text">${a.clinician}</small></td>
          <td>${a.reason}</td>
          <td><span class="badge ${statusCss}">${a.status}</span></td>
          <td>
            ${
              step
                ? `<button type="button" class="btn btn-accent btn-sm" data-advance-appt="${a.apptId}" data-next-status="${step.next}">${step.label}</button>`
                : `<span class="muted-text">Done</span>`
            }
          </td>
        </tr>
      `;
    })
    .join("");
}

// Render Medical Records with Lab Orders & Prescription Fulfillment
function renderRecords() {
  const q = document.getElementById("recordSearchInput").value.trim().toLowerCase();
  const filtered = records.filter(
    (r) =>
      !q ||
      r.patientName.toLowerCase().includes(q) ||
      r.patientId.toLowerCase().includes(q) ||
      r.diagnosis.toLowerCase().includes(q) ||
      r.recId.toLowerCase().includes(q)
  );

  document.getElementById("recordsList").innerHTML = filtered.length
    ? filtered
        .map((r) => {
          const isDispensed = r.prescriptionStatus === "Dispensed";
          const labs = r.labOrders || [];

          return `
            <article class="record-card">
              <div class="record-top">
                <div>
                  <strong>${r.patientName}</strong> <span class="muted-text">(${r.patientId} &bull; ${r.recId})</span>
                  <div class="muted-text">Date: ${r.date} &bull; Clinician: ${r.clinician}</div>
                </div>
                <button type="button" class="btn btn-outline btn-sm" data-open-chart="${r.patientId}">Patient Chart</button>
              </div>

              <div class="vitals-strip">
                <span class="vital-chip">${r.vitals}</span>
              </div>

              <p style="font-size:0.92rem"><strong>Diagnosis:</strong> ${r.diagnosis}</p>
              <p class="muted-text" style="margin-top:0.25rem">${r.notes}</p>

              <div class="orders-box">
                <!-- Lab Orders Panel -->
                <div class="order-subpanel">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <strong>Lab Orders (${labs.length})</strong>
                    <button type="button" class="btn btn-outline btn-sm" data-add-lab-rec="${r.recId}">+ Order Test</button>
                  </div>
                  ${
                    labs.length
                      ? labs
                          .map((l) => {
                            const done = l.status === "Completed";
                            return `
                              <div class="order-row">
                                <div>
                                  <strong>${l.test}</strong>
                                  <div class="muted-text">${done ? `Result: ${l.result || "Verified"}` : "Ordered"}</div>
                                </div>
                                <button type="button" class="btn ${done ? "btn-outline" : "btn-accent"} btn-sm" data-toggle-lab="${r.recId}" data-lab-id="${l.id}">
                                  ${done ? "Completed ✓" : "Mark Complete"}
                                </button>
                              </div>
                            `;
                          })
                          .join("")
                      : `<p class="muted-text" style="margin-top:0.4rem">No lab tests ordered.</p>`
                  }
                </div>

                <!-- Prescription Fulfillment Panel -->
                <div class="order-subpanel">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <strong>Prescription</strong>
                    <span class="badge ${isDispensed ? "badge-Completed" : "badge-Checked-In"}">${r.prescriptionStatus}</span>
                  </div>
                  <p style="margin-top:0.45rem">${r.prescription}</p>
                  <button type="button" class="btn ${isDispensed ? "btn-outline" : "btn-primary"} btn-sm" style="margin-top:0.65rem" data-toggle-rx="${r.recId}">
                    ${isDispensed ? "Mark Pending Dispense" : "Dispense Medication"}
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join("")
    : `<p class="muted-text">No medical records match your filter.</p>`;
}

// Modal Controls
const hmsModal = document.getElementById("hmsModal");
function openHmsModal(title, html) {
  document.getElementById("hmsModalTitle").textContent = title;
  document.getElementById("hmsModalBody").innerHTML = html;
  hmsModal.classList.remove("hidden");
}

function closeHmsModal() {
  hmsModal.classList.add("hidden");
}

document.getElementById("closeHmsModalBtn").addEventListener("click", closeHmsModal);
hmsModal.addEventListener("click", (e) => {
  if (e.target === hmsModal) closeHmsModal();
});

// Register Patient Modal
function openRegisterPatientModal() {
  openHmsModal(
    "Register New Patient",
    `
      <form id="registerPatientForm" class="form-stack">
        <div class="field">
          <label>Patient Full Name *</label>
          <input type="text" name="name" placeholder="e.g. Zainab Musa" required />
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Age (Years) *</label>
            <input type="number" name="age" min="0" max="120" value="25" required />
          </div>
          <div class="field">
            <label>Sex</label>
            <select name="sex">
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Blood Group</label>
            <select name="bloodGroup">
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="A+">A+</option>
              <option value="B+">B+</option>
              <option value="AB+">AB+</option>
            </select>
          </div>
          <div class="field">
            <label>Known Allergies</label>
            <input type="text" name="allergies" placeholder="None or e.g. Sulfa" value="None" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Phone Number *</label>
            <input type="tel" name="phone" placeholder="0803 000 0000" required />
          </div>
          <div class="field">
            <label>Emergency Contact</label>
            <input type="text" name="emergencyContact" placeholder="Name & phone" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Save Patient File</button>
      </form>
    `
  );

  document.getElementById("registerPatientForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const num = String(patients.length + 1).padStart(3, "0");
    patients.unshift({
      id: `PT-26-${num}`,
      name: fd.get("name").trim(),
      age: Number(fd.get("age")),
      sex: fd.get("sex"),
      bloodGroup: fd.get("bloodGroup"),
      allergies: (fd.get("allergies") || "None").trim() || "None",
      phone: fd.get("phone").trim(),
      emergencyContact: (fd.get("emergencyContact") || "Not provided").trim()
    });
    saveHmsState();
    closeHmsModal();
    refreshHms();
  });
}

// Book Appointment Modal
function openBookApptModal() {
  if (!patients.length) return;
  openHmsModal(
    "Schedule Clinic Appointment",
    `
      <form id="bookApptForm" class="form-stack">
        <div class="field">
          <label>Select Patient</label>
          <select name="patientId">
            ${patients.map((p) => `<option value="${p.id}">${p.name} (${p.id})</option>`).join("")}
          </select>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Date *</label>
            <input type="date" name="date" value="${new Date().toISOString().slice(0, 10)}" required />
          </div>
          <div class="field">
            <label>Time Slot *</label>
            <input type="time" name="time" value="10:00" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Department</label>
            <select name="department">
              <option value="General Outpatient">General Outpatient</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Internal Medicine">Internal Medicine</option>
              <option value="Dental">Dental</option>
            </select>
          </div>
          <div class="field">
            <label>Clinician *</label>
            <input type="text" name="clinician" value="Dr. S. Ibrahim" required />
          </div>
        </div>
        <div class="field">
          <label>Reason for Visit *</label>
          <input type="text" name="reason" placeholder="Chief complaint or checkup" required />
        </div>
        <button type="submit" class="btn btn-accent btn-block">Confirm Appointment</button>
      </form>
    `
  );

  document.getElementById("bookApptForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const pt = patients.find((p) => p.id === fd.get("patientId"));
    if (!pt) return;

    appointments.unshift({
      apptId: "APT-" + Math.floor(200 + Math.random() * 799),
      patientId: pt.id,
      patientName: pt.name,
      date: fd.get("date"),
      time: fd.get("time"),
      department: fd.get("department"),
      clinician: fd.get("clinician").trim(),
      reason: fd.get("reason").trim(),
      status: "Scheduled"
    });

    saveHmsState();
    closeHmsModal();
    refreshHms();
  });
}

// Log Clinical Encounter Modal
function openNewEncounterModal(preselectedPatientId = "") {
  if (!patients.length) return;
  openHmsModal(
    "Log Clinical Encounter",
    `
      <form id="newEncounterForm" class="form-stack">
        <div class="field">
          <label>Patient</label>
          <select name="patientId">
            ${patients
              .map(
                (p) =>
                  `<option value="${p.id}" ${p.id === preselectedPatientId ? "selected" : ""}>${p.name} (${p.id})</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Clinician *</label>
            <input type="text" name="clinician" value="Dr. S. Ibrahim" required />
          </div>
          <div class="field">
            <label>Vitals Summary *</label>
            <input type="text" name="vitals" placeholder="BP 120/80 • Temp 36.7°C • HR 72" required />
          </div>
        </div>
        <div class="field">
          <label>Diagnosis *</label>
          <input type="text" name="diagnosis" placeholder="Primary clinical impression" required />
        </div>
        <div class="field">
          <label>Clinical Notes *</label>
          <textarea name="notes" rows="2" placeholder="Examination findings and observations..." required></textarea>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Prescription / Medication *</label>
            <input type="text" name="prescription" placeholder="Drug, dosage & duration" required />
          </div>
          <div class="field">
            <label>Initial Lab Test (Optional)</label>
            <input type="text" name="labTest" placeholder="e.g. Malaria RDT / Urinalysis" />
          </div>
        </div>
        <button type="submit" class="btn btn-accent btn-block">Save Medical Record</button>
      </form>
    `
  );

  document.getElementById("newEncounterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const pt = patients.find((p) => p.id === fd.get("patientId"));
    if (!pt) return;

    const labTest = (fd.get("labTest") || "").trim();
    const labOrders = labTest
      ? [{ id: "LAB-" + Math.floor(100 + Math.random() * 899), test: labTest, status: "Ordered", result: "" }]
      : [];

    records.unshift({
      recId: "ENC-" + Math.floor(600 + Math.random() * 399),
      patientId: pt.id,
      patientName: pt.name,
      date: new Date().toISOString().slice(0, 10),
      clinician: fd.get("clinician").trim(),
      vitals: fd.get("vitals").trim(),
      diagnosis: fd.get("diagnosis").trim(),
      notes: fd.get("notes").trim(),
      prescription: fd.get("prescription").trim(),
      prescriptionStatus: "Pending Dispense",
      labOrders
    });

    saveHmsState();
    closeHmsModal();
    refreshHms();
  });
}

// Add Lab Order Modal for an Existing Encounter
function openAddLabModal(recId) {
  const rec = records.find((r) => r.recId === recId);
  if (!rec) return;

  openHmsModal(
    `Order Lab Test — ${rec.patientName} (${rec.recId})`,
    `
      <form id="addLabForm" class="form-stack">
        <div class="field">
          <label>Laboratory Investigation *</label>
          <input type="text" name="test" placeholder="e.g. Full Blood Count, Fasting Blood Glucose" required />
        </div>
        <button type="submit" class="btn btn-accent btn-block">Add Lab Order</button>
      </form>
    `
  );

  document.getElementById("addLabForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const test = new FormData(e.target).get("test").trim();
    if (!test) return;
    if (!rec.labOrders) rec.labOrders = [];
    rec.labOrders.push({
      id: "LAB-" + Math.floor(100 + Math.random() * 899),
      test,
      status: "Ordered",
      result: ""
    });
    saveHmsState();
    closeHmsModal();
    refreshHms();
  });
}

// Patient Chart Modal
function openPatientChart(patientId) {
  const pt = patients.find((p) => p.id === patientId);
  if (!pt) return;

  const ptRecords = records.filter((r) => r.patientId === pt.id);
  openHmsModal(
    `Patient Chart — ${pt.name} (${pt.id})`,
    `
      <div class="form-stack">
        <p><strong>Demographics:</strong> ${pt.age} yrs &bull; ${pt.sex} &bull; Blood Group: <strong>${pt.bloodGroup}</strong></p>
        <p><strong>Allergies:</strong> <span class="badge ${pt.allergies.toLowerCase() !== "none" ? "badge-allergy" : "badge-none"}">${pt.allergies}</span></p>
        <p><strong>Phone:</strong> ${pt.phone} &bull; <strong>Emergency:</strong> ${pt.emergencyContact}</p>
        <button type="button" class="btn btn-accent btn-sm" id="addEncounterFromChartBtn">+ Add Encounter Note</button>
        <h4 style="margin-top:0.4rem">Encounter History (${ptRecords.length})</h4>
        ${
          ptRecords.length
            ? ptRecords
                .map(
                  (r) => `
                  <div class="record-card" style="box-shadow:none;background:var(--surface-alt)">
                    <strong>${r.date} — ${r.diagnosis}</strong> <span class="muted-text">(${r.clinician})</span>
                    <div class="muted-text" style="margin:0.2rem 0">${r.vitals}</div>
                    <p style="font-size:0.86rem">${r.notes}</p>
                    <small><strong>Rx (${r.prescriptionStatus}):</strong> ${r.prescription}</small>
                  </div>
                `
                )
                .join("")
            : `<p class="muted-text">No clinical encounters recorded yet.</p>`
        }
      </div>
    `
  );

  document.getElementById("addEncounterFromChartBtn").addEventListener("click", () => {
    closeHmsModal();
    openNewEncounterModal(pt.id);
  });
}

// Event Listeners
document.getElementById("openRegisterPatientBtn").addEventListener("click", openRegisterPatientModal);
document.getElementById("openBookApptBtn").addEventListener("click", openBookApptModal);
document.getElementById("quickBookApptBtn").addEventListener("click", openBookApptModal);
document.getElementById("openNewEncounterBtn").addEventListener("click", () => openNewEncounterModal());

document.addEventListener("click", (e) => {
  const chartBtn = e.target.closest("[data-open-chart]");
  if (chartBtn) {
    openPatientChart(chartBtn.dataset.openChart);
    return;
  }

  const advBtn = e.target.closest("[data-advance-appt]");
  if (advBtn) {
    const appt = appointments.find((a) => a.apptId === advBtn.dataset.advanceAppt);
    if (appt) {
      appt.status = advBtn.dataset.nextStatus;
      saveHmsState();
      refreshHms();
    }
    return;
  }

  const addLabBtn = e.target.closest("[data-add-lab-rec]");
  if (addLabBtn) {
    openAddLabModal(addLabBtn.dataset.addLabRec);
    return;
  }

  const toggleLabBtn = e.target.closest("[data-toggle-lab]");
  if (toggleLabBtn) {
    const rec = records.find((r) => r.recId === toggleLabBtn.dataset.toggleLab);
    const lab = rec && (rec.labOrders || []).find((l) => l.id === toggleLabBtn.dataset.labId);
    if (lab) {
      if (lab.status === "Completed") {
        lab.status = "Ordered";
        lab.result = "";
      } else {
        lab.status = "Completed";
        lab.result = lab.result || "Reviewed";
      }
      saveHmsState();
      refreshHms();
    }
    return;
  }

  const toggleRxBtn = e.target.closest("[data-toggle-rx]");
  if (toggleRxBtn) {
    const rec = records.find((r) => r.recId === toggleRxBtn.dataset.toggleRx);
    if (rec) {
      rec.prescriptionStatus = rec.prescriptionStatus === "Dispensed" ? "Pending Dispense" : "Dispensed";
      saveHmsState();
      refreshHms();
    }
  }
});

["patientSexFilter", "patientBloodFilter", "patientSearchInput"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderPatients);
  document.getElementById(id).addEventListener("change", renderPatients);
});

["apptDeptFilter", "apptStatusFilter"].forEach((id) => {
  document.getElementById(id).addEventListener("change", renderAppointments);
});

document.getElementById("recordSearchInput").addEventListener("input", renderRecords);

document.getElementById("resetHospitalDemoBtn").addEventListener("click", () => {
  patients = structuredClone(DEFAULT_PATIENTS);
  appointments = structuredClone(DEFAULT_APPOINTMENTS);
  records = structuredClone(DEFAULT_RECORDS);
  saveHmsState();
  refreshHms();
});

function refreshHms() {
  updateHmsKpis();
  renderPatients();
  renderAppointments();
  renderRecords();
}

refreshHms();