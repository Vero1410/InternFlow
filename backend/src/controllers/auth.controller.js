const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createCsrfToken } = require("../config/csrf");
const AppError = require("../middleware/app-error");
const {
  SESSION_COOKIE,
  TOKEN_TTL_SECONDS,
  getCookieOptions,
  getJwtSecret
} = require("../config/auth");
const users = require("../repositories/user.repository");

const BCRYPT_ROUNDS = 12;
const dummyPasswordHash = bcrypt.hash("invalid-login-sentinel", BCRYPT_ROUNDS);

function createToken(user) {
  return jwt.sign(
    { role: user.role },
    getJwtSecret(),
    {
      algorithm: "HS256",
      subject: String(user.id),
      issuer: "internflow-api",
      audience: "internflow-client",
      expiresIn: TOKEN_TTL_SECONDS
    }
  );
}

function publicUser(user) {
  return {
    id: String(user.id),
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
}

function setSessionCookie(res, user) {
  res.cookie(SESSION_COOKIE, createToken(user), getCookieOptions());
}

async function registerWithRole(req, res, role) {
  const { email, password } = req.validated.body;
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  let user;

  try {
    user = await users.create({ email, passwordHash, role });
  } catch (error) {
    if (error.code === "23505" && error.constraint === "users_email_unique_idx") {
      throw new AppError("An account with this email already exists", 409, "EMAIL_ALREADY_REGISTERED");
    }
    throw error;
  }

  setSessionCookie(res, user);
  return res.status(201).json({
    success: true,
    message: "Account registered successfully",
    data: { user: publicUser(user) }
  });
}

async function registerStudent(req, res) {
  return registerWithRole(req, res, "student");
}

async function registerRecruiter(req, res) {
  return registerWithRole(req, res, "recruiter");
}

async function login(req, res) {
  const { email, password } = req.validated.body;
  const user = await users.findByEmail(email);
  const passwordHash = user ? user.password_hash : await dummyPasswordHash;
  const passwordMatches = await bcrypt.compare(password, passwordHash);

  if (!user || !user.is_active || !passwordMatches) {
    throw new AppError("Email or password is incorrect", 401, "INVALID_CREDENTIALS");
  }

  setSessionCookie(res, user);
  return res.status(200).json({
    success: true,
    message: "Logged in successfully",
    data: { user: publicUser(user) }
  });
}

async function logout(req, res) {
  const cookieOptions = getCookieOptions();
  delete cookieOptions.maxAge;
  res.clearCookie(SESSION_COOKIE, cookieOptions);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
    data: { loggedOut: true }
  });
}

async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    message: "Authenticated user retrieved successfully",
    data: { user: publicUser(req.user) }
  });
}

async function getCsrfToken(req, res) {
  return res.status(200).json({
    success: true,
    message: "CSRF token issued",
    data: { csrfToken: createCsrfToken() }
  });
}

module.exports = {
  registerStudent,
  registerRecruiter,
  login,
  logout,
  getCurrentUser,
  getCsrfToken
};
