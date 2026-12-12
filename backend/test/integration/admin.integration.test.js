const assert = require("node:assert/strict");
const { randomBytes, randomUUID } = require("node:crypto");
const bcrypt = require("bcryptjs");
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

test("admin dashboard and platform management integration", async (t) => {
  let server;
  const userIds = [];
  const internshipIds = [];
  const applicationIds = [];
  let csrfToken;

  try {
    await pool.query("SELECT 1 AS connected");
    const marker = randomUUID();
    const prefix = `admin-management-${marker}`;
    const password = "AdminManagementTestPassword123";
    const passwordHash = await bcrypt.hash(password, 4);
    const users = await pool.query(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, 'admin'), ($3, $2, 'student'), ($4, $2, 'student'), ($5, $2, 'recruiter')
       RETURNING id, email, role`,
      [
        `${prefix}-admin@example.test`,
        passwordHash,
        `${prefix}-student-one@example.test`,
        `${prefix}-student-two@example.test`,
        `${prefix}-recruiter@example.test`
      ]
    );
    userIds.push(...users.rows.map((user) => user.id));
    const byRole = (role, suffix) => users.rows.find((user) => user.role === role && user.email.includes(suffix));
    const adminUser = users.rows.find((user) => user.role === "admin");
    const studentOne = byRole("student", "student-one");
    const studentTwo = byRole("student", "student-two");
    const recruiter = users.rows.find((user) => user.role === "recruiter");

    const internships = [];
    for (let index = 1; index <= 2; index += 1) {
      const result = await pool.query(
        `INSERT INTO internships (title, company, location, mode, category, description, recruiter_id)
         VALUES ($1, $2, 'Remote', 'Remote', 'Admin tests', 'Temporary admin integration fixture', $3)
         RETURNING id`,
        [`Admin Management ${marker} ${index}`, `Admin Fixture ${index}`, recruiter.id]
      );
      internships.push(result.rows[0]);
      internshipIds.push(result.rows[0].id);
    }

    const fixtureApplications = [
      [studentOne.id, internships[0].id, "submitted"],
      [studentOne.id, internships[1].id, "shortlisted"],
      [studentTwo.id, internships[0].id, "accepted"],
      [studentTwo.id, internships[1].id, "rejected"]
    ];
    for (const [studentId, internshipId, status] of fixtureApplications) {
      const result = await pool.query(
        `INSERT INTO applications (internship_id, student_id, cover_letter, resume_url, status)
         VALUES ($1, $2, 'Temporary admin integration test cover letter.', 'https://example.test/admin-resume.pdf', $3)
         RETURNING id`,
        [internshipId, studentId, status]
      );
      applicationIds.push(result.rows[0].id);
    }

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
      return { status: response.status, body, setCookie: response.headers.get("set-cookie") };
    }

    const csrf = await request("/api/auth/csrf");
    assert.equal(csrf.status, 200);
    csrfToken = csrf.body.data.csrfToken;

    async function login(user) {
      const response = await request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: user.email, password })
      });
      assert.equal(response.status, 200, JSON.stringify(response.body));
      assert.match(response.setCookie || "", new RegExp("^" + SESSION_COOKIE + "="));
      assert.equal("password_hash" in response.body.data.user, false);
      return response.setCookie.split(";")[0];
    }

    const adminCookie = await login(adminUser);
    const studentCookie = await login(studentOne);
    const recruiterCookie = await login(recruiter);

    await t.test("admin APIs reject anonymous, student, and recruiter sessions", async () => {
      for (const route of [
        "/api/admin/dashboard",
        "/api/admin/users",
        "/api/admin/internships",
        "/api/admin/applications"
      ]) {
        assert.equal((await request(route)).status, 401, route);
        for (const cookie of [studentCookie, recruiterCookie]) {
          const denied = await request(route, { headers: { cookie } });
          assert.equal(denied.status, 403, route);
          assert.equal(denied.body.code, "FORBIDDEN");
        }
      }
      const dashboard = await request("/api/admin/dashboard", { headers: { cookie: adminCookie } });
      assert.equal(dashboard.status, 200);
    });

    await t.test("dashboard statistics and recent activity reflect platform records", async () => {
      const response = await request("/api/admin/dashboard", { headers: { cookie: adminCookie } });
      assert.equal(response.status, 200);
      const { statistics, recent_activity: activity } = response.body.data;
      assert.ok(statistics.total_students >= 2);
      assert.ok(statistics.total_recruiters >= 1);
      assert.ok(statistics.total_internships >= 2);
      assert.ok(statistics.total_applications >= 4);
      assert.equal(statistics.pending_applications, statistics.applications_by_status.submitted);
      assert.equal(
        Object.values(statistics.applications_by_status).reduce((total, count) => total + count, 0),
        statistics.total_applications
      );
      for (const status of ["submitted", "shortlisted", "accepted", "rejected"]) {
        assert.ok(statistics.applications_by_status[status] >= 1);
      }
      assert.ok(activity.some((entry) => entry.summary.includes(marker)));
    });

    await t.test("user search, pagination, safe fields, and self-protection work", async () => {
      const response = await request(
        `/api/admin/users?role=student&search=${encodeURIComponent(prefix)}&page=1&limit=1`,
        { headers: { cookie: adminCookie } }
      );
      assert.equal(response.status, 200);
      assert.equal(response.body.data.pagination.total_records, 2);
      assert.equal(response.body.data.users.length, 1);
      assert.equal(response.body.data.pagination.total_pages, 2);
      assert.equal(response.body.data.users[0].role, "student");
      assert.equal(response.body.data.users[0].is_active, true);
      assert.ok(response.body.data.users[0].created_at);
      assert.equal("password_hash" in response.body.data.users[0], false);

      const ownStatus = await request(`/api/admin/users/${adminUser.id}/status`, {
        method: "PATCH",
        headers: { cookie: adminCookie, "content-type": "application/json" },
        body: JSON.stringify({ is_active: false })
      });
      assert.equal(ownStatus.status, 409);
      assert.equal(ownStatus.body.code, "SELF_STATUS_CHANGE_FORBIDDEN");

      const noCsrf = await request(`/api/admin/users/${studentOne.id}/status`, {
        method: "PATCH",
        headers: { cookie: adminCookie, "content-type": "application/json" },
        body: JSON.stringify({ is_active: false }),
        skipCsrf: true
      });
      assert.equal(noCsrf.status, 403);
      assert.equal(noCsrf.body.code, "CSRF_VALIDATION_FAILED");

      const deactivated = await request(`/api/admin/users/${studentOne.id}/status`, {
        method: "PATCH",
        headers: { cookie: adminCookie, "content-type": "application/json" },
        body: JSON.stringify({ is_active: false })
      });
      assert.equal(deactivated.status, 200);
      assert.equal(deactivated.body.data.user.is_active, false);
      assert.equal((await request("/api/auth/me", { headers: { cookie: studentCookie } })).status, 401);

      const inactiveLogin = await request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: studentOne.email, password })
      });
      assert.equal(inactiveLogin.status, 401);

      const reactivated = await request(`/api/admin/users/${studentOne.id}/status`, {
        method: "PATCH",
        headers: { cookie: adminCookie, "content-type": "application/json" },
        body: JSON.stringify({ is_active: true })
      });
      assert.equal(reactivated.status, 200);
      assert.equal((await request("/api/auth/me", { headers: { cookie: studentCookie } })).status, 200);
    });

    await t.test("internships can be searched and safely deactivated without losing history", async () => {
      const response = await request(`/api/admin/internships?search=${encodeURIComponent(marker)}`, {
        headers: { cookie: adminCookie }
      });
      assert.equal(response.status, 200);
      assert.equal(response.body.data.pagination.total_records, 2);
      assert.ok(response.body.data.internships.every((internship) => internship.is_active));
      assert.ok(response.body.data.internships.every((internship) => internship.recruiter_email === recruiter.email));

      const id = internships[0].id;
      const deactivated = await request(`/api/admin/internships/${id}/status`, {
        method: "PATCH",
        headers: { cookie: adminCookie, "content-type": "application/json" },
        body: JSON.stringify({ is_active: false })
      });
      assert.equal(deactivated.status, 200);
      assert.equal(deactivated.body.data.internship.is_active, false);

      const publicDetail = await request(`/api/internships/${id}`);
      assert.equal(publicDetail.status, 404);
      const publicList = await request(`/api/internships?search=${encodeURIComponent(marker)}&limit=100`);
      assert.equal(publicList.status, 200);
      assert.ok(publicList.body.data.internships.every((internship) => String(internship.id) !== String(id)));

      const inactiveList = await request(`/api/admin/internships?status=inactive&search=${encodeURIComponent(marker)}`, {
        headers: { cookie: adminCookie }
      });
      assert.equal(inactiveList.status, 200);
      assert.ok(inactiveList.body.data.internships.some((internship) => String(internship.id) === String(id)));

      const applicationHistory = await request(
        `/api/admin/applications?internship_id=${id}&search=${encodeURIComponent(prefix)}`,
        { headers: { cookie: adminCookie } }
      );
      assert.equal(applicationHistory.status, 200);
      assert.equal(applicationHistory.body.data.pagination.total_records, 2);
    });

    await t.test("application monitoring filters and returns only relevant public details", async () => {
      const response = await request(
        `/api/admin/applications?status=shortlisted&internship_id=${internships[1].id}&search=${encodeURIComponent(prefix)}`,
        { headers: { cookie: adminCookie } }
      );
      assert.equal(response.status, 200);
      assert.equal(response.body.data.pagination.total_records, 1);
      const record = response.body.data.applications[0];
      assert.equal(record.status, "shortlisted");
      assert.equal(record.internship_title, `Admin Management ${marker} 2`);
      assert.equal(record.student_email, studentOne.email);
      assert.equal(record.recruiter_email, recruiter.email);
      assert.equal("password_hash" in record, false);
      assert.equal("resume_url" in record, false);
      assert.equal("cover_letter" in record, false);
    });
  } finally {
    const cleanupErrors = [];
    if (applicationIds.length > 0) {
      try {
        await pool.query("DELETE FROM applications WHERE id = ANY($1::bigint[])", [applicationIds]);
      } catch (error) {
        cleanupErrors.push(error);
      }
    }
    if (internshipIds.length > 0) {
      try {
        await pool.query("DELETE FROM internships WHERE id = ANY($1::bigint[])", [internshipIds]);
      } catch (error) {
        cleanupErrors.push(error);
      }
    }
    if (userIds.length > 0) {
      try {
        await pool.query("DELETE FROM users WHERE id = ANY($1::bigint[])", [userIds]);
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
      throw new Error(`Admin integration test cleanup failed (${cleanupErrors.length} operation(s)).`);
    }
  }
});
