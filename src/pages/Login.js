import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 👋');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div className="glass-card" style={{ width:'100%', maxWidth:420, padding:40 }}>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:28, fontWeight:800,
          background:'linear-gradient(135deg,#00d4ff,#7c3aed)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginBottom:8 }}>
          FluxFinance
        </div>
        <p style={{ color:'#94a3b8', marginBottom:32, fontSize:14 }}>Sign in to your account</p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:12, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:6 }}>Email</label>
            <input className="input-dark" type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({...form, email:e.target.value})} required />
          </div>
          <div style={{ marginBottom:24 }}>
            <label style={{ fontSize:12, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:6 }}>Password</label>
            <input className="input-dark" type="password" placeholder="••••••••"
              value={form.password} onChange={e => setForm({...form, password:e.target.value})} required />
          </div>
          <button className="btn-primary" style={{ width:'100%' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:24, fontSize:14, color:'#94a3b8' }}>
          No account? <Link to="/register" style={{ color:'#00d4ff', textDecoration:'none' }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
