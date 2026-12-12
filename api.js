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

  window.InternFlowApi = {
    getInternships: getInternships,
    ApiError: ApiError
  };
})();
