const express = require("express");
const adminController = require("../controllers/admin.controller");
const { authenticate, authorize } = require("../middleware/auth");
const requireCsrf = require("../middleware/csrf");
const validateRequest = require("../middleware/validate-request");
const {
  adminUsersQuerySchema,
  adminInternshipsQuerySchema,
  adminApplicationsQuerySchema,
  adminUserParamsSchema,
  adminInternshipParamsSchema,
  activeStatusSchema
} = require("../validators/admin.validator");

const router = express.Router();

router.use(authenticate, authorize("admin"));
router.get("/dashboard", adminController.getDashboard);
router.get("/users", validateRequest({ query: adminUsersQuerySchema }), adminController.listUsers);
router.patch(
  "/users/:id/status",
  requireCsrf,
  validateRequest({ params: adminUserParamsSchema, body: activeStatusSchema }),
  adminController.updateUserStatus
);
router.get(
  "/internships",
  validateRequest({ query: adminInternshipsQuerySchema }),
  adminController.listInternships
);
router.patch(
  "/internships/:id/status",
  requireCsrf,
  validateRequest({ params: adminInternshipParamsSchema, body: activeStatusSchema }),
  adminController.updateInternshipStatus
);
router.get(
  "/applications",
  validateRequest({ query: adminApplicationsQuerySchema }),
  adminController.listApplications
);

module.exports = router;
