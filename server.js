const express = require("express");
const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const PDFDocument = require("pdfkit");

const app = express();
const PORT = process.env.PORT || 5500;
const JWT_SECRET = process.env.JWT_SECRET || "change-me-in-production";
if (process.env.NODE_ENV === "production" && JWT_SECRET === "change-me-in-production") {
  throw new Error("JWT_SECRET must be set in production");
}
const ALLOWED_STUDENT_COURSES = [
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

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const dbPath = path.join(dataDir, "portal.db");
const db = new sqlite3.Database(dbPath);

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function runCallback(err) {
      if (err) {
        reject(err);
        return;
      }
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(rows);
    });
  });
}

function createReceiptNumber(transactionId) {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `BKC-${stamp}-${String(transactionId).padStart(6, "0")}`;
}

async function createReceiptForPayment(paymentTxId) {
  const existing = await dbGet(
    "SELECT id, receipt_no FROM fee_receipts WHERE payment_transaction_id = ?",
    [paymentTxId]
  );
  if (existing) {
    return existing;
  }

  const receiptNo = createReceiptNumber(paymentTxId);
  const result = await dbRun(
    `
    INSERT INTO fee_receipts (payment_transaction_id, receipt_no, created_at)
    VALUES (?, ?, datetime('now'))
  `,
    [paymentTxId, receiptNo]
  );
  return { id: result.id, receipt_no: receiptNo };
}

async function ensureColumn(table, column, definition) {
  const columns = await dbAll(`PRAGMA table_info(${table})`);
  const exists = columns.some((col) => col.name === column);
  if (!exists) {
    await dbRun(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function attachFilesToSubmissions(rows) {
  if (!rows || rows.length === 0) {
    return rows || [];
  }

  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => "?").join(", ");
  const files = await dbAll(
    `
    SELECT id, submission_id, attachment_name, attachment_path
    FROM submission_files
    WHERE submission_id IN (${placeholders})
    ORDER BY id
  `,
    ids
  );

  const fileMap = new Map();
  for (const file of files) {
    if (!fileMap.has(file.submission_id)) {
      fileMap.set(file.submission_id, []);
    }
    fileMap.get(file.submission_id).push({
      id: file.id,
      name: file.attachment_name,
      path: file.attachment_path,
    });
  }

  return rows.map((row) => ({ ...row, attachments: fileMap.get(row.id) || [] }));
}

async function initDb() {
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'admin')),
      course_name TEXT,
      study_level TEXT
    )
  `);

  await ensureColumn("users", "course_name", "TEXT");
  await ensureColumn("users", "study_level", "TEXT");

  await dbRun(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      teacher_id INTEGER NOT NULL,
      FOREIGN KEY (teacher_id) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      UNIQUE(student_id, course_id),
      FOREIGN KEY (student_id) REFERENCES users(id),
      FOREIGN KEY (course_id) REFERENCES courses(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      due_date TEXT NOT NULL,
      created_by INTEGER NOT NULL,
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assignment_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      attachment_name TEXT,
      attachment_path TEXT,
      submitted_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'submitted',
      UNIQUE(assignment_id, student_id),
      FOREIGN KEY (assignment_id) REFERENCES assignments(id),
      FOREIGN KEY (student_id) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('present', 'absent', 'late', 'excused')),
      recorded_by INTEGER NOT NULL,
      UNIQUE(course_id, student_id, date),
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (student_id) REFERENCES users(id),
      FOREIGN KEY (recorded_by) REFERENCES users(id)
    )
  `);

  await ensureColumn("submissions", "attachment_name", "TEXT");
  await ensureColumn("submissions", "attachment_path", "TEXT");

  await dbRun(`
    CREATE TABLE IF NOT EXISTS submission_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL,
      attachment_name TEXT NOT NULL,
      attachment_path TEXT NOT NULL,
      FOREIGN KEY (submission_id) REFERENCES submissions(id)
    )
  `);

  // Backfill legacy single-attachment submissions into submission_files.
  await dbRun(`
    INSERT INTO submission_files (submission_id, attachment_name, attachment_path)
    SELECT s.id, s.attachment_name, s.attachment_path
    FROM submissions s
    WHERE s.attachment_path IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM submission_files sf WHERE sf.submission_id = s.id
      )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_id INTEGER NOT NULL UNIQUE,
      assignment_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      grade_value REAL NOT NULL,
      feedback TEXT NOT NULL DEFAULT '',
      graded_by INTEGER NOT NULL,
      graded_at TEXT NOT NULL,
      FOREIGN KEY (submission_id) REFERENCES submissions(id),
      FOREIGN KEY (assignment_id) REFERENCES assignments(id),
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (student_id) REFERENCES users(id),
      FOREIGN KEY (graded_by) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS fee_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('charge', 'payment')),
      amount REAL NOT NULL CHECK(amount > 0),
      description TEXT NOT NULL,
      recorded_by INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (student_id) REFERENCES users(id),
      FOREIGN KEY (recorded_by) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS fee_payment_proofs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      claimed_amount REAL,
      proof_image_name TEXT NOT NULL,
      proof_image_path TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      submitted_at TEXT NOT NULL,
      reviewed_by INTEGER,
      reviewed_at TEXT,
      admin_note TEXT,
      FOREIGN KEY (student_id) REFERENCES users(id),
      FOREIGN KEY (reviewed_by) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS fee_receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      payment_transaction_id INTEGER NOT NULL UNIQUE,
      receipt_no TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      FOREIGN KEY (payment_transaction_id) REFERENCES fee_transactions(id)
    )
  `);

  const paymentRows = await dbAll(
    "SELECT id FROM fee_transactions WHERE type = 'payment' ORDER BY id"
  );
  for (const row of paymentRows) {
    // Best-effort backfill for old payment records.
    await createReceiptForPayment(row.id);
  }

  await dbRun(`
    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      exam_date TEXT NOT NULL,
      posted_by INTEGER NOT NULL,
      posted_at TEXT NOT NULL,
      FOREIGN KEY (course_id) REFERENCES courses(id),
      FOREIGN KEY (posted_by) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS exam_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      score REAL NOT NULL,
      remarks TEXT NOT NULL DEFAULT '',
      published_by INTEGER NOT NULL,
      published_at TEXT NOT NULL,
      UNIQUE(exam_id, student_id),
      FOREIGN KEY (exam_id) REFERENCES exams(id),
      FOREIGN KEY (student_id) REFERENCES users(id),
      FOREIGN KEY (published_by) REFERENCES users(id)
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS password_reset_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      code TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  const userCount = await dbGet("SELECT COUNT(*) AS count FROM users");
  if (userCount && userCount.count > 0) {
    return;
  }

  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const teacherPassword = await bcrypt.hash("Teacher123!", 10);
  const studentPassword = await bcrypt.hash("Student123!", 10);

  const admin = await dbRun(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    ["Ava Admin", "admin@school.edu", adminPassword, "admin"]
  );

  const teacher = await dbRun(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    ["Theo Teacher", "teacher@school.edu", teacherPassword, "teacher"]
  );

  const studentA = await dbRun(
    "INSERT INTO users (name, email, password_hash, role, course_name, study_level) VALUES (?, ?, ?, ?, ?, ?)",
    ["Sam Student", "student@school.edu", studentPassword, "student", "ICT", "Diploma"]
  );

  const studentB = await dbRun(
    "INSERT INTO users (name, email, password_hash, role, course_name, study_level) VALUES (?, ?, ?, ?, ?, ?)",
    ["Nina Student", "student2@school.edu", studentPassword, "student", "CNA", "Certificate"]
  );

  const courseA = await dbRun(
    "INSERT INTO courses (name, teacher_id) VALUES (?, ?)",
    ["Data Structures", teacher.id]
  );

  const courseB = await dbRun(
    "INSERT INTO courses (name, teacher_id) VALUES (?, ?)",
    ["Database Systems", teacher.id]
  );

  await dbRun("INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)", [
    studentA.id,
    courseA.id,
  ]);
  await dbRun("INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)", [
    studentA.id,
    courseB.id,
  ]);
  await dbRun("INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)", [
    studentB.id,
    courseA.id,
  ]);

  await dbRun(
    "INSERT INTO assignments (course_id, title, description, due_date, created_by) VALUES (?, ?, ?, ?, ?)",
    [
      courseA.id,
      "Linked List Lab",
      "Build and test linked list operations.",
      "2026-02-20",
      teacher.id,
    ]
  );

  await dbRun(
    "INSERT INTO assignments (course_id, title, description, due_date, created_by) VALUES (?, ?, ?, ?, ?)",
    [
      courseB.id,
      "ER Diagram",
      "Design ER diagram for the library system.",
      "2026-02-22",
      admin.id,
    ]
  );

  const exam = await dbRun(
    `
    INSERT INTO exams (course_id, title, description, exam_date, posted_by, posted_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `,
    [courseA.id, "Midterm Exam", "Covers lists, stacks, queues, and trees.", "2026-03-10", teacher.id]
  );

  await dbRun(
    `
    INSERT INTO exam_results (exam_id, student_id, score, remarks, published_by, published_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `,
    [exam.id, studentA.id, 84, "Good work. Revise tree traversals.", teacher.id]
  );
}

app.use(express.json());
app.use(express.static(__dirname));
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${safeName}`);
  },
});

const uploadPhoto = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      cb(null, true);
      return;
    }
    cb(new Error("Only image uploads are allowed"));
  },
});

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: "12h" }
  );
}

function authRequired(req, res, next) {
  const authHeader = req.headers.authorization;

  try {
    const tokenFromHeader =
      authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const tokenFromQuery = req.query && req.query.token ? String(req.query.token) : null;
    const token = tokenFromHeader || tokenFromQuery;
    if (!token) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
}

function requireRole(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
}

async function canManageCourse(user, courseId) {
  if (user.role === "admin") {
    return true;
  }

  if (user.role !== "teacher") {
    return false;
  }

  const row = await dbGet(
    "SELECT id FROM courses WHERE id = ? AND teacher_id = ?",
    [courseId, user.id]
  );
  return !!row;
}

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const user = await dbGet("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Login failed" });
  }
});

app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: "Email is required" });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await dbGet("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
    if (!user) {
      // Do not reveal whether the email exists.
      res.json({ message: "If the account exists, a reset code has been generated." });
      return;
    }

    const resetCode = String(Math.floor(100000 + Math.random() * 900000));
    await dbRun("DELETE FROM password_reset_codes WHERE user_id = ? AND used_at IS NULL", [user.id]);
    await dbRun(
      `
      INSERT INTO password_reset_codes (user_id, code, expires_at, created_at)
      VALUES (?, ?, datetime('now', '+15 minutes'), datetime('now'))
    `,
      [user.id, resetCode]
    );

    // Demo mode: returning code directly because SMTP is not configured.
    res.json({
      message: "Reset code generated. It expires in 15 minutes.",
      resetCode,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate reset code" });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      res.status(400).json({ error: "Email, code, and newPassword are required" });
      return;
    }
    if (String(newPassword).length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters" });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await dbGet("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
    if (!user) {
      res.status(400).json({ error: "Invalid reset request" });
      return;
    }

    const validCode = await dbGet(
      `
      SELECT id
      FROM password_reset_codes
      WHERE user_id = ?
        AND code = ?
        AND used_at IS NULL
        AND datetime(expires_at) > datetime('now')
      ORDER BY id DESC
      LIMIT 1
    `,
      [user.id, String(code).trim()]
    );

    if (!validCode) {
      res.status(400).json({ error: "Invalid or expired reset code" });
      return;
    }

    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await dbRun("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, user.id]);
    await dbRun("UPDATE password_reset_codes SET used_at = datetime('now') WHERE id = ?", [
      validCode.id,
    ]);

    res.json({ message: "Password reset successful. You can now login." });
  } catch (error) {
    res.status(500).json({ error: "Failed to reset password" });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, courseName, studyLevel } = req.body;
    if (!name || !email || !password || !courseName || !studyLevel) {
      res.status(400).json({ error: "Name, email, password, course, and level are required" });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();
    const trimmedPassword = String(password);
    const normalizedCourse = String(courseName).trim().toUpperCase();

    if (trimmedName.length < 2) {
      res.status(400).json({ error: "Name must be at least 2 characters" });
      return;
    }

    if (trimmedPassword.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters" });
      return;
    }

    const allowedLevels = ["Certificate", "Diploma"];
    if (!allowedLevels.includes(String(studyLevel))) {
      res.status(400).json({ error: "Invalid study level" });
      return;
    }
    if (!ALLOWED_STUDENT_COURSES.includes(normalizedCourse)) {
      res.status(400).json({ error: "Invalid course selection" });
      return;
    }

    const existing = await dbGet("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
    if (existing) {
      res.status(409).json({ error: "Email already exists" });
      return;
    }

    const passwordHash = await bcrypt.hash(trimmedPassword, 10);
    const result = await dbRun(
      `
      INSERT INTO users (name, email, password_hash, role, course_name, study_level)
      VALUES (?, ?, ?, 'student', ?, ?)
    `,
      [trimmedName, normalizedEmail, passwordHash, normalizedCourse, String(studyLevel)]
    );

    const user = await dbGet(
      "SELECT id, name, email, role, course_name, study_level FROM users WHERE id = ?",
      [result.id]
    );
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (error) {
    res.status(500).json({ error: "Registration failed" });
  }
});

app.get("/api/me", authRequired, async (req, res) => {
  try {
    const user = await dbGet(
      "SELECT id, name, email, role, course_name, study_level FROM users WHERE id = ?",
      [req.user.id]
    );
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: "Failed to load user" });
  }
});

app.put(
  "/api/me/student-profile",
  authRequired,
  requireRole(["student"]),
  async (req, res) => {
    try {
      const { courseName, studyLevel } = req.body;
      if (!courseName || !studyLevel) {
        res.status(400).json({ error: "courseName and studyLevel are required" });
        return;
      }

      const normalizedCourse = String(courseName).trim().toUpperCase();
      const normalizedLevel = String(studyLevel);
      if (!ALLOWED_STUDENT_COURSES.includes(normalizedCourse)) {
        res.status(400).json({ error: "Invalid course selection" });
        return;
      }
      if (!["Certificate", "Diploma"].includes(normalizedLevel)) {
        res.status(400).json({ error: "Invalid study level" });
        return;
      }

      await dbRun(
        `
        UPDATE users
        SET course_name = ?, study_level = ?
        WHERE id = ? AND role = 'student'
      `,
        [normalizedCourse, normalizedLevel, req.user.id]
      );

      const user = await dbGet(
        "SELECT id, name, email, role, course_name, study_level FROM users WHERE id = ?",
        [req.user.id]
      );
      res.json({ message: "Profile updated", user });
    } catch (error) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  }
);

app.get("/api/fees/me", authRequired, requireRole(["student"]), async (req, res) => {
  try {
    const rows = await dbAll(
      `
      SELECT
        f.id, f.type, f.amount, f.description, f.created_at,
        r.id AS receipt_id, r.receipt_no
      FROM fee_transactions
      f LEFT JOIN fee_receipts r ON r.payment_transaction_id = f.id
      WHERE f.student_id = ?
      ORDER BY f.created_at DESC, f.id DESC
    `,
      [req.user.id]
    );

    const totals = await dbGet(
      `
      SELECT
        COALESCE(SUM(CASE WHEN type = 'charge' THEN amount ELSE 0 END), 0) AS total_charges,
        COALESCE(SUM(CASE WHEN type = 'payment' THEN amount ELSE 0 END), 0) AS total_payments
      FROM fee_transactions
      WHERE student_id = ?
    `,
      [req.user.id]
    );

    const balance = Number(totals.total_charges || 0) - Number(totals.total_payments || 0);
    res.json({
      fees: rows,
      summary: {
        totalCharges: Number(totals.total_charges || 0),
        totalPayments: Number(totals.total_payments || 0),
        balance,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load fees" });
  }
});

app.get("/api/fees/proofs/me", authRequired, requireRole(["student"]), async (req, res) => {
  try {
    const rows = await dbAll(
      `
      SELECT id, message, claimed_amount, proof_image_name, proof_image_path, status, submitted_at, reviewed_at, admin_note
      FROM fee_payment_proofs
      WHERE student_id = ?
      ORDER BY submitted_at DESC, id DESC
    `,
      [req.user.id]
    );
    res.json({ proofs: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load payment proofs" });
  }
});

app.post(
  "/api/fees/proofs",
  authRequired,
  requireRole(["student"]),
  uploadPhoto.single("proofImage"),
  async (req, res) => {
    try {
      const message = req.body.message ? String(req.body.message).trim() : "";
      const claimedAmountRaw = req.body.claimedAmount;
      const claimedAmount =
        claimedAmountRaw === undefined || claimedAmountRaw === ""
          ? null
          : Number(claimedAmountRaw);

      if (!message) {
        res.status(400).json({ error: "Payment message is required" });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: "Payment proof image is required" });
        return;
      }
      if (claimedAmount !== null && (!Number.isFinite(claimedAmount) || claimedAmount <= 0)) {
        res.status(400).json({ error: "claimedAmount must be a positive number" });
        return;
      }

      await dbRun(
        `
        INSERT INTO fee_payment_proofs (
          student_id, message, claimed_amount, proof_image_name, proof_image_path, status, submitted_at
        )
        VALUES (?, ?, ?, ?, ?, 'pending', datetime('now'))
      `,
        [req.user.id, message, claimedAmount, req.file.originalname, `/uploads/${req.file.filename}`]
      );
      res.status(201).json({ message: "Payment proof submitted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to submit payment proof" });
    }
  }
);

app.post(
  "/api/fees/payments",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const { studentId, amount, description } = req.body;
      const paymentAmount = Number(amount);
      if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
        res.status(400).json({ error: "Amount must be a positive number" });
        return;
      }
      const targetStudentId = Number(studentId);
      if (!targetStudentId) {
        res.status(400).json({ error: "studentId is required" });
        return;
      }

      const student = await dbGet(
        "SELECT id FROM users WHERE id = ? AND role = 'student'",
        [targetStudentId]
      );
      if (!student) {
        res.status(400).json({ error: "Student not found" });
        return;
      }

      const txDescription = String(description || "Payment").trim();
      const paymentInsert = await dbRun(
        `
        INSERT INTO fee_transactions (student_id, type, amount, description, recorded_by, created_at)
        VALUES (?, 'payment', ?, ?, ?, datetime('now'))
      `,
        [targetStudentId, paymentAmount, txDescription, req.user.id]
      );
      const receipt = await createReceiptForPayment(paymentInsert.id);

      res.status(201).json({ message: "Payment recorded", receiptId: receipt.id, receiptNo: receipt.receipt_no });
    } catch (error) {
      res.status(500).json({ error: "Failed to record payment" });
    }
  }
);

app.get("/api/courses", authRequired, async (req, res) => {
  try {
    let rows = [];
    if (req.user.role === "student") {
      rows = await dbAll(
        `
        SELECT c.id, c.name, u.name AS teacher_name
        FROM enrollments e
        JOIN courses c ON c.id = e.course_id
        JOIN users u ON u.id = c.teacher_id
        WHERE e.student_id = ?
        ORDER BY c.name
      `,
        [req.user.id]
      );
    } else if (req.user.role === "teacher") {
      rows = await dbAll(
        `
        SELECT c.id, c.name, u.name AS teacher_name
        FROM courses c
        JOIN users u ON u.id = c.teacher_id
        WHERE c.teacher_id = ?
        ORDER BY c.name
      `,
        [req.user.id]
      );
    } else {
      rows = await dbAll(
        `
        SELECT c.id, c.name, u.name AS teacher_name
        FROM courses c
        JOIN users u ON u.id = c.teacher_id
        ORDER BY c.name
      `
      );
    }

    res.json({ courses: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load courses" });
  }
});

app.get("/api/courses/:courseId/students", authRequired, async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    if (!(await canManageCourse(req.user, courseId))) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const students = await dbAll(
      `
      SELECT u.id, u.name, u.email
      FROM enrollments e
      JOIN users u ON u.id = e.student_id
      WHERE e.course_id = ?
      ORDER BY u.name
    `,
      [courseId]
    );
    res.json({ students });
  } catch (error) {
    res.status(500).json({ error: "Failed to load students" });
  }
});

app.get("/api/exams", authRequired, async (req, res) => {
  try {
    let rows = [];
    if (req.user.role === "student") {
      rows = await dbAll(
        `
        SELECT e.id, e.title, e.description, e.exam_date, e.posted_at, c.id AS course_id, c.name AS course_name
        FROM exams e
        JOIN courses c ON c.id = e.course_id
        JOIN enrollments en ON en.course_id = c.id
        WHERE en.student_id = ?
        ORDER BY e.exam_date
      `,
        [req.user.id]
      );
    } else if (req.user.role === "teacher") {
      rows = await dbAll(
        `
        SELECT e.id, e.title, e.description, e.exam_date, e.posted_at, c.id AS course_id, c.name AS course_name
        FROM exams e
        JOIN courses c ON c.id = e.course_id
        WHERE c.teacher_id = ?
        ORDER BY e.exam_date
      `,
        [req.user.id]
      );
    } else {
      rows = await dbAll(
        `
        SELECT e.id, e.title, e.description, e.exam_date, e.posted_at, c.id AS course_id, c.name AS course_name
        FROM exams e
        JOIN courses c ON c.id = e.course_id
        ORDER BY e.exam_date
      `
      );
    }
    res.json({ exams: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load exams" });
  }
});

app.post(
  "/api/exams",
  authRequired,
  requireRole(["teacher", "admin"]),
  async (req, res) => {
    try {
      const { courseId, title, description, examDate } = req.body;
      if (!courseId || !title || !examDate) {
        res.status(400).json({ error: "courseId, title, and examDate are required" });
        return;
      }

      const allowed = await canManageCourse(req.user, Number(courseId));
      if (!allowed) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      const result = await dbRun(
        `
        INSERT INTO exams (course_id, title, description, exam_date, posted_by, posted_at)
        VALUES (?, ?, ?, ?, ?, datetime('now'))
      `,
        [
          Number(courseId),
          String(title).trim(),
          String(description || "").trim(),
          String(examDate),
          req.user.id,
        ]
      );
      res.status(201).json({ examId: result.id });
    } catch (error) {
      res.status(500).json({ error: "Failed to create exam" });
    }
  }
);

app.get("/api/exam-results/me", authRequired, requireRole(["student"]), async (req, res) => {
  try {
    const rows = await dbAll(
      `
      SELECT
        r.id, r.score, r.remarks, r.published_at,
        e.id AS exam_id, e.title AS exam_title, e.exam_date,
        c.id AS course_id, c.name AS course_name
      FROM exam_results r
      JOIN exams e ON e.id = r.exam_id
      JOIN courses c ON c.id = e.course_id
      WHERE r.student_id = ?
      ORDER BY e.exam_date DESC
    `,
      [req.user.id]
    );
    res.json({ results: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load exam results" });
  }
});

app.get("/api/exam-results/me/pdf", authRequired, requireRole(["student"]), async (req, res) => {
  try {
    const user = await dbGet(
      "SELECT id, name, email, course_name, study_level FROM users WHERE id = ?",
      [req.user.id]
    );
    const rows = await dbAll(
      `
      SELECT
        r.score, r.remarks, r.published_at,
        e.title AS exam_title, e.exam_date,
        c.name AS course_name
      FROM exam_results r
      JOIN exams e ON e.id = r.exam_id
      JOIN courses c ON c.id = e.course_id
      WHERE r.student_id = ?
      ORDER BY e.exam_date DESC
    `,
      [req.user.id]
    );

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=\"bkc-result-slip-${user.id}.pdf\"`);

    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);
    doc.fontSize(18).text("BKC Student Portal - Result Slip");
    doc.moveDown(0.5);
    doc.fontSize(11).text(`Name: ${user.name}`);
    doc.text(`Email: ${user.email}`);
    doc.text(`Course: ${user.course_name || "N/A"}`);
    doc.text(`Level: ${user.study_level || "N/A"}`);
    doc.text(`Generated: ${new Date().toISOString()}`);
    doc.moveDown(1);

    if (rows.length === 0) {
      doc.text("No exam results published yet.");
    } else {
      for (const row of rows) {
        doc.fontSize(12).text(`${row.course_name} | ${row.exam_title} | ${row.exam_date}`);
        doc.fontSize(10).text(`Score: ${row.score}`);
        doc.text(`Remarks: ${row.remarks || ""}`);
        doc.text(`Published: ${row.published_at}`);
        doc.moveDown(0.8);
      }
    }
    doc.end();
  } catch (error) {
    res.status(500).json({ error: "Failed to generate result slip PDF" });
  }
});

app.get("/api/exams/:examId/results", authRequired, async (req, res) => {
  try {
    const examId = Number(req.params.examId);
    const exam = await dbGet(
      `
      SELECT e.id, e.course_id
      FROM exams e
      WHERE e.id = ?
    `,
      [examId]
    );
    if (!exam) {
      res.status(404).json({ error: "Exam not found" });
      return;
    }

    if (req.user.role === "student") {
      const row = await dbGet(
        `
        SELECT
          r.id, r.score, r.remarks, r.published_at,
          r.exam_id, r.student_id
        FROM exam_results r
        WHERE r.exam_id = ? AND r.student_id = ?
      `,
        [examId, req.user.id]
      );
      res.json({ results: row ? [row] : [] });
      return;
    }

    const allowed = await canManageCourse(req.user, exam.course_id);
    if (!allowed) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const rows = await dbAll(
      `
      SELECT
        r.id, r.score, r.remarks, r.published_at,
        r.exam_id, r.student_id, u.name AS student_name, u.email AS student_email
      FROM exam_results r
      JOIN users u ON u.id = r.student_id
      WHERE r.exam_id = ?
      ORDER BY u.name
    `,
      [examId]
    );
    res.json({ results: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load exam results" });
  }
});

app.post(
  "/api/exams/:examId/results",
  authRequired,
  requireRole(["teacher", "admin"]),
  async (req, res) => {
    try {
      const examId = Number(req.params.examId);
      const { studentId, score, remarks } = req.body;
      const scoreValue = Number(score);
      if (!studentId || !Number.isFinite(scoreValue)) {
        res.status(400).json({ error: "studentId and numeric score are required" });
        return;
      }

      const exam = await dbGet("SELECT id, course_id FROM exams WHERE id = ?", [examId]);
      if (!exam) {
        res.status(404).json({ error: "Exam not found" });
        return;
      }

      const allowed = await canManageCourse(req.user, exam.course_id);
      if (!allowed) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      const enrollment = await dbGet(
        "SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?",
        [exam.course_id, Number(studentId)]
      );
      if (!enrollment) {
        res.status(400).json({ error: "Student is not enrolled in this exam course" });
        return;
      }

      await dbRun(
        `
        INSERT INTO exam_results (exam_id, student_id, score, remarks, published_by, published_at)
        VALUES (?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(exam_id, student_id) DO UPDATE SET
          score = excluded.score,
          remarks = excluded.remarks,
          published_by = excluded.published_by,
          published_at = excluded.published_at
      `,
        [examId, Number(studentId), scoreValue, String(remarks || "").trim(), req.user.id]
      );

      res.status(201).json({ message: "Exam result published" });
    } catch (error) {
      res.status(500).json({ error: "Failed to publish exam result" });
    }
  }
);

app.get("/api/assignments", authRequired, async (req, res) => {
  try {
    let rows = [];
    if (req.user.role === "student") {
      rows = await dbAll(
        `
        SELECT
          a.id, a.title, a.description, a.due_date, c.id AS course_id, c.name AS course_name,
          s.submitted_at, s.status AS submission_status,
          s.attachment_name AS submission_attachment_name,
          s.attachment_path AS submission_attachment_path,
          (
            SELECT group_concat(sf.attachment_name, '||')
            FROM submission_files sf
            WHERE sf.submission_id = s.id
          ) AS submission_attachment_names,
          (
            SELECT group_concat(sf.attachment_path, '||')
            FROM submission_files sf
            WHERE sf.submission_id = s.id
          ) AS submission_attachment_paths
        FROM assignments a
        JOIN courses c ON c.id = a.course_id
        JOIN enrollments e ON e.course_id = c.id AND e.student_id = ?
        LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
        ORDER BY a.due_date
      `,
        [req.user.id, req.user.id]
      );
    } else if (req.user.role === "teacher") {
      rows = await dbAll(
        `
        SELECT
          a.id, a.title, a.description, a.due_date, c.id AS course_id, c.name AS course_name
        FROM assignments a
        JOIN courses c ON c.id = a.course_id
        WHERE c.teacher_id = ?
        ORDER BY a.due_date
      `,
        [req.user.id]
      );
    } else {
      rows = await dbAll(
        `
        SELECT
          a.id, a.title, a.description, a.due_date, c.id AS course_id, c.name AS course_name
        FROM assignments a
        JOIN courses c ON c.id = a.course_id
        ORDER BY a.due_date
      `
      );
    }

    res.json({ assignments: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load assignments" });
  }
});

app.post(
  "/api/assignments",
  authRequired,
  requireRole(["teacher", "admin"]),
  async (req, res) => {
    try {
      const { courseId, title, description, dueDate } = req.body;
      if (!courseId || !title || !description || !dueDate) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }

      const allowed = await canManageCourse(req.user, Number(courseId));
      if (!allowed) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      const result = await dbRun(
        `
        INSERT INTO assignments (course_id, title, description, due_date, created_by)
        VALUES (?, ?, ?, ?, ?)
      `,
        [courseId, title.trim(), description.trim(), dueDate, req.user.id]
      );

      res.status(201).json({ assignmentId: result.id });
    } catch (error) {
      res.status(500).json({ error: "Failed to create assignment" });
    }
  }
);

app.get(
  "/api/assignments/:assignmentId/submissions",
  authRequired,
  requireRole(["teacher", "admin"]),
  async (req, res) => {
    try {
      const assignmentId = Number(req.params.assignmentId);
      const assignment = await dbGet(
        `
        SELECT a.id, a.course_id
        FROM assignments a
        WHERE a.id = ?
      `,
        [assignmentId]
      );

      if (!assignment) {
        res.status(404).json({ error: "Assignment not found" });
        return;
      }

      const allowed = await canManageCourse(req.user, assignment.course_id);
      if (!allowed) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      const rows = await dbAll(
        `
        SELECT s.id, s.content, s.status, s.submitted_at, u.id AS student_id, u.name AS student_name, u.email AS student_email
             , s.attachment_name, s.attachment_path
        FROM submissions s
        JOIN users u ON u.id = s.student_id
        WHERE s.assignment_id = ?
        ORDER BY s.submitted_at DESC
      `,
        [assignmentId]
      );

      const withFiles = await attachFilesToSubmissions(rows);
      res.json({ submissions: withFiles });
    } catch (error) {
      res.status(500).json({ error: "Failed to load submissions" });
    }
  }
);

app.post(
  "/api/assignments/:assignmentId/submissions",
  authRequired,
  requireRole(["student"]),
  uploadPhoto.array("photos", 6),
  async (req, res) => {
    try {
      const assignmentId = Number(req.params.assignmentId);
      const content = req.body.content ? String(req.body.content).trim() : "";
      const uploadedFiles = Array.isArray(req.files) ? req.files : [];

      if (!content && uploadedFiles.length === 0) {
        res.status(400).json({ error: "Add text or upload a photo" });
        return;
      }

      const assignment = await dbGet(
        `
        SELECT a.id
        FROM assignments a
        JOIN enrollments e ON e.course_id = a.course_id
        WHERE a.id = ? AND e.student_id = ?
      `,
        [assignmentId, req.user.id]
      );

      if (!assignment) {
        res.status(403).json({ error: "Assignment is not available to this student" });
        return;
      }

      await dbRun(
        `
        INSERT INTO submissions (
          assignment_id, student_id, content, attachment_name, attachment_path, submitted_at, status
        )
        VALUES (?, ?, ?, ?, ?, datetime('now'), 'submitted')
        ON CONFLICT(assignment_id, student_id) DO UPDATE SET
          content = excluded.content,
          attachment_name = COALESCE(excluded.attachment_name, submissions.attachment_name),
          attachment_path = COALESCE(excluded.attachment_path, submissions.attachment_path),
          submitted_at = excluded.submitted_at,
          status = 'submitted'
      `,
        [assignmentId, req.user.id, content, null, null]
      );

      const submissionRow = await dbGet(
        "SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?",
        [assignmentId, req.user.id]
      );

      if (uploadedFiles.length > 0 && submissionRow) {
        const existingFiles = await dbAll(
          "SELECT id, attachment_path FROM submission_files WHERE submission_id = ?",
          [submissionRow.id]
        );

        for (const oldFile of existingFiles) {
          if (oldFile.attachment_path && oldFile.attachment_path.startsWith("/uploads/")) {
            const oldPath = path.join(__dirname, oldFile.attachment_path.replace(/^\//, ""));
            try {
              if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
              }
            } catch (cleanupError) {
              // Ignore cleanup failures; DB pointer is still replaced below.
            }
          }
        }
        await dbRun("DELETE FROM submission_files WHERE submission_id = ?", [submissionRow.id]);

        for (const file of uploadedFiles) {
          await dbRun(
            `
            INSERT INTO submission_files (submission_id, attachment_name, attachment_path)
            VALUES (?, ?, ?)
          `,
            [submissionRow.id, file.originalname, `/uploads/${file.filename}`]
          );
        }
      }

      res.status(201).json({ message: "Submission saved" });
    } catch (error) {
      res.status(500).json({ error: "Failed to submit assignment" });
    }
  }
);

app.use((error, req, res, next) => {
  if (!error) {
    next();
    return;
  }
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ error: "Photo is too large (max 5MB)" });
      return;
    }
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      res.status(400).json({ error: "Too many photos (max 6)" });
      return;
    }
    res.status(400).json({ error: error.message });
    return;
  }
  if (error.message === "Only image uploads are allowed") {
    res.status(400).json({ error: error.message });
    return;
  }
  next(error);
});

app.post(
  "/api/submissions/:submissionId/grade",
  authRequired,
  requireRole(["teacher", "admin"]),
  async (req, res) => {
    try {
      const submissionId = Number(req.params.submissionId);
      const { gradeValue, feedback = "" } = req.body;

      if (!Number.isFinite(gradeValue)) {
        res.status(400).json({ error: "gradeValue must be a number" });
        return;
      }
      if (gradeValue < 0 || gradeValue > 100) {
        res.status(400).json({ error: "gradeValue must be between 0 and 100" });
        return;
      }

      const submission = await dbGet(
        `
        SELECT
          s.id AS submission_id,
          s.student_id,
          a.id AS assignment_id,
          a.course_id
        FROM submissions s
        JOIN assignments a ON a.id = s.assignment_id
        WHERE s.id = ?
      `,
        [submissionId]
      );

      if (!submission) {
        res.status(404).json({ error: "Submission not found" });
        return;
      }

      const allowed = await canManageCourse(req.user, submission.course_id);
      if (!allowed) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      await dbRun(
        `
        INSERT INTO grades (
          submission_id, assignment_id, course_id, student_id,
          grade_value, feedback, graded_by, graded_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(submission_id) DO UPDATE SET
          grade_value = excluded.grade_value,
          feedback = excluded.feedback,
          graded_by = excluded.graded_by,
          graded_at = excluded.graded_at
      `,
        [
          submission.submission_id,
          submission.assignment_id,
          submission.course_id,
          submission.student_id,
          gradeValue,
          String(feedback).trim(),
          req.user.id,
        ]
      );

      res.status(201).json({ message: "Grade saved" });
    } catch (error) {
      res.status(500).json({ error: "Failed to save grade" });
    }
  }
);

app.get("/api/grades", authRequired, async (req, res) => {
  try {
    if (req.user.role === "student") {
      const rows = await dbAll(
        `
        SELECT
          g.id, g.grade_value, g.feedback, g.graded_at,
          a.id AS assignment_id, a.title AS assignment_title,
          c.id AS course_id, c.name AS course_name
        FROM grades g
        JOIN assignments a ON a.id = g.assignment_id
        JOIN courses c ON c.id = g.course_id
        WHERE g.student_id = ?
        ORDER BY g.graded_at DESC
      `,
        [req.user.id]
      );
      res.json({ grades: rows });
      return;
    }

    if (req.user.role === "teacher") {
      const rows = await dbAll(
        `
        SELECT
          g.id, g.grade_value, g.feedback, g.graded_at,
          a.id AS assignment_id, a.title AS assignment_title,
          c.id AS course_id, c.name AS course_name,
          u.id AS student_id, u.name AS student_name
        FROM grades g
        JOIN assignments a ON a.id = g.assignment_id
        JOIN courses c ON c.id = g.course_id
        JOIN users u ON u.id = g.student_id
        WHERE c.teacher_id = ?
        ORDER BY g.graded_at DESC
      `,
        [req.user.id]
      );
      res.json({ grades: rows });
      return;
    }

    const rows = await dbAll(`
      SELECT
        g.id, g.grade_value, g.feedback, g.graded_at,
        a.id AS assignment_id, a.title AS assignment_title,
        c.id AS course_id, c.name AS course_name,
        u.id AS student_id, u.name AS student_name
      FROM grades g
      JOIN assignments a ON a.id = g.assignment_id
      JOIN courses c ON c.id = g.course_id
      JOIN users u ON u.id = g.student_id
      ORDER BY g.graded_at DESC
    `);
    res.json({ grades: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load grades" });
  }
});

app.get("/api/assignments/:assignmentId/grades", authRequired, async (req, res) => {
  try {
    const assignmentId = Number(req.params.assignmentId);
    const assignment = await dbGet(
      "SELECT id, course_id FROM assignments WHERE id = ?",
      [assignmentId]
    );
    if (!assignment) {
      res.status(404).json({ error: "Assignment not found" });
      return;
    }

    if (req.user.role === "student") {
      const rows = await dbAll(
        `
        SELECT
          g.id, g.grade_value, g.feedback, g.graded_at,
          g.assignment_id, g.course_id
        FROM grades g
        WHERE g.assignment_id = ? AND g.student_id = ?
        ORDER BY g.graded_at DESC
      `,
        [assignmentId, req.user.id]
      );
      res.json({ grades: rows });
      return;
    }

    const allowed = await canManageCourse(req.user, assignment.course_id);
    if (!allowed) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const rows = await dbAll(
      `
      SELECT
        g.id, g.grade_value, g.feedback, g.graded_at,
        g.assignment_id, g.course_id,
        u.id AS student_id, u.name AS student_name, u.email AS student_email
      FROM grades g
      JOIN users u ON u.id = g.student_id
      WHERE g.assignment_id = ?
      ORDER BY g.graded_at DESC
    `,
      [assignmentId]
    );
    res.json({ grades: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load assignment grades" });
  }
});

app.get("/api/attendance", authRequired, async (req, res) => {
  try {
    const courseId = req.query.courseId ? Number(req.query.courseId) : null;

    if (req.user.role === "student") {
      const rows = await dbAll(
        `
        SELECT a.id, a.date, a.status, c.id AS course_id, c.name AS course_name
        FROM attendance a
        JOIN courses c ON c.id = a.course_id
        WHERE a.student_id = ?
        ${courseId ? "AND a.course_id = ?" : ""}
        ORDER BY a.date DESC
      `,
        courseId ? [req.user.id, courseId] : [req.user.id]
      );
      res.json({ attendance: rows });
      return;
    }

    if (req.user.role === "teacher") {
      if (courseId && !(await canManageCourse(req.user, courseId))) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      const rows = await dbAll(
        `
        SELECT a.id, a.date, a.status, c.id AS course_id, c.name AS course_name, u.id AS student_id, u.name AS student_name
        FROM attendance a
        JOIN courses c ON c.id = a.course_id
        JOIN users u ON u.id = a.student_id
        WHERE c.teacher_id = ?
        ${courseId ? "AND c.id = ?" : ""}
        ORDER BY a.date DESC
      `,
        courseId ? [req.user.id, courseId] : [req.user.id]
      );
      res.json({ attendance: rows });
      return;
    }

    const rows = await dbAll(
      `
      SELECT a.id, a.date, a.status, c.id AS course_id, c.name AS course_name, u.id AS student_id, u.name AS student_name
      FROM attendance a
      JOIN courses c ON c.id = a.course_id
      JOIN users u ON u.id = a.student_id
      ${courseId ? "WHERE c.id = ?" : ""}
      ORDER BY a.date DESC
    `,
      courseId ? [courseId] : []
    );
    res.json({ attendance: rows });
  } catch (error) {
    res.status(500).json({ error: "Failed to load attendance" });
  }
});

app.post(
  "/api/attendance",
  authRequired,
  requireRole(["teacher", "admin"]),
  async (req, res) => {
    try {
      const { courseId, studentId, date, status } = req.body;
      if (!courseId || !studentId || !date || !status) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }

      const validStatuses = ["present", "absent", "late", "excused"];
      if (!validStatuses.includes(status)) {
        res.status(400).json({ error: "Invalid attendance status" });
        return;
      }

      const allowed = await canManageCourse(req.user, Number(courseId));
      if (!allowed) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }

      const enrolled = await dbGet(
        "SELECT id FROM enrollments WHERE course_id = ? AND student_id = ?",
        [courseId, studentId]
      );
      if (!enrolled) {
        res.status(400).json({ error: "Student is not enrolled in this course" });
        return;
      }

      await dbRun(
        `
        INSERT INTO attendance (course_id, student_id, date, status, recorded_by)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(course_id, student_id, date) DO UPDATE SET
          status = excluded.status,
          recorded_by = excluded.recorded_by
      `,
        [courseId, studentId, date, status, req.user.id]
      );

      res.status(201).json({ message: "Attendance recorded" });
    } catch (error) {
      res.status(500).json({ error: "Failed to record attendance" });
    }
  }
);

app.get(
  "/api/admin/users",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const roleFilter = req.query.role ? String(req.query.role) : "";
      const allowedRoles = ["student", "teacher", "admin"];
      if (roleFilter && !allowedRoles.includes(roleFilter)) {
        res.status(400).json({ error: "Invalid role filter" });
        return;
      }

      const rows = await dbAll(
        `
        SELECT id, name, email, role, course_name, study_level
        FROM users
        ${roleFilter ? "WHERE role = ?" : ""}
        ORDER BY name
      `,
        roleFilter ? [roleFilter] : []
      );
      res.json({ users: rows });
    } catch (error) {
      res.status(500).json({ error: "Failed to load users" });
    }
  }
);

app.post(
  "/api/admin/users",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const { name, email, password, role, courseName, studyLevel } = req.body;
      if (!name || !email || !password || !role) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }

      const normalizedRole = String(role).trim().toLowerCase();
      if (!["student", "teacher", "admin"].includes(normalizedRole)) {
        res.status(400).json({ error: "Invalid role" });
        return;
      }

      const allowedLevels = ["Certificate", "Diploma"];
      if (normalizedRole === "student") {
        if (!courseName || !studyLevel) {
          res.status(400).json({ error: "Student course and level are required" });
          return;
        }
        if (!allowedLevels.includes(String(studyLevel))) {
          res.status(400).json({ error: "Invalid study level" });
          return;
        }
        if (!ALLOWED_STUDENT_COURSES.includes(String(courseName).trim().toUpperCase())) {
          res.status(400).json({ error: "Invalid course selection" });
          return;
        }
      }

      if (String(password).length < 6) {
        res.status(400).json({ error: "Password must be at least 6 characters" });
        return;
      }

      const passwordHash = await bcrypt.hash(String(password), 10);
      const result = await dbRun(
        `
        INSERT INTO users (name, email, password_hash, role, course_name, study_level)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
        [
          String(name).trim(),
          String(email).trim().toLowerCase(),
          passwordHash,
          normalizedRole,
          normalizedRole === "student" ? String(courseName).trim().toUpperCase() : null,
          normalizedRole === "student" ? String(studyLevel) : null,
        ]
      );
      res.status(201).json({ userId: result.id });
    } catch (error) {
      if (String(error.message).includes("UNIQUE constraint failed: users.email")) {
        res.status(409).json({ error: "Email already exists" });
        return;
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  }
);

app.put(
  "/api/admin/users/:userId/student-profile",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const userId = Number(req.params.userId);
      const { courseName, studyLevel } = req.body;
      if (!courseName || !studyLevel) {
        res.status(400).json({ error: "courseName and studyLevel are required" });
        return;
      }

      const normalizedCourse = String(courseName).trim().toUpperCase();
      const normalizedLevel = String(studyLevel);
      if (!ALLOWED_STUDENT_COURSES.includes(normalizedCourse)) {
        res.status(400).json({ error: "Invalid course selection" });
        return;
      }
      if (!["Certificate", "Diploma"].includes(normalizedLevel)) {
        res.status(400).json({ error: "Invalid study level" });
        return;
      }

      const student = await dbGet(
        "SELECT id FROM users WHERE id = ? AND role = 'student'",
        [userId]
      );
      if (!student) {
        res.status(404).json({ error: "Student not found" });
        return;
      }

      await dbRun(
        `
        UPDATE users
        SET course_name = ?, study_level = ?
        WHERE id = ?
      `,
        [normalizedCourse, normalizedLevel, userId]
      );
      res.json({ message: "Student profile updated" });
    } catch (error) {
      res.status(500).json({ error: "Failed to update student profile" });
    }
  }
);

app.post(
  "/api/admin/courses",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const { name, teacherId } = req.body;
      if (!name || !teacherId) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }

      const teacher = await dbGet(
        "SELECT id FROM users WHERE id = ? AND role = 'teacher'",
        [Number(teacherId)]
      );
      if (!teacher) {
        res.status(400).json({ error: "Teacher not found" });
        return;
      }

      const result = await dbRun(
        "INSERT INTO courses (name, teacher_id) VALUES (?, ?)",
        [String(name).trim(), Number(teacherId)]
      );
      res.status(201).json({ courseId: result.id });
    } catch (error) {
      res.status(500).json({ error: "Failed to create course" });
    }
  }
);

app.post(
  "/api/admin/enrollments",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const { studentId, courseId } = req.body;
      if (!studentId || !courseId) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }

      const student = await dbGet(
        "SELECT id FROM users WHERE id = ? AND role = 'student'",
        [Number(studentId)]
      );
      if (!student) {
        res.status(400).json({ error: "Student not found" });
        return;
      }

      const course = await dbGet("SELECT id FROM courses WHERE id = ?", [Number(courseId)]);
      if (!course) {
        res.status(400).json({ error: "Course not found" });
        return;
      }

      await dbRun(
        "INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)",
        [Number(studentId), Number(courseId)]
      );
      res.status(201).json({ message: "Enrollment created" });
    } catch (error) {
      if (String(error.message).includes("UNIQUE constraint failed: enrollments.student_id, enrollments.course_id")) {
        res.status(409).json({ error: "Student is already enrolled in this course" });
        return;
      }
      res.status(500).json({ error: "Failed to create enrollment" });
    }
  }
);

app.get(
  "/api/admin/enrollments",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const rows = await dbAll(`
        SELECT
          e.id,
          s.id AS student_id,
          s.name AS student_name,
          s.email AS student_email,
          c.id AS course_id,
          c.name AS course_name,
          t.id AS teacher_id,
          t.name AS teacher_name
        FROM enrollments e
        JOIN users s ON s.id = e.student_id
        JOIN courses c ON c.id = e.course_id
        JOIN users t ON t.id = c.teacher_id
        ORDER BY c.name, s.name
      `);
      res.json({ enrollments: rows });
    } catch (error) {
      res.status(500).json({ error: "Failed to load enrollments" });
    }
  }
);

app.post(
  "/api/admin/fees/charges",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const { studentId, amount, description } = req.body;
      const chargeAmount = Number(amount);
      if (!studentId || !Number.isFinite(chargeAmount) || chargeAmount <= 0 || !description) {
        res.status(400).json({ error: "studentId, amount, and description are required" });
        return;
      }

      const student = await dbGet(
        "SELECT id FROM users WHERE id = ? AND role = 'student'",
        [Number(studentId)]
      );
      if (!student) {
        res.status(400).json({ error: "Student not found" });
        return;
      }

      await dbRun(
        `
        INSERT INTO fee_transactions (student_id, type, amount, description, recorded_by, created_at)
        VALUES (?, 'charge', ?, ?, ?, datetime('now'))
      `,
        [Number(studentId), chargeAmount, String(description).trim(), req.user.id]
      );

      res.status(201).json({ message: "Charge recorded" });
    } catch (error) {
      res.status(500).json({ error: "Failed to create charge" });
    }
  }
);

app.get(
  "/api/admin/fees/overview",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const rows = await dbAll(`
        SELECT
          u.id AS student_id,
          u.name AS student_name,
          u.email AS student_email,
          COALESCE(SUM(CASE WHEN f.type = 'charge' THEN f.amount ELSE 0 END), 0) AS total_charges,
          COALESCE(SUM(CASE WHEN f.type = 'payment' THEN f.amount ELSE 0 END), 0) AS total_payments,
          COALESCE(SUM(CASE WHEN f.type = 'charge' THEN f.amount ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN f.type = 'payment' THEN f.amount ELSE 0 END), 0) AS balance
        FROM users u
        LEFT JOIN fee_transactions f ON f.student_id = u.id
        WHERE u.role = 'student'
        GROUP BY u.id, u.name, u.email
        ORDER BY u.name
      `);
      res.json({ students: rows });
    } catch (error) {
      res.status(500).json({ error: "Failed to load fee overview" });
    }
  }
);

app.get(
  "/api/admin/fees/:studentId",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const studentId = Number(req.params.studentId);
      const student = await dbGet(
        "SELECT id, name, email FROM users WHERE id = ? AND role = 'student'",
        [studentId]
      );
      if (!student) {
        res.status(404).json({ error: "Student not found" });
        return;
      }

      const rows = await dbAll(
        `
        SELECT id, type, amount, description, created_at
        FROM fee_transactions
        WHERE student_id = ?
        ORDER BY created_at DESC, id DESC
      `,
        [studentId]
      );

      const totals = await dbGet(
        `
        SELECT
          COALESCE(SUM(CASE WHEN type = 'charge' THEN amount ELSE 0 END), 0) AS total_charges,
          COALESCE(SUM(CASE WHEN type = 'payment' THEN amount ELSE 0 END), 0) AS total_payments
        FROM fee_transactions
        WHERE student_id = ?
      `,
        [studentId]
      );

      const balance = Number(totals.total_charges || 0) - Number(totals.total_payments || 0);
      res.json({
        student,
        fees: rows,
        summary: {
          totalCharges: Number(totals.total_charges || 0),
          totalPayments: Number(totals.total_payments || 0),
          balance,
        },
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to load student fees" });
    }
  }
);

app.get(
  "/api/admin/fees/proofs",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const statusFilter = req.query.status ? String(req.query.status) : "";
      const allowedStatuses = ["pending", "approved", "rejected"];
      if (statusFilter && !allowedStatuses.includes(statusFilter)) {
        res.status(400).json({ error: "Invalid status filter" });
        return;
      }

      const rows = await dbAll(
        `
        SELECT
          p.id,
          p.student_id,
          u.name AS student_name,
          u.email AS student_email,
          p.message,
          p.claimed_amount,
          p.proof_image_name,
          p.proof_image_path,
          p.status,
          p.submitted_at,
          p.reviewed_at,
          p.admin_note
        FROM fee_payment_proofs p
        JOIN users u ON u.id = p.student_id
        ${statusFilter ? "WHERE p.status = ?" : ""}
        ORDER BY p.submitted_at DESC, p.id DESC
      `,
        statusFilter ? [statusFilter] : []
      );
      res.json({ proofs: rows });
    } catch (error) {
      res.status(500).json({ error: "Failed to load fee payment proofs" });
    }
  }
);

app.post(
  "/api/admin/fees/proofs/:proofId/review",
  authRequired,
  requireRole(["admin"]),
  async (req, res) => {
    try {
      const proofId = Number(req.params.proofId);
      const { status, adminNote = "", amount, description } = req.body;
      if (!["approved", "rejected"].includes(status)) {
        res.status(400).json({ error: "status must be approved or rejected" });
        return;
      }

      const proof = await dbGet(
        `
        SELECT id, student_id, message, claimed_amount, status
        FROM fee_payment_proofs
        WHERE id = ?
      `,
        [proofId]
      );
      if (!proof) {
        res.status(404).json({ error: "Proof not found" });
        return;
      }
      if (proof.status !== "pending") {
        res.status(400).json({ error: "Proof has already been reviewed" });
        return;
      }

      let approvedReceipt = null;
      let finalAdminNote = String(adminNote).trim();
      if (status === "approved") {
        const approvedAmount =
          amount === undefined || amount === null || amount === ""
            ? Number(proof.claimed_amount || 0)
            : Number(amount);
        if (!Number.isFinite(approvedAmount) || approvedAmount <= 0) {
          res.status(400).json({ error: "Approved amount must be a positive number" });
          return;
        }

        const paymentResult = await dbRun(
          `
          INSERT INTO fee_transactions (student_id, type, amount, description, recorded_by, created_at)
          VALUES (?, 'payment', ?, ?, ?, datetime('now'))
        `,
          [
            proof.student_id,
            approvedAmount,
            String(description || "Approved payment proof").trim() || "Approved payment proof",
            req.user.id,
          ]
        );
        const receipt = await createReceiptForPayment(paymentResult.id);
        approvedReceipt = receipt;
        finalAdminNote = `${finalAdminNote}${finalAdminNote ? " | " : ""}Receipt: ${receipt.receipt_no}`;
      }

      await dbRun(
        `
        UPDATE fee_payment_proofs
        SET status = ?, reviewed_by = ?, reviewed_at = datetime('now'), admin_note = ?
        WHERE id = ?
      `,
        [status, req.user.id, finalAdminNote, proofId]
      );

      res.status(200).json({
        message: `Proof ${status}`,
        receiptId: approvedReceipt ? approvedReceipt.id : null,
        receiptNo: approvedReceipt ? approvedReceipt.receipt_no : null,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to review payment proof" });
    }
  }
);

app.get("/api/fees/receipts/:receiptId/pdf", authRequired, async (req, res) => {
  try {
    const receiptId = Number(req.params.receiptId);
    const receipt = await dbGet(
      `
      SELECT
        r.id, r.receipt_no, r.created_at,
        f.id AS tx_id, f.student_id, f.amount, f.description,
        u.name AS student_name, u.email AS student_email
      FROM fee_receipts r
      JOIN fee_transactions f ON f.id = r.payment_transaction_id
      JOIN users u ON u.id = f.student_id
      WHERE r.id = ?
    `,
      [receiptId]
    );
    if (!receipt) {
      res.status(404).json({ error: "Receipt not found" });
      return;
    }

    if (req.user.role === "student" && receipt.student_id !== req.user.id) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=\"bkc-fee-receipt-${receipt.receipt_no}.pdf\"`
    );
    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);
    doc.fontSize(18).text("BKC Student Portal - Fee Receipt");
    doc.moveDown(0.8);
    doc.fontSize(11).text(`Receipt No: ${receipt.receipt_no}`);
    doc.text(`Date: ${receipt.created_at}`);
    doc.text(`Student: ${receipt.student_name}`);
    doc.text(`Email: ${receipt.student_email}`);
    doc.moveDown(0.8);
    doc.fontSize(12).text(`Amount Paid: ${Number(receipt.amount).toFixed(2)}`);
    doc.fontSize(10).text(`Description: ${receipt.description}`);
    doc.moveDown(1.2);
    doc.text("This is a system-generated receipt.");
    doc.end();
  } catch (error) {
    res.status(500).json({ error: "Failed to generate receipt PDF" });
  }
});

app.get("/healthz", (req, res) => {
  res.json({ status: "ok", service: "bkc-student-portal" });
});

app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.sendFile(path.join(__dirname, "index.html"));
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`BKC Student Portal running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to initialize database", error);
    process.exit(1);
  });
