import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const CATS = {
  Food:'🍔', Transport:'🚗', Shopping:'🛍️', Entertainment:'🎬',
  Health:'💊', Utilities:'💡', Education:'📚', Travel:'✈️',
  Investment:'📈', Other:'📦'
};
const CAT_COLORS = {
  Food:'#f97316', Transport:'#3b82f6', Shopping:'#ec4899', Entertainment:'#8b5cf6',
  Health:'#10b981', Utilities:'#f59e0b', Education:'#06b6d4', Travel:'#a78bfa',
  Investment:'#34d399', Other:'#94a3b8'
};

const fmt = n => new Intl.NumberFormat('en-IN', { maximumFractionDigits:0 }).format(n || 0);

export default function Dashboard() {
  const { user } = useAuth();
  const [summary,  setSummary]  = useState(null);
  const [recent,   setRecent]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const now = new Date();

  useEffect(() => {
    const load = async () => {
      try {
        const [s, e] = await Promise.all([
          axios.get(`/api/expenses/analytics/summary?month=${now.getMonth()+1}&year=${now.getFullYear()}`),
          axios.get(`/api/expenses?month=${now.getMonth()+1}&year=${now.getFullYear()}&limit=6`)
        ]);
        setSummary(s.data);
        setRecent(e.data.expenses);
      } catch { toast.error('Failed to load data'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const totalExpense = summary?.totals?.find(t => t._id === 'expense')?.total || 0;
  const totalIncome  = summary?.totals?.find(t => t._id === 'income')?.total  || 0;
  const topCat       = summary?.byCategory?.[0];

  const h = now.getHours();
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh' }}><div className="spinner"/></div>;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:800, marginBottom:4 }}>
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color:'#94a3b8', fontSize:14 }}>{format(now, 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:28 }}>
        {[
          { label:'Total Spent',    value:'₹'+fmt(totalExpense), sub:'This month',       color:'#00d4ff', icon:'💳' },
          { label:'Total Income',   value:'₹'+fmt(totalIncome),  sub:'This month',       color:'#10b981', icon:'💰' },
          { label:'Net Balance',    value:'₹'+fmt(totalIncome - totalExpense), sub:'Income − Expenses', color: totalIncome-totalExpense >= 0 ? '#10b981':'#ef4444', icon:'⚖️' },
          { label:'Top Category',   value: topCat ? (CATS[topCat._id]||'📦')+' '+topCat._id : '—', sub: topCat ? '₹'+fmt(topCat.total) : 'No data', color:'#f59e0b', icon:'🏆' },
        ].map(({ label, value, sub, color, icon }) => (
          <div key={label} className="glass-card" style={{ padding:22, position:'relative', overflow:'hidden' }}>
            <div style={{ fontSize:22, position:'absolute', top:18, right:18, opacity:0.4 }}>{icon}</div>
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={{ color, fontSize:22 }}>{value}</div>
            <div style={{ fontSize:12, color:'#94a3b8' }}>{sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Category breakdown */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{ background:'#10b981' }}/> Category Breakdown</div>
          {summary?.byCategory?.length ? summary.byCategory.slice(0,6).map(({ _id, total }) => {
            const pct = totalExpense ? Math.round(total/totalExpense*100) : 0;
            const col = CAT_COLORS[_id] || '#94a3b8';
            return (
              <div key={_id} style={{ marginBottom:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontSize:13 }}>{CATS[_id]||'📦'} {_id}</span>
                  <span style={{ fontSize:13, fontWeight:600, color:col }}>₹{fmt(total)}</span>
                </div>
                <div style={{ height:5, background:'rgba(255,255,255,0.06)', borderRadius:3, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:pct+'%', background:col, borderRadius:3, transition:'width 0.6s' }}/>
                </div>
              </div>
            );
          }) : <p style={{ color:'#475569', fontSize:13 }}>No expenses yet this month.</p>}
        </div>

        {/* Recent transactions */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{ background:'#f59e0b' }}/> Recent Transactions</div>
          {recent.length ? recent.map(e => (
            <div key={e._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0',
              borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ width:36, height:36, borderRadius:10, flexShrink:0,
                background:(CAT_COLORS[e.category]||'#94a3b8')+'20',
                color:CAT_COLORS[e.category]||'#94a3b8',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>
                {CATS[e.category]||'📦'}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.title}</div>
                <div style={{ fontSize:11, color:'#94a3b8' }}>{e.category} · {format(new Date(e.date),'MMM d')}</div>
              </div>
              <div style={{ fontWeight:600, fontSize:14, color: e.type==='income' ? '#10b981':'#ef4444', flexShrink:0 }}>
                {e.type==='income' ? '+' : '-'}₹{fmt(e.amount)}
              </div>
            </div>
          )) : <p style={{ color:'#475569', fontSize:13 }}>No transactions yet.</p>}
        </div>
      </div>
    </div>
  );
}
