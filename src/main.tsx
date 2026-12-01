import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { App } from "@/app/App";
import { AppProviders } from "@/app/providers/AppProviders";
import { RouteErrorBoundary } from "@/app/router/RouteErrorBoundary";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouteErrorBoundary>
      <AppProviders>
        <App />
      </AppProviders>
    </RouteErrorBoundary>
  </React.StrictMode>,
);
