const { z } = require("zod");

const emailSchema = z.string()
  .trim()
  .max(254)
  .email()
  .transform((email) => email.toLowerCase());
const passwordSchema = z.string()
  .min(8)
  .max(72)
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72);

const credentialsSchema = z.object({
  email: emailSchema,
  password: passwordSchema
}).strict();

module.exports = { credentialsSchema };
