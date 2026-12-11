const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const { pool } = require("../src/config/database");

const SEED_LOCK_KEY = "internflow-sample-internships-v1";
const internships = [
  {
    title: "Product Design Intern",
    company: "Northstar Studio",
    location: "Bengaluru",
    mode: "Hybrid",
    category: "UI/UX Design",
    duration: "4 months",
    stipend: "INR 30,000 per month",
    description: "Support the product design team with user research, wireframes, and interactive prototypes for a new collaboration workspace.",
    apply_url: "https://careers.example.com/northstar/product-design-intern",
    deadline: "2027-01-15"
  },
  {
    title: "Frontend Engineering Intern",
    company: "Maplewave Digital",
    location: "Hyderabad",
    mode: "On-site",
    category: "Web Development",
    duration: "6 months",
    stipend: "INR 35,000 per month",
    description: "Build accessible React interfaces, improve page performance, and work with engineers to ship customer-facing product features.",
    apply_url: "https://careers.example.com/maplewave/frontend-intern",
    deadline: "2027-01-20"
  },
  {
    title: "Data Analyst Intern",
    company: "BluePeak Analytics",
    location: "Mumbai",
    mode: "Hybrid",
    category: "Data Science",
    duration: "3 months",
    stipend: "INR 25,000 per month",
    description: "Prepare datasets, write SQL queries, and create clear dashboards that help business teams understand customer and product trends.",
    apply_url: "https://careers.example.com/bluepeak/data-analyst-intern",
    deadline: "2027-01-24"
  },
  {
    title: "Machine Learning Intern",
    company: "Asterion AI",
    location: "Pune",
    mode: "Remote",
    category: "Artificial Intelligence",
    duration: "5 months",
    stipend: "INR 32,000 per month",
    description: "Help evaluate model quality, prepare training data, and prototype machine-learning features with guidance from applied scientists.",
    apply_url: "https://careers.example.com/asterion/ml-intern",
    deadline: "2027-01-28"
  },
  {
    title: "Security Operations Intern",
    company: "CedarShield Technologies",
    location: "Chennai",
    mode: "On-site",
    category: "Cybersecurity",
    duration: "4 months",
    stipend: "INR 28,000 per month",
    description: "Assist with security alert triage, document investigation steps, and help maintain practical detection and response playbooks.",
    apply_url: "https://careers.example.com/cedarshield/security-operations-intern",
    deadline: "2027-02-02"
  },
  {
    title: "Cloud Platform Intern",
    company: "NimbusWorks",
    location: "Remote",
    mode: "Remote",
    category: "Cloud Computing",
    duration: "6 months",
    stipend: "INR 38,000 per month",
    description: "Work with platform engineers on deployment automation, cloud monitoring, and reliable infrastructure for development teams.",
    apply_url: "https://careers.example.com/nimbusworks/cloud-platform-intern",
    deadline: "2027-02-05"
  },
  {
    title: "Java Backend Developer Intern",
    company: "Copperline Systems",
    location: "Noida",
    mode: "Hybrid",
    category: "Java Development",
    duration: "5 months",
    stipend: "INR 30,000 per month",
    description: "Contribute to Java services and REST endpoints while learning testing, code review, and production support practices.",
    apply_url: "https://careers.example.com/copperline/java-backend-intern",
    deadline: "2027-02-09"
  },
  {
    title: "Growth Marketing Intern",
    company: "OrbitLeaf",
    location: "Delhi",
    mode: "On-site",
    category: "Digital Marketing",
    duration: "3 months",
    stipend: "INR 22,000 per month",
    description: "Help plan content and campaign experiments, review performance metrics, and share recommendations with the growth team.",
    apply_url: "https://careers.example.com/orbitleaf/growth-marketing-intern",
    deadline: "2027-02-12"
  },
  {
    title: "Product Engineering Intern",
    company: "Riverstone FinTech",
    location: "Bengaluru",
    mode: "Hybrid",
    category: "Web Development",
    duration: "6 months",
    stipend: "INR 40,000 per month",
    description: "Pair with product engineers to build and test web features for a digital finance platform used by small businesses.",
    apply_url: "https://careers.example.com/riverstone/product-engineering-intern",
    deadline: "2027-02-16"
  },
  {
    title: "UX Research Intern",
    company: "Clearwater Health",
    location: "Remote",
    mode: "Remote",
    category: "UI/UX Design",
    duration: "4 months",
    stipend: "INR 27,000 per month",
    description: "Plan usability sessions, synthesize participant feedback, and help the design team make patient-facing tools easier to use.",
    apply_url: "https://careers.example.com/clearwater/ux-research-intern",
    deadline: "2027-02-20"
  }
];

const INSERT_SQL = `
  INSERT INTO internships (
    title, company, location, mode, category, duration,
    stipend, description, apply_url, deadline
  )
  SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
  WHERE NOT EXISTS (
    SELECT 1 FROM internships WHERE title = $1 AND company = $2
  )
  RETURNING id
`;

async function seed() {
  let client;
  let transactionStarted = false;
  let inserted = 0;
  let skipped = 0;

  try {
    client = await pool.connect();
    await client.query("BEGIN");
    transactionStarted = true;
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [SEED_LOCK_KEY]);

    for (const internship of internships) {
      const values = [
        internship.title,
        internship.company,
        internship.location,
        internship.mode,
        internship.category,
        internship.duration,
        internship.stipend,
        internship.description,
        internship.apply_url,
        internship.deadline
      ];
      const result = await client.query(INSERT_SQL, values);
      if (result.rowCount === 1) {
        inserted += 1;
      } else {
        skipped += 1;
      }
    }

    await client.query("COMMIT");
    transactionStarted = false;
    console.log(`Seed complete: ${inserted} inserted, ${skipped} already present.`);
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {
        console.error("Seed transaction rollback failed.");
      }
    }
    throw error;
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

seed().catch((error) => {
  const reason = error.code || error.name || "UnknownError";
  console.error(`Seed failed (${reason}). Check the database connection and schema.`);
  process.exitCode = 1;
});
