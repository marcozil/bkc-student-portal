const state = {
  token: localStorage.getItem("student_portal_token") || "",
  user: null,
  courses: [],
  assignments: [],
  exams: [],
  currentSubmissions: [],
};

const SOCIAL_LINKS = {
  website: "https://example.com",
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
};

const loginPanel = document.getElementById("loginPanel");
const portalPanel = document.getElementById("portalPanel");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const showLoginBtn = document.getElementById("showLoginBtn");
const showRegisterBtn = document.getElementById("showRegisterBtn");
const toggleForgotBtn = document.getElementById("toggleForgotBtn");
const forgotForm = document.getElementById("forgotForm");
const forgotEmail = document.getElementById("forgotEmail");
const requestResetCodeBtn = document.getElementById("requestResetCodeBtn");
const forgotCodeMsg = document.getElementById("forgotCodeMsg");
const resetCode = document.getElementById("resetCode");
const resetNewPassword = document.getElementById("resetNewPassword");
const resetPasswordBtn = document.getElementById("resetPasswordBtn");
const resetPasswordMsg = document.getElementById("resetPasswordMsg");
const logoutBtn = document.getElementById("logoutBtn");
const authError = document.getElementById("authError");
const registerMsg = document.getElementById("registerMsg");
const registerName = document.getElementById("registerName");
const registerEmail = document.getElementById("registerEmail");
const registerPassword = document.getElementById("registerPassword");
const registerCourse = document.getElementById("registerCourse");
const registerLevel = document.getElementById("registerLevel");
const websiteLinkAuth = document.getElementById("websiteLinkAuth");
const facebookLinkAuth = document.getElementById("facebookLinkAuth");
const instagramLinkAuth = document.getElementById("instagramLinkAuth");

const userName = document.getElementById("userName");
const userRole = document.getElementById("userRole");
const coursesBox = document.getElementById("courses");
const assignmentsBox = document.getElementById("assignments");
const attendanceTable = document.getElementById("attendanceTable");
const gradesTable = document.getElementById("gradesTable");
const examsTable = document.getElementById("examsTable");
const adminPanel = document.getElementById("adminPanel");
const createExamPanel = document.getElementById("createExamPanel");
const createExamForm = document.getElementById("createExamForm");
const examCourse = document.getElementById("examCourse");
const examTitle = document.getElementById("examTitle");
const examDate = document.getElementById("examDate");
const examDescription = document.getElementById("examDescription");
const createExamMsg = document.getElementById("createExamMsg");
const publishExamResultPanel = document.getElementById("publishExamResultPanel");
const publishExamResultForm = document.getElementById("publishExamResultForm");
const resultExam = document.getElementById("resultExam");
const resultStudent = document.getElementById("resultStudent");
const resultScore = document.getElementById("resultScore");
const resultRemarks = document.getElementById("resultRemarks");
const publishResultMsg = document.getElementById("publishResultMsg");
const studentExamResultsPanel = document.getElementById("studentExamResultsPanel");
const studentExamResultsTable = document.getElementById("studentExamResultsTable");
const printResultSlipBtn = document.getElementById("printResultSlipBtn");
const downloadResultSlipPdfBtn = document.getElementById("downloadResultSlipPdfBtn");
const websiteLinkDash = document.getElementById("websiteLinkDash");
const facebookLinkDash = document.getElementById("facebookLinkDash");
const instagramLinkDash = document.getElementById("instagramLinkDash");
const studentFeesPanel = document.getElementById("studentFeesPanel");
const studentProfileForm = document.getElementById("studentProfileForm");
const studentProfileCourse = document.getElementById("studentProfileCourse");
const studentProfileLevel = document.getElementById("studentProfileLevel");
const studentProfileMsg = document.getElementById("studentProfileMsg");
const studentFeesSummary = document.getElementById("studentFeesSummary");
const studentFeesTable = document.getElementById("studentFeesTable");
const studentProofForm = document.getElementById("studentProofForm");
const studentProofMessage = document.getElementById("studentProofMessage");
const studentProofAmount = document.getElementById("studentProofAmount");
const studentProofImage = document.getElementById("studentProofImage");
const studentProofMsg = document.getElementById("studentProofMsg");
const studentProofsTable = document.getElementById("studentProofsTable");

const createAssignmentPanel = document.getElementById("createAssignmentPanel");
const createAssignmentForm = document.getElementById("createAssignmentForm");
const assignmentCourse = document.getElementById("assignmentCourse");
const assignmentTitle = document.getElementById("assignmentTitle");
const assignmentDescription = document.getElementById("assignmentDescription");
const assignmentDueDate = document.getElementById("assignmentDueDate");
const assignmentCreateMsg = document.getElementById("assignmentCreateMsg");

const submitAssignmentPanel = document.getElementById("submitAssignmentPanel");
const submissionForm = document.getElementById("submissionForm");
const submissionAssignment = document.getElementById("submissionAssignment");
const submissionContent = document.getElementById("submissionContent");
const submissionPhoto = document.getElementById("submissionPhoto");
const submissionMsg = document.getElementById("submissionMsg");

const submissionsPanel = document.getElementById("submissionsPanel");
const reviewAssignment = document.getElementById("reviewAssignment");
const submissionsTable = document.getElementById("submissionsTable");

const gradeSubmissionPanel = document.getElementById("gradeSubmissionPanel");
const gradeForm = document.getElementById("gradeForm");
const gradeSubmissionId = document.getElementById("gradeSubmissionId");
const gradeValue = document.getElementById("gradeValue");
const gradeFeedback = document.getElementById("gradeFeedback");
const gradeMsg = document.getElementById("gradeMsg");

const attendanceRecordBox = document.getElementById("attendanceRecordBox");
const attendanceForm = document.getElementById("attendanceForm");
const attendanceCourse = document.getElementById("attendanceCourse");
const attendanceStudent = document.getElementById("attendanceStudent");
const attendanceDate = document.getElementById("attendanceDate");
const attendanceStatus = document.getElementById("attendanceStatus");
const attendanceMsg = document.getElementById("attendanceMsg");

const adminCreateUserForm = document.getElementById("adminCreateUserForm");
const adminUserName = document.getElementById("adminUserName");
const adminUserEmail = document.getElementById("adminUserEmail");
const adminUserPassword = document.getElementById("adminUserPassword");
const adminUserRole = document.getElementById("adminUserRole");
const adminUserCourse = document.getElementById("adminUserCourse");
const adminUserLevel = document.getElementById("adminUserLevel");
const adminUserMsg = document.getElementById("adminUserMsg");
const adminEditStudentForm = document.getElementById("adminEditStudentForm");
const adminEditStudentId = document.getElementById("adminEditStudentId");
const adminEditStudentCourse = document.getElementById("adminEditStudentCourse");
const adminEditStudentLevel = document.getElementById("adminEditStudentLevel");
const adminEditStudentMsg = document.getElementById("adminEditStudentMsg");

const adminCreateCourseForm = document.getElementById("adminCreateCourseForm");
const adminCourseName = document.getElementById("adminCourseName");
const adminCourseTeacher = document.getElementById("adminCourseTeacher");
const adminCourseMsg = document.getElementById("adminCourseMsg");

const adminEnrollForm = document.getElementById("adminEnrollForm");
const adminEnrollStudent = document.getElementById("adminEnrollStudent");
const adminEnrollCourse = document.getElementById("adminEnrollCourse");
const adminEnrollMsg = document.getElementById("adminEnrollMsg");
const adminUsersTable = document.getElementById("adminUsersTable");
const adminCoursesTable = document.getElementById("adminCoursesTable");
const adminEnrollmentsTable = document.getElementById("adminEnrollmentsTable");
const adminFeeChargeForm = document.getElementById("adminFeeChargeForm");
const adminFeeStudentCharge = document.getElementById("adminFeeStudentCharge");
const adminFeeChargeAmount = document.getElementById("adminFeeChargeAmount");
const adminFeeChargeDescription = document.getElementById("adminFeeChargeDescription");
const adminFeeChargeMsg = document.getElementById("adminFeeChargeMsg");
const adminFeePaymentForm = document.getElementById("adminFeePaymentForm");
const adminFeeStudentPayment = document.getElementById("adminFeeStudentPayment");
const adminFeePaymentAmount = document.getElementById("adminFeePaymentAmount");
const adminFeePaymentDescription = document.getElementById("adminFeePaymentDescription");
const adminFeePaymentMsg = document.getElementById("adminFeePaymentMsg");
const adminFeesOverviewTable = document.getElementById("adminFeesOverviewTable");
const adminFeeProofsTable = document.getElementById("adminFeeProofsTable");
const adminProofReviewForm = document.getElementById("adminProofReviewForm");
const adminProofId = document.getElementById("adminProofId");
const adminProofDecision = document.getElementById("adminProofDecision");
const adminProofApprovedAmount = document.getElementById("adminProofApprovedAmount");
const adminProofNote = document.getElementById("adminProofNote");
const adminProofReviewMsg = document.getElementById("adminProofReviewMsg");
const adminFeeLedgerForm = document.getElementById("adminFeeLedgerForm");
const adminFeeLedgerStudent = document.getElementById("adminFeeLedgerStudent");
const adminFeeLedgerSummary = document.getElementById("adminFeeLedgerSummary");
const adminFeeLedgerTable = document.getElementById("adminFeeLedgerTable");

const COURSE_OPTIONS = [
  "CNA",
  "ICT",
  "AUTOMOTIVE ENGINEERING",
  "MOTORCYCLE ENGINEERING",
  "HOSPITALITY AND MANAGEMENT",
  "PACKAGES",
  "CODING",
  "GRAPHICS",
  "COMPUTER REPAIR & PHONE REPAIR",
  "DRIVING SHORT COURSE",
  "COSMETOLOGY",
  "BUSINESS AND MANAGEMENT",
  "ELECTRICAL ENGINEERING",
  "SOCIAL WORK",
  "ACCOUNTING",
];

function setAuthenticated(isAuthenticated) {
  loginPanel.classList.toggle("hidden", isAuthenticated);
  portalPanel.classList.toggle("hidden", !isAuthenticated);
}

function showAuthMode(mode) {
  const isLogin = mode === "login";
  loginForm.classList.toggle("hidden", !isLogin);
  authError.classList.toggle("hidden", !isLogin);
  toggleForgotBtn.classList.toggle("hidden", !isLogin);
  forgotForm.classList.add("hidden");
  registerForm.classList.toggle("hidden", isLogin);
  registerMsg.classList.toggle("hidden", isLogin);
}

async function api(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { "Content-Type": "application/json", ...(options.headers || {}) };
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

function renderCourses() {
  if (state.courses.length === 0) {
    coursesBox.innerHTML = '<p class="subtext">No courses yet.</p>';
    return;
  }
  coursesBox.innerHTML = state.courses
    .map(
      (course) => `
      <div class="card">
        <strong>${course.name}</strong>
        <p class="meta">Teacher: ${course.teacher_name}</p>
      </div>
    `
    )
    .join("");
}

function renderAssignments() {
  if (state.assignments.length === 0) {
    assignmentsBox.innerHTML = '<p class="subtext">No assignments yet.</p>';
    return;
  }
  assignmentsBox.innerHTML = state.assignments
    .map((assignment) => {
      const status =
        state.user.role === "student"
          ? assignment.submitted_at
            ? `Submitted (${assignment.submitted_at})`
            : "Not submitted"
          : "Assigned";
      let attachmentText = "";
      if (state.user.role === "student") {
        const names = assignment.submission_attachment_names
          ? assignment.submission_attachment_names.split("||")
          : [];
        const paths = assignment.submission_attachment_paths
          ? assignment.submission_attachment_paths.split("||")
          : [];
        const links = paths
          .map((path, index) => {
            const name = names[index] || `Photo ${index + 1}`;
            return `<a href="${path}" target="_blank" rel="noreferrer">${name}</a>`;
          })
          .join("<br>");
        attachmentText = links;
      }
      return `
      <div class="card">
        <strong>${assignment.title}</strong>
        <p class="meta">${assignment.course_name} | Due ${assignment.due_date}</p>
        <p class="meta">${assignment.description}</p>
        <p class="meta">${status}</p>
        ${attachmentText ? `<p class="meta">${attachmentText}</p>` : ""}
      </div>
    `;
    })
    .join("");
}

function renderExams() {
  if (state.exams.length === 0) {
    examsTable.innerHTML = '<tr><td colspan="4">No exams posted yet.</td></tr>';
    return;
  }

  examsTable.innerHTML = state.exams
    .map(
      (exam) => `
      <tr>
        <td>${exam.course_name}</td>
        <td>${exam.title}</td>
        <td>${exam.exam_date}</td>
        <td>${exam.description || ""}</td>
      </tr>
    `
    )
    .join("");
}

function fillSelect(selectEl, items, getValue, getLabel) {
  selectEl.innerHTML = items
    .map((item) => `<option value="${getValue(item)}">${getLabel(item)}</option>`)
    .join("");
}

function populateCourseOptions() {
  fillSelect(registerCourse, COURSE_OPTIONS, (course) => course, (course) => course);
  fillSelect(adminUserCourse, COURSE_OPTIONS, (course) => course, (course) => course);
  fillSelect(adminEditStudentCourse, COURSE_OPTIONS, (course) => course, (course) => course);
  fillSelect(studentProfileCourse, COURSE_OPTIONS, (course) => course, (course) => course);
}

function toggleAdminStudentFields() {
  const isStudent = adminUserRole.value === "student";
  adminUserCourse.required = isStudent;
  adminUserLevel.required = isStudent;
}

function openAuthenticatedLink(path) {
  if (!state.token) {
    return;
  }
  const url = new URL(path, window.location.origin);
  url.searchParams.set("token", state.token);
  window.open(url.toString(), "_blank");
}

function renderUserHeader() {
  userName.textContent = state.user.name;
  userRole.textContent =
    state.user.role === "student"
      ? `Role: student | Course: ${state.user.course_name || "N/A"} | Level: ${state.user.study_level || "N/A"}`
      : `Role: ${state.user.role}`;
}

function applySocialLinks() {
  const websiteUrl = SOCIAL_LINKS.website && SOCIAL_LINKS.website.trim()
    ? SOCIAL_LINKS.website
    : SOCIAL_LINKS.facebook;

  const linkMap = [
    [websiteLinkAuth, websiteUrl],
    [facebookLinkAuth, SOCIAL_LINKS.facebook],
    [instagramLinkAuth, SOCIAL_LINKS.instagram],
    [websiteLinkDash, websiteUrl],
    [facebookLinkDash, SOCIAL_LINKS.facebook],
    [instagramLinkDash, SOCIAL_LINKS.instagram],
  ];

  for (const [el, href] of linkMap) {
    if (!el) {
      continue;
    }
    el.href = href;
  }
}

function money(value) {
  return Number(value || 0).toFixed(2);
}

async function loadStudentsForCourse(courseId) {
  const data = await api(`/api/courses/${courseId}/students`);
  fillSelect(
    attendanceStudent,
    data.students,
    (student) => student.id,
    (student) => `${student.name} (${student.email})`
  );
}

async function loadStudentsForSelectedExam() {
  const selectedExam = state.exams.find((exam) => String(exam.id) === String(resultExam.value));
  if (!selectedExam) {
    resultStudent.innerHTML = "";
    return;
  }
  const students = await api(`/api/courses/${selectedExam.course_id}/students`);
  fillSelect(
    resultStudent,
    students.students,
    (student) => student.id,
    (student) => `${student.name} (${student.email})`
  );
}

async function loadGrades() {
  const data = await api("/api/grades");
  const rows = data.grades;
  if (rows.length === 0) {
    gradesTable.innerHTML = '<tr><td colspan="6">No grades yet.</td></tr>';
    return;
  }

  gradesTable.innerHTML = rows
    .map((row) => {
      const studentText = row.student_name ? row.student_name : state.user.name;
      return `
      <tr>
        <td>${row.course_name}</td>
        <td>${row.assignment_title}</td>
        <td>${studentText}</td>
        <td>${row.grade_value}</td>
        <td>${row.feedback || ""}</td>
        <td>${row.graded_at}</td>
      </tr>
    `;
    })
    .join("");
}

function fillGradeSubmissionSelect() {
  if (state.currentSubmissions.length === 0) {
    gradeSubmissionId.innerHTML = "";
    return;
  }

  fillSelect(
    gradeSubmissionId,
    state.currentSubmissions,
    (submission) => submission.id,
    (submission) => `${submission.student_name} (${submission.student_email}) - ${submission.submitted_at}`
  );
}

async function loadSubmissions(assignmentId) {
  if (!assignmentId) {
    state.currentSubmissions = [];
    submissionsTable.innerHTML = "";
    fillGradeSubmissionSelect();
    return;
  }

  const [submissionsData, gradesData] = await Promise.all([
    api(`/api/assignments/${assignmentId}/submissions`),
    api(`/api/assignments/${assignmentId}/grades`),
  ]);

  const gradeByStudent = new Map(gradesData.grades.map((grade) => [grade.student_id, grade]));
  state.currentSubmissions = submissionsData.submissions;

  submissionsTable.innerHTML = submissionsData.submissions
    .map((submission) => {
      const grade = gradeByStudent.get(submission.student_id);
      const gradeText = grade ? `${grade.grade_value} (${grade.feedback || "No feedback"})` : "Not graded";
      const attachmentText =
        submission.attachments && submission.attachments.length > 0
          ? submission.attachments
              .map(
                (file, index) =>
                  `<a href="${file.path}" target="_blank" rel="noreferrer">${file.name || `Photo ${index + 1}`}</a>`
              )
              .join("<br>")
          : "None";
      return `
      <tr>
        <td>${submission.student_name}</td>
        <td>${submission.student_email}</td>
        <td>${submission.submitted_at}</td>
        <td>${submission.content}</td>
        <td>${attachmentText}</td>
        <td>${gradeText}</td>
      </tr>
    `;
    })
    .join("");

  fillGradeSubmissionSelect();
}

async function loadAttendance() {
  const data = await api("/api/attendance");
  const rows = data.attendance;
  attendanceTable.innerHTML = rows
    .map((row) => {
      const studentText = row.student_name ? row.student_name : state.user.name;
      return `
      <tr>
        <td>${row.course_name}</td>
        <td>${studentText}</td>
        <td>${row.date}</td>
        <td>${row.status}</td>
      </tr>
    `;
    })
    .join("");
}

async function loadStudentFees() {
  if (state.user.role !== "student") {
    return;
  }
  const data = await api("/api/fees/me");
  const { summary, fees } = data;
  studentFeesSummary.textContent = `Total School Fees: ${money(summary.totalCharges)} | Total Paid: ${money(
    summary.totalPayments
  )} | Balance: ${money(summary.balance)}`;

  studentFeesTable.innerHTML = fees
    .map(
      (item) => `
      <tr>
        <td>${item.created_at}</td>
        <td>${item.type}</td>
        <td>${item.description}</td>
        <td>${money(item.amount)}</td>
        <td>${
          item.receipt_id
            ? `<button type="button" class="ghost receipt-link" data-receipt-id="${item.receipt_id}">${item.receipt_no || "Download"}</button>`
            : "-"
        }</td>
      </tr>
    `
    )
    .join("");
  if (fees.length === 0) {
    studentFeesTable.innerHTML = '<tr><td colspan="5">No fee records yet.</td></tr>';
  }
}

async function loadStudentExamResults() {
  if (state.user.role !== "student") {
    return;
  }
  const data = await api("/api/exam-results/me");
  studentExamResultsTable.innerHTML = data.results
    .map(
      (result) => `
      <tr>
        <td>${result.course_name}</td>
        <td>${result.exam_title}</td>
        <td>${result.exam_date}</td>
        <td>${result.score}</td>
        <td>${result.remarks || ""}</td>
      </tr>
    `
    )
    .join("");
  if (data.results.length === 0) {
    studentExamResultsTable.innerHTML = '<tr><td colspan="5">No exam results published yet.</td></tr>';
  }
}

async function loadStudentProofs() {
  if (state.user.role !== "student") {
    return;
  }
  const data = await api("/api/fees/proofs/me");
  studentProofsTable.innerHTML = data.proofs
    .map(
      (proof) => `
      <tr>
        <td>${proof.submitted_at}</td>
        <td>${proof.message}</td>
        <td>${proof.claimed_amount ? money(proof.claimed_amount) : "-"}</td>
        <td><a href="${proof.proof_image_path}" target="_blank" rel="noreferrer">${proof.proof_image_name || "View proof"}</a></td>
        <td>${proof.status}</td>
        <td>${proof.admin_note || ""}</td>
      </tr>
    `
    )
    .join("");
  if (data.proofs.length === 0) {
    studentProofsTable.innerHTML = '<tr><td colspan="6">No payment proofs submitted yet.</td></tr>';
  }
}

async function loadAdminData() {
  if (state.user.role !== "admin") {
    return;
  }

  const [studentsData, teachersData, allUsersData, coursesData, enrollmentsData] = await Promise.all([
    api("/api/admin/users?role=student"),
    api("/api/admin/users?role=teacher"),
    api("/api/admin/users"),
    api("/api/courses"),
    api("/api/admin/enrollments"),
  ]);

  fillSelect(
    adminEnrollStudent,
    studentsData.users,
    (student) => student.id,
    (student) => `${student.name} (${student.email})`
  );
  fillSelect(
    adminCourseTeacher,
    teachersData.users,
    (teacher) => teacher.id,
    (teacher) => `${teacher.name} (${teacher.email})`
  );
  fillSelect(
    adminEnrollCourse,
    coursesData.courses,
    (course) => course.id,
    (course) => `${course.name} (${course.teacher_name})`
  );
  fillSelect(
    adminFeeStudentCharge,
    studentsData.users,
    (student) => student.id,
    (student) => `${student.name} (${student.email})`
  );
  fillSelect(
    adminFeeStudentPayment,
    studentsData.users,
    (student) => student.id,
    (student) => `${student.name} (${student.email})`
  );
  fillSelect(
    adminFeeLedgerStudent,
    studentsData.users,
    (student) => student.id,
    (student) => `${student.name} (${student.email})`
  );

  adminUsersTable.innerHTML = allUsersData.users
    .map(
      (user) => `
      <tr>
        <td>${user.id}</td>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${user.role}</td>
        <td>${user.course_name || ""}</td>
        <td>${user.study_level || ""}</td>
        <td>${
          user.role === "student"
            ? `<button type="button" class="ghost edit-student-btn" data-student-id="${user.id}" data-student-course="${user.course_name || ""}" data-student-level="${user.study_level || "Certificate"}">Edit</button>`
            : ""
        }</td>
      </tr>
    `
    )
    .join("");
  if (allUsersData.users.length === 0) {
    adminUsersTable.innerHTML = '<tr><td colspan="7">No users found.</td></tr>';
  }

  const studentUsers = allUsersData.users.filter((user) => user.role === "student");
  fillSelect(
    adminEditStudentId,
    studentUsers,
    (student) => student.id,
    (student) => `${student.name} (${student.email})`
  );
  if (studentUsers.length > 0) {
    const selectedStudent = studentUsers.find(
      (student) => String(student.id) === String(adminEditStudentId.value)
    ) || studentUsers[0];
    adminEditStudentId.value = String(selectedStudent.id);
    adminEditStudentCourse.value = selectedStudent.course_name || COURSE_OPTIONS[0];
    adminEditStudentLevel.value = selectedStudent.study_level || "Certificate";
  } else {
    adminEditStudentId.innerHTML = "";
  }

  adminCoursesTable.innerHTML = coursesData.courses
    .map(
      (course) => `
      <tr>
        <td>${course.id}</td>
        <td>${course.name}</td>
        <td>${course.teacher_name}</td>
      </tr>
    `
    )
    .join("");
  if (coursesData.courses.length === 0) {
    adminCoursesTable.innerHTML = '<tr><td colspan="3">No courses found.</td></tr>';
  }

  adminEnrollmentsTable.innerHTML = enrollmentsData.enrollments
    .map(
      (enrollment) => `
      <tr>
        <td>${enrollment.id}</td>
        <td>${enrollment.student_name}</td>
        <td>${enrollment.student_email}</td>
        <td>${enrollment.course_name}</td>
        <td>${enrollment.teacher_name}</td>
      </tr>
    `
    )
    .join("");
  if (enrollmentsData.enrollments.length === 0) {
    adminEnrollmentsTable.innerHTML = '<tr><td colspan="5">No enrollments found.</td></tr>';
  }

  const feesOverviewData = await api("/api/admin/fees/overview");
  adminFeesOverviewTable.innerHTML = feesOverviewData.students
    .map(
      (student) => `
      <tr>
        <td>${student.student_name}</td>
        <td>${student.student_email}</td>
        <td>${money(student.total_charges)}</td>
        <td>${money(student.total_payments)}</td>
        <td>${money(student.balance)}</td>
      </tr>
    `
    )
    .join("");
  if (feesOverviewData.students.length === 0) {
    adminFeesOverviewTable.innerHTML = '<tr><td colspan="5">No fee data found.</td></tr>';
  }

  const proofData = await api("/api/admin/fees/proofs");
  adminFeeProofsTable.innerHTML = proofData.proofs
    .map(
      (proof) => `
      <tr>
        <td>${proof.id}</td>
        <td>${proof.student_name}</td>
        <td>${proof.message}</td>
        <td>${proof.claimed_amount ? money(proof.claimed_amount) : "-"}</td>
        <td><a href="${proof.proof_image_path}" target="_blank" rel="noreferrer">${proof.proof_image_name || "View proof"}</a></td>
        <td>${proof.status}</td>
        <td>${proof.submitted_at}</td>
      </tr>
    `
    )
    .join("");
  if (proofData.proofs.length === 0) {
    adminFeeProofsTable.innerHTML = '<tr><td colspan="7">No payment proofs found.</td></tr>';
  }

  const pendingProofs = proofData.proofs.filter((proof) => proof.status === "pending");
  if (pendingProofs.length > 0) {
    fillSelect(
      adminProofId,
      pendingProofs,
      (proof) => proof.id,
      (proof) =>
        `#${proof.id} ${proof.student_name} (${proof.claimed_amount ? money(proof.claimed_amount) : "no amount"})`
    );
  } else {
    adminProofId.innerHTML = "";
  }

  const validStudentIds = new Set(studentsData.users.map((student) => String(student.id)));
  if (studentsData.users.length === 0) {
    adminFeeLedgerSummary.textContent = "No students available.";
    adminFeeLedgerTable.innerHTML = '<tr><td colspan="4">No ledger entries.</td></tr>';
    return;
  }

  if (!validStudentIds.has(String(adminFeeLedgerStudent.value))) {
    adminFeeLedgerStudent.value = String(studentsData.users[0].id);
  }

  if (adminFeeLedgerStudent.value && validStudentIds.has(String(adminFeeLedgerStudent.value))) {
    try {
      const ledger = await api(`/api/admin/fees/${Number(adminFeeLedgerStudent.value)}`);
      adminFeeLedgerSummary.textContent = `${ledger.student.name} | Charges: ${money(
        ledger.summary.totalCharges
      )} | Payments: ${money(ledger.summary.totalPayments)} | Balance: ${money(ledger.summary.balance)}`;
      adminFeeLedgerTable.innerHTML = ledger.fees
        .map(
          (item) => `
          <tr>
            <td>${item.created_at}</td>
            <td>${item.type}</td>
            <td>${item.description}</td>
            <td>${money(item.amount)}</td>
          </tr>
        `
        )
        .join("");
      if (ledger.fees.length === 0) {
        adminFeeLedgerTable.innerHTML = '<tr><td colspan="4">No ledger entries.</td></tr>';
      }
    } catch (error) {
      adminFeeLedgerSummary.textContent = error.message;
      adminFeeLedgerTable.innerHTML = '<tr><td colspan="4">Could not load ledger.</td></tr>';
    }
  }
}

async function refreshDashboard() {
  const [coursesData, assignmentsData, examsData] = await Promise.all([
    api("/api/courses"),
    api("/api/assignments"),
    api("/api/exams"),
  ]);
  state.courses = coursesData.courses;
  state.assignments = assignmentsData.assignments;
  state.exams = examsData.exams;

  renderCourses();
  renderAssignments();
  renderExams();

  if (state.courses.length > 0) {
    fillSelect(assignmentCourse, state.courses, (course) => course.id, (course) => course.name);
    fillSelect(attendanceCourse, state.courses, (course) => course.id, (course) => course.name);
    fillSelect(examCourse, state.courses, (course) => course.id, (course) => course.name);
  } else {
    assignmentCourse.innerHTML = "";
    attendanceCourse.innerHTML = "";
    examCourse.innerHTML = "";
  }

  if (state.assignments.length > 0) {
    fillSelect(
      submissionAssignment,
      state.assignments,
      (assignment) => assignment.id,
      (assignment) => `${assignment.title} (${assignment.course_name})`
    );
    fillSelect(
      reviewAssignment,
      state.assignments,
      (assignment) => assignment.id,
      (assignment) => `${assignment.title} (${assignment.course_name})`
    );
  } else {
    submissionAssignment.innerHTML = "";
    reviewAssignment.innerHTML = "";
  }

  if (state.exams.length > 0) {
    fillSelect(resultExam, state.exams, (exam) => exam.id, (exam) => `${exam.title} (${exam.course_name})`);
  } else {
    resultExam.innerHTML = "";
    resultStudent.innerHTML = "";
  }

  if (state.user.role === "teacher" || state.user.role === "admin") {
    const selectedCourse = attendanceCourse.value;
    if (selectedCourse) {
      await loadStudentsForCourse(selectedCourse);
    }

    const selectedAssignment = reviewAssignment.value;
    if (selectedAssignment) {
      await loadSubmissions(selectedAssignment);
    } else {
      state.currentSubmissions = [];
      submissionsTable.innerHTML = "";
      fillGradeSubmissionSelect();
    }

    if (state.exams.length > 0) {
      await loadStudentsForSelectedExam();
    }
  }

  await Promise.all([
    loadAttendance(),
    loadGrades(),
    loadStudentFees(),
    loadStudentProofs(),
    loadStudentExamResults(),
  ]);
  await loadAdminData();
}

function showRolePanels() {
  const role = state.user.role;
  const canManage = role === "teacher" || role === "admin";
  const isStudent = role === "student";
  createAssignmentPanel.classList.toggle("hidden", !canManage);
  submissionsPanel.classList.toggle("hidden", !canManage);
  gradeSubmissionPanel.classList.toggle("hidden", !canManage);
  createExamPanel.classList.toggle("hidden", !canManage);
  publishExamResultPanel.classList.toggle("hidden", !canManage);
  studentExamResultsPanel.classList.toggle("hidden", !isStudent);
  attendanceRecordBox.classList.toggle("hidden", !canManage);
  submitAssignmentPanel.classList.toggle("hidden", !isStudent);
  adminPanel.classList.toggle("hidden", role !== "admin");
  studentFeesPanel.classList.toggle("hidden", !isStudent);
}

async function handleSignedIn() {
  const meData = await api("/api/me");
  state.user = meData.user;
  renderUserHeader();
  if (state.user.role === "student") {
    studentProfileCourse.value = state.user.course_name || COURSE_OPTIONS[0];
    studentProfileLevel.value = state.user.study_level || "Certificate";
  }
  showRolePanels();
  setAuthenticated(true);
  try {
    await refreshDashboard();
  } catch (error) {
    userRole.textContent = `Role: ${state.user.role} | Dashboard warning: ${error.message}`;
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  authError.classList.add("hidden");
  authError.textContent = "";

  try {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const data = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: {},
    });
    state.token = data.token;
    localStorage.setItem("student_portal_token", state.token);
    await handleSignedIn();
  } catch (error) {
    authError.textContent = error.message;
    authError.classList.remove("hidden");
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  registerMsg.textContent = "";
  try {
    const data = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: registerName.value.trim(),
        email: registerEmail.value.trim(),
        password: registerPassword.value,
        courseName: registerCourse.value,
        studyLevel: registerLevel.value,
      }),
      headers: {},
    });

    state.token = data.token;
    localStorage.setItem("student_portal_token", state.token);
    registerMsg.textContent = "Registration successful. Signing in...";
    registerForm.reset();
    await handleSignedIn();
  } catch (error) {
    registerMsg.textContent = error.message;
  }
});

showLoginBtn.addEventListener("click", () => {
  showAuthMode("login");
});

showRegisterBtn.addEventListener("click", () => {
  showAuthMode("register");
});

toggleForgotBtn.addEventListener("click", () => {
  forgotForm.classList.toggle("hidden");
  forgotCodeMsg.textContent = "";
  resetPasswordMsg.textContent = "";
});

requestResetCodeBtn.addEventListener("click", async () => {
  forgotCodeMsg.textContent = "";
  try {
    const data = await api("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: forgotEmail.value.trim() }),
      headers: {},
    });
    forgotCodeMsg.textContent = data.resetCode
      ? `Reset code: ${data.resetCode} (demo mode).`
      : data.message;
  } catch (error) {
    forgotCodeMsg.textContent = error.message;
  }
});

resetPasswordBtn.addEventListener("click", async () => {
  resetPasswordMsg.textContent = "";
  try {
    const data = await api("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: forgotEmail.value.trim(),
        code: resetCode.value.trim(),
        newPassword: resetNewPassword.value,
      }),
      headers: {},
    });
    resetPasswordMsg.textContent = data.message;
  } catch (error) {
    resetPasswordMsg.textContent = error.message;
  }
});

logoutBtn.addEventListener("click", () => {
  state.token = "";
  state.user = null;
  localStorage.removeItem("student_portal_token");
  loginForm.reset();
  setAuthenticated(false);
});

createAssignmentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  assignmentCreateMsg.textContent = "";
  try {
    await api("/api/assignments", {
      method: "POST",
      body: JSON.stringify({
        courseId: Number(assignmentCourse.value),
        title: assignmentTitle.value.trim(),
        description: assignmentDescription.value.trim(),
        dueDate: assignmentDueDate.value,
      }),
    });
    assignmentCreateMsg.textContent = "Assignment created.";
    createAssignmentForm.reset();
    await refreshDashboard();
  } catch (error) {
    assignmentCreateMsg.textContent = error.message;
  }
});

createExamForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  createExamMsg.textContent = "";
  try {
    await api("/api/exams", {
      method: "POST",
      body: JSON.stringify({
        courseId: Number(examCourse.value),
        title: examTitle.value.trim(),
        description: examDescription.value.trim(),
        examDate: examDate.value,
      }),
    });
    createExamMsg.textContent = "Exam posted.";
    createExamForm.reset();
    await refreshDashboard();
  } catch (error) {
    createExamMsg.textContent = error.message;
  }
});

publishExamResultForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  publishResultMsg.textContent = "";
  try {
    await api(`/api/exams/${Number(resultExam.value)}/results`, {
      method: "POST",
      body: JSON.stringify({
        studentId: Number(resultStudent.value),
        score: Number(resultScore.value),
        remarks: resultRemarks.value.trim(),
      }),
    });
    publishResultMsg.textContent = "Result published.";
    publishExamResultForm.reset();
    await refreshDashboard();
  } catch (error) {
    publishResultMsg.textContent = error.message;
  }
});

submissionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  submissionMsg.textContent = "";
  try {
    const formData = new FormData();
    formData.append("content", submissionContent.value.trim());
    if (submissionPhoto.files && submissionPhoto.files.length > 0) {
      for (const file of submissionPhoto.files) {
        formData.append("photos", file);
      }
    }

    await api(`/api/assignments/${submissionAssignment.value}/submissions`, {
      method: "POST",
      body: formData,
    });
    submissionMsg.textContent = "Submission saved.";
    submissionForm.reset();
    await refreshDashboard();
  } catch (error) {
    submissionMsg.textContent = error.message;
  }
});

gradeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  gradeMsg.textContent = "";
  try {
    await api(`/api/submissions/${gradeSubmissionId.value}/grade`, {
      method: "POST",
      body: JSON.stringify({
        gradeValue: Number(gradeValue.value),
        feedback: gradeFeedback.value.trim(),
      }),
    });
    gradeMsg.textContent = "Grade saved.";
    gradeForm.reset();
    await refreshDashboard();
  } catch (error) {
    gradeMsg.textContent = error.message;
  }
});

reviewAssignment.addEventListener("change", async () => {
  try {
    await loadSubmissions(reviewAssignment.value);
  } catch (error) {
    submissionsTable.innerHTML = `<tr><td colspan="6">${error.message}</td></tr>`;
  }
});

resultExam.addEventListener("change", async () => {
  try {
    await loadStudentsForSelectedExam();
  } catch (error) {
    publishResultMsg.textContent = error.message;
  }
});

attendanceCourse.addEventListener("change", async () => {
  try {
    await loadStudentsForCourse(attendanceCourse.value);
  } catch (error) {
    attendanceMsg.textContent = error.message;
  }
});

attendanceForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  attendanceMsg.textContent = "";
  try {
    await api("/api/attendance", {
      method: "POST",
      body: JSON.stringify({
        courseId: Number(attendanceCourse.value),
        studentId: Number(attendanceStudent.value),
        date: attendanceDate.value,
        status: attendanceStatus.value,
      }),
    });
    attendanceMsg.textContent = "Attendance recorded.";
    await loadAttendance();
  } catch (error) {
    attendanceMsg.textContent = error.message;
  }
});

adminCreateUserForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminUserMsg.textContent = "";
  try {
    await api("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({
        name: adminUserName.value.trim(),
        email: adminUserEmail.value.trim(),
        password: adminUserPassword.value,
        role: adminUserRole.value,
        courseName: adminUserRole.value === "student" ? adminUserCourse.value : null,
        studyLevel: adminUserRole.value === "student" ? adminUserLevel.value : null,
      }),
    });
    adminUserMsg.textContent = "User created.";
    adminCreateUserForm.reset();
    toggleAdminStudentFields();
    await loadAdminData();
  } catch (error) {
    adminUserMsg.textContent = error.message;
  }
});

adminUserRole.addEventListener("change", () => {
  toggleAdminStudentFields();
});

adminEditStudentId.addEventListener("change", async () => {
  try {
    const usersData = await api("/api/admin/users?role=student");
    const selected = usersData.users.find(
      (student) => String(student.id) === String(adminEditStudentId.value)
    );
    if (selected) {
      adminEditStudentCourse.value = selected.course_name || COURSE_OPTIONS[0];
      adminEditStudentLevel.value = selected.study_level || "Certificate";
    }
  } catch (error) {
    adminEditStudentMsg.textContent = error.message;
  }
});

adminCreateCourseForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminCourseMsg.textContent = "";
  try {
    await api("/api/admin/courses", {
      method: "POST",
      body: JSON.stringify({
        name: adminCourseName.value.trim(),
        teacherId: Number(adminCourseTeacher.value),
      }),
    });
    adminCourseMsg.textContent = "Course created.";
    adminCreateCourseForm.reset();
    await refreshDashboard();
  } catch (error) {
    adminCourseMsg.textContent = error.message;
  }
});

adminEnrollForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminEnrollMsg.textContent = "";
  try {
    await api("/api/admin/enrollments", {
      method: "POST",
      body: JSON.stringify({
        studentId: Number(adminEnrollStudent.value),
        courseId: Number(adminEnrollCourse.value),
      }),
    });
    adminEnrollMsg.textContent = "Enrollment created.";
    await refreshDashboard();
  } catch (error) {
    adminEnrollMsg.textContent = error.message;
  }
});

studentProofForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  studentProofMsg.textContent = "";
  try {
    const formData = new FormData();
    formData.append("message", studentProofMessage.value.trim());
    if (studentProofAmount.value) {
      formData.append("claimedAmount", studentProofAmount.value);
    }
    if (studentProofImage.files && studentProofImage.files[0]) {
      formData.append("proofImage", studentProofImage.files[0]);
    }

    await api("/api/fees/proofs", {
      method: "POST",
      body: formData,
    });
    studentProofMsg.textContent = "Payment proof submitted for admin review.";
    studentProofForm.reset();
    await Promise.all([loadStudentFees(), loadStudentProofs()]);
  } catch (error) {
    studentProofMsg.textContent = error.message;
  }
});

studentProfileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  studentProfileMsg.textContent = "";
  try {
    const data = await api("/api/me/student-profile", {
      method: "PUT",
      body: JSON.stringify({
        courseName: studentProfileCourse.value,
        studyLevel: studentProfileLevel.value,
      }),
    });
    state.user = data.user;
    renderUserHeader();
    studentProfileMsg.textContent = "Profile updated.";
  } catch (error) {
    studentProfileMsg.textContent = error.message;
  }
});

adminFeeChargeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminFeeChargeMsg.textContent = "";
  try {
    await api("/api/admin/fees/charges", {
      method: "POST",
      body: JSON.stringify({
        studentId: Number(adminFeeStudentCharge.value),
        amount: Number(adminFeeChargeAmount.value),
        description: adminFeeChargeDescription.value.trim(),
      }),
    });
    adminFeeChargeMsg.textContent = "Charge recorded.";
    adminFeeChargeForm.reset();
    await loadAdminData();
  } catch (error) {
    adminFeeChargeMsg.textContent = error.message;
  }
});

adminFeePaymentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminFeePaymentMsg.textContent = "";
  try {
    await api("/api/fees/payments", {
      method: "POST",
      body: JSON.stringify({
        studentId: Number(adminFeeStudentPayment.value),
        amount: Number(adminFeePaymentAmount.value),
        description: adminFeePaymentDescription.value.trim() || "Admin recorded payment",
      }),
    });
    adminFeePaymentMsg.textContent = "Payment recorded.";
    adminFeePaymentForm.reset();
    await loadAdminData();
  } catch (error) {
    adminFeePaymentMsg.textContent = error.message;
  }
});

adminProofReviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminProofReviewMsg.textContent = "";
  try {
    if (!adminProofId.value) {
      throw new Error("No pending proof selected");
    }
    await api(`/api/admin/fees/proofs/${adminProofId.value}/review`, {
      method: "POST",
      body: JSON.stringify({
        status: adminProofDecision.value,
        amount: adminProofApprovedAmount.value ? Number(adminProofApprovedAmount.value) : undefined,
        adminNote: adminProofNote.value.trim(),
      }),
    });
    adminProofReviewMsg.textContent = "Proof reviewed.";
    adminProofReviewForm.reset();
    await loadAdminData();
  } catch (error) {
    adminProofReviewMsg.textContent = error.message;
  }
});

adminFeeLedgerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const ledger = await api(`/api/admin/fees/${adminFeeLedgerStudent.value}`);
    adminFeeLedgerSummary.textContent = `${ledger.student.name} | Charges: ${money(
      ledger.summary.totalCharges
    )} | Payments: ${money(ledger.summary.totalPayments)} | Balance: ${money(ledger.summary.balance)}`;
    adminFeeLedgerTable.innerHTML = ledger.fees
      .map(
        (item) => `
        <tr>
          <td>${item.created_at}</td>
          <td>${item.type}</td>
          <td>${item.description}</td>
          <td>${money(item.amount)}</td>
        </tr>
      `
      )
      .join("");
    if (ledger.fees.length === 0) {
      adminFeeLedgerTable.innerHTML = '<tr><td colspan="4">No ledger entries.</td></tr>';
    }
  } catch (error) {
    adminFeeLedgerSummary.textContent = error.message;
    adminFeeLedgerTable.innerHTML = "";
  }
});

adminEditStudentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminEditStudentMsg.textContent = "";
  try {
    await api(`/api/admin/users/${Number(adminEditStudentId.value)}/student-profile`, {
      method: "PUT",
      body: JSON.stringify({
        courseName: adminEditStudentCourse.value,
        studyLevel: adminEditStudentLevel.value,
      }),
    });
    adminEditStudentMsg.textContent = "Student profile updated.";
    await loadAdminData();
  } catch (error) {
    adminEditStudentMsg.textContent = error.message;
  }
});

adminUsersTable.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  if (!target.classList.contains("edit-student-btn")) {
    return;
  }
  const studentId = target.getAttribute("data-student-id");
  const studentCourse = target.getAttribute("data-student-course");
  const studentLevel = target.getAttribute("data-student-level");
  if (studentId) {
    adminEditStudentId.value = studentId;
  }
  if (studentCourse) {
    adminEditStudentCourse.value = studentCourse;
  }
  if (studentLevel) {
    adminEditStudentLevel.value = studentLevel;
  }
});

studentFeesTable.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  if (!target.classList.contains("receipt-link")) {
    return;
  }
  const receiptId = target.getAttribute("data-receipt-id");
  if (!receiptId) {
    return;
  }
  openAuthenticatedLink(`/api/fees/receipts/${Number(receiptId)}/pdf`);
});

printResultSlipBtn.addEventListener("click", () => {
  window.print();
});

downloadResultSlipPdfBtn.addEventListener("click", () => {
  openAuthenticatedLink("/api/exam-results/me/pdf");
});

populateCourseOptions();
toggleAdminStudentFields();
applySocialLinks();

if (state.token) {
  handleSignedIn().catch(() => {
    state.token = "";
    localStorage.removeItem("student_portal_token");
    setAuthenticated(false);
  });
} else {
  setAuthenticated(false);
  showAuthMode("login");
}
