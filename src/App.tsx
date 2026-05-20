import { lazy, Suspense } from "react";
import { BrowserRouter, useRoutes } from "react-router-dom";
import { LoadingSpinner, ErrorBoundary } from "./shared/components";

// Lazy load all route components for better performance
// Each route is code-split into a separate chunk
const TemplatesDashboard = lazy(() => import("./pages/TemplatesDashboard"));
const BuilderMode = lazy(() => import("./pages/BuilderMode"));
const FillMode = lazy(() => import("./pages/FillMode"));
const SubmissionsPage = lazy(() => import("./pages/SubmissionsPage"));
const SubmissionDetailPage = lazy(() => import("./pages/SubmissionDetailPage"));

function AppRoutes() {
  return useRoutes([
    { path: "/", element: <TemplatesDashboard /> },
    { path: "/builder/:id", element: <BuilderMode /> },
    { path: "/fill/:id", element: <FillMode /> },
    { path: "/submissions/:id", element: <SubmissionsPage /> },
    {
      path: "/submissions/:templateId/:submissionId",
      element: <SubmissionDetailPage />,
    },
  ]);
}

function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner />}>
          <AppRoutes />
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
