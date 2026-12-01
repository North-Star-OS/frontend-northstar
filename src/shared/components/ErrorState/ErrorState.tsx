import { Alert, Button, Stack } from "@mui/material";

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Stack
      sx={{
        minHeight: 220,
        p: 3,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Alert
        severity="error"
        action={
          onRetry ? (
            <Button color="inherit" size="small" onClick={onRetry}>
              Try again
            </Button>
          ) : undefined
        }
      >
        {message}
      </Alert>
    </Stack>
  );
}
