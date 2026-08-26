/* Student Field System: small localStorage data layer and page controllers. */
const DB_KEY = "studentFieldDB";
const SESSION_KEY = "studentFieldSession";
const seed = {
  students: [
    {
      id: "STU001",
      name: "Amina Nambasa",
      email: "amina@university.edu",
      phone: "+256 700 000 001",
      programme: "Computer Science",
      year: "Year 3",
      password: "student123",
    },
  ],
  applications: [],
  ptRequests: [],
  letters: [],
  notifications: [],
};
function db() {
  let data = JSON.parse(localStorage.getItem(DB_KEY) || "null");
  if (!data) {
    data = seed;
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }
  return data;
}
function save(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}
function session() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}
function setSession(user, role) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ id: user.id || user, email: user.email || "", role }),
  );
}
function esc(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[c],
  );
}
function initials(name = "") {
  return name
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
function formatDate(value) {
  if (!value) return "—";
  return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
function notify(studentId, message) {
  const data = db();
  data.notifications.unshift({
    id: Date.now(),
    studentId,
    message,
    date: new Date().toISOString(),
    read: false,
  });
  save(data);
}
function init() {
  const page = document.body.dataset.page;
  if (page === "login") initLogin();
  if (page === "student" || page === "application") renderStudent(page);
  if (page === "admin") renderAdmin();
  document
    .querySelector(".menu-toggle")
    ?.addEventListener("click", () =>
      document.querySelector(".main-nav").classList.toggle("show"),
    );
}
function initLogin() {
  const params = new URLSearchParams(location.search);
  if (params.get("role") === "admin")
    document.querySelector('[data-auth-tab="login"]').click();
  document.querySelectorAll("[data-auth-tab]").forEach((tab) =>
    tab.addEventListener("click", () => {
      document
        .querySelectorAll("[data-auth-tab]")
        .forEach((x) => x.classList.remove("active"));
      tab.classList.add("active");
      document
        .querySelector("#login-panel")
        .classList.toggle("hidden", tab.dataset.authTab !== "login");
      document
        .querySelector("#register-panel")
        .classList.toggle("hidden", tab.dataset.authTab !== "register");
    }),
  );
  document
    .querySelector("[data-open-register]")
    ?.addEventListener("click", () => {
      document.querySelector('[data-auth-tab="register"]').click();
    });
  if (params.get("register") === "true")
    document.querySelector('[data-auth-tab="register"]').click();
  document.querySelector("#login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target),
      id = form.get("identifier").trim().toLowerCase(),
      pass = form.get("password"),
      data = db();
    if (id === "admin" && pass === "fieldwork@2026") {
      setSession("admin", "admin");
      location.href = "admin-dashboard.html";
      return;
    }
    const student = data.students.find(
      (s) =>
        (s.id.toLowerCase() === id || s.email.toLowerCase() === id) &&
        s.password === pass,
    );
    if (!student) {
      document.querySelector("#login-error").textContent =
        "We could not match those details. Try the demo account above.";
      return;
    }
    setSession(student, "student");
    location.href = "student-dashboard.html";
  });
  document.querySelector("#register-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target),
      data = db(),
      error = document.querySelector("#register-error");
    const email = form.get("email").trim().toLowerCase();
    if (data.students.some((s) => s.email.toLowerCase() === email)) {
      error.textContent = "That email address is already registered.";
      return;
    }
    const student = {
      id: `STU${Date.now()}`,
      name: "Student",
      email,
      phone: "",
      programme: "",
      year: "",
      password: form.get("password"),
    };
    data.students.push(student);
    save(data);
    setSession(student, "student");
    location.href = "student-dashboard.html";
  });
}
function guard(role) {
  const active = session();
  if (!active || active.role !== role) {
    location.href = "login.html";
    return null;
  }
  const data = db();
  return (
    data.students.find((s) => s.id === active.id) || {
      id: active.id,
      name: active.name || "Student",
      email: active.email || "",
      programme: active.programme || "",
      year: active.year || "",
    }
  );
}
function shell(student, active = "Dashboard") {
  const dashboard = "student-dashboard.html";
  return `<div class="app-shell ${active === "Application" ? "student-application-shell" : ""}"><aside class="sidebar"><a class="brand" href="index.html"><span class="brand-mark">SF</span><span>Student <b>Field</b></span></a><nav class="side-nav"><a class="${active === "Dashboard" ? "active" : ""}" href="${dashboard}">◈ &nbsp;Dashboard</a><a href="${dashboard}#profile">◎ &nbsp;My profile</a><a class="${active === "Application" ? "active" : ""}" href="application.html">＋ &nbsp;Field application</a><a href="${dashboard}#pt">▣ &nbsp;Request PT letter</a><a href="${dashboard}#letter">◇ &nbsp;Acceptance letter</a><a href="${dashboard}#status">◷ &nbsp;Application status</a><a href="${dashboard}#notifications">● &nbsp;Notifications</a><button class="logout">↪ &nbsp;Log out</button></nav></aside><main class="workspace"><div class="mobile-bar"><button class="side-open">☰</button><a class="brand" href="index.html"><span class="brand-mark">SF</span><span>Student <b>Field</b></span></a></div><div class="topbar"><div><p class="eyebrow">STUDENT PORTAL</p><h1>Good morning, ${esc(student.name.split(" ")[0])}.</h1><p>Keep your field journey moving.</p></div><div class="user-chip"><span><strong>${esc(student.name)}</strong>${esc(student.id)}</span><span class="avatar">${initials(student.name)}</span></div></div><div id="student-content"></div></main></div>`;
}
function renderStudent(page) {
  const student = guard("student");
  if (!student) return;
  document.querySelector("#student-app").innerHTML = shell(
    student,
    "Application",
  );
  document
    .querySelector("#student-app")
    .insertAdjacentHTML(
      "afterbegin",
      '<div class="gov-header"><img src="Screenshot%202026-08-26%20093105.png" alt="Government of Zanzibar identity banner" /></div>',
    );
  document
    .querySelectorAll(".brand b")
    .forEach((brand) => (brand.textContent = "Field System"));
  document.querySelector(".side-open").onclick = () =>
    document.querySelector(".sidebar").classList.toggle("open");
  document.querySelector(".logout").onclick = () => {
    localStorage.removeItem(SESSION_KEY);
    location.href = "index.html";
  };
  renderApplication(student);
  renameApplicationLetterLabels();
  configureStudentMenu(student);
}
function getApplication(student) {
  return db().applications.find((a) => a.studentId === student.id);
}
function badge(status) {
  return `<span class="status-badge status-${status || "none"}">${status || "Not started"}</span>`;
}
function renameApplicationLetterLabels() {
  document.querySelectorAll(".stat-card small").forEach((item) => {
    if (item.textContent === "PT REQUESTS")
      item.textContent = "APPLICATION LETTER REQUESTS";
  });
  document.querySelectorAll(".side-nav a").forEach((link) => {
    if (
      link.textContent.includes("Request PT letter") ||
      link.textContent.includes("PT requests")
    ) {
      const adminLink = link.textContent.includes("PT requests");
      link.textContent = adminLink
        ? "◇  Application letter requests"
        : "▣  Request application letter";
      link.href = adminLink
        ? "#requests"
        : "student-dashboard.html#application-letter";
    }
  });
  const section = document.querySelector("#pt");
  if (section) {
    section.id = "application-letter";
    section.querySelector("h2").textContent = "Application letter";
    const button = section.querySelector("[data-pt]");
    if (button)
      button.innerHTML = `${button.textContent.replace("PT letter", "Application letter")}`;
  }
  document.querySelectorAll(".timeline-item b").forEach((item) => {
    if (item.textContent === "PT letter")
      item.textContent = "Application letter";
  });
}
function configureStudentMenu(student) {
  const sidebar = document.querySelector(".sidebar");
  const workspace = document.querySelector(".workspace");
  if (!sidebar || !workspace) return;
  sidebar.style.display = "none";
  const tabs = document.createElement("nav");
  tabs.className = "student-tabs";
  tabs.innerHTML = `<a class="active" href="student-dashboard.html"><span>▤</span>Submit request</a><a href="student-dashboard.html#status"><span>⌕</span>Application status</a><a href="student-dashboard.html#responses"><span>▣</span>Review responses</a>`;
  workspace.prepend(tabs);
  tabs.querySelectorAll("a").forEach((tab) => {
    tab.addEventListener("click", (event) => {
      tabs
        .querySelectorAll("a")
        .forEach((item) => item.classList.remove("active"));
      tab.classList.add("active");
      if (tab.textContent.includes("Submit")) return;
      event.preventDefault();
      showStudentPanel(
        tab.textContent.includes("status")
          ? "Application status"
          : "Review responses",
        student,
      );
    });
  });
}
function showStudentPanel(type, student) {
  document.querySelector(".student-view-modal")?.remove();
  const data = db();
  const letter = data.letters.find((item) => item.studentId === student.id);
  const notes = data.notifications.filter(
    (item) => item.studentId === student.id,
  );
  const app = getApplication(student);
  const content =
    type === "Acceptance letter"
      ? letter
        ? `<div class="letter"><p>OFFICIAL PLACEMENT CONFIRMATION</p><h2>${esc(student.name)}</h2><p>${esc(letter.organization)} · ${esc(letter.department)}<br>${formatDate(letter.startDate)} — ${formatDate(letter.endDate)}</p><button class="button button-primary" data-print-panel>Print / download <span>↗</span></button></div>`
        : `<p class="muted">Your acceptance letter will appear here after the administrator approves your application and provides the letter.</p>`
      : type === "Application status"
        ? `<div class="timeline">${["Application submitted", "Under review", "Approved or rejected"].map((item, index) => `<div class="timeline-item ${app && index < 2 ? "done" : ""}"><span class="timeline-dot"></span><div><b>${item}</b><small>${app ? (index < 2 ? "Complete" : app.status) : "Waiting for submission"}</small></div></div>`).join("")}</div>`
        : notes.length
          ? notes
              .slice(0, 8)
              .map(
                (note) =>
                  `<div class="notice" style="margin-top:8px">${esc(note.message)} <small class="muted"> · ${formatDate(note.date.slice(0, 10))}</small></div>`,
              )
              .join("")
          : `<p class="muted">You are all caught up. New application updates will appear here.</p>`;
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal-backdrop student-view-modal"><div class="modal"><div class="modal-head"><h2>${type}</h2><button class="close">×</button></div>${type === "Review responses" && letter ? `<div class="response-section"><h3>Acceptance letter</h3>${content}</div>` : content}</div></div>`,
  );
  document.querySelector(".student-view-modal .close").onclick = () =>
    document.querySelector(".student-view-modal").remove();
  document
    .querySelector("[data-print-panel]")
    ?.addEventListener("click", () => window.print());
}
function renderStudentHome(student) {
  const data = db(),
    app = getApplication(student),
    pt = data.ptRequests.find((x) => x.studentId === student.id),
    letter = data.letters.find((x) => x.studentId === student.id),
    notes = data.notifications.filter((x) => x.studentId === student.id);
  document.querySelector("#student-content").innerHTML =
    `<div class="stats-grid"><div class="stat-card"><small>APPLICATION STATUS</small><strong>${app ? badge(app.status) : badge()}</strong></div><div class="stat-card"><small>FIELD ORGANIZATION</small><strong class="small-stat">${esc(app?.organization || "Not selected")}</strong></div><div class="stat-card"><small>TRAINING START</small><strong class="small-stat">${formatDate(app?.startDate)}</strong></div><div class="stat-card"><small>NOTIFICATIONS</small><strong>${notes.filter((x) => !x.read).length}</strong></div></div><div class="dashboard-grid"><section class="panel" id="status"><div class="panel-head"><h2>Your application</h2><a href="application.html">${app ? "Edit details" : "Start application"} →</a></div>${app ? `<div class="application-summary"><div><span class="detail-label">Organization</span><span class="detail-value">${esc(app.organization)}</span></div><div><span class="detail-label">Department</span><span class="detail-value">${esc(app.department)}</span></div><div><span class="detail-label">Training period</span><span class="detail-value">${formatDate(app.startDate)} — ${formatDate(app.endDate)}</span></div><div><span class="detail-label">Submitted</span><span class="detail-value">${formatDate(app.date.slice(0, 10))}</span></div></div><div class="notice">${app.status === "pending" ? "Your application is with the administrator for review." : app.status === "approved" ? "Your placement is approved. Your acceptance letter is available below." : "Your application was rejected. Review the details and contact the field office."}</div>` : '<div class="empty-state"><p>Your placement story starts with a few details about where you would like to train.</p><a class="button button-primary" href="application.html">Create application <span>↗</span></a></div>'}</section><section class="panel"><div class="panel-head"><h2>Journey tracker</h2></div><div class="timeline">${[
      "Application submitted",
      "Under review",
      "Placement approved",
      "PT letter",
      "Acceptance letter",
    ]
      .map((x, i) => {
        const done =
          app &&
          (i === 0 ||
            i === 1 ||
            (i === 2 && app.status === "approved") ||
            (i > 2 && letter));
        return `<div class="timeline-item ${done ? "done" : ""} ${app && !done && i === 1 ? "current" : ""}"><span class="timeline-dot"></span><div><b>${x}</b><small>${done ? "Complete" : i === 1 && app ? "In progress" : "Coming up"}</small></div></div>`;
      })
      .join(
        "",
      )}</div></section></div><div class="dashboard-grid" style="margin-top:20px"><section class="panel" id="pt"><div class="panel-head"><h2>PT letter</h2>${pt ? badge(pt.status) : ""}</div>${pt ? `<p class="muted">Request for ${esc(pt.organization)} · ${formatDate(pt.startDate)} — ${formatDate(pt.endDate)}</p>` : `<p class="muted">Request the official practical training letter once your placement is approved.</p>`}<button class="button button-quiet" style="margin-top:18px" data-pt>${pt ? "Update request" : "Request PT letter"} <span>→</span></button></section><section class="panel" id="letter"><div class="panel-head"><h2>Acceptance letter</h2></div>${letter ? `<div class="letter"><p>OFFICIAL PLACEMENT CONFIRMATION</p><h2>${esc(student.name)}</h2><p>${esc(letter.organization)} · ${esc(letter.department)}<br>${formatDate(letter.startDate)} — ${formatDate(letter.endDate)}</p><button class="button button-primary" data-print style="margin-top:20px">Print / download <span>↗</span></button></div>` : '<p class="muted">Your acceptance letter will appear here after approval and generation by the field office.</p>'}</section></div><section class="panel" id="notifications" style="margin-top:20px"><div class="panel-head"><h2>Latest notifications</h2></div>${
      notes.length
        ? notes
            .slice(0, 4)
            .map(
              (n) =>
                `<div class="notice" style="margin-top:8px">${esc(n.message)} <small class="muted"> · ${formatDate(n.date.slice(0, 10))}</small></div>`,
            )
            .join("")
        : '<p class="muted">You are all caught up.</p>'
    }</section>`;
  document
    .querySelector("#student-content")
    .insertAdjacentHTML(
      "afterbegin",
      `<section class="panel profile-panel" id="profile"><div class="panel-head"><h2>My profile</h2><span class="status-badge status-approved">Student details</span></div><form id="profile-form" class="form-grid"><label>Full name<input name="name" required value="${esc(student.name)}"></label><label>Registration number<input name="id" required value="${esc(student.id)}"></label><label>Email<input name="email" type="email" required value="${esc(student.email)}"></label><label>Programme / course<input name="programme" required value="${esc(student.programme)}"></label><label>Year of study<select name="year" required><option ${student.year === "Year 1" ? "selected" : ""}>Year 1</option><option ${student.year === "Year 2" ? "selected" : ""}>Year 2</option><option ${student.year === "Year 3" ? "selected" : ""}>Year 3</option><option ${student.year === "Year 4" ? "selected" : ""}>Year 4</option></select></label><div class="form-error span-2" id="profile-error"></div><button class="button button-primary" type="submit">Save student details <span>↗</span></button></form></section>`,
    );
  renameApplicationLetterLabels();
  document.querySelector("#profile-form").onsubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const data = db();
    const newId = form.get("id").trim().toUpperCase();
    const duplicate = data.students.some(
      (item) => item.id !== student.id && item.id.toUpperCase() === newId,
    );
    if (duplicate) {
      document.querySelector("#profile-error").textContent =
        "That registration number is already in use.";
      return;
    }
    const oldId = student.id;
    student.id = newId;
    student.name = form.get("name").trim();
    student.email = form.get("email").trim();
    student.programme = form.get("programme").trim();
    student.year = form.get("year");
    data.applications.forEach((item) => {
      if (item.studentId === oldId) item.studentId = newId;
    });
    data.ptRequests.forEach((item) => {
      if (item.studentId === oldId) item.studentId = newId;
    });
    data.letters.forEach((item) => {
      if (item.studentId === oldId) item.studentId = newId;
    });
    data.notifications.forEach((item) => {
      if (item.studentId === oldId) item.studentId = newId;
    });
    save(data);
    setSession(student, "student");
    renderStudentHome(student);
    document.querySelector(".topbar h1").textContent =
      `Good morning, ${student.name.split(" ")[0]}.`;
    document.querySelector(".user-chip").innerHTML =
      `<span><strong>${esc(student.name)}</strong>${esc(student.id)}</span><span class="avatar">${initials(student.name)}</span>`;
    toast("Student details saved.");
  };
  document.querySelector("[data-pt]").onclick = () => ptForm(student);
  document
    .querySelector("[data-print]")
    ?.addEventListener("click", () => window.print());
}
function renderApplication(student) {
  const app = getApplication(student);
  document.querySelector("#student-content").innerHTML =
    `<div class="application-progress"><div class="progress-step active"><b>01</b><span><strong>Your details</strong>Tell us who you are</span></div><div class="progress-step active"><b>02</b><span><strong>Placement</strong>Where you will go</span></div><div class="progress-step"><b>03</b><span><strong>Review</strong>We respond here</span></div></div><form class="application-form sample-form" id="application-form"><div class="application-columns"><div><section class="panel form-card"><div class="card-heading"><span>♙</span><div><h3>Applicant details</h3><small>Use the same details that appear on your student record.</small></div></div><div class="form-grid"><label>Full name<input name="fullName" required value="${esc(student.name)}" placeholder="e.g. Amina Okafor"></label><label>Registration number<input name="studentId" required value="${esc(student.id)}" placeholder="e.g. EDU/24/0182"></label><label>Phone number<input name="phone" type="tel" required value="${esc(student.phone || "")}" placeholder="+234 800 000 0000"></label><label>Email address<input name="email" type="email" required value="${esc(student.email)}" placeholder="you@university.edu"></label><label>Year of study<select name="year" required><option value="">Select year</option><option ${student.year === "Year 1" ? "selected" : ""}>Year 1</option><option ${student.year === "Year 2" ? "selected" : ""}>Year 2</option><option ${student.year === "Year 3" ? "selected" : ""}>Year 3</option><option ${student.year === "Year 4" ? "selected" : ""}>Year 4</option></select></label><label>Programme<input name="programme" required value="${esc(student.programme)}" placeholder="e.g. BEd. Science Education"></label><label>Department<input name="studentDepartment" required value="${esc(app?.studentDepartment || "")}" placeholder="e.g. Curriculum Studies"></label><label class="span-2">Academic supervisor<input name="academicSupervisor" required value="${esc(app?.academicSupervisor || "")}" placeholder="Name of your academic supervisor"></label></div></section><section class="panel form-card"><div class="card-heading"><span>⌖</span><div><h3>Placement details</h3><small>Help us understand the organization and dates for your attachment.</small></div></div><div class="form-grid"><label>Host organization<input name="organization" required value="${esc(app?.organization || "")}" placeholder="e.g. Greenfield Secondary School"></label><label>Placement location<input name="location" required value="${esc(app?.location || "")}" placeholder="City, state / region"></label><label>Start date<input type="date" name="startDate" required value="${esc(app?.startDate || "")}"></label><label>End date<input type="date" name="endDate" required value="${esc(app?.endDate || "")}"></label><label>On-site supervisor<input name="supervisor" required value="${esc(app?.supervisor || "")}" placeholder="Name, if known"></label><label>Supervisor phone<input name="supervisorPhone" required value="${esc(app?.supervisorPhone || "")}" placeholder="Phone number"></label><label>Supervisor email<input type="email" name="supervisorEmail" required value="${esc(app?.supervisorEmail || "")}" placeholder="Email address"></label><label class="span-2">Organization address<input name="address" required value="${esc(app?.address || "")}" placeholder="Street and area"></label></div></section><section class="panel form-card"><div class="card-heading"><span>♧</span><div><h3>Emergency contact</h3><small>Someone the university can reach if support is needed during your placement.</small></div></div><div class="form-grid"><label>Contact name<input name="emergencyName" required value="${esc(app?.emergencyName || "")}" placeholder="Full name"></label><label>Phone number<input name="emergencyPhone" required value="${esc(app?.emergencyPhone || "")}" placeholder="+234 800 000 0000"></label><label>Relationship<input name="emergencyRelationship" required value="${esc(app?.emergencyRelationship || "")}" placeholder="e.g. Parent"></label><label class="span-2">Additional notes <small>(optional)</small><textarea name="emergencyNotes" placeholder="Anything the fieldwork office should know?">${esc(app?.emergencyNotes || "")}</textarea></label></div></section></div><aside class="application-aside"><section class="panel letter-upload" id="application-letter"><div class="card-heading"><span>▱</span><div><h3>Application letter</h3><small>Required before we can review your request.</small></div></div><label class="upload-box"><input id="letter-file" name="letterFile" type="file" accept=".pdf,image/*"><strong>☁</strong><b>Choose a file</b><small>PDF, Word or image · max 10 MB</small></label><p class="upload-note">ⓘ Your document is kept private and is only available to the fieldwork review team.</p></section><section class="next-card"><b>What happens next?</b><p>We usually respond within 2–3 working days. Check the application status page to see your response.</p></section><div class="form-error" id="app-error"></div><button class="button button-primary full" type="submit">${app ? "Save changes" : "Submit for review"} <span>↗</span></button><small class="submit-note">By submitting you confirm that the information provided is accurate.</small></aside></div></form>`;
  document
    .querySelector("#student-content")
    .insertAdjacentHTML(
      "afterbegin",
      '<section class="application-intro"><div><p class="eyebrow">FIELD ATTACHMENT CLEARANCE</p><h1>Make your next<br><em>placement count.</em></h1><p>Submit your placement details and application letter in one place. The fieldwork office will review your request and send a response here.</p></div><div class="secure-note"><b>♧ &nbsp; One secure record</b><span>Your letter is stored with your application and only opened by the review team.</span></div></section>',
    );
  const uploadBox = document.querySelector(".upload-box");
  uploadBox.insertAdjacentHTML(
    "afterend",
    '<div class="letter-preview" id="letter-preview"></div>',
  );
  const preview = document.querySelector("#letter-preview");
  const showPreview = (file) => {
    if (!file) {
      preview.innerHTML = "";
      return;
    }
    const image = file.type.startsWith("image/")
      ? `<img src="${URL.createObjectURL(file)}" alt="Application letter preview">`
      : `<span class="document-icon">▤</span>`;
    preview.innerHTML = `${image}<span><b>${esc(file.name)}</b><small>${file.type || "Document"}</small></span>`;
    preview.classList.add("visible");
  };
  if (app?.letterFileName) {
    preview.innerHTML = `<span class="document-icon">▤</span><span><b>${esc(app.letterFileName)}</b><small>Previously selected document</small></span>`;
    preview.classList.add("visible");
  }
  document.querySelector("#letter-file").onchange = (event) => {
    const file = event.target.files[0];
    if (file && file.size > 10 * 1024 * 1024) {
      event.target.value = "";
      document.querySelector("#app-error").textContent =
        "Application letter must be smaller than 10 MB.";
      return;
    }
    showPreview(file);
  };
  document.querySelector("#application-form").onsubmit = (e) => {
    e.preventDefault();
    const form = new FormData(e.target),
      error = document.querySelector("#app-error");
    const file = form.get("letterFile");
    if (file && file.size > 10 * 1024 * 1024) {
      error.textContent = "Application letter must be smaller than 10 MB.";
      return;
    }
    if (form.get("endDate") <= form.get("startDate")) {
      error.textContent = "End date must be after the start date.";
      return;
    }
    const data = db();
    const submittedId = form.get("studentId").trim().toUpperCase();
    const duplicateId = data.students.some(
      (item) => item.id !== student.id && item.id.toUpperCase() === submittedId,
    );
    if (duplicateId) {
      error.textContent = "That registration number is already in use.";
      return;
    }
    const account = data.students.find((item) => item.id === student.id);
    if (account) {
      account.id = submittedId;
      account.name = form.get("fullName").trim();
      account.email = form.get("email").trim();
      account.phone = form.get("phone").trim();
      account.programme = form.get("programme").trim();
      account.year = form.get("year");
    }
    data.applications.forEach((item) => {
      if (item.studentId === student.id) item.studentId = submittedId;
    });
    data.ptRequests.forEach((item) => {
      if (item.studentId === student.id) item.studentId = submittedId;
    });
    data.letters.forEach((item) => {
      if (item.studentId === student.id) item.studentId = submittedId;
    });
    data.notifications.forEach((item) => {
      if (item.studentId === student.id) item.studentId = submittedId;
    });
    if (account) setSession(account, "student");
    const record = {
      studentId: submittedId,
      phone: form.get("phone"),
      email: form.get("email"),
      programme: form.get("programme"),
      year: form.get("year"),
      studentDepartment: form.get("studentDepartment"),
      academicSupervisor: form.get("academicSupervisor"),
      organization: form.get("organization"),
      address: form.get("address"),
      department: form.get("department"),
      location: form.get("location"),
      supervisor: form.get("supervisor"),
      supervisorPhone: form.get("supervisorPhone"),
      supervisorEmail: form.get("supervisorEmail"),
      startDate: form.get("startDate"),
      endDate: form.get("endDate"),
      reason: form.get("reason"),
      emergencyName: form.get("emergencyName"),
      emergencyPhone: form.get("emergencyPhone"),
      emergencyRelationship: form.get("emergencyRelationship"),
      emergencyNotes: form.get("emergencyNotes"),
      letterFileName: file?.name || app?.letterFileName || "",
      status: app?.status || "pending",
      date: app?.date || new Date().toISOString(),
    };
    const index = data.applications.findIndex(
      (x) => x.studentId === student.id || x.studentId === submittedId,
    );
    if (index > -1) data.applications[index] = record;
    else data.applications.push(record);
    notify(
      submittedId,
      "Application submitted successfully. Waiting for administrator approval.",
    );
    save(data);
    location.href = "student-dashboard.html";
  };
}
function ptForm(student) {
  const data = db(),
    app = getApplication(student),
    existing = data.ptRequests.find((x) => x.studentId === student.id);
  if (!app) {
    toast("Submit a field application first.");
    return;
  }
  const content = `<div class="modal-backdrop"><div class="modal"><div class="modal-head"><h2>Request application letter</h2><button class="close">×</button></div><form id="pt-form" class="form-grid"><label>Student<input value="${esc(student.name)}" readonly></label><label>Student ID<input value="${esc(student.id)}" readonly></label><label>Organization<input name="organization" required value="${esc(existing?.organization || app.organization)}"></label><label>Department<input name="department" required value="${esc(existing?.department || app.department)}"></label><label class="span-2">Company address<input name="address" required value="${esc(existing?.address || app.address)}"></label><label>Start date<input type="date" name="startDate" required value="${esc(existing?.startDate || app.startDate)}"></label><label>End date<input type="date" name="endDate" required value="${esc(existing?.endDate || app.endDate)}"></label><button class="button button-primary span-2">Request application letter <span>↗</span></button></form></div></div>`;
  document.body.insertAdjacentHTML("beforeend", content);
  document.querySelector(".close").onclick = () =>
    document.querySelector(".modal-backdrop").remove();
  document.querySelector("#pt-form").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target),
      data = db(),
      record = {
        studentId: student.id,
        organization: f.get("organization"),
        department: f.get("department"),
        address: f.get("address"),
        startDate: f.get("startDate"),
        endDate: f.get("endDate"),
        status: "pending",
      };
    const i = data.ptRequests.findIndex((x) => x.studentId === student.id);
    if (i > -1) data.ptRequests[i] = record;
    else data.ptRequests.push(record);
    save(data);
    toast("Application letter request submitted.");
    document.querySelector(".modal-backdrop").remove();
    renderStudentHome(student);
  };
}

function renderAdmin() {
  if (!session() || session().role !== "admin") {
    location.href = "login.html?role=admin";
    return;
  }
  const data = db();
  queueMicrotask(() =>
    document
      .querySelectorAll(".brand b")
      .forEach((brand) => (brand.textContent = "Field System")),
  );
  document.querySelector("#admin-app").innerHTML =
    `<div class="app-shell"><aside class="sidebar"><a class="brand" href="index.html"><span class="brand-mark">SF</span><span>Student <b>Field</b></span></a><nav class="side-nav"><a class="active" href="admin-dashboard.html">◈ &nbsp;Overview</a><a href="#applications">▣ &nbsp;Applications</a><a href="#requests">◇ &nbsp;PT requests</a><button class="logout">↪ &nbsp;Log out</button></nav></aside><main class="workspace"><div class="mobile-bar"><button class="side-open">☰</button><a class="brand" href="index.html"><span class="brand-mark">SF</span><span>Student <b>Field</b></span></a></div><div class="topbar"><div><p class="eyebrow">FIELDWORK OFFICE / ADMIN</p><h1>Placement overview.</h1><p>Review applications and keep students moving.</p></div><div class="user-chip"><span><strong>Administrator</strong>admin</span><span class="avatar">AD</span></div></div><div class="stats-grid"><div class="stat-card"><small>TOTAL STUDENTS</small><strong>${data.students.length}</strong></div><div class="stat-card"><small>PENDING APPLICATIONS</small><strong>${data.applications.filter((x) => x.status === "pending").length}</strong></div><div class="stat-card"><small>APPROVED</small><strong>${data.applications.filter((x) => x.status === "approved").length}</strong></div><div class="stat-card"><small>PT REQUESTS</small><strong>${data.ptRequests.length}</strong></div></div><section class="panel" id="applications"><div class="panel-head"><h2>Student applications</h2><span class="muted">${data.applications.length} records</span></div><div class="filter-bar"><input id="admin-search" placeholder="Search name, ID or organization"><select id="status-filter"><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select><select id="date-sort"><option value="new">Newest first</option><option value="old">Oldest first</option></select></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>Programme</th><th>Organization</th><th>Submitted</th><th>Status</th><th>Actions</th></tr></thead><tbody id="application-rows"></tbody></table></div></section></main></div>`;
  document.querySelector(".side-open").onclick = () =>
    document.querySelector(".sidebar").classList.toggle("open");
  document.querySelector(".logout").onclick = () => {
    localStorage.removeItem(SESSION_KEY);
    location.href = "index.html";
  };
  queueMicrotask(() =>
    document
      .querySelector("#admin-app")
      .insertAdjacentHTML(
        "afterbegin",
        '<div class="gov-header"><img src="Screenshot%202026-08-26%20093105.png" alt="Government of Zanzibar identity banner" /></div>',
      ),
  );
  document.querySelector(".topbar .eyebrow").textContent =
    "APPLICATION REVIEW / ADMIN";
  document.querySelector(".topbar h1").textContent =
    "Review student applications.";
  renderLetterRequests();
  ["admin-search", "status-filter", "date-sort"].forEach(
    (id) => (document.querySelector("#" + id).oninput = () => drawAdminRows()),
  );
  renameApplicationLetterLabels();
  drawAdminRows();
}
function drawAdminRows() {
  const data = db(),
    query = document.querySelector("#admin-search").value.toLowerCase(),
    filter = document.querySelector("#status-filter").value,
    sort = document.querySelector("#date-sort").value;
  let rows = data.applications
    .map((app) => ({
      app,
      student: data.students.find((s) => s.id === app.studentId),
    }))
    .filter(
      (x) =>
        x.student &&
        (filter === "all" || x.app.status === filter) &&
        [x.student.name, x.student.id, x.app.organization]
          .join(" ")
          .toLowerCase()
          .includes(query),
    )
    .sort(
      (a, b) =>
        (new Date(b.app.date) - new Date(a.app.date)) *
        (sort === "new" ? 1 : -1),
    );
  document.querySelector("#application-rows").innerHTML = rows.length
    ? rows
        .map(
          ({ app, student }) =>
            `<tr><td><b>${esc(student.name)}</b><small class="muted">${esc(student.id)}</small></td><td>${esc(student.programme)}</td><td>${esc(app.organization)}</td><td>${formatDate(app.date.slice(0, 10))}</td><td>${badge(app.status)}</td><td class="actions"><button class="icon-btn" data-view="${app.studentId}">View</button>${app.status === "pending" ? `<button class="icon-btn" data-approve="${app.studentId}">Approve</button><button class="icon-btn" data-reject="${app.studentId}">Reject</button>` : ""}${app.status === "approved" ? `<button class="icon-btn" data-letter="${app.studentId}">Generate letter</button>` : ""}<button class="icon-btn" data-edit="${app.studentId}">Edit</button><button class="icon-btn" data-delete="${app.studentId}">Delete</button></td></tr>`,
        )
        .join("")
    : '<tr><td colspan="6">No applications match this filter.</td></tr>';
  document
    .querySelectorAll("[data-approve]")
    .forEach(
      (b) => (b.onclick = () => changeStatus(b.dataset.approve, "approved")),
    );
  document
    .querySelectorAll("[data-reject]")
    .forEach(
      (b) => (b.onclick = () => changeStatus(b.dataset.reject, "rejected")),
    );
  document
    .querySelectorAll("[data-letter]")
    .forEach((b) => (b.onclick = () => generateLetter(b.dataset.letter)));
  document
    .querySelectorAll("[data-view]")
    .forEach((b) => (b.onclick = () => viewApplication(b.dataset.view)));
  document
    .querySelectorAll("[data-view]")
    .forEach((button) => (button.textContent = "Review application"));
  document
    .querySelectorAll("[data-edit]")
    .forEach((b) => (b.onclick = () => editApplication(b.dataset.edit)));
  document
    .querySelectorAll("[data-delete]")
    .forEach((b) => (b.onclick = () => deleteApplication(b.dataset.delete)));
}
function renderLetterRequests() {
  const data = db();
  document.querySelector("#requests")?.remove();
  document
    .querySelector(".workspace")
    .insertAdjacentHTML(
      "beforeend",
      `<section class="panel" id="requests" style="margin-top:20px"><div class="panel-head"><h2>Application letter requests</h2><span class="muted">${data.ptRequests.length} requests</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>Organization</th><th>Department</th><th>Training period</th><th>Status</th><th>Actions</th></tr></thead><tbody id="letter-request-rows"></tbody></table></div></section>`,
    );
  const rows = data.ptRequests.map((request) => ({
    request,
    student: data.students.find((item) => item.id === request.studentId) || {
      name: "Unmatched student",
      id: request.studentId,
    },
  }));
  document.querySelector("#letter-request-rows").innerHTML = rows.length
    ? rows
        .map(
          ({ request, student }) =>
            `<tr><td><b>${esc(student.name)}</b><small class="muted">${esc(student.id)}</small></td><td>${esc(request.organization)}</td><td>${esc(request.department)}</td><td>${formatDate(request.startDate)} — ${formatDate(request.endDate)}</td><td>${badge(request.status)}</td><td class="actions">${request.status === "pending" ? `<button class="icon-btn" data-letter-approve="${request.studentId}">Approve</button><button class="icon-btn" data-letter-reject="${request.studentId}">Reject</button>` : request.status === "approved" ? `<button class="icon-btn" data-provide-letter="${request.studentId}">Provide acceptance letter</button>` : ""}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="6">No application letter requests yet.</td></tr>';
  document
    .querySelectorAll("[data-letter-approve]")
    .forEach(
      (button) =>
        (button.onclick = () =>
          changeLetterStatus(button.dataset.letterApprove, "approved")),
    );
  document
    .querySelectorAll("[data-letter-reject]")
    .forEach(
      (button) =>
        (button.onclick = () =>
          changeLetterStatus(button.dataset.letterReject, "rejected")),
    );
  document
    .querySelectorAll("[data-provide-letter]")
    .forEach(
      (button) =>
        (button.onclick = () => generateLetter(button.dataset.provideLetter)),
    );
}
function changeLetterStatus(studentId, status) {
  const data = db();
  const request = data.ptRequests.find((item) => item.studentId === studentId);
  if (!request) return;
  request.status = status;
  notify(studentId, `Your application letter has been ${status}.`);
  save(data);
  toast(`Application letter ${status}.`);
  renderLetterRequests();
}
function changeStatus(studentId, status) {
  const data = db(),
    app = data.applications.find((x) => x.studentId === studentId);
  if (!app) return;
  app.status = status;
  notify(studentId, `Your application has been ${status}.`);
  save(data);
  toast(`Application ${status}.`);
  drawAdminRows();
  location.reload();
}
function generateLetter(studentId) {
  const data = db(),
    app = data.applications.find((x) => x.studentId === studentId);
  const request = data.ptRequests.find((x) => x.studentId === studentId);
  const source = app || request;
  if (
    !source ||
    (app && app.status !== "approved") ||
    (request && request.status !== "approved")
  )
    return;
  const index = data.letters.findIndex((x) => x.studentId === studentId),
    letter = {
      studentId,
      organization: source.organization,
      department: source.department,
      startDate: source.startDate,
      endDate: source.endDate,
      status: "approved",
      date: new Date().toISOString(),
    };
  if (index > -1) data.letters[index] = letter;
  else data.letters.push(letter);
  notify(studentId, "Your acceptance letter is ready to view.");
  save(data);
  toast("Acceptance letter generated.");
  drawAdminRows();
}
function editApplication(studentId) {
  viewApplication(studentId);
}
function deleteApplication(studentId) {
  if (!confirm("Delete this application?")) return;
  const data = db();
  data.applications = data.applications.filter(
    (app) => app.studentId !== studentId,
  );
  save(data);
  toast("Application deleted.");
  drawAdminRows();
}
function viewApplication(studentId) {
  const data = db(),
    app = data.applications.find((x) => x.studentId === studentId),
    student = data.students.find((x) => x.id === studentId) || {
      name: app?.fullName || "Student",
      id: studentId,
      email: app?.email || "",
      programme: app?.programme || "",
      year: app?.year || "",
      phone: app?.phone || "",
    };
  if (!app) return;
  const actionButtons =
    app.status === "pending"
      ? `<button class="button button-primary" data-review-approve="${esc(studentId)}">Approve application <span>✓</span></button><button class="button button-quiet" data-review-reject="${esc(studentId)}">Reject</button>`
      : `<span>${badge(app.status)}</span>`;
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal-backdrop review-modal"><div class="modal"><div class="modal-head"><div><p class="eyebrow">APPLICATION REVIEW</p><h2>${esc(student.name)}</h2></div><button class="close">×</button></div><h3 class="review-heading">Student details</h3><div class="application-summary"><div><span class="detail-label">Registration number</span><span class="detail-value">${esc(student.id)}</span></div><div><span class="detail-label">Email</span><span class="detail-value">${esc(student.email)}</span></div><div><span class="detail-label">Phone</span><span class="detail-value">${esc(student.phone || app.phone || "—")}</span></div><div><span class="detail-label">Programme / year</span><span class="detail-value">${esc(student.programme)} · ${esc(student.year)}</span></div></div><h3 class="review-heading">Placement details</h3><div class="application-summary"><div><span class="detail-label">Organization</span><span class="detail-value">${esc(app.organization)}</span></div><div><span class="detail-label">Department</span><span class="detail-value">${esc(app.department || app.studentDepartment || "—")}</span></div><div><span class="detail-label">Location</span><span class="detail-value">${esc(app.location)}</span></div><div><span class="detail-label">Training period</span><span class="detail-value">${formatDate(app.startDate)} — ${formatDate(app.endDate)}</span></div><div><span class="detail-label">Supervisor</span><span class="detail-value">${esc(app.supervisor)} · ${esc(app.supervisorPhone)}</span></div><div><span class="detail-label">Academic supervisor</span><span class="detail-value">${esc(app.academicSupervisor || "—")}</span></div></div><h3 class="review-heading">Emergency contact and documents</h3><div class="application-summary"><div><span class="detail-label">Emergency contact</span><span class="detail-value">${esc(app.emergencyName || "—")}</span></div><div><span class="detail-label">Emergency phone</span><span class="detail-value">${esc(app.emergencyPhone || "—")}</span></div><div><span class="detail-label">Relationship</span><span class="detail-value">${esc(app.emergencyRelationship || "—")}</span></div><div><span class="detail-label">Application letter</span><span class="detail-value">${esc(app.letterFileName || "Not uploaded")}</span></div></div><p class="notice">${esc(app.reason || "No reason provided.")}</p><div class="review-actions">${actionButtons}</div></div></div>`,
  );
  document.querySelector(".review-modal .close").onclick = () =>
    document.querySelector(".modal-backdrop").remove();
  document
    .querySelector("[data-review-approve]")
    ?.addEventListener("click", () => changeStatus(studentId, "approved"));
  document
    .querySelector("[data-review-reject]")
    ?.addEventListener("click", () => changeStatus(studentId, "rejected"));
}

init();
