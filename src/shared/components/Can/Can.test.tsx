import { render, screen } from "@testing-library/react";
import { Can } from "./Can";
import { PermissionProvider } from "@/shared/auth/PermissionContext";

describe("Can", () => {
  it("renders children when the permission is present", () => {
    render(
      <PermissionProvider permissions={["institution:create"]}>
        <Can permission="institution:create">
          <button>Add institution</button>
        </Can>
      </PermissionProvider>,
    );
    expect(
      screen.getByRole("button", { name: "Add institution" }),
    ).toBeInTheDocument();
  });

  it("renders the fallback when permission is missing", () => {
    render(
      <PermissionProvider permissions={[]}>
        <Can
          permission="institution:create"
          fallback={<span>Not allowed</span>}
        >
          Private action
        </Can>
      </PermissionProvider>,
    );
    expect(screen.queryByText("Private action")).not.toBeInTheDocument();
    expect(screen.getByText("Not allowed")).toBeInTheDocument();
  });
});
