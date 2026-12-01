import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { AuthLayout } from "./AuthLayout";

describe("AuthLayout", () => {
  it("renders its auth content in the responsive layout", () => {
    render(<MemoryRouter><AuthLayout><h1>Sign in to Northstar</h1></AuthLayout></MemoryRouter>);
    expect(
      screen.getByRole("heading", { name: "Sign in to Northstar" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("A clearer view of your institution."),
    ).toBeInTheDocument();
  });
});
