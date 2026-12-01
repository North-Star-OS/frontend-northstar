import type { Components, Theme } from "@mui/material/styles";

export const components: Components<Theme> = {
  MuiCssBaseline: {
    styleOverrides: {
      "*": { boxSizing: "border-box" },
      body: {
        minWidth: 320,
        backgroundColor: "var(--mui-palette-background-default)",
      },
      "::selection": { backgroundColor: "var(--mui-palette-primary-light)" },
      ":focus-visible": {
        outline: "3px solid var(--mui-palette-primary-main)",
        outlineOffset: 2,
      },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: { borderRadius: 9, minHeight: 38, paddingInline: 15 },
    },
  },
  MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
  MuiPaper: {
    styleOverrides: { root: { backgroundImage: "none", borderRadius: 10 } },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        borderRadius: 9,
        backgroundColor: "var(--mui-palette-background-paper)",
      },
    },
  },
  MuiTableCell: {
    styleOverrides: {
      head: {
        color: "var(--mui-palette-text-secondary)",
        fontWeight: 600,
        backgroundColor: "var(--mui-palette-background-default)",
      },
    },
  },
  MuiChip: { styleOverrides: { root: { borderRadius: 5, fontWeight: 600 } } },
};
