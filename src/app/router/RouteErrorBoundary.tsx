import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button, Container, Stack, Typography } from "@mui/material";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application rendering error", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="sm">
          <Stack spacing={2} sx={{ py: 12 }}>
            <Typography variant="h1">Something went wrong</Typography>
            <Typography color="text.secondary">
              The page could not be displayed. Try loading it again.
            </Typography>
            <Button
              variant="contained"
              onClick={() => window.location.reload()}
              sx={{ alignSelf: "flex-start" }}
            >
              Reload page
            </Button>
          </Stack>
        </Container>
      );
    }
    return this.props.children;
  }
}
