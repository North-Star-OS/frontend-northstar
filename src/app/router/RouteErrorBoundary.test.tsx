import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { RouteErrorBoundary } from "./RouteErrorBoundary";

function BrokenContent(): ReactNode {
  throw new Error("Intentional boundary test");
}

describe("RouteErrorBoundary", () => {
  it("replaces a crashed screen with a reload action", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <RouteErrorBoundary>
        <BrokenContent />
      </RouteErrorBoundary>,
    );
    expect(
      screen.getByRole("heading", { name: "Something went wrong" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reload page" }),
    ).toBeInTheDocument();
  });
});
