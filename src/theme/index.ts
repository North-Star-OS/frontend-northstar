import { createTheme } from "@mui/material/styles";
import { components } from "./components";
import { palette } from "./palette";
import { typography } from "./typography";

export const theme = createTheme({
  cssVariables: true,
  spacing: 8,
  shape: { borderRadius: 10 },
  palette,
  typography,
  components,
});
