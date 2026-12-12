const path = require("node:path");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const { pool } = require("../src/config/database");
const { credentialsSchema } = require("../src/validators/auth.validator");

async function provisionAdmin() {
  const credentials = credentialsSchema.safeParse({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD
  });
  if (!credentials.success) {
    throw new Error("Set a valid ADMIN_EMAIL and an ADMIN_PASSWORD of 8 to 72 characters.");
  }

  const { email, password } = credentials.data;
  const passwordHash = await bcrypt.hash(password, 12);
  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    const result = await client.query(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, 'admin')
       RETURNING id`,
      [email, passwordHash]
    );
    await client.query(
      "UPDATE internships SET recruiter_id = $1 WHERE recruiter_id IS NULL",
      [result.rows[0].id]
    );
    await client.query("COMMIT");
    transactionStarted = false;
    console.log("Admin account provisioned.");
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {
        console.error("Admin provisioning rollback failed.");
      }
    }
    throw error;
  } finally {
    client.release();
  }
}

provisionAdmin()
  .catch((error) => {
    if (error.code === "23505" && error.constraint === "users_email_unique_idx") {
      console.error("An account with that email already exists; no account was changed.");
    } else {
      console.error("Admin provisioning failed:", error.code || error.message);
    }
    process.exitCode = 1;
  })
  .finally(() => pool.end());
