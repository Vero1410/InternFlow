const AppError = require("../middleware/app-error");
const admin = require("../repositories/admin.repository");

function paginatedData(records, page, limit, totalRecords, key) {
  return {
    [key]: records,
    pagination: {
      page,
      limit,
      total_records: totalRecords,
      total_pages: Math.ceil(totalRecords / limit)
    }
  };
}

async function getDashboard(req, res) {
  const data = await admin.getDashboard();
  return res.status(200).json({
    success: true,
    message: "Admin dashboard retrieved successfully",
    data
  });
}

async function listUsers(req, res) {
  const query = req.validated.query;
  const result = await admin.findUsers(query);
  return res.status(200).json({
    success: true,
    message: "Users retrieved successfully",
    data: paginatedData(result.users, query.page, query.limit, result.totalRecords, "users")
  });
}

async function updateUserStatus(req, res) {
  if (String(req.validated.params.id) === String(req.user.id)) {
    throw new AppError("You cannot change your own account status", 409, "SELF_STATUS_CHANGE_FORBIDDEN");
  }
  const user = await admin.setUserActive({
    id: req.validated.params.id,
    active: req.validated.body.is_active,
    actorId: req.user.id
  });
  if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
  return res.status(200).json({
    success: true,
    message: "User status updated successfully",
    data: { user }
  });
}

async function listInternships(req, res) {
  const query = req.validated.query;
  const result = await admin.findInternships(query);
  return res.status(200).json({
    success: true,
    message: "Internships retrieved successfully",
    data: paginatedData(result.internships, query.page, query.limit, result.totalRecords, "internships")
  });
}

async function updateInternshipStatus(req, res) {
  const internship = await admin.setInternshipActive({
    id: req.validated.params.id,
    active: req.validated.body.is_active
  });
  if (!internship) throw new AppError("Internship not found", 404, "INTERNSHIP_NOT_FOUND");
  return res.status(200).json({
    success: true,
    message: "Internship status updated successfully",
    data: { internship }
  });
}

async function listApplications(req, res) {
  const query = req.validated.query;
  const result = await admin.findApplications({
    ...query,
    internshipId: query.internship_id
  });
  return res.status(200).json({
    success: true,
    message: "Applications retrieved successfully",
    data: paginatedData(result.applications, query.page, query.limit, result.totalRecords, "applications")
  });
}

module.exports = {
  getDashboard,
  listUsers,
  updateUserStatus,
  listInternships,
  updateInternshipStatus,
  listApplications
};
