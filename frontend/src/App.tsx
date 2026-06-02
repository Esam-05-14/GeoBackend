import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';

const TempMap = () => <div className="p-8 text-2xl font-bold">🗺️ The Map goes here!</div>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/map" element={<TempMap />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}