const assert = require("node:assert/strict");
const { randomInt, randomUUID } = require("node:crypto");
const path = require("node:path");
const { test } = require("node:test");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const app = require("../../src/app");
const { pool } = require("../../src/config/database");

const REQUIRED_DATABASE_VARIABLES = [
  "DB_HOST",
  "DB_PORT",
  "DB_NAME",
  "DB_USER",
  "DB_PASSWORD"
];

function assertSuccessfulResponse(response, statusCode) {
  assert.equal(response.status, statusCode, JSON.stringify(response.body));
  assert.equal(response.body.success, true);
  assert.ok(response.body.data);
}

async function findUnusedId() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const id = String(randomInt(100000000, 9000000000));
    const result = await pool.query("SELECT 1 FROM internships WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return id;
    }
  }

  throw new Error("Could not find an unused internship ID for the integration test.");
}

test("internship API integration against configured PostgreSQL", async (t) => {
  const attemptedDescriptions = new Set();
  const createdIds = new Map();
  let fixtures = [];
  let server;

  try {
    const missingVariables = REQUIRED_DATABASE_VARIABLES.filter((name) => !process.env[name]);
    assert.deepEqual(missingVariables, [], "Database environment variables must be configured.");

    const connection = await pool.query("SELECT 1 AS connected");
    assert.equal(connection.rows[0].connected, 1, "The configured PostgreSQL database must be reachable.");

    const token = randomUUID().replace(/-/g, "");
    fixtures = [
      {
        title: `API Integration Role ${token}`,
        company: `API Integration Company ${token}`,
        location: `Integration Remote ${token}`,
        mode: "Remote",
        category: `Integration Category ${token}`,
        duration: "4 months",
        stipend: "1000 USD per month",
        description: `internflow-integration-${token}-primary`,
        apply_url: "https://example.com/internships/integration-test",
        deadline: "2027-01-31"
      },
      {
        title: `API Pagination Role ${token}`,
        company: `API Pagination Company ${token}`,
        location: `Integration Office ${token}`,
        mode: "Hybrid",
        category: `Pagination Category ${token}`,
        duration: "3 months",
        stipend: "900 USD per month",
        description: `internflow-integration-${token}-pagination`,
        apply_url: null,
        deadline: null
      }
    ];
    const descriptions = fixtures.map((fixture) => fixture.description);
    const preflight = await pool.query(
      `SELECT id FROM internships
       WHERE description = ANY($1::text[])
          OR title ILIKE $2
          OR company ILIKE $2`,
      [descriptions, `%${token}%`]
    );
    assert.equal(preflight.rowCount, 0, "Unique test fixtures must not already exist.");

    await new Promise((resolve, reject) => {
      server = app.listen(0, "127.0.0.1", resolve);
      server.once("error", reject);
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    async function request(route, options) {
      const response = await fetch(`${baseUrl}${route}`, options);
      return {
        status: response.status,
        body: await response.json()
      };
    }

    async function createFixture(fixture) {
      attemptedDescriptions.add(fixture.description);
      const response = await request("/api/internships", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(fixture)
      });
      if (response.body.data && response.body.data.id !== undefined) {
        createdIds.set(fixture.description, String(response.body.data.id));
      }
      return response;
    }

    await t.test("GET /api/health confirms a live PostgreSQL connection", async () => {
      const response = await request("/api/health");
      assertSuccessfulResponse(response, 200);
      assert.equal(response.body.data.database, "connected");
    });

    await t.test("invalid internship input returns HTTP 400", async () => {
      const response = await request("/api/internships", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: " ", mode: "Flexible", apply_url: "javascript:alert(1)" })
      });
      assert.equal(response.status, 400);
      assert.equal(response.body.success, false);
      assert.equal(response.body.message, "Validation failed");
      assert.ok(Array.isArray(response.body.errors));
      assert.ok(response.body.errors.length > 0);
    });

    await t.test("extra request fields are rejected", async () => {
      const response = await request("/api/internships", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...fixtures[0], id: "999999" })
      });
      assert.equal(response.status, 400);
      assert.ok(Array.isArray(response.body.errors));
    });

    await t.test("invalid pagination parameters are rejected", async () => {
      const response = await request("/api/internships?page=0&limit=101");
      assert.equal(response.status, 400);
      assert.ok(Array.isArray(response.body.errors));
    });

    const missingId = await findUnusedId();
    await t.test("a nonexistent internship returns HTTP 404", async () => {
      const response = await request(`/api/internships/${missingId}`);
      assert.equal(response.status, 404);
      assert.equal(response.body.success, false);
    });

    await t.test("A. POST creates a unique internship in PostgreSQL", async () => {
      const response = await createFixture(fixtures[0]);
      assertSuccessfulResponse(response, 201);
      assert.match(String(response.body.data.id), /^[1-9]\d*$/);
      assert.equal(response.body.data.title, fixtures[0].title);
      assert.equal(response.body.data.company, fixtures[0].company);
      assert.equal(response.body.data.mode, fixtures[0].mode);
    });

    await t.test("create a second unique fixture for pagination checks", async () => {
      const response = await createFixture(fixtures[1]);
      assertSuccessfulResponse(response, 201);
      assert.match(String(response.body.data.id), /^[1-9]\d*$/);
    });

    await t.test("B. GET list includes the created internship", async () => {
      const response = await request(`/api/internships?search=${encodeURIComponent(fixtures[0].title)}`);
      assertSuccessfulResponse(response, 200);
      assert.ok(response.body.data.internships.some(
        (internship) => internship.id === createdIds.get(fixtures[0].description)
      ));
    });

    await t.test("pagination returns correct page metadata", async () => {
      const query = `search=${token}&limit=1`;
      const firstPage = await request(`/api/internships?${query}&page=1`);
      const secondPage = await request(`/api/internships?${query}&page=2`);
      assertSuccessfulResponse(firstPage, 200);
      assertSuccessfulResponse(secondPage, 200);
      assert.equal(firstPage.body.data.totalRecords, 2);
      assert.equal(firstPage.body.data.currentPage, 1);
      assert.equal(firstPage.body.data.limit, 1);
      assert.equal(firstPage.body.data.totalPages, 2);
      assert.equal(firstPage.body.data.internships.length, 1);
      assert.equal(secondPage.body.data.currentPage, 2);
      assert.equal(secondPage.body.data.internships.length, 1);
      assert.notEqual(firstPage.body.data.internships[0].id, secondPage.body.data.internships[0].id);
    });

    await t.test("search matches both title and company", async () => {
      const titleResult = await request(`/api/internships?search=${encodeURIComponent(fixtures[0].title)}`);
      const companyResult = await request(`/api/internships?search=${encodeURIComponent(fixtures[0].company)}`);
      assert.equal(titleResult.body.data.totalRecords, 1);
      assert.equal(companyResult.body.data.totalRecords, 1);
      assert.equal(titleResult.body.data.internships[0].id, createdIds.get(fixtures[0].description));
      assert.equal(companyResult.body.data.internships[0].id, createdIds.get(fixtures[0].description));
    });

    await t.test("category, mode, and location filters work together", async () => {
      const fixture = fixtures[0];
      const query = new URLSearchParams({
        category: fixture.category,
        mode: fixture.mode,
        location: fixture.location
      });
      const response = await request(`/api/internships?${query}`);
      assertSuccessfulResponse(response, 200);
      assert.equal(response.body.data.totalRecords, 1);
      assert.equal(response.body.data.internships[0].id, createdIds.get(fixture.description));
    });

    await t.test("C. GET by ID returns the created record", async () => {
      const id = createdIds.get(fixtures[0].description);
      const response = await request(`/api/internships/${id}`);
      assertSuccessfulResponse(response, 200);
      assert.equal(response.body.data.title, fixtures[0].title);
      assert.equal(response.body.data.company, fixtures[0].company);
      assert.equal(response.body.data.description, fixtures[0].description);
    });

    await t.test("D. PUT updates and persists the record", async () => {
      const id = createdIds.get(fixtures[0].description);
      const updated = {
        ...fixtures[0],
        title: `Updated API Integration Role ${token}`,
        stipend: "1200 USD per month"
      };
      const response = await request(`/api/internships/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(updated)
      });
      assertSuccessfulResponse(response, 200);
      assert.equal(response.body.data.title, updated.title);
      assert.equal(response.body.data.stipend, updated.stipend);

      const persisted = await request(`/api/internships/${id}`);
      assertSuccessfulResponse(persisted, 200);
      assert.equal(persisted.body.data.title, updated.title);
      assert.equal(persisted.body.data.stipend, updated.stipend);
    });

    await t.test("E. DELETE removes the created record", async () => {
      const id = createdIds.get(fixtures[0].description);
      const response = await request(`/api/internships/${id}`, { method: "DELETE" });
      assertSuccessfulResponse(response, 200);
      assert.equal(response.body.data.id, id);

      const missing = await request(`/api/internships/${id}`);
      assert.equal(missing.status, 404);
      assert.equal(missing.body.success, false);
    });
  } finally {
    const cleanupErrors = [];
    for (const description of attemptedDescriptions) {
      const id = createdIds.get(description);
      try {
        if (id) {
          await pool.query(
            "DELETE FROM internships WHERE id = $1 AND description = $2",
            [id, description]
          );
        } else {
          await pool.query("DELETE FROM internships WHERE description = $1", [description]);
        }
      } catch (error) {
        cleanupErrors.push(error);
      }
    }

    if (fixtures.length > 0) {
      try {
        const remaining = await pool.query(
          "SELECT COUNT(*) AS remaining FROM internships WHERE description = ANY($1::text[])",
          [fixtures.map((fixture) => fixture.description)]
        );
        if (Number(remaining.rows[0].remaining) !== 0) {
          cleanupErrors.push(new Error("Test fixture records remain after cleanup."));
        }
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
      throw new Error(`Integration test cleanup failed (${cleanupErrors.length} operation(s)).`);
    }
  }
});
