const assert = require("node:assert/strict");
const { randomBytes, randomUUID } = require("node:crypto");
const path = require("node:path");
const { test } = require("node:test");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
  process.env.JWT_SECRET = randomBytes(48).toString("base64");
}

const app = require("../../src/app");
const { pool } = require("../../src/config/database");
const { SESSION_COOKIE } = require("../../src/config/auth");

const FRONTEND_ORIGIN = "http://localhost:5500";
const PASSWORD = "ApplicationsTestPassword123";

test("application workflow and recruiter ownership integration", async (t) => {
  let server;
  const emails = [];
  const internshipIds = [];
  const applicationIds = [];
  let studentCookie;
  let anotherStudentCookie;
  let recruiterACookie;
  let recruiterBCookie;
  let internshipA;
  let internshipB;
  let applicationA;
  let applicationB;
  let csrfToken;

  try {
    const connection = await pool.query("SELECT 1 AS connected");
    assert.equal(connection.rows[0].connected, 1);
    const marker = randomUUID();
    const studentEmail = `applicant-${marker}@example.test`;
    const anotherStudentEmail = `applicant-secondary-${marker}@example.test`;
    const recruiterAEmail = `recruiter-a-${marker}@example.test`;
    const recruiterBEmail = `recruiter-b-${marker}@example.test`;
    emails.push(studentEmail, anotherStudentEmail, recruiterAEmail, recruiterBEmail);

    await new Promise((resolve, reject) => {
      server = app.listen(0, "127.0.0.1", resolve);
      server.once("error", reject);
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    async function request(route, options) {
      const requestOptions = Object.assign({}, options || {});
      const skipCsrf = requestOptions.skipCsrf === true;
      delete requestOptions.skipCsrf;
      requestOptions.headers = Object.assign({}, requestOptions.headers || {});
      requestOptions.headers.origin = requestOptions.headers.origin || FRONTEND_ORIGIN;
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

    function sessionCookie(response) {
      assert.match(response.setCookie || "", new RegExp("^" + SESSION_COOKIE + "="));
      assert.match(response.setCookie, /HttpOnly/i);
      return response.setCookie.split(";")[0];
    }

    const csrf = await request("/api/auth/csrf");
    assert.equal(csrf.status, 200);
    csrfToken = csrf.body.data.csrfToken;

    async function register(role, email) {
      const response = await request(`/api/auth/register/${role}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password: PASSWORD })
      });
      assert.equal(response.status, 201, JSON.stringify(response.body));
      return sessionCookie(response);
    }

    studentCookie = await register("student", studentEmail);
    anotherStudentCookie = await register("student", anotherStudentEmail);
    recruiterACookie = await register("recruiter", recruiterAEmail);
    recruiterBCookie = await register("recruiter", recruiterBEmail);

    async function createInternship(cookie, title) {
      const response = await request("/api/internships", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie
        },
        body: JSON.stringify({
          title,
          company: `Application Company ${marker}`,
          location: "Remote",
          mode: "Remote",
          category: "Testing",
          duration: "3 months",
          stipend: null,
          description: "Application ownership integration fixture",
          apply_url: null,
          deadline: null
        })
      });
      assert.equal(response.status, 201, JSON.stringify(response.body));
      internshipIds.push(String(response.body.data.id));
      return String(response.body.data.id);
    }

    internshipA = await createInternship(recruiterACookie, `Owned Internship A ${marker}`);
    internshipB = await createInternship(recruiterBCookie, `Owned Internship B ${marker}`);

    await t.test("recruiters cannot update or delete another recruiter's internship", async () => {
      const payload = {
        title: `Unauthorized Update ${marker}`,
        company: `Application Company ${marker}`,
        location: "Remote",
        mode: "Remote",
        category: "Testing"
      };
      const update = await request(`/api/internships/${internshipB}`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          cookie: recruiterACookie
        },
        body: JSON.stringify(payload)
      });
      assert.equal(update.status, 404);
      assert.equal(update.body.code, "INTERNSHIP_NOT_FOUND");

      const remove = await request(`/api/internships/${internshipB}`, {
        method: "DELETE",
        headers: { cookie: recruiterACookie }
      });
      assert.equal(remove.status, 404);
      assert.equal((await request(`/api/internships/${internshipB}`)).status, 200);
    });

    const applicationInput = {
      cover_letter: `I am excited to apply for this opportunity. ${marker}`,
      resume_url: `https://resumes.example.test/${marker}.pdf`
    };

    await t.test("unauthenticated and recruiter application attempts are denied", async () => {
      const anonymous = await request("/api/applications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ internship_id: internshipA, ...applicationInput })
      });
      assert.equal(anonymous.status, 401);

      const recruiter = await request("/api/applications", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: recruiterACookie
        },
        body: JSON.stringify({ internship_id: internshipA, ...applicationInput })
      });
      assert.equal(recruiter.status, 403);
      assert.equal(recruiter.body.code, "FORBIDDEN");
    });

    await t.test("invalid and nonexistent applications are rejected", async () => {
      const invalid = await request("/api/applications", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie
        },
        body: JSON.stringify({
          internship_id: internshipA,
          cover_letter: "Too short",
          resume_url: "http://example.test/resume.pdf"
        })
      });
      assert.equal(invalid.status, 400);
      assert.equal(invalid.body.code, "VALIDATION_ERROR");

      const missing = await request("/api/applications", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie
        },
        body: JSON.stringify({ internship_id: "9223372036854775807", ...applicationInput })
      });
      assert.equal(missing.status, 404);
      assert.equal(missing.body.code, "INTERNSHIP_NOT_FOUND");
    });

    await t.test("students submit once, and duplicate applications are prevented", async () => {
      const submitted = await request("/api/applications", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie
        },
        body: JSON.stringify({ internship_id: internshipA, ...applicationInput })
      });
      assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
      assert.equal(submitted.body.data.application.status, "submitted");
      assert.equal(submitted.body.data.application.internship_id, internshipA);
      assert.equal("student_id" in submitted.body.data.application, false);
      applicationA = String(submitted.body.data.application.id);
      applicationIds.push(applicationA);

      const duplicate = await request("/api/applications", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie
        },
        body: JSON.stringify({ internship_id: internshipA, ...applicationInput })
      });
      assert.equal(duplicate.status, 409);
      assert.equal(duplicate.body.code, "DUPLICATE_APPLICATION");

      const secondApplication = await request("/api/applications", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie
        },
        body: JSON.stringify({
          internship_id: internshipB,
          ...applicationInput,
          cover_letter: `I am excited to apply for internship B. ${marker}`
        })
      });
      assert.equal(secondApplication.status, 201);
      applicationB = String(secondApplication.body.data.application.id);
      applicationIds.push(applicationB);
    });

    await t.test("students see only their own application history", async () => {
      const history = await request("/api/applications/my", {
        headers: { cookie: studentCookie }
      });
      assert.equal(history.status, 200);
      assert.deepEqual(
        history.body.data.applications.map((application) => String(application.id)).sort(),
        [applicationA, applicationB].sort()
      );
      assert.equal(history.body.data.applications[0].applicant_email, undefined);

      const emptyHistory = await request("/api/applications/my", {
        headers: { cookie: anotherStudentCookie }
      });
      assert.equal(emptyHistory.status, 200);
      assert.deepEqual(emptyHistory.body.data.applications, []);
    });

    await t.test("recruiters only see their own applicants and cannot access other applications", async () => {
      const recruiterAList = await request("/api/recruiter/applications", {
        headers: { cookie: recruiterACookie }
      });
      const recruiterBList = await request("/api/recruiter/applications", {
        headers: { cookie: recruiterBCookie }
      });
      assert.equal(recruiterAList.status, 200);
      assert.equal(recruiterBList.status, 200);
      assert.deepEqual(
        recruiterAList.body.data.applications.map((application) => String(application.id)),
        [applicationA]
      );
      assert.deepEqual(
        recruiterBList.body.data.applications.map((application) => String(application.id)),
        [applicationB]
      );
      assert.equal(recruiterAList.body.data.applications[0].applicant_email, studentEmail);

      const studentList = await request("/api/recruiter/applications", {
        headers: { cookie: studentCookie }
      });
      assert.equal(studentList.status, 403);

      const unauthorizedChange = await request(`/api/recruiter/applications/${applicationA}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          cookie: recruiterBCookie
        },
        body: JSON.stringify({ status: "accepted" })
      });
      assert.equal(unauthorizedChange.status, 404);
      assert.equal(unauthorizedChange.body.code, "APPLICATION_NOT_FOUND");

      const studentChange = await request(`/api/recruiter/applications/${applicationA}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie
        },
        body: JSON.stringify({ status: "accepted" })
      });
      assert.equal(studentChange.status, 403);
    });

    await t.test("CSRF protection rejects status changes without a valid token", async () => {
      const missingToken = await request(`/api/recruiter/applications/${applicationA}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          cookie: recruiterACookie
        },
        body: JSON.stringify({ status: "shortlisted" }),
        skipCsrf: true
      });
      assert.equal(missingToken.status, 403);
      assert.equal(missingToken.body.code, "CSRF_VALIDATION_FAILED");

      const invalidToken = await request(`/api/recruiter/applications/${applicationA}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          cookie: recruiterACookie,
          "x-csrf-token": "invalid"
        },
        body: JSON.stringify({ status: "shortlisted" })
      });
      assert.equal(invalidToken.status, 403);
    });

    await t.test("status transitions validate values, update owned records, and appear in student history", async () => {
      const invalidStatus = await request(`/api/recruiter/applications/${applicationA}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          cookie: recruiterACookie
        },
        body: JSON.stringify({ status: "hired" })
      });
      assert.equal(invalidStatus.status, 400);

      const shortlisted = await request(`/api/recruiter/applications/${applicationA}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          cookie: recruiterACookie
        },
        body: JSON.stringify({ status: "shortlisted" })
      });
      assert.equal(shortlisted.status, 200);
      assert.equal(shortlisted.body.data.application.status, "shortlisted");

      const accepted = await request(`/api/recruiter/applications/${applicationA}/status`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          cookie: recruiterACookie
        },
        body: JSON.stringify({ status: "accepted" })
      });
      assert.equal(accepted.status, 200);
      assert.equal(accepted.body.data.application.status, "accepted");

      const history = await request("/api/applications/my", {
        headers: { cookie: studentCookie }
      });
      const application = history.body.data.applications.find(
        (record) => String(record.id) === applicationA
      );
      assert.equal(application.status, "accepted");

      const deletion = await request(`/api/internships/${internshipA}`, {
        method: "DELETE",
        headers: { cookie: recruiterACookie }
      });
      assert.equal(deletion.status, 409);
      assert.equal(deletion.body.code, "INTERNSHIP_HAS_APPLICATIONS");
    });
  } finally {
    const cleanupErrors = [];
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
      await pool.query(
        `DELETE FROM applications
         WHERE id = ANY($1::bigint[])
            OR student_id IN (SELECT id FROM users WHERE email = ANY($2::text[]))
            OR internship_id = ANY($3::bigint[])`,
        [applicationIds, emails, internshipIds]
      );
      if (internshipIds.length > 0) {
        await pool.query("DELETE FROM internships WHERE id = ANY($1::bigint[])", [internshipIds]);
      }
      if (emails.length > 0) {
        await pool.query("DELETE FROM users WHERE email = ANY($1::text[])", [emails]);
      }
    } catch (error) {
      cleanupErrors.push(error);
    }
    try {
      await pool.end();
    } catch (error) {
      cleanupErrors.push(error);
    }
    if (cleanupErrors.length > 0) {
      throw new Error(`Application test cleanup failed (${cleanupErrors.length} operation(s)).`);
    }
  }
});
