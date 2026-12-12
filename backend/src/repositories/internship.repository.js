const { pool } = require("../config/database");

const COLUMNS = [
  "id",
  "title",
  "company",
  "location",
  "mode",
  "category",
  "duration",
  "stipend",
  "description",
  "apply_url",
  "deadline",
  "created_at",
  "updated_at"
].join(", ");

const EDITABLE_FIELDS = [
  "title",
  "company",
  "location",
  "mode",
  "category",
  "duration",
  "stipend",
  "description",
  "apply_url",
  "deadline"
];

function buildWhere(filters) {
  const clauses = ["is_active = TRUE"];
  const values = [];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    const placeholder = `$${values.length}`;
    clauses.push(
      `(title ILIKE ${placeholder} OR company ILIKE ${placeholder}
       OR category ILIKE ${placeholder} OR mode ILIKE ${placeholder}
       OR location ILIKE ${placeholder})`
    );
  }

  ["category", "mode", "location"].forEach((field) => {
    if (filters[field]) {
      values.push(filters[field]);
      clauses.push(`${field} = $${values.length}`);
    }
  });

  return {
    clause: clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "",
    values
  };
}

async function findAll({ page, limit, search, category, mode, location }) {
  const { clause, values } = buildWhere({ search, category, mode, location });
  const offset = (page - 1) * limit;
  const [countResult, internshipsResult] = await Promise.all([
    pool.query(
      `SELECT COUNT(*) AS total_records FROM internships ${clause}`,
      values
    ),
    pool.query(
      `SELECT ${COLUMNS} FROM internships ${clause}
       ORDER BY created_at DESC, id DESC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      values.concat([limit, offset])
    )
  ]);

  return {
    internships: internshipsResult.rows,
    totalRecords: Number(countResult.rows[0].total_records)
  };
}

async function findById(id) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM internships WHERE id = $1 AND is_active = TRUE`,
    [id]
  );
  return result.rows[0] || null;
}

async function create(internship, recruiterId) {
  const values = EDITABLE_FIELDS.map((field) => internship[field] ?? null);
  const placeholders = values.map((value, index) => `$${index + 1}`);
  const result = await pool.query(
    `INSERT INTO internships (${EDITABLE_FIELDS.join(", ")}, recruiter_id)
     VALUES (${placeholders.join(", ")}, $${values.length + 1})
     RETURNING ${COLUMNS}`,
    values.concat(recruiterId)
  );
  return result.rows[0];
}

async function update(id, internship, actor) {
  const assignments = EDITABLE_FIELDS.map((field, index) => `${field} = $${index + 4}`);
  const values = [id, actor.role, actor.id]
    .concat(EDITABLE_FIELDS.map((field) => internship[field] ?? null));
  const result = await pool.query(
    `UPDATE internships
     SET ${assignments.join(", ")}, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND ($2::text = 'admin' OR recruiter_id = $3)
     RETURNING ${COLUMNS}`,
    values
  );
  return result.rows[0] || null;
}

async function remove(id, actor) {
  const result = await pool.query(
    `DELETE FROM internships
     WHERE id = $1 AND ($2::text = 'admin' OR recruiter_id = $3)
     RETURNING id`,
    [id, actor.role, actor.id]
  );
  return result.rows[0] || null;
}

module.exports = { findAll, findById, create, update, remove };
