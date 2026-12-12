const AppError = require("../middleware/app-error");
const applications = require("../repositories/application.repository");

async function submitApplication(req, res) {
  let application;
  try {
    application = await applications.create({
      internshipId: req.validated.body.internship_id,
      studentId: req.user.id,
      coverLetter: req.validated.body.cover_letter,
      resumeUrl: req.validated.body.resume_url
    });
  } catch (error) {
    if (error.code === "23505" && error.constraint === "applications_student_internship_unique") {
      throw new AppError("You have already applied to this internship", 409, "DUPLICATE_APPLICATION");
    }
    if (error.code === "23503") {
      throw new AppError("Internship not found", 404, "INTERNSHIP_NOT_FOUND");
    }
    throw error;
  }

  if (!application) {
    throw new AppError("Internship not found", 404, "INTERNSHIP_NOT_FOUND");
  }

  return res.status(201).json({
    success: true,
    message: "Application submitted successfully",
    data: { application }
  });
}

async function getMyApplications(req, res) {
  const records = await applications.findByStudent(req.user.id);
  return res.status(200).json({
    success: true,
    message: "Applications retrieved successfully",
    data: { applications: records }
  });
}

async function getRecruiterApplications(req, res) {
  const records = await applications.findForRecruiter({
    userId: req.user.id,
    role: req.user.role
  });
  return res.status(200).json({
    success: true,
    message: "Applicant applications retrieved successfully",
    data: { applications: records }
  });
}

async function updateApplicationStatus(req, res) {
  const application = await applications.updateStatus({
    id: req.validated.params.id,
    status: req.validated.body.status,
    userId: req.user.id,
    role: req.user.role
  });
  if (!application) {
    throw new AppError("Application not found", 404, "APPLICATION_NOT_FOUND");
  }

  return res.status(200).json({
    success: true,
    message: "Application status updated successfully",
    data: { application }
  });
}

module.exports = {
  submitApplication,
  getMyApplications,
  getRecruiterApplications,
  updateApplicationStatus
};
