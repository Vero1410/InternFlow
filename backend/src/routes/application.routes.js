const express = require("express");
const applicationController = require("../controllers/application.controller");
const { authenticate, authorize } = require("../middleware/auth");
const requireCsrf = require("../middleware/csrf");
const validateRequest = require("../middleware/validate-request");
const {
  applicationSchema
} = require("../validators/application.validator");

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("student"),
  requireCsrf,
  validateRequest({ body: applicationSchema }),
  applicationController.submitApplication
);
router.get(
  "/my",
  authenticate,
  authorize("student"),
  applicationController.getMyApplications
);

module.exports = router;
