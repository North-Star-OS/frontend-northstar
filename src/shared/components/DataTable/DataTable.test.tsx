import { render, screen } from "@testing-library/react";
import { DataTable } from "./DataTable";

describe("DataTable", () => {
  it("renders server paginated rows and column headings", async () => {
    render(
      <DataTable
        rows={[{ id: "a", name: "Cedar Grove" }]}
        columns={[{ field: "name", headerName: "Institution", flex: 1 }]}
        rowCount={21}
        paginationModel={{ page: 0, pageSize: 10 }}
        onPaginationModelChange={() => undefined}
      />,
    );
    expect(await screen.findByText("Cedar Grove")).toBeInTheDocument();
    expect(screen.getByText("Institution")).toBeInTheDocument();
    expect(screen.getByRole("grid")).toBeInTheDocument();
  });

  it("shows the error state and retry action when loading fails", () => {
    render(
      <DataTable
        rows={[]}
        columns={[]}
        rowCount={0}
        paginationModel={{ page: 0, pageSize: 10 }}
        onPaginationModelChange={() => undefined}
        error="Could not load institutions"
        onRetry={() => undefined}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not load institutions",
    );
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
  });
});
