const express = require("express");
const internshipController = require("../controllers/internship.controller");
const { authenticate, authorize } = require("../middleware/auth");
const requireCsrf = require("../middleware/csrf");
const validateRequest = require("../middleware/validate-request");
const {
  createInternshipSchema,
  internshipParamsSchema,
  paginationQuerySchema
} = require("../validators/internship.validator");

const router = express.Router();

router.get(
  "/",
  validateRequest({ query: paginationQuerySchema }),
  internshipController.listInternships
);
router.get(
  "/:id",
  validateRequest({ params: internshipParamsSchema }),
  internshipController.getInternship
);
router.post(
  "/",
  authenticate,
  authorize("recruiter", "admin"),
  requireCsrf,
  validateRequest({ body: createInternshipSchema }),
  internshipController.createInternship
);
router.put(
  "/:id",
  authenticate,
  authorize("recruiter", "admin"),
  requireCsrf,
  validateRequest({ params: internshipParamsSchema, body: createInternshipSchema }),
  internshipController.updateInternship
);
router.delete(
  "/:id",
  authenticate,
  authorize("recruiter", "admin"),
  requireCsrf,
  validateRequest({ params: internshipParamsSchema }),
  internshipController.deleteInternship
);

module.exports = router;
