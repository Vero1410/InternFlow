const express = require("express");
const authController = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth");
const requireCsrf = require("../middleware/csrf");
const validateRequest = require("../middleware/validate-request");
const { credentialsSchema } = require("../validators/auth.validator");

const router = express.Router();
const validateCredentials = validateRequest({ body: credentialsSchema });

router.post("/register/student", requireCsrf, validateCredentials, authController.registerStudent);
router.post("/register/recruiter", requireCsrf, validateCredentials, authController.registerRecruiter);
router.post("/login", requireCsrf, validateCredentials, authController.login);
router.post("/logout", requireCsrf, authController.logout);
router.get("/csrf", authController.getCsrfToken);
router.get("/me", authenticate, authController.getCurrentUser);

module.exports = router;
