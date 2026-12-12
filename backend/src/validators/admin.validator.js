const { z } = require("zod");

const MAX_PAGE = Math.floor(Number.MAX_SAFE_INTEGER / 100);
const idSchema = z.string().refine(
  (value) => /^[1-9]\d{0,18}$/.test(value) && BigInt(value) <= 9223372036854775807n,
  "ID must be a positive 64-bit integer"
);
const paginationFields = {
  page: z.coerce.number().int().min(1).max(MAX_PAGE).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  search: z.string().trim().min(1).max(100).optional()
};

const adminUsersQuerySchema = z.object({
  ...paginationFields,
  role: z.enum(["all", "student", "recruiter"]).default("all")
}).strict();
const adminInternshipsQuerySchema = z.object({
  ...paginationFields,
  status: z.enum(["all", "active", "inactive"]).default("all")
}).strict();
const adminApplicationsQuerySchema = z.object({
  ...paginationFields,
  status: z.enum(["all", "submitted", "shortlisted", "accepted", "rejected"]).default("all"),
  internship_id: idSchema.optional()
}).strict();
const adminUserParamsSchema = z.object({ id: idSchema }).strict();
const adminInternshipParamsSchema = z.object({ id: idSchema }).strict();
const activeStatusSchema = z.object({ is_active: z.boolean() }).strict();

module.exports = {
  adminUsersQuerySchema,
  adminInternshipsQuerySchema,
  adminApplicationsQuerySchema,
  adminUserParamsSchema,
  adminInternshipParamsSchema,
  activeStatusSchema
};
