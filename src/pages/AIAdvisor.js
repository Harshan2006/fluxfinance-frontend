import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AIAdvisor() {
  const now = new Date();
  const [analysis,  setAnalysis]  = useState('');
  const [analysing, setAnalysing] = useState(false);
  const [month, setMonth] = useState(now.getMonth()+1);
  const [year,  setYear]  = useState(now.getFullYear());
  const [messages, setMessages] = useState([
    { role:'assistant', content:"Hi! I'm your FluxFinance AI. I can analyse your spending, suggest savings, or answer any money question. How can I help? 💸" }
  ]);
  const [input,    setInput]    = useState('');
  const [chatting, setChatting] = useState(false);
  const bottomRef = useRef(null);
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const runAnalysis = async () => {
    setAnalysing(true); setAnalysis('');
    try {
      const { data } = await axios.post('/api/ai/analyse', { month, year });
      setAnalysis(data.analysis);
    } catch (err) {
      toast.error('Analysis failed: ' + (err.response?.data?.message || err.message));
    } finally { setAnalysing(false); }
  };

  const sendChat = async (e) => {
    e?.preventDefault();
    if (!input.trim() || chatting) return;
    const userMsg = { role:'user', content: input.trim() };
    const history = messages.map(m => ({ role:m.role, content:m.content }));
    setMessages(prev => [...prev, userMsg]);
    setInput(''); setChatting(true);
    try {
      const { data } = await axios.post('/api/ai/chat', { message: userMsg.content, history });
      setMessages(prev => [...prev, { role:'assistant', content: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role:'assistant', content:'Sorry, I had a connection issue. Try again!' }]);
    } finally { setChatting(false); }
  };

  const QUICK = ['How can I save more this month?','What is the 50/30/20 budget rule?','Is my food spending too high?','Tips to build an emergency fund'];

  return (
    <div>
      <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:24, fontWeight:800, marginBottom:24 }}>AI Financial Advisor ✨</h1>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Analysis panel */}
        <div className="glass-card" style={{ padding:24 }}>
          <div className="section-title"><div className="dot" style={{background:'#7c3aed'}}/>Monthly Analysis</div>
          <div style={{ display:'flex', gap:10, marginBottom:16 }}>
            <select className="input-dark" style={{ flex:1 }} value={month} onChange={e => setMonth(e.target.value)}>
              {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
            </select>
            <select className="input-dark" style={{ flex:1 }} value={year} onChange={e => setYear(e.target.value)}>
              {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <button className="btn-primary" onClick={runAnalysis} disabled={analysing}
            style={{ width:'100%', marginBottom:16 }}>
            {analysing ? '⏳ Analysing your data...' : '✨ Analyse My Spending'}
          </button>
          <div style={{ minHeight:200, background:'rgba(124,58,237,0.05)', border:'1px solid rgba(124,58,237,0.15)',
            borderRadius:12, padding:16, fontSize:13, lineHeight:1.8, color:'#e2e8f0', whiteSpace:'pre-wrap',
            maxHeight:420, overflowY:'auto' }}>
            {analysing
              ? <div style={{display:'flex',alignItems:'center',gap:8,color:'#94a3b8'}}><div className="spinner" style={{width:20,height:20,borderWidth:2}}/>Crunching your numbers...</div>
              : analysis || <span style={{color:'#475569'}}>Select month & year, then click Analyse to get a full AI-powered breakdown of your spending habits and personalized tips. 🚀</span>}
          </div>
        </div>

        {/* Chat panel */}
        <div className="glass-card" style={{ padding:24, display:'flex', flexDirection:'column' }}>
          <div className="section-title"><div className="dot" style={{background:'#00d4ff'}}/>Chat with AI</div>

          {/* Quick prompts */}
          <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:14 }}>
            {QUICK.map(q => (
              <button key={q} onClick={() => { setInput(q); }}
                style={{ fontSize:11, padding:'5px 10px', borderRadius:20, border:'1px solid rgba(0,212,255,0.2)',
                  background:'rgba(0,212,255,0.05)', color:'#94a3b8', cursor:'pointer', transition:'all 0.2s' }}
                onMouseEnter={e=>{e.target.style.color='#00d4ff';e.target.style.borderColor='rgba(0,212,255,0.4)'}}
                onMouseLeave={e=>{e.target.style.color='#94a3b8';e.target.style.borderColor='rgba(0,212,255,0.2)'}}>
                {q}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', marginBottom:14, maxHeight:340, paddingRight:4 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display:'flex', justifyContent: m.role==='user'?'flex-end':'flex-start', marginBottom:10 }}>
                {m.role === 'assistant' && (
                  <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#00d4ff,#7c3aed)',
                    display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, marginRight:8, flexShrink:0, marginTop:2 }}>✨</div>
                )}
                <div style={{
                  maxWidth:'78%', padding:'10px 14px', borderRadius: m.role==='user'?'16px 16px 4px 16px':'16px 16px 16px 4px',
                  background: m.role==='user'?'linear-gradient(135deg,rgba(0,212,255,0.2),rgba(124,58,237,0.2))':'rgba(255,255,255,0.05)',
                  border: '1px solid ' + (m.role==='user'?'rgba(0,212,255,0.2)':'rgba(255,255,255,0.06)'),
                  fontSize:13, lineHeight:1.6, color:'#e2e8f0', whiteSpace:'pre-wrap'
                }}>{m.content}</div>
              </div>
            ))}
            {chatting && (
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#00d4ff,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13 }}>✨</div>
                <div style={{ padding:'10px 14px', borderRadius:'16px 16px 16px 4px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ display:'inline-flex', gap:4 }}>
                    {[0,1,2].map(d => <span key={d} style={{ width:6,height:6,borderRadius:'50%',background:'#94a3b8',animation:'pulse 1.2s infinite',animationDelay:`${d*0.2}s`,display:'inline-block' }}/>)}
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>

          {/* Input */}
          <div style={{ display:'flex', gap:10 }}>
            <input className="input-dark" placeholder="Ask me anything about your finances..."
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key==='Enter' && sendChat()} style={{ flex:1 }} />
            <button className="btn-primary" onClick={sendChat} disabled={chatting || !input.trim()}
              style={{ padding:'10px 18px', flexShrink:0 }}>→</button>
          </div>
        </div>
      </div>
    </div>
  );
}
