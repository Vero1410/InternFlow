const express = require("express");
const applicationController = require("../controllers/application.controller");
const { authenticate, authorize } = require("../middleware/auth");
const requireCsrf = require("../middleware/csrf");
const validateRequest = require("../middleware/validate-request");
const {
  applicationParamsSchema,
  applicationStatusSchema
} = require("../validators/application.validator");

const router = express.Router();

router.get(
  "/applications",
  authenticate,
  authorize("recruiter", "admin"),
  applicationController.getRecruiterApplications
);
router.patch(
  "/applications/:id/status",
  authenticate,
  authorize("recruiter", "admin"),
  requireCsrf,
  validateRequest({ params: applicationParamsSchema, body: applicationStatusSchema }),
  applicationController.updateApplicationStatus
);

module.exports = router;
