import { errorMessage } from "./format.js";

describe("errorMessage", () => {
  it("reads a DRF detail message", () => {
    expect(errorMessage({ response: { data: { detail: "Nope." } } })).toBe("Nope.");
  });
  it("joins field errors", () => {
    expect(errorMessage({ response: { data: { code: ["Event with this code already exists."] } } }))
      .toBe("code: Event with this code already exists.");
  });
  it("explains a network failure", () => {
    expect(errorMessage({ message: "Network Error" })).toMatch(/backend/i);
  });
});
