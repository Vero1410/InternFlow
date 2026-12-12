const { z } = require("zod");

const idSchema = z.string().refine(
  (value) => /^[1-9]\d{0,18}$/.test(value) && BigInt(value) <= 9223372036854775807n,
  "ID must be a positive 64-bit integer"
);
const applicationSchema = z.object({
  internship_id: idSchema,
  cover_letter: z.string().trim().min(20).max(5000),
  resume_url: z.string().trim().url().refine(
    (value) => /^https:\/\//i.test(value),
    "Resume URL must use HTTPS"
  )
}).strict();
const applicationParamsSchema = z.object({ id: idSchema }).strict();
const applicationStatusSchema = z.object({
  status: z.enum(["shortlisted", "accepted", "rejected"])
}).strict();

module.exports = {
  applicationSchema,
  applicationParamsSchema,
  applicationStatusSchema
};
