const { z } = require("zod");

const requiredText = z.string().trim().min(1);
const optionalText = z.string().trim().min(1).nullable().optional();
const internshipModes = ["On-site", "Remote", "Hybrid"];
const MAX_PAGE = Math.floor(Number.MAX_SAFE_INTEGER / 100);

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(MAX_PAGE).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  mode: z.enum(internshipModes).optional(),
  location: z.string().trim().min(1).max(150).optional()
}).strict();

const createInternshipSchema = z.object({
  title: requiredText,
  company: requiredText,
  location: requiredText,
  mode: z.enum(internshipModes),
  category: requiredText,
  duration: optionalText,
  stipend: optionalText,
  description: optionalText,
  apply_url: z.string().trim().url().refine(
    (value) => /^https?:\/\//i.test(value),
    "Apply URL must use HTTP or HTTPS"
  ).nullable().optional(),
  deadline: z.iso.date().nullable().optional()
}).strict();

const internshipIdSchema = z.string().refine(
  (value) => /^[1-9]\d{0,18}$/.test(value) && BigInt(value) <= 9223372036854775807n,
  "ID must be a positive 64-bit integer"
);

const internshipParamsSchema = z.object({
  id: internshipIdSchema
}).strict();

module.exports = {
  paginationQuerySchema,
  createInternshipSchema,
  internshipParamsSchema
};
