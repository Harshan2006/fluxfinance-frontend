import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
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
        <p style={{ color:'#94a3b8', marginBottom:32, fontSize:14 }}>Create your free account</p>

        <form onSubmit={handleSubmit}>
          {[
            { key:'name',     label:'Full Name',  type:'text',     ph:'John Doe'         },
            { key:'email',    label:'Email',       type:'email',    ph:'you@example.com'  },
            { key:'password', label:'Password',    type:'password', ph:'Min 6 characters' },
          ].map(({ key, label, type, ph }) => (
            <div key={key} style={{ marginBottom:16 }}>
              <label style={{ fontSize:12, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:6 }}>{label}</label>
              <input className="input-dark" type={type} placeholder={ph}
                value={form[key]} onChange={e => setForm({...form, [key]:e.target.value})} required />
            </div>
          ))}
          <div style={{ marginBottom:24 }} />
          <button className="btn-primary" style={{ width:'100%' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:24, fontSize:14, color:'#94a3b8' }}>
          Have an account? <Link to="/login" style={{ color:'#00d4ff', textDecoration:'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
