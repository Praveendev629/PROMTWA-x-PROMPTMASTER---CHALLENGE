import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
import RunDetail from './pages/RunDetail';
import CorpusExplorer from './pages/CorpusExplorer';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import EmptyState from './components/EmptyState';
import { getToken } from './services/api';

function RequireAuth({ children }: { children: JSX.Element }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function NotFound() {
  return (
    <EmptyState
      title="Page not found"
      message="That route does not exist in LexForge."
      action={
        <Link className="btn btn-primary" to="/dashboard">
          Back to dashboard
        </Link>
      }
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects/:id" element={<Workspace />} />
          <Route path="/runs/:runId" element={<RunDetail />} />
          <Route path="/corpus" element={<CorpusExplorer />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
