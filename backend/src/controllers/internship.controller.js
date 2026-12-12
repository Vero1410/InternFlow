const AppError = require("../middleware/app-error");
const internships = require("../repositories/internship.repository");

async function listInternships(req, res) {
  const { page, limit, search, category, mode, location } = req.validated.query;
  const { internships: records, totalRecords } = await internships.findAll({
    page,
    limit,
    search,
    category,
    mode,
    location
  });

  return res.status(200).json({
    success: true,
    message: "Internships retrieved successfully",
    data: {
      internships: records,
      totalRecords,
      currentPage: page,
      limit,
      totalPages: Math.ceil(totalRecords / limit)
    }
  });
}

async function getInternship(req, res) {
  const internship = await internships.findById(req.validated.params.id);
  if (!internship) {
    throw new AppError("Internship not found", 404, "INTERNSHIP_NOT_FOUND");
  }

  return res.status(200).json({
    success: true,
    message: "Internship retrieved successfully",
    data: internship
  });
}

async function createInternship(req, res) {
  const internship = await internships.create(req.validated.body, req.user.id);
  return res.status(201).json({
    success: true,
    message: "Internship created successfully",
    data: internship
  });
}

async function updateInternship(req, res) {
  const internship = await internships.update(
    req.validated.params.id,
    req.validated.body,
    req.user
  );
  if (!internship) {
    throw new AppError("Internship not found", 404, "INTERNSHIP_NOT_FOUND");
  }

  return res.status(200).json({
    success: true,
    message: "Internship updated successfully",
    data: internship
  });
}

async function deleteInternship(req, res) {
  let internship;
  try {
    internship = await internships.remove(req.validated.params.id, req.user);
  } catch (error) {
    if (["23503", "23001"].includes(error.code) &&
        error.constraint === "applications_internship_id_fkey") {
      throw new AppError("Internship has applications and cannot be deleted", 409, "INTERNSHIP_HAS_APPLICATIONS");
    }
    throw error;
  }
  if (!internship) {
    throw new AppError("Internship not found", 404, "INTERNSHIP_NOT_FOUND");
  }

  return res.status(200).json({
    success: true,
    message: "Internship deleted successfully",
    data: { id: internship.id }
  });
}

module.exports = {
  listInternships,
  getInternship,
  createInternship,
  updateInternship,
  deleteInternship
};
