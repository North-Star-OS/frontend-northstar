import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { FilterBar } from "./FilterBar";

function LocationOutput() {
  const location = useLocation();
  return <output aria-label="Current URL">{location.search}</output>;
}

describe("FilterBar", () => {
  it("keeps search and filters in the URL and resets pagination", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/admin/institutions?page=4&limit=20"]}>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <FilterBar
                  filters={[
                    {
                      key: "type",
                      label: "Type",
                      options: [{ label: "School", value: "school" }],
                    },
                  ]}
                />
                <LocationOutput />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    await user.type(screen.getByRole("textbox", { name: "Search" }), "Cedar");
    expect(screen.getByLabelText("Current URL")).toHaveTextContent("q=Cedar");
    expect(screen.getByLabelText("Current URL")).not.toHaveTextContent(
      "page=4",
    );
    await user.click(screen.getByRole("combobox", { name: "Type" }));
    await user.click(await screen.findByRole("option", { name: "School" }));
    expect(screen.getByLabelText("Current URL")).toHaveTextContent(
      "type=school",
    );
  });
});
