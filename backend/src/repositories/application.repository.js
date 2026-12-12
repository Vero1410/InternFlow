const { pool } = require("../config/database");

async function create({ internshipId, studentId, coverLetter, resumeUrl }) {
  const result = await pool.query(
    `INSERT INTO applications (internship_id, student_id, cover_letter, resume_url)
     SELECT $1, $2, $3, $4
     FROM internships
     WHERE id = $1
     RETURNING id, internship_id, cover_letter, resume_url, status, created_at, updated_at`,
    [internshipId, studentId, coverLetter, resumeUrl]
  );
  return result.rows[0] || null;
}

async function findByStudent(studentId) {
  const result = await pool.query(
    `SELECT a.id, a.internship_id, a.cover_letter, a.resume_url, a.status,
            a.created_at, a.updated_at,
            i.title AS internship_title, i.company AS internship_company,
            i.location AS internship_location, i.mode AS internship_mode
     FROM applications a
     JOIN internships i ON i.id = a.internship_id
     WHERE a.student_id = $1
     ORDER BY a.created_at DESC, a.id DESC`,
    [studentId]
  );
  return result.rows;
}

async function findForRecruiter({ userId, role }) {
  const result = await pool.query(
    `SELECT a.id, a.internship_id, a.cover_letter, a.resume_url, a.status,
            a.created_at, a.updated_at,
            u.email AS applicant_email,
            i.title AS internship_title, i.company AS internship_company
     FROM applications a
     JOIN users u ON u.id = a.student_id
     JOIN internships i ON i.id = a.internship_id
     WHERE ($1::text = 'admin' OR i.recruiter_id = $2)
     ORDER BY a.created_at DESC, a.id DESC`,
    [role, userId]
  );
  return result.rows;
}

async function updateStatus({ id, status, userId, role }) {
  const result = await pool.query(
    `UPDATE applications a
     SET status = $1, updated_at = CURRENT_TIMESTAMP
     FROM internships i
     WHERE a.id = $2
       AND i.id = a.internship_id
       AND ($3::text = 'admin' OR i.recruiter_id = $4)
     RETURNING a.id, a.internship_id, a.status, a.updated_at`,
    [status, id, role, userId]
  );
  return result.rows[0] || null;
}

module.exports = { create, findByStudent, findForRecruiter, updateStatus };
