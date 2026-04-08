import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const CAT_COLORS = {
  Food:'#f97316', Transport:'#3b82f6', Shopping:'#ec4899', Entertainment:'#8b5cf6',
  Health:'#10b981', Utilities:'#f59e0b', Education:'#06b6d4', Travel:'#a78bfa',
  Investment:'#34d399', Other:'#94a3b8'
};
const PALETTE = ['#00d4ff','#7c3aed','#10b981','#f59e0b','#ef4444','#ec4899','#3b82f6','#f97316'];
const fmt = n => new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n||0);

const TipStyle = {
  background:'rgba(10,22,40,0.95)', border:'1px solid rgba(255,255,255,0.1)',
  borderRadius:10, color:'#e2e8f0', fontSize:12, padding:'8px 12px'
};

export default function Analytics() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth()+1);
  const [year,  setYear]  = useState(now.getFullYear());

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data: d } = await axios.get(`/api/expenses/analytics/summary?month=${month}&year=${year}`);
        setData(d);
      } catch { toast.error('Failed to load analytics'); }
      finally { setLoading(false); }
    };
    load();
  }, [month, year]);

  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh' }}><div className="spinner"/></div>;

  // Prepare chart data
  const pieData = data?.byCategory?.map(c => ({ name:c._id, value:c.total })) || [];

  const dailyData = Array.from({length:31},(_,i)=>{
    const d = data?.dailyTrend?.find(x => x._id === i+1);
    return { day: i+1, amount: d?.total || 0 };
  }).filter(d => d.amount > 0 || d.day <= new Date(year,month,0).getDate());

  const monthlyData = data?.monthly?.map(m => ({
    name: MONTHS[m._id.month-1],
    amount: m.total
  })) || [];

  const paymentData = data?.byPayment?.map(p => ({ name:p._id, value:p.total })) || [];

  const radarData = data?.byCategory?.slice(0,7).map(c => ({
    subject: c._id, amount: c.total, fullMark: data.byCategory[0]?.total || 1
  })) || [];

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:24, fontWeight:800 }}>Analytics</h1>
        <div style={{ display:'flex', gap:10 }}>
          <select className="input-dark" style={{ width:'auto' }} value={month} onChange={e => setMonth(e.target.value)}>
            {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
          <select className="input-dark" style={{ width:'auto' }} value={year} onChange={e => setYear(e.target.value)}>
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        {/* Area chart – daily trend */}
        <div className="glass-card" style={{ padding:24, gridColumn:'1/-1' }}>
          <div className="section-title"><div className="dot"/>Daily Spending Trend</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={dailyData} margin={{top:5,right:10,left:0,bottom:5}}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
              <XAxis dataKey="day" tick={{fill:'#94a3b8',fontSize:11}} tickLine={false} axisLine={false} label={{value:'Day',position:'insideBottom',offset:-2,fill:'#94a3b8',fontSize:11}}/>
              <YAxis tick={{fill:'#94a3b8',fontSize:11}} tickLine={false} axisLine={false} tickFormatter={v=>'₹'+fmt(v)}/>
              <Tooltip contentStyle={TipStyle} formatter={v=>['₹'+fmt(v),'Amount']}/>
              <Area type="monotone" dataKey="amount" stroke="#00d4ff" strokeWidth={2} fill="url(#areaGrad)" dot={{fill:'#00d4ff',r:3}}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart – categories */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{background:'#f59e0b'}}/>Category Distribution</div>
          {pieData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={95}
                  paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={CAT_COLORS[entry.name] || PALETTE[i % PALETTE.length]}/>
                  ))}
                </Pie>
                <Tooltip contentStyle={TipStyle} formatter={v=>['₹'+fmt(v),'Spent']}/>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:11,color:'#94a3b8'}}/>
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{color:'#475569',fontSize:13,paddingTop:20}}>No data for this period.</p>}
        </div>

        {/* Bar chart – monthly comparison */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{background:'#7c3aed'}}/>Monthly Comparison</div>
          {monthlyData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyData} margin={{top:5,right:10,left:0,bottom:5}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                <XAxis dataKey="name" tick={{fill:'#94a3b8',fontSize:11}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fill:'#94a3b8',fontSize:11}} tickLine={false} axisLine={false} tickFormatter={v=>'₹'+fmt(v)}/>
                <Tooltip contentStyle={TipStyle} formatter={v=>['₹'+fmt(v),'Spent']}/>
                <Bar dataKey="amount" radius={[6,6,0,0]}>
                  {monthlyData.map((_,i) => <Cell key={i} fill={PALETTE[i%PALETTE.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{color:'#475569',fontSize:13,paddingTop:20}}>Not enough data.</p>}
        </div>

        {/* Radar chart */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{background:'#10b981'}}/>Spending Radar</div>
          {radarData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart cx="50%" cy="50%" outerRadius={85} data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)"/>
                <PolarAngleAxis dataKey="subject" tick={{fill:'#94a3b8',fontSize:10}}/>
                <Radar name="Spent" dataKey="amount" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.15} strokeWidth={2}/>
                <Tooltip contentStyle={TipStyle} formatter={v=>['₹'+fmt(v),'Spent']}/>
              </RadarChart>
            </ResponsiveContainer>
          ) : <p style={{color:'#475569',fontSize:13,paddingTop:20}}>No data.</p>}
        </div>

        {/* Line chart – payment modes */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{background:'#ec4899'}}/>Payment Mode Split</div>
          {paymentData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={paymentData} layout="vertical" margin={{top:5,right:20,left:20,bottom:5}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false}/>
                <XAxis type="number" tick={{fill:'#94a3b8',fontSize:11}} tickLine={false} axisLine={false} tickFormatter={v=>'₹'+fmt(v)}/>
                <YAxis type="category" dataKey="name" tick={{fill:'#94a3b8',fontSize:11}} tickLine={false} axisLine={false} width={80}/>
                <Tooltip contentStyle={TipStyle} formatter={v=>['₹'+fmt(v),'Amount']}/>
                <Bar dataKey="value" radius={[0,6,6,0]}>
                  {paymentData.map((_,i) => <Cell key={i} fill={PALETTE[i%PALETTE.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{color:'#475569',fontSize:13,paddingTop:20}}>No payment data.</p>}
        </div>

        {/* Category bar chart */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{background:'#f97316'}}/>Top Categories (Bar)</div>
          {pieData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={pieData.slice(0,7)} margin={{top:5,right:10,left:0,bottom:30}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                <XAxis dataKey="name" tick={{fill:'#94a3b8',fontSize:10}} tickLine={false} axisLine={false} angle={-25} textAnchor="end"/>
                <YAxis tick={{fill:'#94a3b8',fontSize:11}} tickLine={false} axisLine={false} tickFormatter={v=>'₹'+fmt(v)}/>
                <Tooltip contentStyle={TipStyle} formatter={v=>['₹'+fmt(v),'Spent']}/>
                <Bar dataKey="value" radius={[6,6,0,0]}>
                  {pieData.slice(0,7).map((e,i) => <Cell key={i} fill={CAT_COLORS[e.name]||PALETTE[i%PALETTE.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{color:'#475569',fontSize:13,paddingTop:20}}>No data.</p>}
        </div>
      </div>
    </div>
  );
}
