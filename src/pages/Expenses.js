import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const CATS = ['Food','Transport','Shopping','Entertainment','Health','Utilities','Education','Travel','Investment','Other'];
const CAT_ICONS = { Food:'🍔', Transport:'🚗', Shopping:'🛍️', Entertainment:'🎬', Health:'💊', Utilities:'💡', Education:'📚', Travel:'✈️', Investment:'📈', Other:'📦' };
const CAT_COLORS = { Food:'#f97316', Transport:'#3b82f6', Shopping:'#ec4899', Entertainment:'#8b5cf6', Health:'#10b981', Utilities:'#f59e0b', Education:'#06b6d4', Travel:'#a78bfa', Investment:'#34d399', Other:'#94a3b8' };
const MODES = ['UPI','Cash','Card','NetBanking','Other'];
const fmt = n => new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n||0);

const EMPTY = { title:'', amount:'', category:'Food', type:'expense', paymentMode:'UPI', note:'', date: new Date().toISOString().split('T')[0] };

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [page,     setPage]     = useState(1);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [filter,   setFilter]   = useState({ category:'', type:'', month: new Date().getMonth()+1, year: new Date().getFullYear() });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ ...filter, page, limit:10 });
      const { data } = await axios.get(`/api/expenses?${q}`);
      setExpenses(data.expenses);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error('Failed to load expenses'); }
    finally { setLoading(false); }
  }, [filter, page]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm(EMPTY); setEditing(null); setShowForm(true); };
  const openEdit = (e) => {
    setForm({ ...e, date: new Date(e.date).toISOString().split('T')[0] });
    setEditing(e._id); setShowForm(true);
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!form.title || !form.amount) { toast.error('Title and amount required'); return; }
    try {
      if (editing) {
        await axios.put(`/api/expenses/${editing}`, form);
        toast.success('Updated!');
      } else {
        await axios.post('/api/expenses', form);
        toast.success('Expense added!');
      }
      setShowForm(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try { await axios.delete(`/api/expenses/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
        <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:24, fontWeight:800 }}>Expenses</h1>
        <button className="btn-primary" onClick={openAdd}>+ Add Transaction</button>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding:16, marginBottom:20, display:'flex', flexWrap:'wrap', gap:10 }}>
        {[
          { key:'type', opts:['','expense','income'], labels:['All Types','Expense','Income'] },
          { key:'category', opts:['', ...CATS], labels:['All Categories', ...CATS] },
        ].map(({ key, opts, labels }) => (
          <select key={key} className="input-dark" style={{ width:'auto', flex:'1 1 140px' }}
            value={filter[key]} onChange={e => { setFilter(f => ({...f,[key]:e.target.value})); setPage(1); }}>
            {opts.map((o,i) => <option key={o} value={o}>{labels[i]}</option>)}
          </select>
        ))}
        <select className="input-dark" style={{ width:'auto', flex:'1 1 120px' }}
          value={filter.month} onChange={e => { setFilter(f => ({...f,month:e.target.value})); setPage(1); }}>
          {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i) =>
            <option key={i} value={i+1}>{m}</option>)}
        </select>
        <select className="input-dark" style={{ width:'auto', flex:'1 1 100px' }}
          value={filter.year} onChange={e => { setFilter(f => ({...f,year:e.target.value})); setPage(1); }}>
          {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* List */}
      <div className="glass-card" style={{ padding:20 }}>
        <div style={{ fontSize:13, color:'#94a3b8', marginBottom:16 }}>{total} transactions found</div>
        {loading ? <div style={{ textAlign:'center', padding:40 }}><div className="spinner"/></div>
        : expenses.length === 0 ? <div style={{ textAlign:'center', padding:40, color:'#475569' }}>No transactions found. Add one!</div>
        : expenses.map(e => {
          const col = CAT_COLORS[e.category] || '#94a3b8';
          return (
            <div key={e._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 8px',
              borderBottom:'1px solid rgba(255,255,255,0.04)', borderRadius:8, transition:'background 0.2s' }}
              onMouseEnter={ev => ev.currentTarget.style.background='rgba(255,255,255,0.02)'}
              onMouseLeave={ev => ev.currentTarget.style.background='transparent'}>
              <div style={{ width:40, height:40, borderRadius:10, background:col+'20', color:col,
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, flexShrink:0 }}>
                {CAT_ICONS[e.category]||'📦'}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:14, fontWeight:500 }}>{e.title}</div>
                <div style={{ fontSize:11, color:'#94a3b8' }}>{e.category} · {e.paymentMode} · {format(new Date(e.date),'MMM d, yyyy')}</div>
                {e.note && <div style={{ fontSize:11, color:'#475569', marginTop:2 }}>{e.note}</div>}
              </div>
              <div style={{ textAlign:'right', flexShrink:0 }}>
                <div style={{ fontWeight:700, fontSize:15, color: e.type==='income'?'#10b981':'#ef4444' }}>
                  {e.type==='income'?'+':'-'}₹{fmt(e.amount)}
                </div>
                <div style={{ display:'flex', gap:6, marginTop:4, justifyContent:'flex-end' }}>
                  <button onClick={() => openEdit(e)} style={{ background:'rgba(0,212,255,0.1)', border:'none', borderRadius:6,
                    color:'#00d4ff', cursor:'pointer', fontSize:11, padding:'3px 8px' }}>Edit</button>
                  <button onClick={() => handleDelete(e._id)} style={{ background:'rgba(239,68,68,0.1)', border:'none', borderRadius:6,
                    color:'#ef4444', cursor:'pointer', fontSize:11, padding:'3px 8px' }}>Del</button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display:'flex', justifyContent:'center', gap:8, marginTop:20 }}>
            {Array.from({length:pages},(_,i)=>i+1).map(p => (
              <button key={p} onClick={() => setPage(p)} style={{
                padding:'6px 12px', borderRadius:8, border:'1px solid rgba(255,255,255,0.08)',
                background: p===page ? 'rgba(0,212,255,0.15)':'transparent',
                color: p===page ? '#00d4ff':'#94a3b8', cursor:'pointer', fontSize:13
              }}>{p}</button>
            ))}
          </div>
        )}
      </div>

      {/* Modal form */}
      {showForm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)',
          display:'flex', alignItems:'center', justifyContent:'center', zIndex:200, padding:20 }}>
          <div className="glass-card" style={{ width:'100%', maxWidth:480, padding:32 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:18, fontWeight:700 }}>
                {editing ? 'Edit Transaction' : 'New Transaction'}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background:'none', border:'none', color:'#94a3b8', cursor:'pointer', fontSize:20 }}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Title *</label>
                  <input className="input-dark" placeholder="e.g. Swiggy order" value={form.title}
                    onChange={e => setForm(f=>({...f,title:e.target.value}))} required />
                </div>
                <div>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Amount (₹) *</label>
                  <input className="input-dark" type="number" placeholder="0.00" min="0" step="0.01"
                    value={form.amount} onChange={e => setForm(f=>({...f,amount:e.target.value}))} required />
                </div>
                <div>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Type</label>
                  <select className="input-dark" value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value}))}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Category</label>
                  <select className="input-dark" value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))}>
                    {CATS.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Payment Mode</label>
                  <select className="input-dark" value={form.paymentMode} onChange={e => setForm(f=>({...f,paymentMode:e.target.value}))}>
                    {MODES.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Date</label>
                  <input className="input-dark" type="date" value={form.date}
                    onChange={e => setForm(f=>({...f,date:e.target.value}))} />
                </div>
                <div style={{ gridColumn:'1/-1' }}>
                  <label style={{ fontSize:11, color:'#94a3b8', textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:5 }}>Note (optional)</label>
                  <input className="input-dark" placeholder="Add a note..." value={form.note}
                    onChange={e => setForm(f=>({...f,note:e.target.value}))} />
                </div>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:8 }}>
                <button type="button" className="btn-ghost" style={{ flex:1 }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex:2 }}>
                  {editing ? 'Save Changes' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
