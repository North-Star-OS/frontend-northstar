import { Box, useMediaQuery, useTheme } from "@mui/material";
import {
  DataGrid,
  type GridColDef,
  type GridColumnVisibilityModel,
  type GridPaginationModel,
  type GridValidRowModel,
} from "@mui/x-data-grid";
import { ErrorState } from "@/shared/components/ErrorState";
import { DataTableEmptyOverlay } from "./DataTableEmptyOverlay";
import { DataTableLoadingOverlay } from "./DataTableLoadingOverlay";

export function DataTable<Row extends GridValidRowModel>({
  rows,
  columns,
  rowCount,
  paginationModel,
  onPaginationModelChange,
  loading = false,
  error,
  onRetry,
  getRowId,
  pageSizeOptions = [10, 20, 50, 100],
  mobileColumnVisibilityModel = {},
}: {
  rows: Row[];
  columns: GridColDef<Row>[];
  rowCount: number;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  getRowId?: (row: Row) => string | number;
  pageSizeOptions?: number[];
  mobileColumnVisibilityModel?: GridColumnVisibilityModel;
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  return (
    <Box
      sx={{
        width: "100%",
        "& .MuiDataGrid-root": { border: 0 },
        "& .MuiDataGrid-columnHeaders": {
          borderBottom: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.default",
        },
        "& .MuiDataGrid-cell": { borderColor: "divider" },
        "& .MuiDataGrid-row:hover": { backgroundColor: "action.hover" },
      }}
    >
      <DataGrid
        autoHeight
        rows={rows}
        columns={columns}
        rowCount={rowCount}
        loading={loading}
        getRowId={getRowId}
        columnVisibilityModel={
          isMobile ? mobileColumnVisibilityModel : undefined
        }
        pagination
        paginationMode="server"
        pageSizeOptions={pageSizeOptions.filter((size) => size <= 100)}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        disableRowSelectionOnClick
        disableColumnMenu
        density="compact"
        slots={{
          noRowsOverlay: DataTableEmptyOverlay,
          loadingOverlay: DataTableLoadingOverlay,
        }}
        sx={{
          minHeight: 230,
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: 600,
            color: "text.secondary",
            fontSize: 12,
          },
          "& .MuiDataGrid-cell": { fontSize: 13 },
        }}
      />
    </Box>
  );
}
