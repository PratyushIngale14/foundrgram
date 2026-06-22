import React, { useState, useEffect, useCallback } from "react";
import { storage } from "./storage.js";
import {
  Briefcase, Trophy, User, Send, Plus, Check, X, ChevronRight, ChevronLeft,
  Clock, FileText, RefreshCw, Layers, ScrollText, Megaphone, ShieldCheck,
  Hammer, Video, Calendar, Package, AlertCircle, ExternalLink, Wallet,
  Sparkles, Github, Inbox, UserPlus, Star, TrendingUp, Building2, Handshake
} from "lucide-react";

const LOGO = "/foundrgram-logo.png";

const C = {
  bg:"#0E1326", panel:"#151B30", panel2:"#1B2340", line:"#2A3357",
  ink:"#EAEDF8", mut:"#8A93B2", faint:"#5A6488",
  violet:"#3A2D7C", violetLt:"#6B57C9", violetDim:"#2A2152",
  gold:"#F5B544", green:"#37D9A0", red:"#FF5C7A", blue:"#5AB0FF", orange:"#FF8C5A",
};
const mono = "ui-monospace,SFMono-Regular,Menlo,monospace";
const SEED = 500000;
const REVENUE_MULT = 1.5; // client revenue = 1.5x budget

const SKILLS = ["Data Science","AI","CS","Cloud/DevOps","Construction","Mechanical","Industrial","Info Systems"];
const SKILL_COLOR = {
  "Data Science":C.blue,"AI":C.violetLt,"CS":C.green,"Cloud/DevOps":"#56C7D6",
  "Construction":C.gold,"Mechanical":C.orange,"Industrial":"#C77DFF","Info Systems":"#7AE0A0",
};
const DECK_TEMPLATE = [
  {title:"The Problem", hint:"What pain does the client have? One sharp sentence."},
  {title:"Our Solution", hint:"What you'll build and exactly how it solves it."},
  {title:"Open-Source Stack", hint:"Every tool you'll use."},
  {title:"Team & Roles", hint:"Who owns what."},
  {title:"3-Day Timeline", hint:"Day 1 / 2 / 3 — what ships when."},
  {title:"The Ask", hint:"Your price and the one reason you're best."},
];
function tierOf(skills){ const n=skills.length; return n<=1?"Solo":n<=2?"Duo":n<=3?"JV":"Mega"; }
const TIER_COLOR = {Solo:C.faint, Duo:C.blue, JV:C.violetLt, Mega:C.gold};

const PROJECT_LIBRARY = [
  // ── CONSTRUCTION-led ──
  {title:"Site Cost & Bid Estimator", field:"Construction", skills:["Construction","Data Science","CS"], budget:260000, brief:"Quote jobs on data, not gut feel. Estimate project cost from inputs and compare material/labour scenarios.",
   guide:{overview:"Estimate construction cost from area, materials and labour; compare scenarios; export a summary.",requirements:["Cost line-item model","Scenario comparison","PDF/Excel export"],steps:["Define a cost model (materials, labour, overhead, contingency) in JSON or sheet.","Build a Streamlit form for inputs; compute totals and ranges.","Add scenario comparison (concrete vs steel) with Plotly.","Export a PDF/Excel summary with reportlab or openpyxl.","Deploy to Streamlit Cloud."],tools:["Python","Streamlit","pandas","openpyxl","reportlab","Plotly"]}},
  {title:"Construction Schedule & Critical-Path Planner", field:"Construction", skills:["Construction","Industrial","CS"], budget:300000, brief:"Stop missing deadlines. Build a Gantt + critical-path tool that flags the tasks that actually move the end date.",
   guide:{overview:"Model tasks/dependencies, compute the critical path, and visualize a Gantt the team can adjust.",requirements:["Task + dependency model","Critical-path computation","Interactive Gantt"],steps:["Model tasks with durations and dependencies.","Implement critical-path method (CPM) with networkx.","Render an interactive Gantt with Plotly.","Highlight slack vs critical tasks.","Deploy."],tools:["Python","networkx","Plotly","Streamlit"]}},
  {title:"Site Safety Inspection App", field:"Construction", skills:["Construction","Info Systems","Cloud/DevOps"], budget:220000, brief:"Replace paper safety checklists. A mobile-friendly inspection tool that logs hazards and tracks fixes to closure.",
   guide:{overview:"A CRUD app for safety inspections with hazard logging, photo notes and status tracking.",requirements:["Inspection checklist model","Hazard logging + status","Deployed app"],steps:["Model inspections, hazards, statuses.","Build FastAPI + SQLite backend.","Build a mobile-friendly React/Streamlit UI.","Add a dashboard of open vs closed hazards.","Deploy with Docker."],tools:["FastAPI","SQLite","React/Streamlit","Docker"]}},
  {title:"Material Quantity Takeoff Tool", field:"Construction", skills:["Construction","Data Science"], budget:180000, brief:"Auto-calculate how much concrete, steel and rebar a design needs from dimensions, with a costed bill of materials.",
   guide:{overview:"Compute material quantities from dimensions and produce a costed bill of materials.",requirements:["Quantity formulas","Costed BOM","Export"],steps:["Encode quantity formulas (volume, area, rebar ratios).","Build input form for dimensions.","Generate a costed BOM table.","Export to Excel.","Deploy."],tools:["Python","pandas","Streamlit","openpyxl"]}},

  // ── MECHANICAL-led ──
  {title:"Predictive Maintenance Monitor", field:"Mechanical", skills:["Mechanical","AI","Cloud/DevOps"], budget:380000, brief:"Kill unplanned downtime. Predict machine faults from sensor data and show health on a live board.",
   guide:{overview:"Predict machine failure from sensor time-series; surface health and alerts live.",requirements:["Sensor time-series","Fault model","Live board"],steps:["Use an open sensor dataset or simulate vibration/temperature.","Feature-engineer (FFT, rolling stats); train XGBoost.","Stream readings (MQTT or CSV replay) into SQLite.","Visualize health + alerts in Grafana/Streamlit.","Containerize."],tools:["Python","scikit-learn/XGBoost","SciPy (FFT)","Mosquitto","Grafana","Docker"]}},
  {title:"HVAC Load Sizing Calculator", field:"Mechanical", skills:["Mechanical","CS"], budget:200000, brief:"Size heating/cooling correctly. Compute building HVAC loads from room data and recommend equipment capacity.",
   guide:{overview:"Compute HVAC loads from room/envelope inputs and recommend capacity.",requirements:["Load model","Equipment recommendation","Clean UI"],steps:["Encode heat-gain/loss equations.","Build inputs for rooms, envelope, climate.","Compute total load and recommend tonnage.","Visualize breakdown.","Deploy."],tools:["Python","Streamlit","pandas","Plotly"]}},
  {title:"Gear & Bearing Selection Assistant", field:"Mechanical", skills:["Mechanical","Data Science"], budget:240000, brief:"Pick the right component fast. Given load, speed and life targets, recommend gears/bearings from a catalog.",
   guide:{overview:"Recommend components from a catalog given load/speed/life requirements.",requirements:["Component catalog","Selection logic","Ranked recommendations"],steps:["Build a component catalog (CSV).","Encode selection formulas (L10 life, ratings).","Filter + rank candidates.","Show trade-offs.","Deploy."],tools:["Python","pandas","Streamlit"]}},
  {title:"Vibration Signal Analyzer", field:"Mechanical", skills:["Mechanical","AI","Data Science"], budget:340000, brief:"Diagnose machine faults from vibration. Upload a signal, get an FFT and an ML-flagged fault type.",
   guide:{overview:"Analyze vibration signals with FFT and classify fault type with ML.",requirements:["FFT pipeline","Fault classifier","Upload + visualize UI"],steps:["Build FFT/spectrogram pipeline.","Label fault types; train a classifier.","Build upload UI showing spectrum + prediction.","Add confidence + explanation.","Deploy."],tools:["Python","SciPy","scikit-learn","Streamlit","Plotly"]}},

  // ── INDUSTRIAL-led ──
  {title:"Energy Optimization Dashboard", field:"Industrial", skills:["Industrial","Mechanical","Cloud/DevOps"], budget:340000, brief:"Cut the energy bill. Schedule machines under constraints to minimize cost and show the savings.",
   guide:{overview:"Optimize machine/energy scheduling under constraints; show baseline vs optimized savings.",requirements:["LP model","What-if dashboard","Deploy"],steps:["Define the optimization (minimize energy cost under demand).","Model as an LP with PuLP/OR-Tools.","Build a dashboard with constraint sliders.","Show baseline vs optimized savings.","Containerize."],tools:["Python","PuLP/OR-Tools","Plotly Dash","Docker"]}},
  {title:"Warehouse Layout Optimizer", field:"Industrial", skills:["Industrial","Data Science","CS"], budget:300000, brief:"Shorten pick paths. Optimize where products sit in a warehouse to cut total travel distance.",
   guide:{overview:"Optimize slotting/layout to minimize picking travel distance.",requirements:["Travel model","Optimizer","Before/after visualization"],steps:["Model the warehouse grid and order history.","Score current pick travel.","Optimize slotting (heuristic or LP).","Visualize before/after paths.","Deploy."],tools:["Python","NumPy","OR-Tools","Plotly","Streamlit"]}},
  {title:"Production Line Throughput Simulator", field:"Industrial", skills:["Industrial","Mechanical","Data Science"], budget:320000, brief:"Find the bottleneck before building. Simulate a production line and test what-if changes to throughput.",
   guide:{overview:"Discrete-event simulation of a line to find bottlenecks and test changes.",requirements:["DES model","Bottleneck detection","What-if controls"],steps:["Model stations, rates, buffers with SimPy.","Run the simulation; measure throughput.","Identify the bottleneck station.","Add sliders for what-if runs.","Deploy."],tools:["Python","SimPy","pandas","Plotly","Streamlit"]}},
  {title:"Supply Chain Demand Forecaster", field:"Industrial", skills:["Industrial","Data Science","AI"], budget:300000, brief:"Order the right amount. Forecast demand from history and recommend reorder points and safety stock.",
   guide:{overview:"Forecast demand and recommend inventory parameters.",requirements:["Forecast model","Reorder/safety-stock logic","Dashboard"],steps:["Clean a demand history dataset.","Forecast with SARIMA/Prophet.","Compute reorder point + safety stock.","Visualize forecast + recommendations.","Deploy."],tools:["Python","statsmodels/Prophet","pandas","Plotly","Streamlit"]}},

  // ── DATA / AI / CS / CLOUD / INFO-SYS-led ──
  {title:"Smart Warehouse Anomaly Detector", field:"Data Science", skills:["Data Science","Cloud/DevOps","Industrial"], budget:320000, brief:"Catch silent inventory glitches. Flag abnormal warehouse activity in real time and alert ops.",
   guide:{overview:"Detect anomalies in throughput/inventory; live dashboard with alerts.",requirements:["Dataset","Anomaly model","Live dashboard + alerts"],steps:["Generate/clean a warehouse dataset.","Train IsolationForest.","Build a Streamlit dashboard of KPIs + flags.","Add a webhook alert on threshold.","Containerize + deploy."],tools:["Python","scikit-learn","Streamlit","Plotly","Docker"]}},
  {title:"AI Customer-Support Agent (RAG)", field:"AI", skills:["AI","CS","Data Science"], budget:360000, brief:"Answer tickets from your own docs. A retrieval chatbot using a free local LLM, with cited sources.",
   guide:{overview:"A RAG chatbot answering from company docs, citing sources, on a free local LLM.",requirements:["Doc ingestion","Vector search","Chat UI with citations"],steps:["Chunk + embed docs with sentence-transformers.","Store vectors in Chroma/FAISS.","Wire Ollama (Llama 3/Mistral) with LangChain.","Build a chat UI that cites sources.","Evaluate + deploy."],tools:["Python","LangChain","Ollama","sentence-transformers","Chroma","Streamlit"]}},
  {title:"Internal Approvals & ERP Tool", field:"Info Systems", skills:["Info Systems","CS","Cloud/DevOps"], budget:300000, brief:"End email-chaos approvals. A lightweight internal tool for requests and approvals with roles and CI.",
   guide:{overview:"A CRUD approval workflow app with auth/roles, shipped with CI.",requirements:["Workflow model","Auth + roles","Deployed with CI"],steps:["Model request → approval → fulfilled.","Build FastAPI + Postgres with JWT auth/roles.","Build a React UI (list, detail, approve).","Add GitHub Actions CI + Docker.","Deploy."],tools:["FastAPI","PostgreSQL","React","Docker","GitHub Actions"]}},
  {title:"Fraud Detection Dashboard", field:"Data Science", skills:["Data Science","AI","Cloud/DevOps"], budget:360000, brief:"Spot suspicious transactions. Score transactions for fraud risk and triage them on a live board.",
   guide:{overview:"Score transactions for fraud and triage on a dashboard.",requirements:["Scoring model","Triage board","Explainability"],steps:["Use an open transactions dataset.","Train a fraud classifier (handle imbalance).","Build a triage dashboard sorted by risk.","Add SHAP explanations.","Deploy."],tools:["Python","scikit-learn","SHAP","Streamlit","Plotly"]}},
  {title:"Multi-Tenant SaaS Starter + CI/CD", field:"Cloud/DevOps", skills:["Cloud/DevOps","CS","Info Systems"], budget:320000, brief:"Ship infra others build on. A deployable multi-tenant app skeleton with auth, Docker and a CI/CD pipeline.",
   guide:{overview:"A production-style app skeleton with multi-tenant auth and full CI/CD.",requirements:["Multi-tenant auth","Containerized","CI/CD pipeline"],steps:["Scaffold FastAPI/Next.js with tenant isolation.","Add auth + roles.","Dockerize services.","Set up GitHub Actions deploy.","Deploy to Render/Vercel."],tools:["FastAPI/Next.js","Docker","GitHub Actions","PostgreSQL","Vercel/Render"]}},
  {title:"Local Business Sentiment Tracker", field:"Data Science", skills:["Data Science","AI","CS"], budget:280000, brief:"Know what customers feel. Pull reviews, run sentiment + topic analysis, and trend it over time.",
   guide:{overview:"Analyze review sentiment and topics; trend over time.",requirements:["Review ingestion","Sentiment + topics","Trend dashboard"],steps:["Collect a reviews dataset.","Run sentiment (transformers) + topic modeling.","Trend sentiment over time.","Build a dashboard.","Deploy."],tools:["Python","transformers","BERTopic","Plotly","Streamlit"]}},
  {title:"Inventory Forecast API + Frontend", field:"CS", skills:["CS","Data Science","Cloud/DevOps"], budget:300000, brief:"Productize a forecast. A clean REST API serving demand forecasts plus a dashboard that consumes it.",
   guide:{overview:"A forecast model served via REST API with a consuming frontend.",requirements:["Forecast API","Frontend","Deployed"],steps:["Train a forecast model.","Serve it via FastAPI.","Build a React dashboard calling the API.","Containerize.","Deploy API + frontend."],tools:["FastAPI","React","Docker","scikit-learn","Vercel/Render"]}},
  {title:"IoT Sensor Data Platform", field:"Cloud/DevOps", skills:["Cloud/DevOps","Mechanical","Data Science"], budget:340000, brief:"Stream the factory floor. Ingest sensor data, store time-series, and visualize it on a real-time board.",
   guide:{overview:"Ingest + store + visualize streaming sensor data in real time.",requirements:["Ingestion pipeline","Time-series store","Live board"],steps:["Simulate sensor streams (MQTT).","Ingest into InfluxDB/TimescaleDB.","Build a real-time Grafana board.","Add threshold alerts.","Containerize the stack."],tools:["MQTT","InfluxDB/Timescale","Grafana","Docker"]}},
];

/* ── storage ── */
const K = {players:"fg3_players",projects:"fg3_projects",pitches:"fg3_pitches",feed:"fg3_feed",me:"fg3_me",meetings:"fg3_meetings",pool:"fg3_pool"};
const uid = (p="id")=>p+"_"+Math.random().toString(36).slice(2,9);
async function sGet(key,def,shared=true){try{const r=await storage.get(key,shared);return r?.value!=null?JSON.parse(r.value):def;}catch{return def;}}
async function sSet(key,val,shared=true){try{await storage.set(key,JSON.stringify(val),shared);return true;}catch{return false;}}

const fmt = (n)=>"$"+(Math.round(n)||0).toLocaleString("en-US");
function equalShares(n){const b=Math.floor(100/n);const a=Array(n).fill(b);let r=100-b*n;for(let i=0;r>0;i++,r--)a[i]++;return a;}
function splitPayout(p,pcts){const raw=pcts.map(x=>Math.floor(p*x/100));let rem=p-raw.reduce((a,b)=>a+b,0);const o=pcts.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]).map(z=>z[1]);for(let k=0;rem>0;k++,rem--)raw[o[k%raw.length]]++;return raw;}
function genMeetLink(){const a="abcdefghijklmnopqrstuvwxyz";const s=(n)=>Array.from({length:n},()=>a[Math.floor(Math.random()*26)]).join("");return `https://meet.google.com/${s(3)}-${s(4)}-${s(3)}`;}
function timeAgo(t){const s=Math.floor((Date.now()-t)/1000);if(s<60)return s+"s ago";if(s<3600)return Math.floor(s/60)+"m ago";return Math.floor(s/3600)+"h ago";}
function fmtDt(str){if(!str)return "—";try{return new Date(str).toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});}catch{return str;}}
const teamLocked = (pi)=>pi.members.every(m=>m.inviteStatus==="accepted");

/* ════════ APP ════════ */
export default function App(){
  const [me,setMe]=useState(null);
  const [players,setPlayers]=useState([]);
  const [projects,setProjects]=useState([]);
  const [pitches,setPitches]=useState([]);
  const [meetings,setMeetings]=useState([]);
  const [feed,setFeed]=useState([]);
  const [tab,setTab]=useState("market");
  const [organizer,setOrganizer]=useState(false);
  const [loading,setLoading]=useState(true);
  const [toast,setToast]=useState(null);
  const [modal,setModal]=useState(null);
  const booted=React.useRef(false);

  const flash=(msg,color=C.violetLt)=>{setToast({msg,color});setTimeout(()=>setToast(null),2800);};

  const refresh=useCallback(async()=>{
    const [pl,pr,pi,fd,mt]=await Promise.all([sGet(K.players,[]),sGet(K.projects,[]),sGet(K.pitches,[]),sGet(K.feed,[]),sGet(K.meetings,[])]);
    setPlayers(pl);setProjects(pr);setPitches(pi);setFeed(fd);setMeetings(mt);
  },[]);

  useEffect(()=>{
    (async()=>{
      if(booted.current)return;booted.current=true;
      let pool=await sGet(K.pool,null);
      if(!pool){pool=PROJECT_LIBRARY.map(p=>({...p,id:uid("lib"),claimed:false}));await sSet(K.pool,pool);}
      const savedMe=await sGet(K.me,null,false);
      if(savedMe){const pl=await sGet(K.players,[]);if(pl.find(x=>x.id===savedMe.id))setMe(savedMe);}
      await refresh();setLoading(false);
    })();
    const t=setInterval(refresh,3000);return()=>clearInterval(t);
  },[refresh]);

  async function pushFeed(entry){const fd=await sGet(K.feed,[]);fd.unshift({id:uid("f"),at:Date.now(),...entry});await sSet(K.feed,fd.slice(0,80));setFeed(fd.slice(0,80));}

  /* register → assign one owned project from your field */
  async function register({name,company,major}){
    const player={id:uid("p"),name,company,major,balance:SEED,reputation:0,joined:Date.now()};
    const pl=await sGet(K.players,[]);pl.push(player);await sSet(K.players,pl);await sSet(K.me,player,false);
    // assign an unclaimed project: prefer one whose field matches, else any
    const pool=await sGet(K.pool,[]);
    let lib=pool.find(p=>!p.claimed&&p.field===major)||pool.find(p=>!p.claimed&&p.skills.includes(major))||pool.find(p=>!p.claimed);
    const pr=await sGet(K.projects,[]);
    if(lib){
      lib.claimed=true;await sSet(K.pool,pool);
      const proj={id:uid("proj"),title:lib.title,brief:lib.brief,skills:lib.skills,tier:tierOf(lib.skills),
        budget:lib.budget,revenue:Math.round(lib.budget*REVENUE_MULT),deadline:"Day 2 · 8 PM",
        ownerId:player.id,ownerName:company,status:"open",winnerPitchId:null,guide:lib.guide};
      pr.push(proj);await sSet(K.projects,pr);setProjects(pr);
    }
    await pushFeed({kind:"join",text:`${company} (${name}) joined · owns "${lib?lib.title:"—"}"`,who:name});
    setMe(player);setPlayers(pl);flash("You're in — your project is live on the market 🚀",C.green);
  }

  /* ── collaboration invites ── */
  async function startPitch({project,invites,myShare,note}){
    // invites: [{playerId,name,sharePct}], plus me as lead
    const members=[{playerId:me.id,name:me.name,role:me.major,sharePct:myShare,inviteStatus:"accepted",lead:true},
      ...invites.map(v=>({playerId:v.playerId,name:v.name,role:v.role,sharePct:v.sharePct,inviteStatus:"invited"}))];
    const pitch={id:uid("pitch"),projectId:project.id,leadId:me.id,leadName:me.name,members,price:project.budget,
      deck:DECK_TEMPLATE.map(d=>({...d,body:""})),note:note||"",status:members.length>1?"assembling":"ready",at:Date.now()};
    const pi=await sGet(K.pitches,[]);pi.push(pitch);await sSet(K.pitches,pi);setPitches(pi);
    if(members.length>1){await pushFeed({kind:"invite",text:`${me.company} is forming a team to pitch "${project.title}"`,who:me.name});flash("Invites sent — track them in Requests",C.blue);}
    else flash("Solo pitch started — finish it in My Pitches",C.green);
    setModal(null);
  }
  async function respondInvite(pitchId, accept){
    const pi=await sGet(K.pitches,[]);const pitch=pi.find(p=>p.id===pitchId);
    const m=pitch.members.find(x=>x.playerId===me.id);
    if(accept){m.inviteStatus="accepted";}
    else{pitch.members=pitch.members.filter(x=>x.playerId!==me.id);}
    if(teamLocked(pitch)&&pitch.status==="assembling")pitch.status="ready";
    await sSet(K.pitches,pi);setPitches(pi);
    const proj=(await sGet(K.projects,[])).find(p=>p.id===pitch.projectId);
    flash(accept?`Joined the team for "${proj?.title}"`:"Declined",accept?C.green:C.mut);setModal(null);
  }

  async function submitPitch({pitchId,members,price,deck}){
    const pi=await sGet(K.pitches,[]);const pitch=pi.find(p=>p.id===pitchId);
    pitch.members=members;pitch.price=price;pitch.deck=deck;pitch.status="submitted";
    await sSet(K.pitches,pi);setPitches(pi);
    const proj=(await sGet(K.projects,[])).find(p=>p.id===pitch.projectId);
    await pushFeed({kind:"pitch",text:`${me.company} submitted a pitch for "${proj?.title}" at ${fmt(price)}`,who:me.name});
    flash("Pitch submitted to the owner ✅",C.green);setModal(null);
  }

  async function acceptPitch(pitch){
    const pr=await sGet(K.projects,[]);const pi=await sGet(K.pitches,[]);
    const proj=pr.find(p=>p.id===pitch.projectId);
    if(!proj||proj.status!=="open"){flash("Already awarded",C.red);await refresh();return;}
    proj.status="awarded";proj.winnerPitchId=pitch.id;
    pi.forEach(p=>{if(p.id===pitch.id)p.status="accepted";else if(p.projectId===proj.id&&p.status==="submitted")p.status="rejected";});
    await Promise.all([sSet(K.projects,pr),sSet(K.pitches,pi)]);setProjects(pr);setPitches(pi);
    await pushFeed({kind:"award",text:`"${proj.title}" awarded to ${pitch.members.map(m=>m.name).join(", ")} — build phase begins`,who:proj.ownerName});
    flash("Contract awarded 🤝 No money moves until they deliver",C.blue);setModal(null);
  }

  async function submitDelivery({pitchId,github,url,notes}){
    const pi=await sGet(K.pitches,[]);const pr=await sGet(K.projects,[]);
    const pitch=pi.find(p=>p.id===pitchId);const proj=pr.find(p=>p.id===pitch?.projectId);
    if(!pitch||!["accepted","delivery_rejected"].includes(pitch.status)){flash("Can't submit now",C.red);return;}
    pitch.status="delivered";pitch.delivery={github,url,notes,at:Date.now()};proj.status="pending_delivery";
    await Promise.all([sSet(K.pitches,pi),sSet(K.projects,pr)]);setPitches(pi);setProjects(pr);
    await pushFeed({kind:"delivery",text:`${me.company} delivered "${proj.title}" — awaiting owner review`,who:me.name});
    flash("Delivery submitted! Owner will review.",C.green);setModal(null);
  }

  async function confirmDelivery(pitch){
    const pr=await sGet(K.projects,[]);const pi=await sGet(K.pitches,[]);const pl=await sGet(K.players,[]);
    const thePitch=pi.find(p=>p.id===pitch.id);const proj=pr.find(p=>p.id===thePitch?.projectId);
    if(!thePitch||thePitch.status!=="delivered"){flash("Not in delivered state",C.red);await refresh();return;}
    const client=pl.find(p=>p.id===proj.ownerId);
    const B=proj.budget,R=proj.revenue;
    if(client)client.balance+=(R-B);
    const cuts=splitPayout(B,thePitch.members.map(m=>m.sharePct));
    thePitch.members.forEach((m,i)=>{const v=pl.find(p=>p.id===m.playerId);if(v){v.balance+=cuts[i];v.reputation=(v.reputation||0)+1;}m.paid=cuts[i];});
    thePitch.status="paid";proj.status="completed";
    await Promise.all([sSet(K.players,pl),sSet(K.projects,pr),sSet(K.pitches,pi)]);
    setPlayers(pl);setProjects(pr);setPitches(pi);
    const myNew=pl.find(p=>p.id===me.id);if(myNew)setMe({...me,balance:myNew.balance,reputation:myNew.reputation});
    await pushFeed({kind:"deal",text:`"${proj.title}" delivered & paid · team earned ${fmt(B)}, ${proj.ownerName} netted ${fmt(R-B)} 💸`,who:proj.ownerName});
    flash(`Confirmed! Team paid ${fmt(B)}, you netted ${fmt(R-B)} 💸`,C.gold);setModal(null);
  }

  async function rejectDelivery(pitch,reason){
    const pr=await sGet(K.projects,[]);const pi=await sGet(K.pitches,[]);
    const thePitch=pi.find(p=>p.id===pitch.id);const proj=pr.find(p=>p.id===thePitch?.projectId);
    if(!thePitch||thePitch.status!=="delivered"){flash("Not in delivered state",C.red);return;}
    thePitch.status="delivery_rejected";thePitch.rejectionReason=reason;proj.status="awarded";
    await Promise.all([sSet(K.projects,pr),sSet(K.pitches,pi)]);setProjects(pr);setPitches(pi);
    await pushFeed({kind:"reject",text:`Delivery for "${proj.title}" sent back for revision`,who:proj.ownerName});
    flash("Sent back — team will resubmit",C.red);setModal(null);
  }

  async function scheduleMeeting({title,datetime,notes,projectId,meetLink}){
    const mt=await sGet(K.meetings,[]);
    mt.unshift({id:uid("mt"),hostId:me.id,hostName:me.name,hostCompany:me.company,title,datetime,notes,projectId,meetLink,at:Date.now()});
    await sSet(K.meetings,mt.slice(0,50));setMeetings(mt.slice(0,50));
    await pushFeed({kind:"meet",text:`${me.company} scheduled a call: "${title}"`,who:me.name});
    flash("Call scheduled 📅",C.green);setModal(null);
  }

  async function resetGame(){
    await Promise.all([sSet(K.players,[]),sSet(K.pitches,[]),sSet(K.feed,[]),sSet(K.meetings,[]),
      sSet(K.projects,[]),sSet(K.pool,PROJECT_LIBRARY.map(p=>({...p,id:uid("lib"),claimed:false}))),sSet(K.me,null,false)]);
    setMe(null);await refresh();flash("Game reset",C.red);
  }

  if(loading)return <Screen><div style={{color:C.mut,fontFamily:mono}}>Loading the deal floor…</div></Screen>;
  if(!me)return <Register onDone={register}/>;

  const myP=players.find(p=>p.id===me.id)||me;
  const ranked=[...players].sort((a,b)=>b.balance-a.balance);
  const myRank=ranked.findIndex(p=>p.id===me.id)+1;
  const myInvites=pitches.filter(p=>p.status==="assembling"&&p.members.some(m=>m.playerId===me.id&&m.inviteStatus==="invited"));
  const upcoming=meetings.filter(m=>!m.datetime||new Date(m.datetime)>=new Date());

  return (
    <div style={{background:C.bg,minHeight:"100vh",color:C.ink,fontFamily:"Inter,system-ui,sans-serif"}}>
      <div style={{position:"sticky",top:0,zIndex:20,background:"rgba(14,19,38,0.94)",backdropFilter:"blur(8px)",borderBottom:`1px solid ${C.line}`}}>
        <div style={{maxWidth:760,margin:"0 auto",padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <img src={LOGO} alt="FoundrGram" style={{height:30}}/>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{textAlign:"right"}}>
              <div style={{fontFamily:mono,fontWeight:700,color:C.gold,fontSize:15}}>{fmt(myP.balance)}</div>
              <div style={{fontSize:10,color:C.faint}}>#{myRank||"—"} · ⭐{myP.reputation||0}</div>
            </div>
            <button onClick={()=>setOrganizer(o=>!o)} style={{display:"inline-flex",alignItems:"center",gap:4,background:organizer?C.violetDim:C.panel2,color:organizer?C.violetLt:C.faint,border:`1px solid ${organizer?C.violetLt:C.line}`,borderRadius:20,padding:"5px 10px",fontSize:11,fontWeight:700,cursor:"pointer"}}><ShieldCheck size={13}/>{organizer?"Admin":"Org"}</button>
          </div>
        </div>
      </div>

      <div style={{maxWidth:760,margin:"0 auto",padding:"16px 16px 100px"}}>
        {organizer&&<OrganizerBar onReset={resetGame}/>}
        {tab==="market"&&<Market projects={projects} pitches={pitches} me={me} players={players} setModal={setModal}/>}
        {tab==="requests"&&<Requests pitches={pitches} projects={projects} me={me} onRespond={respondInvite}/>}
        {tab==="pitches"&&<MyPitches pitches={pitches} projects={projects} me={me} players={players} setModal={setModal}/>}
        {tab==="meet"&&<Meet meetings={meetings} projects={projects} me={me} setModal={setModal}/>}
        {tab==="ranks"&&<Ranks ranked={ranked} pitches={pitches} me={me}/>}
        {tab==="me"&&<Me me={myP} pitches={pitches} projects={projects} feed={feed}/>}
      </div>

      <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.panel,borderTop:`1px solid ${C.line}`}}>
        <div style={{maxWidth:760,margin:"0 auto",display:"flex",justifyContent:"space-around",padding:"6px 0"}}>
          {[["market",Briefcase,"Market"],["requests",Inbox,"Requests",myInvites.length],["pitches",ScrollText,"Pitches"],["meet",Video,"Meet",upcoming.length],["ranks",Trophy,"Ranks"],["me",User,"Me"]]
            .map(([id,Icon,label,badge])=>(
              <button key={id} onClick={()=>setTab(id)} style={{background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2,padding:"4px 6px",color:tab===id?C.violetLt:C.faint,position:"relative"}}>
                <Icon size={18}/><span style={{fontSize:9,fontWeight:700}}>{label}</span>
                {badge>0&&<span style={{position:"absolute",top:-1,right:2,minWidth:14,height:14,borderRadius:14,background:C.red,color:"#fff",fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 3px"}}>{badge}</span>}
              </button>
            ))}
        </div>
      </div>

      {modal?.type==="guide"&&<GuideModal project={modal.project} onClose={()=>setModal(null)} onPitch={()=>setModal({type:"pitch",project:modal.project})} canPitch={modal.project.status==="open"&&modal.project.ownerId!==me.id}/>}
      {modal?.type==="pitch"&&<StartPitchModal project={modal.project} me={me} players={players} onClose={()=>setModal(null)} onStart={startPitch}/>}
      {modal?.type==="finish"&&<FinishPitchModal pitch={modal.pitch} project={modal.project} me={me} onClose={()=>setModal(null)} onSubmit={submitPitch}/>}
      {modal?.type==="review"&&<ReviewPitchesModal project={modal.project} pitches={pitches.filter(p=>p.projectId===modal.project.id&&p.status==="submitted")} onClose={()=>setModal(null)} onAccept={acceptPitch}/>}
      {modal?.type==="deliverySubmit"&&<DeliverySubmitModal pitch={modal.pitch} project={modal.project} onClose={()=>setModal(null)} onSubmit={submitDelivery}/>}
      {modal?.type==="deliveryReview"&&<DeliveryReviewModal project={modal.project} pitch={modal.pitch} onClose={()=>setModal(null)} onConfirm={confirmDelivery} onReject={rejectDelivery}/>}
      {modal?.type==="schedule"&&<ScheduleMeetingModal projectId={modal.projectId} projects={projects} onClose={()=>setModal(null)} onSchedule={scheduleMeeting}/>}

      {toast&&<div style={{position:"fixed",bottom:88,left:"50%",transform:"translateX(-50%)",background:C.panel2,border:`1px solid ${toast.color}`,color:C.ink,padding:"10px 18px",borderRadius:12,fontSize:13,fontWeight:600,zIndex:60,maxWidth:"90%",textAlign:"center",boxShadow:"0 8px 30px rgba(0,0,0,0.5)"}}>{toast.msg}</div>}
    </div>
  );
}

/* ════════ VIEWS ════════ */
function Screen({children}){return <div style={{background:C.bg,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>{children}</div>;}

function Register({onDone}){
  const[name,setName]=useState("");const[company,setCompany]=useState("");const[major,setMajor]=useState(SKILLS[0]);
  const ready=name.trim()&&company.trim();
  return (
    <Screen><div style={{width:"100%",maxWidth:400}}>
      <div style={{textAlign:"center",marginBottom:22}}>
        <img src={LOGO} alt="FoundrGram" style={{height:46,marginBottom:14}}/>
        <div style={{color:C.mut,fontSize:13,lineHeight:1.6}}>The 72-Hour Founder Games. You'll own a project, pitch on others, build the real thing, and earn.</div>
      </div>
      <Field label="Your name"><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Aanya Rao" style={inp}/></Field>
      <Field label="Company name"><input value={company} onChange={e=>setCompany(e.target.value)} placeholder="e.g. NorthStar Labs" style={inp}/></Field>
      <Field label="Your field — this decides the project you'll own">
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {SKILLS.map(s=><button key={s} onClick={()=>setMajor(s)} style={{...chipBtn(major===s?SKILL_COLOR[s]:C.panel2,major===s),cursor:"pointer"}}>{s}</button>)}
        </div>
      </Field>
      <div style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:10,padding:"10px 12px",fontSize:12,color:C.mut,margin:"4px 0 14px",lineHeight:1.5}}>
        You start with <strong style={{color:C.gold,fontFamily:mono}}>{fmt(SEED)}</strong> and one project in your field that others will pitch to build for you.
      </div>
      <button disabled={!ready} onClick={()=>onDone({name:name.trim(),company:company.trim(),major})} style={{...primaryBtn,width:"100%",opacity:ready?1:0.4,cursor:ready?"pointer":"not-allowed"}}>Launch my company →</button>
      <div style={{color:C.faint,fontSize:11,textAlign:"center",marginTop:12}}>Everyone opening this link joins the same live game.</div>
    </div></Screen>
  );
}

function OrganizerBar({onReset}){
  const[c,setC]=useState(false);useEffect(()=>{if(!c)return;const t=setTimeout(()=>setC(false),4000);return()=>clearTimeout(t);},[c]);
  return (<div style={{...card,borderColor:C.violetDim,marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}>
    <div style={{display:"flex",alignItems:"center",gap:8,color:C.violetLt,fontWeight:700,fontSize:13}}><ShieldCheck size={16}/> Organizer mode</div>
    {c?<button onClick={()=>{setC(false);onReset();}} style={{...primaryBtn,background:C.red,padding:"7px 12px",fontSize:12}}><RefreshCw size={13}/> Confirm reset</button>
      :<button onClick={()=>setC(true)} style={{...ghostBtn,padding:"7px 12px",fontSize:12,color:C.red}}><RefreshCw size={13}/> Reset game</button>}
  </div>);
}

const STATUS_CFG={open:{label:"OPEN",color:C.violetLt},awarded:{label:"BUILDING",color:C.blue},pending_delivery:{label:"IN REVIEW",color:C.gold},completed:{label:"DELIVERED",color:C.green}};

function Market({projects,pitches,me,players,setModal}){
  const mine=projects.filter(p=>p.ownerId===me.id);
  const others=projects.filter(p=>p.ownerId!==me.id);
  const open=others.filter(p=>p.status==="open");
  const active=others.filter(p=>["awarded","pending_delivery"].includes(p.status));
  const done=others.filter(p=>p.status==="completed");
  return (<div>
    <SectionTitle icon={Building2} title="Your project" sub="you're the client — others pitch you"/>
    {mine.length===0&&<Empty text="No owned project assigned yet."/>}
    {mine.map(p=><ProjectCard key={p.id} project={p} pitches={pitches} me={me} setModal={setModal}/>)}
    <SectionTitle icon={Briefcase} title="Open projects" sub={`${open.length} to pitch on`}/>
    {open.length===0&&<Empty text="No open projects from others yet. As people join, their projects appear here."/>}
    {open.map(p=><ProjectCard key={p.id} project={p} pitches={pitches} me={me} setModal={setModal}/>)}
    {active.length>0&&<SectionTitle icon={Package} title="In progress" sub={`${active.length} building`}/>}
    {active.map(p=><ProjectCard key={p.id} project={p} pitches={pitches} me={me} setModal={setModal}/>)}
    {done.length>0&&<SectionTitle icon={Trophy} title="Completed" sub={`${done.length} delivered`}/>}
    {done.map(p=><ProjectCard key={p.id} project={p} pitches={pitches} me={me} setModal={setModal}/>)}
  </div>);
}

function ProjectCard({project,pitches,me,setModal}){
  const iOwn=project.ownerId===me.id;
  const winner=pitches.find(p=>p.id===project.winnerPitchId);
  const iAmWinner=winner?.members.some(m=>m.playerId===me.id);
  const submitted=pitches.filter(p=>p.projectId===project.id&&p.status==="submitted").length;
  const cfg=STATUS_CFG[project.status]||{label:project.status,color:C.faint};
  const iPitched=pitches.some(p=>p.projectId===project.id&&p.members.some(m=>m.playerId===me.id)&&["assembling","ready","submitted","accepted","delivered","delivery_rejected"].includes(p.status));
  return (<div style={{...card,marginBottom:12,borderColor:iOwn?C.violetDim:C.line}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"flex-start"}}>
      <div style={{flex:1}}>
        <div style={{display:"flex",alignItems:"center",gap:7,flexWrap:"wrap"}}>
          <span style={{fontWeight:700,fontSize:15,lineHeight:1.3}}>{project.title}</span>
          <span style={{...tierBadge(TIER_COLOR[project.tier])}}>{project.tier}</span>
        </div>
        <div style={{fontSize:11,color:C.faint,marginTop:3}}>Client: {iOwn?"You":project.ownerName}</div>
      </div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5}}>
        <div style={{fontFamily:mono,color:C.gold,fontWeight:700,whiteSpace:"nowrap"}}>{fmt(project.budget)}</div>
        <StatusBadge label={cfg.label} color={cfg.color}/>
      </div>
    </div>

    {project.status==="open"&&(<>
      <div style={{color:C.mut,fontSize:13,lineHeight:1.5,margin:"8px 0 10px"}}>{project.brief}</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>{project.skills.map(s=><span key={s} style={chipBadge(SKILL_COLOR[s])}>{s}</span>)}</div>
      <div style={{fontSize:12,color:C.faint,display:"flex",alignItems:"center",gap:6,marginBottom:12}}><Clock size={12}/>{project.deadline} · {submitted} pitch{submitted===1?"":"es"}{iOwn&&` · revenue on completion ${fmt(project.revenue)}`}</div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <button onClick={()=>setModal({type:"guide",project})} style={{...ghostBtn,flex:1,fontSize:13}}><FileText size={14}/> Guide</button>
        {!iOwn&&!iPitched&&<button onClick={()=>setModal({type:"pitch",project})} style={{...primaryBtn,flex:2,fontSize:13}}><Send size={14}/> Pitch / team up</button>}
        {!iOwn&&iPitched&&<div style={{flex:2,fontSize:12,color:C.blue,display:"flex",alignItems:"center",justifyContent:"center"}}>You've pitched ✓</div>}
        {iOwn&&submitted>0&&<button onClick={()=>setModal({type:"review",project})} style={{...goldBtn,flex:2,fontSize:13}}><Check size={14}/> Review pitches ({submitted})</button>}
        {iOwn&&submitted===0&&<div style={{flex:2,fontSize:12,color:C.faint,display:"flex",alignItems:"center",justifyContent:"center"}}>Waiting for pitches…</div>}
      </div>
    </>)}

    {project.status==="awarded"&&(<>
      <div style={{color:C.mut,fontSize:13,margin:"8px 0 10px"}}>Building: <strong style={{color:C.ink}}>{winner?winner.members.map(m=>m.name).join(", "):"—"}</strong></div>
      <div style={{display:"flex",gap:8}}>
        <button onClick={()=>setModal({type:"schedule",projectId:project.id})} style={{...ghostBtn,flex:1,fontSize:13}}><Video size={14}/> Schedule call</button>
        {iAmWinner&&<button onClick={()=>setModal({type:"deliverySubmit",pitch:winner,project})} style={{...primaryBtn,flex:2,fontSize:13}}><Package size={14}/> Submit delivery</button>}
        {iOwn&&!iAmWinner&&<div style={{flex:2,fontSize:12,color:C.faint,display:"flex",alignItems:"center",justifyContent:"center"}}>Team is building…</div>}
      </div>
    </>)}

    {project.status==="pending_delivery"&&(<>
      <div style={{display:"flex",alignItems:"center",gap:6,color:C.gold,fontSize:13,margin:"8px 0 10px"}}><Package size={14}/> Delivered · {iOwn?"your review needed":"awaiting owner review"}</div>
      <div style={{display:"flex",gap:8}}>
        <button onClick={()=>setModal({type:"schedule",projectId:project.id})} style={{...ghostBtn,flex:1,fontSize:13}}><Video size={14}/> Call</button>
        {iOwn&&winner&&<button onClick={()=>setModal({type:"deliveryReview",project,pitch:winner})} style={{...goldBtn,flex:2,fontSize:13}}><Layers size={14}/> Review delivery</button>}
        {!iOwn&&iAmWinner&&<div style={{flex:2,fontSize:12,color:C.mut,display:"flex",alignItems:"center",justifyContent:"center"}}>Awaiting client…</div>}
      </div>
    </>)}

    {project.status==="completed"&&winner&&<div style={{color:C.green,fontSize:13,margin:"8px 0 0",display:"flex",alignItems:"center",gap:6}}>✅ Delivered by {winner.members.map(m=>m.name).join(", ")} · {fmt(project.budget)} paid{iOwn&&` · you netted ${fmt(project.revenue-project.budget)}`}</div>}
  </div>);
}

function Requests({pitches,projects,me,onRespond}){
  const incoming=pitches.filter(p=>p.status==="assembling"&&p.members.some(m=>m.playerId===me.id&&m.inviteStatus==="invited"));
  const outgoing=pitches.filter(p=>p.leadId===me.id&&p.status==="assembling");
  return (<div>
    <SectionTitle icon={Inbox} title="Collaboration requests" sub="invites to join a pitch team"/>
    {incoming.length===0&&<Empty text="No pending invites. When someone wants you on their pitch, it lands here."/>}
    {incoming.map(p=>{
      const proj=projects.find(x=>x.id===p.projectId);const myM=p.members.find(m=>m.playerId===me.id);
      return (<div key={p.id} style={{...card,marginBottom:10,borderColor:C.violetLt}}>
        <div style={{fontWeight:700,fontSize:14}}>{p.leadName} invited you</div>
        <div style={{fontSize:13,color:C.mut,marginTop:4}}>Pitch on <strong style={{color:C.ink}}>"{proj?.title}"</strong> for <strong style={{color:C.gold}}>{myM.sharePct}%</strong> of the contract</div>
        {p.note&&<div style={{fontSize:12,color:C.mut,marginTop:6,fontStyle:"italic",borderLeft:`2px solid ${C.line}`,paddingLeft:8}}>"{p.note}"</div>}
        <div style={{fontSize:11,color:C.faint,marginTop:8}}>Team: {p.members.map(m=>`${m.name}${m.inviteStatus==="accepted"?"✓":m.inviteStatus==="invited"?"…":""}`).join(", ")}</div>
        <div style={{display:"flex",gap:8,marginTop:12}}>
          <button onClick={()=>onRespond(p.id,false)} style={{...ghostBtn,flex:1,color:C.red,fontSize:13}}><X size={14}/> Decline</button>
          <button onClick={()=>onRespond(p.id,true)} style={{...primaryBtn,flex:2,fontSize:13,background:C.green,color:"#062210"}}><Check size={14}/> Accept {myM.sharePct}%</button>
        </div>
      </div>);
    })}
    {outgoing.length>0&&<SectionTitle icon={UserPlus} title="Your invites sent" sub="waiting on teammates"/>}
    {outgoing.map(p=>{
      const proj=projects.find(x=>x.id===p.projectId);
      return (<div key={p.id} style={{...card,marginBottom:8}}>
        <div style={{fontWeight:600,fontSize:13}}>{proj?.title}</div>
        <div style={{fontSize:12,color:C.mut,marginTop:6}}>{p.members.map(m=>`${m.name} ${m.sharePct}% ${m.inviteStatus==="accepted"?"✓":m.lead?"(you)":"…pending"}`).join(" · ")}</div>
        {teamLocked(p)&&<div style={{fontSize:12,color:C.green,marginTop:6}}>Team locked — finish your pitch in My Pitches →</div>}
      </div>);
    })}
  </div>);
}

function MyPitches({pitches,projects,me,players,setModal}){
  const mine=pitches.filter(p=>p.members.some(m=>m.playerId===me.id));
  const order={ready:0,delivery_rejected:0,accepted:1,assembling:2,delivered:3,submitted:4,paid:5,rejected:6};
  const sorted=[...mine].sort((a,b)=>(order[a.status]??9)-(order[b.status]??9));
  const cfg={assembling:{label:"Assembling team",color:C.mut},ready:{label:"Ready to submit",color:C.violetLt},submitted:{label:"Submitted",color:C.blue},rejected:{label:"Not selected",color:C.faint},accepted:{label:"Won — build it!",color:C.blue},delivery_rejected:{label:"Revise & resubmit",color:C.red},delivered:{label:"In review",color:C.gold},paid:{label:"Paid out",color:C.green}};
  return (<div>
    <SectionTitle icon={ScrollText} title="My pitches" sub={`${mine.length} total`}/>
    {sorted.length===0&&<Empty text="No pitches yet. Find an open project in the Market and pitch a team."/>}
    {sorted.map(p=>{
      const proj=projects.find(x=>x.id===p.projectId);const myM=p.members.find(m=>m.playerId===me.id);
      const c=cfg[p.status]||{label:p.status,color:C.faint};
      const isLead=p.leadId===me.id;
      return (<div key={p.id} style={{...card,marginBottom:10,borderColor:["ready","accepted","delivery_rejected"].includes(p.status)?C.violetLt:C.line}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"flex-start"}}>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,fontSize:14}}>{proj?.title||"—"}</div>
            <div style={{fontSize:12,color:C.mut,marginTop:4}}>{p.members.map(m=>m.name).join(" + ")} · your share {myM?.sharePct}%</div>
          </div>
          <StatusBadge label={c.label} color={c.color}/>
        </div>
        {p.status==="paid"&&<div style={{fontFamily:mono,color:C.green,fontWeight:700,marginTop:8,fontSize:16}}>+{fmt(myM?.paid||0)}</div>}
        {p.status==="delivery_rejected"&&p.rejectionReason&&<div style={{background:C.red+"22",border:`1px solid ${C.red}44`,borderRadius:8,padding:"8px 10px",fontSize:12,color:C.red,marginTop:8,lineHeight:1.5}}><AlertCircle size={12} style={{verticalAlign:-1,marginRight:5}}/>{p.rejectionReason}</div>}
        {p.status==="assembling"&&<div style={{fontSize:12,color:C.mut,marginTop:8}}>Waiting on: {p.members.filter(m=>m.inviteStatus==="invited").map(m=>m.name).join(", ")||"—"}</div>}
        {isLead&&p.status==="ready"&&<button onClick={()=>setModal({type:"finish",pitch:p,project:proj})} style={{...primaryBtn,width:"100%",marginTop:10,fontSize:13}}><Send size={14}/> Finish & submit pitch</button>}
        {["accepted","delivery_rejected"].includes(p.status)&&<button onClick={()=>setModal({type:"deliverySubmit",pitch:p,project:proj})} style={{...primaryBtn,width:"100%",marginTop:10,fontSize:13}}><Package size={14}/> {p.status==="delivery_rejected"?"Resubmit delivery":"Submit delivery"}</button>}
      </div>);
    })}
  </div>);
}

function Meet({meetings,projects,me,setModal}){
  const now=new Date();
  const up=[...meetings].filter(m=>!m.datetime||new Date(m.datetime)>=now).sort((a,b)=>new Date(a.datetime)-new Date(b.datetime));
  const past=[...meetings].filter(m=>m.datetime&&new Date(m.datetime)<now).sort((a,b)=>new Date(b.datetime)-new Date(a.datetime));
  return (<div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",margin:"2px 0 8px"}}>
      <SectionTitle icon={Video} title="Meetings" sub="Google Meet · align your team"/>
      <button onClick={()=>setModal({type:"schedule"})} style={{...primaryBtn,background:C.green,color:"#062210",padding:"8px 14px",fontSize:13}}><Plus size={14}/> Schedule</button>
    </div>
    {up.length===0&&<Empty text="No upcoming calls. Schedule one to negotiate a deal or coordinate a build."/>}
    {up.map(m=><MeetingCard key={m.id} m={m} projects={projects} me={me}/>)}
    {past.length>0&&<><SectionTitle icon={Clock} title="Past calls" sub={`${past.length}`}/>{past.map(m=><MeetingCard key={m.id} m={m} projects={projects} me={me} past/>)}</>}
  </div>);
}
function MeetingCard({m,projects,me,past}){
  const proj=projects.find(p=>p.id===m.projectId);
  return (<div style={{...card,marginBottom:10,opacity:past?0.7:1}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:10}}>
      <div style={{flex:1}}>
        <div style={{fontWeight:700,fontSize:14}}>{m.title}</div>
        <div style={{fontSize:12,color:C.violetLt,marginTop:3}}>{m.hostCompany} · {m.hostName}{m.hostId===me.id?" (you)":""}</div>
        {proj&&<div style={{fontSize:11,color:C.faint,marginTop:2}}>For: {proj.title}</div>}
        {m.notes&&<div style={{fontSize:12,color:C.mut,marginTop:6,lineHeight:1.5}}>{m.notes}</div>}
      </div>
      <div style={{fontFamily:mono,fontSize:11,color:C.ink,fontWeight:600,whiteSpace:"nowrap"}}>{fmtDt(m.datetime)}</div>
    </div>
    <a href={m.meetLink} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:7,background:past?"transparent":C.green+"22",border:`1px solid ${C.green}44`,color:C.green,borderRadius:9,padding:"8px 14px",fontSize:13,fontWeight:700,textDecoration:"none",marginTop:10}}><Video size={14}/> {past?"Open room":"Join on Google Meet"} →</a>
  </div>);
}

function Ranks({ranked,pitches,me}){
  const medal=["#F5B544","#C8CEE0","#CD7F45"];
  return (<div>
    <SectionTitle icon={Trophy} title="Leaderboard" sub="most net worth after 72 hours wins"/>
    {ranked.length===0&&<Empty text="No founders yet."/>}
    {ranked.map((p,i)=>{
      const wins=pitches.filter(x=>x.status==="paid"&&x.members.some(m=>m.playerId===p.id)).length;
      return (<div key={p.id} style={{...card,marginBottom:8,display:"flex",alignItems:"center",gap:12,borderColor:p.id===me.id?C.violetLt:C.line}}>
        <div style={{width:28,textAlign:"center",fontFamily:mono,fontWeight:800,fontSize:17,color:i<3?medal[i]:C.faint}}>{i+1}</div>
        <div style={{flex:1}}>
          <div style={{fontWeight:700,fontSize:14}}>{p.company}{p.id===me.id&&<span style={{color:C.violetLt,fontSize:11}}> · you</span>}</div>
          <div style={{fontSize:11,color:SKILL_COLOR[p.major]}}>{p.name} · {p.major} · ⭐{p.reputation||0} · {wins} win{wins===1?"":"s"}</div>
        </div>
        <div style={{fontFamily:mono,fontWeight:700,color:C.gold}}>{fmt(p.balance)}</div>
      </div>);
    })}
  </div>);
}

function Me({me,pitches,projects,feed}){
  const mine=pitches.filter(p=>p.members.some(m=>m.playerId===me.id));
  const wins=mine.filter(p=>p.status==="paid");
  const earned=wins.reduce((t,p)=>t+(p.members.find(m=>m.playerId===me.id)?.paid||0),0);
  const myProj=projects.find(p=>p.ownerId===me.id);
  const clientProfit=myProj&&myProj.status==="completed"?myProj.revenue-myProj.budget:0;
  return (<div>
    <div style={{...card,textAlign:"center",borderColor:C.violetDim,marginBottom:12}}>
      <div style={{width:64,height:64,borderRadius:64,margin:"0 auto 10px",background:C.violetDim,display:"flex",alignItems:"center",justifyContent:"center",border:`2px solid ${C.violetLt}`}}><span style={{fontWeight:800,fontSize:26}}>{me.company.slice(0,1).toUpperCase()}</span></div>
      <div style={{fontWeight:800,fontSize:18}}>{me.company}</div>
      <div style={{color:C.mut,fontSize:13,marginTop:2}}>{me.name}</div>
      <span style={{...chipBadge(SKILL_COLOR[me.major]),display:"inline-block",marginTop:8}}>{me.major}</span>
    </div>
    <div style={{display:"flex",gap:10,marginBottom:16}}>
      <Stat label="Net worth" value={fmt(me.balance)} color={C.gold}/>
      <Stat label="Reputation" value={"⭐"+(me.reputation||0)} color={C.violetLt}/>
      <Stat label="Wins" value={wins.length} color={C.green}/>
    </div>
    <SectionTitle icon={TrendingUp} title="Earnings" sub={`${fmt(earned)} from builds${clientProfit?` · ${fmt(clientProfit)} client margin`:""}`}/>
    {wins.length===0&&clientProfit===0&&<Empty text="No earnings yet. Pitch on projects to earn, and get your own project delivered for client margin."/>}
    {wins.map(p=>{const proj=projects.find(x=>x.id===p.projectId);return (<div key={p.id} style={{...card,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontSize:13}}>{proj?.title}</span><span style={{fontFamily:mono,color:C.green,fontWeight:700}}>+{fmt(p.members.find(m=>m.playerId===me.id)?.paid||0)}</span></div>);})}
  </div>);
}

/* ════════ MODALS ════════ */
function GuideModal({project,onClose,onPitch,canPitch}){
  const g=project.guide;
  return (<Modal onClose={onClose} title="Build guide">
    <div style={{fontWeight:700,fontSize:16}}>{project.title}</div>
    <div style={{fontFamily:mono,color:C.gold,fontWeight:700,marginTop:2}}>{fmt(project.budget)} · {project.tier} · {project.deadline}</div>
    <p style={{color:C.mut,fontSize:13,lineHeight:1.6,marginTop:10}}>{g.overview}</p>
    <Block label="Requirements">{g.requirements.map((r,i)=><li key={i} style={li}>{r}</li>)}</Block>
    <Block label="How to build it"><ol style={{margin:0,paddingLeft:18}}>{g.steps.map((s,i)=><li key={i} style={{...li,listStyle:"decimal",marginBottom:6}}>{s}</li>)}</ol></Block>
    <Block label="Free open-source tools"><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{g.tools.map(t=><span key={t} style={chipBadge(C.faint)}><Hammer size={11} style={{marginRight:3,verticalAlign:-1}}/>{t}</span>)}</div></Block>
    {canPitch&&<button onClick={onPitch} style={{...primaryBtn,width:"100%",marginTop:16,fontSize:14}}><Send size={15}/> Pitch for this project</button>}
  </Modal>);
}

function StartPitchModal({project,me,players,onClose,onStart}){
  const others=players.filter(p=>p.id!==me.id&&p.id!==project.ownerId);
  const [picked,setPicked]=useState([]);   // playerIds invited
  const [shares,setShares]=useState({});    // playerId -> pct (excluding me handled below)
  const [note,setNote]=useState("");
  function toggle(id){
    let next=picked.includes(id)?picked.filter(x=>x!==id):[...picked,id];
    setPicked(next);
    const eq=equalShares(next.length+1); // +1 for me
    const sh={};next.forEach((pid,i)=>sh[pid]=eq[i+1]);setShares(sh);
  }
  const myShare=100-Object.values(shares).reduce((a,b)=>a+b,0);
  const total=myShare+Object.values(shares).reduce((a,b)=>a+b,0);
  const covered=new Set([me.major,...picked.map(id=>players.find(p=>p.id===id)?.major)]);
  const missing=project.skills.filter(s=>!covered.has(s));
  function setShare(id,v){setShares({...shares,[id]:Math.max(0,Math.min(100,parseInt(v||0)))});}
  function go(){
    const invites=picked.map(id=>{const p=players.find(x=>x.id===id);return {playerId:id,name:p.name,role:p.major,sharePct:shares[id]};});
    onStart({project,invites,myShare,note});
  }
  return (<Modal onClose={onClose} title={`Team up · ${project.title}`}>
    <p style={{color:C.mut,fontSize:12.5,lineHeight:1.5,marginBottom:10}}>Needs: {project.skills.join(", ")}. Invite teammates to cover the skills and set each person's share. They must accept before you submit. You can pitch solo too.</p>
    <div style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:10,padding:"8px 10px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <span style={{fontSize:13,fontWeight:600}}>{me.name} <span style={{color:C.faint,fontSize:11}}>· you (lead) · {me.major}</span></span>
      <span style={{fontFamily:mono,color:C.gold,fontWeight:700}}>{myShare}%</span>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:220,overflowY:"auto"}}>
      {others.length===0&&<div style={{fontSize:12,color:C.faint,textAlign:"center",padding:8}}>No other founders yet — pitch solo or wait for more to join.</div>}
      {others.map(p=>{const on=picked.includes(p.id);return (
        <div key={p.id} onClick={()=>toggle(p.id)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 10px",borderRadius:10,border:`1px solid ${on?C.violetLt:C.line}`,background:on?C.violetDim:C.panel2,cursor:"pointer"}}>
          <div><div style={{fontSize:13,fontWeight:600}}>{p.name}</div><div style={{fontSize:11,color:SKILL_COLOR[p.major]}}>{p.company} · {p.major}</div></div>
          {on?<input value={shares[p.id]} onChange={e=>setShare(p.id,e.target.value)} onClick={e=>e.stopPropagation()} style={{...inp,width:54,padding:"4px 6px",textAlign:"center",fontFamily:mono,fontSize:13}}/>:<UserPlus size={16} color={C.faint}/>}
        </div>);
      })}
    </div>
    <div style={{display:"flex",justifyContent:"space-between",marginTop:8,fontSize:12}}>
      <span style={{color:missing.length?C.gold:C.green}}>{missing.length?`⚠ Missing: ${missing.join(", ")}`:"All skills covered ✓"}</span>
      <span style={{fontFamily:mono,color:total===100&&myShare>=0?C.green:C.red}}>total: {total}%</span>
    </div>
    <Field label="Note to invitees (optional)"><input value={note} onChange={e=>setNote(e.target.value)} placeholder="e.g. 'You'd own the ML model, I'll handle the dashboard'" style={{...inp,marginTop:6}}/></Field>
    <button disabled={total!==100||myShare<0} onClick={go} style={{...primaryBtn,width:"100%",marginTop:6,fontSize:14,opacity:(total===100&&myShare>=0)?1:0.4}}>{picked.length?`Send ${picked.length} invite${picked.length>1?"s":""} →`:"Start solo pitch →"}</button>
  </Modal>);
}

function FinishPitchModal({pitch,project,me,onClose,onSubmit}){
  const [step,setStep]=useState(0);
  const [deck,setDeck]=useState(pitch.deck&&pitch.deck.length?pitch.deck:DECK_TEMPLATE.map(d=>({...d,body:""})));
  const [price,setPrice]=useState(pitch.price||project.budget);
  const [shares,setShares]=useState(()=>{const o={};pitch.members.forEach(m=>o[m.playerId]=m.sharePct);return o;});
  const total=Object.values(shares).reduce((a,b)=>a+b,0);
  function setShare(id,v){setShares({...shares,[id]:Math.max(0,Math.min(100,parseInt(v||0)))});}
  function submit(){
    const members=pitch.members.map(m=>({...m,sharePct:shares[m.playerId]}));
    onSubmit({pitchId:pitch.id,members,price:Number(price)||0,deck});
  }
  return (<Modal onClose={onClose} title={`Finish pitch · ${project.title}`}>
    <Steps step={step} labels={["Shares","Deck","Price"]}/>
    {step===0&&(<div>
      <p style={{color:C.mut,fontSize:12.5,marginBottom:10}}>Confirm the final profit split. Must total 100%.</p>
      {pitch.members.map(m=>(<div key={m.playerId} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 10px",borderRadius:10,background:C.panel2,border:`1px solid ${C.line}`,marginBottom:6}}>
        <span style={{fontSize:13,fontWeight:600}}>{m.name}{m.lead?<span style={{color:C.faint,fontSize:11}}> · lead</span>:""}</span>
        <input value={shares[m.playerId]} onChange={e=>setShare(m.playerId,e.target.value)} style={{...inp,width:60,textAlign:"center",fontFamily:mono}}/>
      </div>))}
      <div style={{textAlign:"right",fontFamily:mono,fontSize:13,color:total===100?C.green:C.red,marginTop:4}}>total: {total}%</div>
      <button disabled={total!==100} onClick={()=>setStep(1)} style={{...primaryBtn,width:"100%",marginTop:10,opacity:total===100?1:0.4}}>Next: deck →</button>
    </div>)}
    {step===1&&(<div>
      <p style={{color:C.mut,fontSize:12.5,marginBottom:10}}>Fill the 6 slides the owner reviews.</p>
      <div style={{display:"flex",flexDirection:"column",gap:8,maxHeight:300,overflowY:"auto"}}>
        {deck.map((d,i)=>(<div key={i} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:10,padding:10}}>
          <div style={{fontSize:10,fontWeight:700,color:C.violetLt,letterSpacing:0.4}}>{String(i+1).padStart(2,"0")} · {d.title.toUpperCase()}</div>
          <textarea value={d.body} onChange={e=>{const nd=[...deck];nd[i]={...d,body:e.target.value};setDeck(nd);}} placeholder={d.hint} rows={2} style={{...inp,marginTop:6,resize:"vertical",fontSize:12.5}}/>
        </div>))}
      </div>
      <div style={{display:"flex",gap:8,marginTop:12}}><button onClick={()=>setStep(0)} style={{...ghostBtn,flex:1}}><ChevronLeft size={15}/> Shares</button><button onClick={()=>setStep(2)} style={{...primaryBtn,flex:2}}>Next: price →</button></div>
    </div>)}
    {step===2&&(<div>
      <div style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:12,padding:14}}>
        <div style={{fontSize:11,color:C.faint}}>CLIENT BUDGET</div>
        <div style={{fontFamily:mono,color:C.gold,fontWeight:700,fontSize:20}}>{fmt(project.budget)}</div>
        <div style={{fontSize:11,color:C.faint,marginTop:12}}>YOUR PRICE</div>
        <input value={price} onChange={e=>setPrice(e.target.value.replace(/[^0-9]/g,""))} style={{...inp,fontFamily:mono,fontSize:20,fontWeight:700,marginTop:4}}/>
        <div style={{fontSize:11,color:C.mut,marginTop:10,lineHeight:1.5}}>If the owner awards you and confirms your delivery, {fmt(Number(price)||0)} splits across your team. Payment releases only after delivery is confirmed.</div>
      </div>
      <div style={{display:"flex",gap:8,marginTop:12}}><button onClick={()=>setStep(1)} style={{...ghostBtn,flex:1}}><ChevronLeft size={15}/> Deck</button><button onClick={submit} style={{...goldBtn,flex:2}}><Send size={15}/> Submit pitch</button></div>
    </div>)}
  </Modal>);
}

function ReviewPitchesModal({project,pitches,onClose,onAccept}){
  const [view,setView]=useState(null);
  if(view)return <DeckViewer pitch={view} project={project} onBack={()=>setView(null)} onAccept={()=>onAccept(view)}/>;
  return (<Modal onClose={onClose} title={`Pick the winner · ${project.title}`}>
    <div style={{fontFamily:mono,color:C.gold,fontWeight:700,marginBottom:4}}>Budget {fmt(project.budget)} · revenue to you {fmt(project.revenue)}</div>
    <div style={{fontSize:12,color:C.mut,marginBottom:12}}>Awarding a pitch starts the build. You pay only after they deliver and you confirm.</div>
    {pitches.length===0&&<Empty text="No pitches yet."/>}
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      {pitches.map(p=>(<div key={p.id} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:12,padding:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}><div style={{fontWeight:700,fontSize:14}}>{p.members.map(m=>m.name).join(" + ")}</div><div style={{fontFamily:mono,color:C.gold,fontWeight:700}}>{fmt(p.price)}</div></div>
        <div style={{fontSize:11,color:C.mut,margin:"5px 0 10px"}}>{p.members.map(m=>`${m.name} ${m.sharePct}%`).join(" · ")}</div>
        <div style={{display:"flex",gap:8}}><button onClick={()=>setView(p)} style={{...ghostBtn,flex:1,fontSize:12}}><Layers size={13}/> Read deck</button><button onClick={()=>onAccept(p)} style={{...primaryBtn,flex:1,fontSize:12}}><Check size={13}/> Award</button></div>
      </div>))}
    </div>
  </Modal>);
}

function DeckViewer({pitch,project,onBack,onAccept}){
  const [i,setI]=useState(0);const slide=pitch.deck[i];
  return (<Modal onClose={onBack} title={`Deck · ${pitch.members.map(m=>m.name).join(" + ")}`}>
    <div style={{background:C.panel2,border:`1px solid ${C.violetDim}`,borderRadius:14,padding:18,minHeight:160}}>
      <div style={{fontSize:10,fontWeight:700,color:C.violetLt,letterSpacing:0.5}}>{String(i+1).padStart(2,"0")} / {pitch.deck.length} · {slide.title.toUpperCase()}</div>
      <div style={{fontSize:14,lineHeight:1.65,marginTop:10,color:slide.body?C.ink:C.faint,whiteSpace:"pre-wrap"}}>{slide.body||"— (left blank)"}</div>
    </div>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:12}}>
      <button onClick={()=>setI(Math.max(0,i-1))} disabled={i===0} style={{...ghostBtn,opacity:i===0?0.35:1}}><ChevronLeft size={16}/></button>
      <div style={{display:"flex",gap:5}}>{pitch.deck.map((_,k)=><span key={k} style={{width:7,height:7,borderRadius:7,background:k===i?C.violetLt:C.line,display:"inline-block"}}/>)}</div>
      <button onClick={()=>setI(Math.min(pitch.deck.length-1,i+1))} disabled={i===pitch.deck.length-1} style={{...ghostBtn,opacity:i===pitch.deck.length-1?0.35:1}}><ChevronRight size={16}/></button>
    </div>
    <div style={{display:"flex",gap:8,marginTop:14}}><button onClick={onBack} style={{...ghostBtn,flex:1}}>← Pitches</button><button onClick={onAccept} style={{...primaryBtn,flex:2}}><Check size={14}/> Award contract</button></div>
  </Modal>);
}

function DeliverySubmitModal({pitch,project,onClose,onSubmit}){
  const redo=pitch.status==="delivery_rejected";
  const [github,setGithub]=useState(pitch.delivery?.github||"");
  const [url,setUrl]=useState(pitch.delivery?.url||"");
  const [notes,setNotes]=useState(pitch.delivery?.notes||"");
  const ready=github.trim()&&url.trim();
  return (<Modal onClose={onClose} title={redo?"Resubmit delivery":"Submit delivery"}>
    {redo&&pitch.rejectionReason&&<div style={{background:C.red+"22",border:`1px solid ${C.red}44`,borderRadius:10,padding:10,marginBottom:14,fontSize:13,color:C.red,lineHeight:1.5}}><AlertCircle size={13} style={{verticalAlign:-2,marginRight:5}}/><strong>Feedback:</strong> {pitch.rejectionReason}</div>}
    <p style={{color:C.mut,fontSize:13,lineHeight:1.55,marginBottom:14}}>Submit your repo and live demo. The owner reviews both before releasing {fmt(project?.budget||0)}. Make sure the links work.</p>
    <Field label="GitHub repo URL"><input value={github} onChange={e=>setGithub(e.target.value)} placeholder="https://github.com/your-team/project" style={inp}/></Field>
    <Field label="Live demo URL (Streamlit / Vercel / Render…)"><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://your-project.streamlit.app" style={inp}/></Field>
    <Field label="Notes — what to click, how to test"><textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} style={inp} placeholder="e.g. 'Open the Analyze tab, upload sample.csv, click Run'"/></Field>
    <button onClick={()=>onSubmit({pitchId:pitch.id,github,url,notes})} disabled={!ready} style={{...goldBtn,width:"100%",marginTop:4,opacity:ready?1:0.4,fontSize:14}}><Package size={15}/> {redo?"Resubmit":"Submit for review"}</button>
  </Modal>);
}

function DeliveryReviewModal({project,pitch,onClose,onConfirm,onReject}){
  const [rejecting,setRejecting]=useState(false);const [reason,setReason]=useState("");
  const d=pitch?.delivery;
  if(!pitch||!d)return <Modal onClose={onClose} title="Delivery review"><Empty text="No delivery yet."/></Modal>;
  return (<Modal onClose={onClose} title={`Review delivery · ${project.title}`}>
    <div style={{fontFamily:mono,color:C.gold,fontWeight:700,marginBottom:4,fontSize:16}}>{fmt(project.budget)} to release · you net {fmt(project.revenue-project.budget)}</div>
    <div style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:12,padding:14,margin:"10px 0 14px"}}>
      <div style={{fontSize:11,color:C.faint,marginBottom:10,fontWeight:700}}>FROM {pitch.members.map(m=>m.name).join(", ").toUpperCase()}</div>
      <a href={d.github} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:8,color:C.blue,fontSize:13,marginBottom:10,textDecoration:"none",wordBreak:"break-all"}}><Github size={14} style={{flexShrink:0}}/>{d.github||"—"}</a>
      <a href={d.url} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:8,color:C.green,fontSize:13,marginBottom:d.notes?10:0,textDecoration:"none",wordBreak:"break-all"}}><ExternalLink size={14} style={{flexShrink:0}}/>{d.url||"—"}</a>
      {d.notes&&<div style={{fontSize:13,color:C.mut,lineHeight:1.55,borderTop:`1px solid ${C.line}`,paddingTop:10}}>{d.notes}</div>}
    </div>
    {rejecting?(<>
      <Field label="What needs fixing? (shown to the team)"><textarea value={reason} onChange={e=>setReason(e.target.value)} rows={3} style={inp} placeholder="e.g. 'The live demo link is broken.'"/></Field>
      <div style={{display:"flex",gap:8,marginTop:8}}><button onClick={()=>setRejecting(false)} style={{...ghostBtn,flex:1}}>Cancel</button><button onClick={()=>onReject(pitch,reason)} style={{...primaryBtn,background:C.red,flex:2,fontSize:13}}><X size={14}/> Send back</button></div>
    </>):(
      <div style={{display:"flex",gap:8}}><button onClick={()=>setRejecting(true)} style={{...ghostBtn,flex:1,color:C.red,fontSize:13}}><X size={14}/> Reject</button><button onClick={()=>onConfirm(pitch)} style={{...goldBtn,flex:2,fontSize:13}}><Check size={14}/> Confirm & pay {fmt(project.budget)}</button></div>
    )}
  </Modal>);
}

function ScheduleMeetingModal({projectId,projects,onClose,onSchedule}){
  const [title,setTitle]=useState("");const [datetime,setDatetime]=useState("");const [notes,setNotes]=useState("");const [projId,setProjId]=useState(projectId||"");
  const [meetLink]=useState(()=>genMeetLink());
  const ready=title.trim()&&datetime;
  return (<Modal onClose={onClose} title="Schedule a call">
    <div style={{background:C.green+"15",border:`1px solid ${C.green}40`,borderRadius:12,padding:12,marginBottom:14,display:"flex",alignItems:"center",gap:12}}>
      <Video size={18} color={C.green} style={{flexShrink:0}}/>
      <div style={{minWidth:0}}><div style={{fontSize:10,color:C.faint,fontWeight:700,marginBottom:4}}>GOOGLE MEET — AUTO-GENERATED</div><a href={meetLink} target="_blank" rel="noopener noreferrer" style={{color:C.green,fontSize:12,fontFamily:mono,wordBreak:"break-all",textDecoration:"none"}}>{meetLink}</a></div>
    </div>
    <Field label="What's this call about?"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Pitch negotiation · Build sync · Demo" style={inp}/></Field>
    <Field label="Date & time"><input type="datetime-local" value={datetime} onChange={e=>setDatetime(e.target.value)} style={inp}/></Field>
    <Field label="Related project (optional)"><select value={projId} onChange={e=>setProjId(e.target.value)} style={{...inp,cursor:"pointer"}}><option value="">— General —</option>{projects.filter(p=>p.status!=="completed").map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></Field>
    <Field label="Agenda / who should join"><textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} style={inp} placeholder="e.g. 'Pitch leads + Rahul. Bring a draft deck.'"/></Field>
    <button onClick={()=>onSchedule({title:title.trim(),datetime,notes,projectId:projId||null,meetLink})} disabled={!ready} style={{...primaryBtn,width:"100%",background:C.green,color:"#062210",marginTop:4,fontSize:14,opacity:ready?1:0.4}}><Calendar size={15}/> Schedule & share link</button>
  </Modal>);
}

/* ════════ PRIMITIVES ════════ */
function Modal({children,onClose,title}){
  return (<div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(6,9,20,0.72)",zIndex:50,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
    <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:560,maxHeight:"92vh",overflowY:"auto",background:C.panel,border:`1px solid ${C.line}`,borderRadius:"18px 18px 0 0",padding:18,boxShadow:"0 -12px 40px rgba(0,0,0,0.6)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div style={{fontSize:11,fontWeight:700,color:C.violetLt,letterSpacing:0.6,textTransform:"uppercase"}}>{title}</div>
        <button onClick={onClose} style={{background:C.panel2,border:`1px solid ${C.line}`,borderRadius:8,padding:6,cursor:"pointer",color:C.mut,display:"flex"}}><X size={15}/></button>
      </div>{children}
    </div>
  </div>);
}
function SectionTitle({icon:Icon,title,sub}){return (<div style={{display:"flex",alignItems:"center",gap:8,margin:"18px 2px 12px"}}><Icon size={15} color={C.violetLt}/><div><div style={{fontWeight:700,fontSize:14}}>{title}</div>{sub&&<div style={{fontSize:11,color:C.faint}}>{sub}</div>}</div></div>);}
function Field({label,children}){return <div style={{marginBottom:12}}><div style={{fontSize:11,color:C.faint,marginBottom:5,fontWeight:600,letterSpacing:0.2}}>{label}</div>{children}</div>;}
function Block({label,children}){return <div style={{marginTop:14}}><div style={{fontSize:10,fontWeight:700,color:C.violetLt,letterSpacing:0.5,marginBottom:6}}>{label.toUpperCase()}</div><ul style={{margin:0,paddingLeft:16}}>{children}</ul></div>;}
function Stat({label,value,color}){return <div style={{...card,flex:1,textAlign:"center",padding:"12px 4px"}}><div style={{fontFamily:mono,fontWeight:800,fontSize:15,color}}>{value}</div><div style={{fontSize:10,color:C.faint,marginTop:2}}>{label}</div></div>;}
function Empty({text}){return <div style={{...card,textAlign:"center",color:C.faint,fontSize:13,padding:22,lineHeight:1.5}}>{text}</div>;}
function StatusBadge({label,color}){return <span style={{fontSize:9,fontWeight:700,letterSpacing:0.5,padding:"2px 8px",borderRadius:20,background:color+"22",color,border:`1px solid ${color}55`,whiteSpace:"nowrap"}}>{label}</span>;}
function Steps({step,labels}){return (<div style={{display:"flex",gap:6,marginBottom:16}}>{labels.map((l,i)=>(<div key={l} style={{flex:1,textAlign:"center"}}><div style={{height:3,borderRadius:3,background:i<=step?C.violetLt:C.line}}/><div style={{fontSize:10,marginTop:4,color:i<=step?C.violetLt:C.faint,fontWeight:600}}>{l}</div></div>))}</div>);}

const li={color:C.mut,fontSize:13,lineHeight:1.55,marginBottom:4};
const card={background:C.panel,border:`1px solid ${C.line}`,borderRadius:14,padding:14};
const inp={width:"100%",background:C.bg,border:`1px solid ${C.line}`,borderRadius:10,padding:"9px 11px",color:C.ink,fontSize:13.5,outline:"none",boxSizing:"border-box",fontFamily:"inherit"};
const primaryBtn={display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,background:C.violet,color:"#fff",border:"none",borderRadius:10,padding:"10px 14px",fontWeight:700,fontSize:13.5,cursor:"pointer"};
const goldBtn={...primaryBtn,background:C.gold,color:"#1a1505"};
const ghostBtn={...primaryBtn,background:C.panel2,color:C.ink,border:`1px solid ${C.line}`};
function chipBtn(color,solid){return {fontSize:11,fontWeight:600,padding:"4px 10px",borderRadius:20,color:solid?(solid===true?color:"#fff"):C.mut,background:solid?color+"22":C.panel2,border:`1px solid ${solid?color+"55":C.line}`};}
function chipBadge(color){return {fontSize:11,fontWeight:600,padding:"3px 9px",borderRadius:20,color,background:color+"22",border:`1px solid ${color}55`,display:"inline-block"};}
function tierBadge(color){return {fontSize:9,fontWeight:800,letterSpacing:0.5,padding:"2px 7px",borderRadius:6,color,background:color+"22",border:`1px solid ${color}55`};}
