const { pool } = require("../config/database");

async function getDashboard() {
  const [statisticsResult, activityResult] = await Promise.all([
    pool.query(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE role = 'student') AS total_students,
         (SELECT COUNT(*) FROM users WHERE role = 'recruiter') AS total_recruiters,
         (SELECT COUNT(*) FROM internships) AS total_internships,
         (SELECT COUNT(*) FROM applications) AS total_applications,
         COUNT(*) FILTER (WHERE status = 'submitted') AS pending_applications,
         COUNT(*) FILTER (WHERE status = 'submitted') AS submitted_applications,
         COUNT(*) FILTER (WHERE status = 'shortlisted') AS shortlisted_applications,
         COUNT(*) FILTER (WHERE status = 'accepted') AS accepted_applications,
         COUNT(*) FILTER (WHERE status = 'rejected') AS rejected_applications
       FROM applications`
    ),
    pool.query(
      `SELECT activity_type, summary, entity_id, occurred_at
       FROM (
         SELECT 'registration'::text AS activity_type,
                role || ' account registered: ' || email AS summary,
                id::text AS entity_id,
                created_at AS occurred_at
         FROM users
         WHERE role IN ('student', 'recruiter')
         UNION ALL
         SELECT 'internship'::text,
                'Internship posted: ' || title || ' at ' || company,
                id::text,
                created_at
         FROM internships
         UNION ALL
         SELECT 'application'::text,
                'Application submitted for ' || i.title,
                a.id::text,
                a.created_at
         FROM applications a
         JOIN internships i ON i.id = a.internship_id
       ) activity
       ORDER BY occurred_at DESC, entity_id DESC
       LIMIT 10`
    )
  ]);
  const counts = statisticsResult.rows[0];
  return {
    statistics: {
      total_students: Number(counts.total_students),
      total_recruiters: Number(counts.total_recruiters),
      total_internships: Number(counts.total_internships),
      total_applications: Number(counts.total_applications),
      pending_applications: Number(counts.pending_applications),
      applications_by_status: {
        submitted: Number(counts.submitted_applications),
        shortlisted: Number(counts.shortlisted_applications),
        accepted: Number(counts.accepted_applications),
        rejected: Number(counts.rejected_applications)
      }
    },
    recent_activity: activityResult.rows
  };
}

async function findUsers({ page, limit, search, role }) {
  const clauses = ["role IN ('student', 'recruiter')"];
  const values = [];
  if (role !== "all") {
    values.push(role);
    clauses.push(`role = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    clauses.push(`email ILIKE $${values.length}`);
  }
  const where = `WHERE ${clauses.join(" AND ")}`;
  const offset = (page - 1) * limit;
  const [countResult, usersResult] = await Promise.all([
    pool.query(`SELECT COUNT(*) AS total_records FROM users ${where}`, values),
    pool.query(
      `SELECT id, email, role, is_active, created_at
       FROM users ${where}
       ORDER BY created_at DESC, id DESC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      values.concat([limit, offset])
    )
  ]);
  return { users: usersResult.rows, totalRecords: Number(countResult.rows[0].total_records) };
}

async function setUserActive({ id, active, actorId }) {
  const result = await pool.query(
    `UPDATE users
     SET is_active = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2 AND id <> $3 AND role IN ('student', 'recruiter')
     RETURNING id, email, role, is_active, created_at`,
    [active, id, actorId]
  );
  return result.rows[0] || null;
}

async function findInternships({ page, limit, search, status }) {
  const clauses = [];
  const values = [];
  if (status !== "all") {
    values.push(status === "active");
    clauses.push(`i.is_active = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    const placeholder = `$${values.length}`;
    clauses.push(
      `(i.title ILIKE ${placeholder} OR i.company ILIKE ${placeholder}
       OR i.category ILIKE ${placeholder} OR i.mode ILIKE ${placeholder}
       OR i.location ILIKE ${placeholder} OR u.email ILIKE ${placeholder})`
    );
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const offset = (page - 1) * limit;
  const [countResult, internshipsResult] = await Promise.all([
    pool.query(
      `SELECT COUNT(*) AS total_records
       FROM internships i
       LEFT JOIN users u ON u.id = i.recruiter_id
       ${where}`,
      values
    ),
    pool.query(
      `SELECT i.id, i.title, i.company, i.location, i.mode, i.category,
              i.is_active, i.created_at, i.updated_at,
              u.email AS recruiter_email
       FROM internships i
       LEFT JOIN users u ON u.id = i.recruiter_id
       ${where}
       ORDER BY i.created_at DESC, i.id DESC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      values.concat([limit, offset])
    )
  ]);
  return {
    internships: internshipsResult.rows,
    totalRecords: Number(countResult.rows[0].total_records)
  };
}

async function setInternshipActive({ id, active }) {
  const result = await pool.query(
    `UPDATE internships
     SET is_active = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING id, title, company, is_active, updated_at`,
    [active, id]
  );
  return result.rows[0] || null;
}

async function findApplications({ page, limit, search, status, internshipId }) {
  const clauses = [];
  const values = [];
  if (status !== "all") {
    values.push(status);
    clauses.push(`a.status = $${values.length}`);
  }
  if (internshipId) {
    values.push(internshipId);
    clauses.push(`a.internship_id = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    const placeholder = `$${values.length}`;
    clauses.push(
      `(student.email ILIKE ${placeholder} OR recruiter.email ILIKE ${placeholder}
       OR i.title ILIKE ${placeholder} OR i.company ILIKE ${placeholder})`
    );
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const offset = (page - 1) * limit;
  const from = `FROM applications a
                JOIN users student ON student.id = a.student_id
                JOIN internships i ON i.id = a.internship_id
                LEFT JOIN users recruiter ON recruiter.id = i.recruiter_id`;
  const [countResult, applicationsResult] = await Promise.all([
    pool.query(`SELECT COUNT(*) AS total_records ${from} ${where}`, values),
    pool.query(
      `SELECT a.id, a.internship_id, a.status, a.created_at, a.updated_at,
              student.email AS student_email,
              recruiter.email AS recruiter_email,
              i.title AS internship_title, i.company AS internship_company
       ${from} ${where}
       ORDER BY a.created_at DESC, a.id DESC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      values.concat([limit, offset])
    )
  ]);
  return {
    applications: applicationsResult.rows,
    totalRecords: Number(countResult.rows[0].total_records)
  };
}

module.exports = {
  getDashboard,
  findUsers,
  setUserActive,
  findInternships,
  setInternshipActive,
  findApplications
};
