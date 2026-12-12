(function () {
  "use strict";

  var API_BASE_URL = (window.INTERNFLOW_API_BASE_URL || "http://localhost:3000/api")
    .replace(/\/+$/, "");
  var PAGE_SIZE = 100;

  function ApiError(message, status, errors) {
    this.name = "ApiError";
    this.message = message;
    this.status = status || 0;
    this.errors = Array.isArray(errors) ? errors : [];
    if (Error.captureStackTrace) Error.captureStackTrace(this, ApiError);
  }
  ApiError.prototype = Object.create(Error.prototype);
  ApiError.prototype.constructor = ApiError;

  async function getPage(filters, page, signal) {
    var params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));

    ["search", "category", "mode", "location"].forEach(function (key) {
      var value = filters[key];
      if (value && value !== "all") params.set(key, value);
    });

    var response;
    try {
      response = await fetch(API_BASE_URL + "/internships?" + params.toString(), {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "include",
        signal: signal
      });
    } catch (error) {
      if (error.name === "AbortError") throw error;
      throw new ApiError("Could not connect to the internship service. Check that the backend is running and try again.");
    }

    var body;
    try {
      body = await response.json();
    } catch (error) {
      throw new ApiError("The internship service returned an unreadable response.", response.status);
    }

    if (!response.ok || !body || body.success !== true) {
      throw new ApiError(
        body && body.message ? body.message : "The internship service could not complete the request.",
        response.status,
        body && body.errors
      );
    }

    var data = body.data;
    if (!data || !Array.isArray(data.internships) ||
        !Number.isInteger(data.totalPages) || data.totalPages < 0) {
      throw new ApiError("The internship service returned data in an unexpected format.", response.status);
    }
    return data;
  }

  async function getInternships(filters, signal) {
    var results = [];
    var page = 1;
    var totalPages = 1;

    do {
      var data = await getPage(filters, page, signal);
      results = results.concat(data.internships);
      totalPages = data.totalPages;
      page += 1;
    } while (page <= totalPages);

    return results;
  }

  async function authRequest(path, options) {
    var requestOptions = Object.assign({}, options || {});
    var method = (requestOptions.method || "GET").toUpperCase();
    var headers = Object.assign({ Accept: "application/json" }, requestOptions.headers || {});
    if (!["GET", "HEAD", "OPTIONS"].includes(method) && path !== "/auth/csrf") {
      var csrfResponse = await authRequest("/auth/csrf", { method: "GET" });
      headers["X-CSRF-Token"] = csrfResponse.csrfToken;
    }

    requestOptions.method = method;
    requestOptions.headers = headers;
    requestOptions.credentials = "include";
    var response;
    try {
      response = await fetch(API_BASE_URL + path, requestOptions);
    } catch (error) {
      throw new ApiError("Could not connect to the account service. Check that the backend is running and try again.");
    }

    var body;
    try {
      body = await response.json();
    } catch (error) {
      throw new ApiError("The account service returned an unreadable response.", response.status);
    }

    if (!response.ok || !body || body.success !== true) {
      throw new ApiError(
        body && body.message ? body.message : "The account service could not complete the request.",
        response.status,
        body && body.errors
      );
    }
    return body.data;
  }

  function sendCredentials(path, email, password) {
    return authRequest(path, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email: email, password: password })
    });
  }

  function sendApplication(path, method, data) {
    return authRequest(path, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  }

  function getAdminCollection(path, filters) {
    var params = new URLSearchParams();
    Object.keys(filters).forEach(function (key) {
      var value = filters[key];
      if (value !== undefined && value !== null && value !== "" && value !== "all") {
        params.set(key, String(value));
      }
    });
    return authRequest("/admin/" + path + "?" + params.toString(), { method: "GET" });
  }

  function updateAdminStatus(path, id, isActive) {
    return sendApplication("/admin/" + path + "/" + encodeURIComponent(id) + "/status", "PATCH", {
      is_active: isActive
    });
  }

  window.InternFlowApi = {
    getInternships: getInternships,
    login: function (email, password) {
      return sendCredentials("/auth/login", email, password);
    },
    register: function (role, email, password) {
      return sendCredentials("/auth/register/" + encodeURIComponent(role), email, password);
    },
    logout: function () {
      return authRequest("/auth/logout", { method: "POST" });
    },
    getCurrentUser: function () {
      return authRequest("/auth/me", { method: "GET" });
    },
    createApplication: function (internshipId, coverLetter, resumeUrl) {
      return sendApplication("/applications", "POST", {
        internship_id: String(internshipId),
        cover_letter: coverLetter,
        resume_url: resumeUrl
      });
    },
    getMyApplications: function () {
      return authRequest("/applications/my", { method: "GET" });
    },
    getRecruiterApplications: function () {
      return authRequest("/recruiter/applications", { method: "GET" });
    },
    updateApplicationStatus: function (id, status) {
      return sendApplication("/recruiter/applications/" + encodeURIComponent(id) + "/status", "PATCH", {
        status: status
      });
    },
    getAdminDashboard: function () {
      return authRequest("/admin/dashboard", { method: "GET" });
    },
    getAdminUsers: function (filters) {
      return getAdminCollection("users", filters);
    },
    updateAdminUserStatus: function (id, isActive) {
      return updateAdminStatus("users", id, isActive);
    },
    getAdminInternships: function (filters) {
      return getAdminCollection("internships", filters);
    },
    updateAdminInternshipStatus: function (id, isActive) {
      return updateAdminStatus("internships", id, isActive);
    },
    getAdminApplications: function (filters) {
      return getAdminCollection("applications", filters);
    },
    ApiError: ApiError
  };
})();
