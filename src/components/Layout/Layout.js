import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/',          icon: '⬡', label: 'Dashboard'  },
  { to: '/expenses',  icon: '💳', label: 'Expenses'   },
  { to: '/analytics', icon: '📊', label: 'Analytics'  },
  { to: '/budgets',   icon: '🎯', label: 'Budgets'    },
  { to: '/ai',        icon: '✨', label: 'AI Advisor' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || 'FF';

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside style={{
        position:'fixed', top:0, left:0, height:'100vh',
        width:'var(--sidebar-w)', background:'rgba(5,10,20,0.95)',
        borderRight:'1px solid rgba(255,255,255,0.06)',
        backdropFilter:'blur(20px)', display:'flex',
        flexDirection:'column', padding:'24px 16px', zIndex:100,
        transition:'transform 0.3s',
        transform: open ? 'translateX(0)' : undefined
      }}>
        {/* Logo */}
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:22, fontWeight:800,
          background:'linear-gradient(135deg,#00d4ff,#7c3aed)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
          marginBottom:40, paddingLeft:8 }}>
          Flux<span style={{fontWeight:400,opacity:0.6}}>Finance</span>
        </div>

        {/* Nav */}
        <nav style={{flex:1}}>
          {NAV.map(({to, icon, label}) => (
            <NavLink key={to} to={to} end={to==='/'} style={({isActive}) => ({
              display:'flex', alignItems:'center', gap:12,
              padding:'11px 14px', borderRadius:12, marginBottom:4,
              textDecoration:'none', fontSize:14, fontWeight:500,
              transition:'all 0.2s',
              background: isActive ? 'rgba(0,212,255,0.1)' : 'transparent',
              color: isActive ? '#00d4ff' : '#94a3b8',
              border: isActive ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent'
            })}>
              <span style={{fontSize:16}}>{icon}</span>{label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:16 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 6px' }}>
            <div style={{ width:36, height:36, borderRadius:'50%',
              background:'linear-gradient(135deg,#00d4ff,#7c3aed)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontWeight:700, fontSize:13, color:'#fff', flexShrink:0 }}>
              {initials}
            </div>
            <div style={{flex:1, minWidth:0}}>
              <div style={{fontSize:13, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{user?.name}</div>
              <div style={{fontSize:11, color:'#94a3b8', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{user?.email}</div>
            </div>
            <button onClick={handleLogout} style={{
              background:'none', border:'none', color:'#475569',
              cursor:'pointer', fontSize:16, padding:'4px',
              borderRadius:6, transition:'color 0.2s'
            }} title="Logout">↩</button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
