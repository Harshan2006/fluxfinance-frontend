import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout      from './components/Layout/Layout';
import Dashboard   from './pages/Dashboard';
import Expenses    from './pages/Expenses';
import Analytics   from './pages/Analytics';
import Budgets     from './pages/Budgets';
import AIAdvisor   from './pages/AIAdvisor';
import Login       from './pages/Login';
import Register    from './pages/Register';
import './index.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}><div className="spinner"/></div>;
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" /> : children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index          element={<Dashboard />} />
        <Route path="expenses"  element={<Expenses />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="budgets"   element={<Budgets />} />
        <Route path="ai"        element={<AIAdvisor />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="bg-orbs">
          <div className="orb orb1"/><div className="orb orb2"/><div className="orb orb3"/>
        </div>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          style: { background: '#0f1f3d', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.08)' }
        }}/>
      </AuthProvider>
    </BrowserRouter>
  );
}
