import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CATS = ['Food','Transport','Shopping','Entertainment','Health','Utilities','Education','Travel','Investment','Other'];
const CAT_ICONS = { Food:'🍔', Transport:'🚗', Shopping:'🛍️', Entertainment:'🎬', Health:'💊', Utilities:'💡', Education:'📚', Travel:'✈️', Investment:'📈', Other:'📦' };
const CAT_COLORS = { Food:'#f97316', Transport:'#3b82f6', Shopping:'#ec4899', Entertainment:'#8b5cf6', Health:'#10b981', Utilities:'#f59e0b', Education:'#06b6d4', Travel:'#a78bfa', Investment:'#34d399', Other:'#94a3b8' };
const fmt = n => new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n||0);
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Budgets() {
  const now = new Date();
  const [budgets,  setBudgets]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ category:'Food', limit:'', month: now.getMonth()+1, year: now.getFullYear() });
  const [month,    setMonth]    = useState(now.getMonth()+1);
  const [year,     setYear]     = useState(now.getFullYear());

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/budgets?month=${month}&year=${year}`);
      setBudgets(data);
    } catch { toast.error('Failed to load budgets'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [month, year]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.limit || form.limit <= 0) { toast.error('Enter a valid limit'); return; }
    try {
      await axios.post('/api/budgets', { ...form, month, year });
      toast.success('Budget saved!'); setShowForm(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    try { await axios.delete(`/api/budgets/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const totalBudget = budgets.reduce((s,b) => s + b.limit, 0);
  const totalSpent  = budgets.reduce((s,b) => s + b.spent, 0);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:24, fontWeight:800 }}>Budgets</h1>
        <div style={{ display:'flex', gap:10 }}>
          <select className="input-dark" style={{ width:'auto' }} value={month} onChange={e => setMonth(e.target.value)}>
            {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
          <select className="input-dark" style={{ width:'auto' }} value={year} onChange={e => setYear(e.target.value)}>
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button className="btn-primary" onClick={() => setShowForm(true)}>+ Set Budget</button>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Budget',   value:'₹'+fmt(totalBudget), color:'#00d4ff' },
          { label:'Total Spent',    value:'₹'+fmt(totalSpent),  color:'#ef4444' },
          { label:'Remaining',      value:'₹'+fmt(totalBudget-totalSpent), color: totalBudget-totalSpent>=0?'#10b981':'#ef4444' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card" style={{ padding:20 }}>
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={{ color, fontSize:22 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Budget cards */}
      {loading ? <div style={{textAlign:'center',padding:40}}><div className="spinner"/></div>
      : budgets.length === 0 ? (
        <div className="glass-card" style={{ padding:40, textAlign:'center' }}>
          <div style={{ fontSize:40, marginBottom:12 }}>🎯</div>
          <p style={{ color:'#94a3b8' }}>No budgets set for this month. Add one!</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
          {budgets.map(b => {
            const col = CAT_COLORS[b.category] || '#94a3b8';
            const pct = Math.min(100, b.percentage || 0);
            const status = pct >= 90 ? 'danger' : pct >= 70 ? 'warning' : 'success';
            const statusColors = { success:'#10b981', warning:'#f59e0b', danger:'#ef4444' };
            return (
              <div key={b._id} className="glass-card" style={{ padding:22 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:38, height:38, borderRadius:10, background:col+'20', color:col,
                      display:'flex', alignItems:'center', justifyContent:'center', fontSize:17 }}>
                      {CAT_ICONS[b.category]||'📦'}
                    </div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:14 }}>{b.category}</div>
                      <div style={{ fontSize:11, color:'#94a3b8' }}>
                        <span className={`badge badge-${status}`}>{pct}% used</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(b._id)} style={{ background:'none', border:'none',
                    color:'#475569', cursor:'pointer', fontSize:15, borderRadius:6, padding:'2px 6px',
                    transition:'color 0.2s' }} onMouseEnter={e=>e.target.style.color='#ef4444'}
                    onMouseLeave={e=>e.target.style.color='#475569'}>✕</button>
                </div>

                <div style={{ height:8, background:'rgba(255,255,255,0.06)', borderRadius:4, overflow:'hidden', marginBottom:10 }}>
                  <div style={{ height:'100%', width:pct+'%', background: statusColors[status],
                    borderRadius:4, transition:'width 0.6s cubic-bezier(.34,1.56,.64,1)' }}/>
                </div>

                <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'#94a3b8' }}>
                  <span>Spent: <strong style={{color:statusColors[status]}}>₹{fmt(b.spent)}</strong></span>
                  <span>Limit: <strong style={{color:'#e2e8f0'}}>₹{fmt(b.limit)}</strong></span>
                </div>
                <div style={{ marginTop:6, fontSize:12, color: b.remaining>=0?'#10b981':'#ef4444', fontWeight:500 }}>
                  {b.remaining >= 0 ? `₹${fmt(b.remaining)} remaining` : `₹${fmt(Math.abs(b.remaining))} over budget!`}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)',
          display:'flex', alignItems:'center', justifyContent:'center', zIndex:200, padding:20 }}>
          <div className="glass-card" style={{ width:'100%', maxWidth:400, padding:32 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:18, fontWeight:700 }}>Set Budget</h2>
              <button onClick={() => setShowForm(false)} style={{ background:'none', border:'none', color:'#94a3b8', cursor:'pointer', fontSize:20 }}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              {[
                { label:'Category', key:'category', type:'select', opts: CATS.map(c=>({v:c,l:`${CAT_ICONS[c]} ${c}`})) },
              ].map(({ label, key, type, opts }) => (
                <div key={key} style={{ marginBottom:14 }}>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>{label}</label>
                  <select className="input-dark" value={form[key]} onChange={e => setForm(f=>({...f,[key]:e.target.value}))}>
                    {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                  </select>
                </div>
              ))}
              <div style={{ marginBottom:20 }}>
                <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Monthly Limit (₹)</label>
                <input className="input-dark" type="number" placeholder="e.g. 5000" min="1"
                  value={form.limit} onChange={e => setForm(f=>({...f,limit:e.target.value}))} required />
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button type="button" className="btn-ghost" style={{ flex:1 }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex:2 }}>Save Budget</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
