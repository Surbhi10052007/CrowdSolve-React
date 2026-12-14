import { afterEach, describe, expect, it, vi } from "vitest";
import { problemsApi } from "./problemsApi";

const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json" },
});

afterEach(() => vi.unstubAllGlobals());

describe("problemsApi", () => {
  it("fetches the problem list with GET", async () => {
    const records = [{ id: 1, title: "Broken streetlight" }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(records));
    vi.stubGlobal("fetch", fetchMock);

    await expect(problemsApi.getProblems()).resolves.toEqual(records);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/problems?_sort=date&_order=desc",
      expect.objectContaining({ headers: {} })
    );
  });

  it("creates a problem with POST and JSON data", async () => {
    const problem = { title: "Unsafe crossing" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ id: 4, ...problem }, 201)));

    await expect(problemsApi.createProblem(problem)).resolves.toEqual({ id: 4, ...problem });
    expect(fetch).toHaveBeenCalledWith("http://localhost:3000/problems", expect.objectContaining({
      method: "POST",
      body: JSON.stringify(problem),
      headers: { "Content-Type": "application/json" },
    }));
  });

  it("replaces a problem with PUT", async () => {
    const updated = { id: 4, title: "Updated title" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(updated)));

    await expect(problemsApi.replaceProblem(4, updated)).resolves.toEqual(updated);
    expect(fetch).toHaveBeenCalledWith("http://localhost:3000/problems/4", expect.objectContaining({
      method: "PUT",
      body: JSON.stringify(updated),
    }));
  });

  it("patches a problem with PATCH", async () => {
    const changes = { status: "In Progress" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ id: 4, ...changes })));

    await expect(problemsApi.updateProblem(4, changes)).resolves.toEqual({ id: 4, ...changes });
    expect(fetch).toHaveBeenCalledWith("http://localhost:3000/problems/4", expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify(changes),
    }));
  });

  it("deletes a problem with DELETE", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

    await expect(problemsApi.deleteProblem(4)).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledWith("http://localhost:3000/problems/4", expect.objectContaining({
      method: "DELETE",
    }));
  });

  it("turns network and server failures into useful errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(problemsApi.getProblems()).rejects.toThrow("Start it with `npm run api`");

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ message: "Unavailable" }, 503)));
    await expect(problemsApi.getProblems()).rejects.toThrow("Unavailable");
  });
});
