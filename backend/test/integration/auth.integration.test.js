const assert = require("node:assert/strict");
const { randomBytes, randomUUID } = require("node:crypto");
const jwt = require("jsonwebtoken");
const path = require("node:path");
const { test } = require("node:test");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
  process.env.JWT_SECRET = randomBytes(48).toString("base64");
}

const app = require("../../src/app");
const { pool } = require("../../src/config/database");
const { SESSION_COOKIE, getJwtSecret } = require("../../src/config/auth");
const { authorize } = require("../../src/middleware/auth");

const REQUIRED_DATABASE_VARIABLES = ["DB_HOST", "DB_NAME", "DB_USER"];
const INTERNSHIP = {
  title: "Auth Integration Internship",
  company: "Auth Integration Company",
  location: "Remote",
  mode: "Remote",
  category: "Testing",
  duration: "3 months",
  stipend: null,
  description: "Temporary authentication test posting",
  apply_url: null,
  deadline: null
};

test("authentication and authorization integration against configured PostgreSQL", async (t) => {
  let server;
  let studentEmail;
  let recruiterEmail;
  let studentId;
  let internshipId;
  let studentCookie;
  let csrfToken;

  try {
    const missingVariables = REQUIRED_DATABASE_VARIABLES.filter((name) => !process.env[name]);
    assert.deepEqual(missingVariables, [], "Database environment variables must be configured.");
    await pool.query("SELECT 1 AS connected");

    const marker = randomUUID();
    studentEmail = `student-${marker}@example.test`;
    recruiterEmail = `recruiter-${marker}@example.test`;
    await new Promise((resolve, reject) => {
      server = app.listen(0, "127.0.0.1", resolve);
      server.once("error", reject);
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    async function request(route, options) {
      const requestOptions = Object.assign({}, options || {});
      const skipCsrf = requestOptions.skipCsrf === true;
      const omitOrigin = requestOptions.omitOrigin === true;
      delete requestOptions.skipCsrf;
      delete requestOptions.omitOrigin;
      requestOptions.headers = Object.assign({}, requestOptions.headers || {});
      if (!omitOrigin) requestOptions.headers.origin = requestOptions.headers.origin || "http://localhost:5500";
      if (!skipCsrf && !["GET", "HEAD"].includes((requestOptions.method || "GET").toUpperCase())) {
        requestOptions.headers["x-csrf-token"] = requestOptions.headers["x-csrf-token"] || csrfToken;
      }
      const response = await fetch(`${baseUrl}${route}`, requestOptions);
      let body;
      try {
        body = await response.json();
      } catch {
        body = null;
      }
      return {
        status: response.status,
        body,
        setCookie: response.headers.get("set-cookie")
      };
    }

    const csrfResponse = await request("/api/auth/csrf");
    assert.equal(csrfResponse.status, 200);
    csrfToken = csrfResponse.body.data.csrfToken;

    await t.test("state-changing requests reject missing tokens and untrusted origins", async () => {
      const body = JSON.stringify({ email: `csrf-${randomUUID()}@example.test`, password: "CsrfTestPassword123" });
      const missingToken = await request("/api/auth/register/student", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        skipCsrf: true
      });
      assert.equal(missingToken.status, 403);
      assert.equal(missingToken.body.code, "CSRF_VALIDATION_FAILED");

      const untrustedOrigin = await request("/api/auth/register/student", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://attacker.example"
        },
        body
      });
      assert.equal(untrustedOrigin.status, 403);
    });

    function sessionCookie(response) {
      assert.match(response.setCookie || "", new RegExp("^" + SESSION_COOKIE + "="));
      assert.match(response.setCookie, /HttpOnly/i);
      assert.match(response.setCookie, /SameSite=Lax/i);
      return response.setCookie.split(";")[0];
    }

    await t.test("unauthenticated requests cannot create internship records", async () => {
      const response = await request("/api/internships", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(INTERNSHIP)
      });
      assert.equal(response.status, 401);
      assert.equal(response.body.success, false);
      assert.equal(response.body.code, "UNAUTHENTICATED");
    });

    await t.test("student registration hashes password and returns a safe session", async () => {
      const response = await request("/api/auth/register/student", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:5500"
        },
        body: JSON.stringify({ email: studentEmail.toUpperCase(), password: "StudentPassword123" })
      });
      assert.equal(response.status, 201);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data.user.role, "student");
      assert.equal(response.body.data.user.email, studentEmail);
      assert.equal(Object.hasOwn(response.body.data.user, "password_hash"), false);
      assert.equal(response.body.data.user.password, undefined);
      assert.equal(response.setCookie.includes("HttpOnly"), true);
      assert.equal(response.setCookie.includes("Max-Age=28800"), true);
      assert.equal(
        (await pool.query("SELECT password_hash FROM users WHERE email = $1", [studentEmail]))
          .rows[0].password_hash.startsWith("$2"),
        true
      );
      const stored = await pool.query(
        "SELECT id, password_hash FROM users WHERE email = $1",
        [studentEmail]
      );
      studentId = String(stored.rows[0].id);
      assert.notEqual(stored.rows[0].password_hash, "StudentPassword123");
      assert.equal(await require("bcryptjs").compare("StudentPassword123", stored.rows[0].password_hash), true);
      studentCookie = sessionCookie(response);
      const corsHeaders = await fetch(`${baseUrl}/api/health`, {
        headers: { origin: "http://localhost:5500" }
      });
      assert.equal(corsHeaders.headers.get("access-control-allow-credentials"), "true");
      assert.equal(corsHeaders.headers.get("access-control-allow-origin"), "http://localhost:5500");
    });

    await t.test("duplicate registration and invalid credentials are rejected", async () => {
      const duplicate = await request("/api/auth/register/student", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: studentEmail, password: "StudentPassword123" })
      });
      assert.equal(duplicate.status, 409);
      assert.equal(duplicate.body.code, "EMAIL_ALREADY_REGISTERED");

      const invalid = await request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: studentEmail, password: "IncorrectPassword123" })
      });
      assert.equal(invalid.status, 401);
      assert.equal(invalid.body.code, "INVALID_CREDENTIALS");
    });

    await t.test("invalid registration input and public admin registration are rejected", async () => {
      const invalid = await request("/api/auth/register/student", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "not-an-email", password: "short" })
      });
      assert.equal(invalid.status, 400);
      assert.equal(invalid.body.code, "VALIDATION_ERROR");

      const admin = await request("/api/auth/register/admin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: `admin-${marker}@example.test`, password: "AdminPassword123" })
      });
      assert.equal(admin.status, 404);
      assert.equal(admin.body.success, false);
    });

    await t.test("login and /me return only the public account fields", async () => {
      const login = await request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: studentEmail, password: "StudentPassword123" })
      });
      assert.equal(login.status, 200);
      studentCookie = sessionCookie(login);
      const me = await request("/api/auth/me", { headers: { cookie: studentCookie } });
      assert.equal(me.status, 200);
      assert.equal(me.body.data.user.email, studentEmail);
      assert.equal(me.body.data.user.role, "student");
      assert.equal("password_hash" in me.body.data.user, false);
    });

    await t.test("invalid and expired tokens cannot authenticate", async () => {
      const invalid = await request("/api/auth/me", {
        headers: { cookie: `${SESSION_COOKIE}=invalid.token.value` }
      });
      assert.equal(invalid.status, 401);

      const expiredToken = jwt.sign(
        { role: "student" },
        getJwtSecret(),
        {
          algorithm: "HS256",
          subject: studentId,
          issuer: "internflow-api",
          audience: "internflow-client",
          expiresIn: -1
        }
      );
      const expired = await request("/api/auth/me", {
        headers: { cookie: `${SESSION_COOKIE}=${expiredToken}` }
      });
      assert.equal(expired.status, 401);
    });

    await t.test("students cannot write internship records; recruiters can", async () => {
      const studentWrite = await request("/api/internships", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie
        },
        body: JSON.stringify(INTERNSHIP)
      });
      assert.equal(studentWrite.status, 403);
      assert.equal(studentWrite.body.code, "FORBIDDEN");

      const registration = await request("/api/auth/register/recruiter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: recruiterEmail, password: "RecruiterPassword123" })
      });
      assert.equal(registration.status, 201);
      assert.equal(registration.body.data.user.role, "recruiter");
      assert.equal("password_hash" in registration.body.data.user, false);
      const recruiterCookie = sessionCookie(registration);
      const posting = await request("/api/internships", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: recruiterCookie
        },
        body: JSON.stringify({ ...INTERNSHIP, title: `${INTERNSHIP.title} ${marker}` })
      });
      assert.equal(posting.status, 201, JSON.stringify(posting.body));
      internshipId = posting.body.data.id;
    });

    await t.test("recruiters are denied admin-only authorization", () => {
      let authError;
      authorize("admin")({ user: { role: "recruiter" } }, {}, (error) => {
        authError = error;
      });
      assert.equal(authError.statusCode, 403);
      assert.equal(authError.code, "FORBIDDEN");
    });

    await t.test("logout clears the session and prevents further access", async () => {
      const logout = await request("/api/auth/logout", {
        method: "POST",
        headers: { cookie: studentCookie }
      });
      assert.equal(logout.status, 200);
      assert.match(logout.setCookie || "", /Expires=Thu, 01 Jan 1970/i);

      const me = await request("/api/auth/me", { headers: { cookie: logout.setCookie.split(";")[0] } });
      assert.equal(me.status, 401);

      const anonymousMe = await request("/api/auth/me");
      assert.equal(anonymousMe.status, 401);
    });
  } finally {
    const cleanupErrors = [];
    if (internshipId) {
      try {
        await pool.query("DELETE FROM internships WHERE id = $1", [internshipId]);
      } catch (error) {
        cleanupErrors.push(error);
      }
    }
    if (studentEmail || recruiterEmail) {
      try {
        await pool.query(
          "DELETE FROM users WHERE email = ANY($1::text[])",
          [[studentEmail, recruiterEmail].filter(Boolean)]
        );
      } catch (error) {
        cleanupErrors.push(error);
      }
    }
    if (server) {
      try {
        await new Promise((resolve, reject) => {
          server.close((error) => error ? reject(error) : resolve());
        });
      } catch (error) {
        cleanupErrors.push(error);
      }
    }
    try {
      await pool.end();
    } catch (error) {
      cleanupErrors.push(error);
    }
    if (cleanupErrors.length > 0) {
      throw new Error(`Authentication test cleanup failed (${cleanupErrors.length} operation(s)).`);
    }
  }
});
