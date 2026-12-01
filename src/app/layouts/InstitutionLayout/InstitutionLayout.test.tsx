import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { InstitutionLayout } from "./InstitutionLayout";

describe("InstitutionLayout", () => {
  it("names the current institution and offers a platform return link", () => {
    render(
      <MemoryRouter>
        <InstitutionLayout institutionName="Cedar Grove School">
          <h1>Institution overview</h1>
        </InstitutionLayout>
      </MemoryRouter>,
    );
    expect(screen.getByText("Cedar Grove School")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to platform" }),
    ).toHaveAttribute("href", "/admin");
  });
});
