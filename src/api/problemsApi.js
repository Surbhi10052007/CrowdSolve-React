// Fetch helpers for JSON Server's /problems resource.
const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000")
  .replace(/\/$/, "");

async function request(path, options = {}, allowNotFound = false) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Could not reach JSON Server. Start it with `npm run api`.");
  }

  if (allowNotFound && response.status === 404) return null;

  const responseText = await response.text();
  const result = responseText ? JSON.parse(responseText) : null;
  if (!response.ok) {
    throw new Error(result?.message || `The API request failed (${response.status}).`);
  }
  return result;
}

export const problemsApi = {
  getProblems: () => request("/problems?_sort=date&_order=desc"),

  getProblem: (id) => request(`/problems/${encodeURIComponent(id)}`, {}, true),

  createProblem: (problem) => request("/problems", {
    method: "POST",
    body: JSON.stringify(problem),
  }),

  replaceProblem: (id, problem) => request(`/problems/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(problem),
  }),

  updateProblem: (id, updates) => request(`/problems/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  }),

  deleteProblem: (id) => request(`/problems/${encodeURIComponent(id)}`, {
    method: "DELETE",
  }),
};
