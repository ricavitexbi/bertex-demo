import { useState, useEffect, useRef } from "react";
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, Radar, Legend
} from "recharts";

const C = {
  bg:"#070c07", panel:"#0b110b", border:"#162016", border2:"#1f2e1f",
  green:"#4dff88", greenDim:"#2a7a45", greenMid:"#1a4a28",
  text:"#b8d4b8", textMid:"#6a9a6a", textDim:"#3a5a3a",
  red:"#ff4444", yellow:"#ffcc00", teal:"#00e5cc", white:"#e8f4e8",
};

const CLUSTERS = {
  motores:   { id:"motores",   label:"Motores",   color:"#a78bfa" },
  rentaveis: { id:"rentaveis", label:"Rentáveis", color:"#4dff88" },
  nicho:     { id:"nicho",     label:"Nicho",     color:"#ffcc00" },
  prejuizo:  { id:"prejuizo",  label:"Prejuízo",  color:"#ff4444" },
};

const SKUS = [
  { id:"BX-V2538", name:"Velcro Industrial 25mm Preto",    cluster:"motores",   mc:54.1, fat:41.2, vol:1820, elast:-0.8, cli:47 },
  { id:"BX-V3850", name:"Velcro 38mm Natural Rolo 50m",    cluster:"motores",   mc:53.8, fat:38.7, vol:1540, elast:-0.9, cli:39 },
  { id:"BX-V2025", name:"Velcro Macio 20mm Branco 25m",    cluster:"motores",   mc:55.2, fat:34.9, vol:2100, elast:-0.7, cli:62 },
  { id:"BX-F5020", name:"Fita Dupla Face 50mm Industrial", cluster:"motores",   mc:52.9, fat:61.4, vol:980,  elast:-1.1, cli:28 },
  { id:"BX-T3830", name:"Tira Hook 38mm Cinza 30m",        cluster:"motores",   mc:54.7, fat:48.3, vol:1320, elast:-0.9, cli:35 },
  { id:"BX-V5010", name:"Velcro 50mm Preto Rolo 10m",      cluster:"motores",   mc:53.5, fat:29.8, vol:2450, elast:-0.6, cli:58 },
  { id:"BX-R2540", name:"Velcro Resistente 25mm Bege",     cluster:"rentaveis", mc:63.1, fat:22.4, vol:640,  elast:-0.3, cli:18 },
  { id:"BX-R1915", name:"Fita Loop 19mm Colorida 15m",     cluster:"rentaveis", mc:62.7, fat:18.9, vol:520,  elast:-0.2, cli:14 },
  { id:"BX-R5025", name:"Velcro Premium 50mm Branco",      cluster:"rentaveis", mc:64.2, fat:31.5, vol:380,  elast:-0.4, cli:12 },
  { id:"BX-R3260", name:"Tira Dupla Hook 32mm 60m",        cluster:"rentaveis", mc:61.9, fat:24.1, vol:410,  elast:-0.3, cli:16 },
  { id:"BX-R2030", name:"Velcro Automotivo 20mm 30m",      cluster:"rentaveis", mc:63.8, fat:19.7, vol:290,  elast:-0.2, cli:9  },
  { id:"BX-N1210", name:"Fecho Têxtil 12mm Especial",      cluster:"nicho",     mc:42.1, fat:8.2,  vol:180,  elast:-1.4, cli:7  },
  { id:"BX-N0810", name:"Tira Bordada 8mm Decorativa",     cluster:"nicho",     mc:38.7, fat:5.9,  vol:120,  elast:-1.6, cli:5  },
  { id:"BX-N4520", name:"Velcro Industrial 45mm 20m",      cluster:"nicho",     mc:44.3, fat:11.4, vol:210,  elast:-1.3, cli:9  },
  { id:"BX-N2208", name:"Fita Elástica 22mm 8m Colorida",  cluster:"nicho",     mc:39.5, fat:6.7,  vol:160,  elast:-1.7, cli:6  },
  { id:"BX-P0605", name:"Fecho Especial Ref.06 5m",        cluster:"prejuizo",  mc:-18.3,fat:3.1,  vol:90,   elast:-2.1, cli:3  },
  { id:"BX-P1208", name:"Tira Tecida 12mm Jacquard",       cluster:"prejuizo",  mc:-22.7,fat:2.4,  vol:70,   elast:-2.4, cli:2  },
  { id:"BX-P0904", name:"Velcro Fino 9mm Transparente",    cluster:"prejuizo",  mc:-24.1,fat:1.9,  vol:55,   elast:-2.6, cli:2  },
];

const CSTATS = {
  motores:   { skus:10, pct_skus:6.1,  fat:527, pct_fat:43.2, mc:54.3, cli:45  },
  rentaveis: { skus:20, pct_skus:12.2, fat:262, pct_fat:21.5, mc:62.9, cli:14  },
  nicho:     { skus:84, pct_skus:51.2, fat:198, pct_fat:16.2, mc:41.1, cli:7   },
  prejuizo:  { skus:50, pct_skus:30.5, fat:31,  pct_fat:2.5,  mc:-21.0,cli:3   },
};

const RADAR_DATA = [
  { m:"Margem",    motores:72, rentaveis:95, nicho:55, prejuizo:5  },
  { m:"Volume",    motores:98, rentaveis:52, nicho:28, prejuizo:12 },
  { m:"Clientes",  motores:88, rentaveis:38, nicho:18, prejuizo:8  },
  { m:"Escala",    motores:95, rentaveis:45, nicho:25, prejuizo:10 },
  { m:"Previsib.", motores:85, rentaveis:92, nicho:42, prejuizo:15 },
];

const BERTEX_CTX = `Você é o Agente de Inteligência de Portfólio da Bertex, fabricante gaúcha de componentes têxteis (velcro, fitas, tiras, fechos). Você tem acesso aos resultados de machine learning aplicado ao portfólio de 164 SKUs.

MODELO: 164 SKUs · 62 features extraídas · 6 algoritmos ensemble (K-Means, DBSCAN, Hierárquico, GMM, Spectral, Agglomerative) · confiança estatística 99,8% · 4 clusters

CLUSTERS:
1. MOTORES (10 SKUs, 6,1%): R$527k/mês (43,2% do total). MC 54,3%. ~45 clientes/SKU. Elasticidade -0,6 a -1,1. SKUs ex: BX-V2538, BX-F5020.
2. RENTÁVEIS (20 SKUs, 12,2%): R$262k/mês (21,5%). MC 62,9% (maior do portfólio). Elasticidade -0,2 a -0,4. ~14 clientes/SKU. SKUs ex: BX-R2540, BX-R5025.
3. NICHO (84 SKUs, 51,2%): R$198k/mês (16,2%). MC 41,1%. Elasticidade -1,3 a -1,7. ~7 clientes/SKU. Alto volume de SKUs, baixo volume individual.
4. PREJUÍZO (50 SKUs, 30,5%): R$31k/mês (2,5%). MC média -21,0%. Candidatos à descontinuação. SKUs ex: BX-P0605 (MC -18,3%), BX-P1208 (MC -22,7%), BX-P0904 (MC -24,1%).

RECOMENDAÇÕES:
- Rentáveis: reajuste 5-8% → +R$21k/mês sem impacto em volume (elasticidade -0,3)
- Prejuízo: descontinuar BX-P0605, BX-P1208, BX-P0904 — impacto zero no faturamento total
- Motores: adicionar variações 28mm e 42mm nos top 3 SKUs
- Nicho: reduzir 84→60 SKUs eliminando variações com <50 un/mês

PREDIÇÃO: score médio 81/100 · confiança 87% · decisão em horas vs semanas

Responda em português, de forma concisa e técnica. Use dados específicos. Seja direto como analista de dados industrial.`;

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  ::-webkit-scrollbar{width:3px;height:3px}
  ::-webkit-scrollbar-track{background:#070c07}
  ::-webkit-scrollbar-thumb{background:#2a7a45}
  .nav-i{cursor:pointer;padding:6px 14px;font-size:11px;color:#6a9a6a;letter-spacing:1px;border-bottom:2px solid transparent;transition:all .15s;white-space:nowrap;text-transform:lowercase}
  .nav-i:hover{color:#4dff88}
  .nav-i.on{color:#4dff88;border-bottom-color:#4dff88}
  .card{background:#0b110b;border:1px solid #1f2e1f;border-radius:3px;transition:border-color .15s}
  .card:hover{border-color:#2a7a45}
  .row:hover{background:rgba(77,255,136,.04)}
  .row{border-bottom:1px solid #162016;transition:background .1s}
  .btn{background:transparent;border:1px solid #2a7a45;color:#4dff88;padding:4px 12px;font-family:inherit;font-size:11px;letter-spacing:1px;cursor:pointer;border-radius:2px;transition:all .15s;text-transform:uppercase}
  .btn:hover{background:rgba(77,255,136,.1);border-color:#4dff88}
  .btn.p{background:rgba(77,255,136,.12);border-color:#4dff88}
  .btn:disabled{opacity:.35;cursor:not-allowed}
  .tag{display:inline-block;padding:1px 7px;border-radius:2px;font-size:10px;letter-spacing:.5px;border:1px solid}
  .inp{background:rgba(77,255,136,.05);border:1px solid #1f2e1f;border-radius:2px;color:#b8d4b8;font-family:inherit;font-size:12px;padding:8px 12px;outline:none;transition:border-color .15s;width:100%}
  .inp:focus{border-color:#2a7a45}
  .inp::placeholder{color:#3a5a3a}
  .chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:2px;background:rgba(77,255,136,.07);border:1px solid #1f2e1f;font-size:10px;cursor:pointer;color:#6a9a6a;transition:all .15s;white-space:nowrap}
  .chip:hover{border-color:#2a7a45;color:#4dff88}
  .fade{animation:bxF .3s ease}
  @keyframes bxF{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  .blink{animation:blk 1.4s step-end infinite}
  @keyframes blk{0%,100%{opacity:1}50%{opacity:0}}
  .scan{position:relative;overflow:hidden}
  .scan::after{content:'';position:absolute;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(77,255,136,.3),transparent);animation:sc 4s linear infinite;pointer-events:none}
  @keyframes sc{from{top:-1px}to{top:100%}}
  .dpulse{animation:dp 2s infinite}
  @keyframes dp{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}
  .min{animation:mi .2s ease}
  @keyframes mi{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
  .td{animation:td 1.2s infinite}
  .td:nth-child(2){animation-delay:.2s}
  .td:nth-child(3){animation-delay:.4s}
  @keyframes td{0%,100%{opacity:.2}50%{opacity:1}}
  input[type=range]{-webkit-appearance:none;height:3px;border-radius:2px;background:#1f2e1f;outline:none;cursor:pointer;width:100%}
  input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:#4dff88;border:1px solid #070c07}
`;

const Dot = ({color,pulse})=><div className={pulse?"dpulse":""} style={{width:7,height:7,borderRadius:"50%",background:color,flexShrink:0}}/>;
const Tag = ({label,color})=><span className="tag" style={{color,borderColor:`${color}55`,background:`${color}12`}}>{label}</span>;
const SL = ({children})=><div style={{fontSize:10,color:C.textDim,letterSpacing:2,textTransform:"uppercase",padding:"12px 0 8px"}}><span style={{color:C.greenDim}}>// </span>{children}</div>;
const KPI = ({label,value,sub,color=C.green})=>(
  <div className="card" style={{padding:"14px 16px"}}>
    <div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:6,textTransform:"uppercase"}}>{label}</div>
    <div style={{fontSize:22,color,fontFamily:"Orbitron,monospace",fontWeight:600,letterSpacing:1}}>{value}</div>
    {sub&&<div style={{fontSize:10,color:C.textMid,marginTop:4}}>{sub}</div>}
  </div>
);
const Prog = ({v,color=C.green,h=3})=>(
  <div style={{height:h,background:C.border,borderRadius:1,overflow:"hidden"}}>
    <div style={{height:"100%",width:`${v}%`,background:color,borderRadius:1,transition:"width .8s ease"}}/>
  </div>
);

export default function App(){
  const [mod,setMod]=useState("dashboard");
  const [fc,setFc]=useState(null);
  return(
    <div style={{fontFamily:"Share Tech Mono,monospace",background:C.bg,minHeight:"100vh",color:C.text,display:"flex",flexDirection:"column"}}>
      <style>{css}</style>
      <div style={{background:C.panel,borderBottom:`1px solid ${C.border2}`,padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:46,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <span style={{color:C.green,fontFamily:"Orbitron,monospace",fontWeight:700,fontSize:13,letterSpacing:2}}>[BERTEX]</span>
          <span style={{color:C.textMid,fontSize:10,letterSpacing:1}}>PORTFOLIO.INTELLIGENCE</span>
          <div style={{width:1,height:18,background:C.border}}/>
          <span style={{fontSize:9,color:C.textDim,letterSpacing:1}}>VITEX<span style={{color:C.greenDim}}>BI</span></span>
        </div>
        <div style={{display:"flex",gap:0}}>
          {[["dashboard","dashboard"],["clusters","clusters"],["portfolio","otimização"],["predicao","predição"],["assistente","assistente_ia"]].map(([id,lbl])=>(
            <div key={id} className={`nav-i ${mod===id?"on":""}`} onClick={()=>setMod(id)}>{lbl}</div>
          ))}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10,fontSize:10}}>
          <Dot color={C.green} pulse/>
          <span style={{color:C.textDim}}>164 SKUs · 99.8% conf.</span>
          <div style={{width:1,height:14,background:C.border}}/>
          <span style={{color:C.textMid}}>bertex@vitex.ai</span>
        </div>
      </div>

      <div style={{flex:1,overflow:"hidden"}}>
        {mod==="dashboard" &&<Dashboard setMod={setMod} setFc={setFc}/>}
        {mod==="clusters"  &&<Clusters fc={fc} setFc={setFc}/>}
        {mod==="portfolio" &&<Portfolio/>}
        {mod==="predicao"  &&<Predicao/>}
        {mod==="assistente"&&<Assistente/>}
      </div>

      <div style={{height:20,background:C.panel,borderTop:`1px solid ${C.border}`,display:"flex",alignItems:"center",padding:"0 20px",gap:16,fontSize:9,color:C.textDim,letterSpacing:1}}>
        <span>// TELA_{mod.toUpperCase()}</span>
        <span style={{color:C.border}}>·</span>
        <span>K-MEANS + DBSCAN + HIERÁRQUICO + GMM + SPECTRAL + AGGLOMERATIVE</span>
        <span style={{marginLeft:"auto"}}>VITEX ARTIFICIAL INTELLIGENCE · CAXIAS DO SUL – RS</span>
      </div>
    </div>
  );
}

function Dashboard({setMod,setFc}){
  return(
    <div className="fade" style={{padding:"20px 24px",overflow:"auto",height:"calc(100vh - 66px)"}}>
      <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:4}}>
        <span style={{fontFamily:"Orbitron,monospace",fontSize:17,fontWeight:600,color:C.white}}>Dashboard</span>
        <span style={{fontSize:10,color:C.textMid}}>// análise de portfólio · 164 SKUs · 62 features · modelo ensemble</span>
      </div>
      <div style={{fontSize:9,color:C.textDim,marginBottom:18}}>última execução: <span style={{color:C.green}}>hoje · confiança estatística 99.8% · 6 algoritmos convergentes</span></div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:14}}>
        <KPI label="Faturamento Portfólio" value="R$ 1,22M" sub="/mês · 164 SKUs ativos" color={C.green}/>
        <KPI label="Margem Média Pond." value="49,1%" sub="MC bruta · ponderada por volume" color={C.teal}/>
        <KPI label="Oportunidade Imediata" value="+R$21k" sub="/mês · cluster Rentáveis · reajuste 5–8%" color={C.yellow}/>
        <KPI label="SKUs p/ Descontinuar" value="3" sub="cluster Prejuízo · impacto zero no fat." color={C.red}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.5fr 1fr",gap:10,marginBottom:14}}>
        <div className="card" style={{padding:"14px 16px"}}>
          <SL>Faturamento por cluster (R$k/mês)</SL>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={Object.entries(CSTATS).map(([k,v])=>({name:CLUSTERS[k].label,fat:v.fat,color:CLUSTERS[k].color}))} margin={{top:0,right:0,bottom:0,left:-10}}>
              <CartesianGrid strokeDasharray="2 4" stroke={C.border}/>
              <XAxis dataKey="name" tick={{fill:C.textMid,fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:C.textDim,fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}k`}/>
              <Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.border2}`,fontSize:10,fontFamily:"Share Tech Mono,monospace"}} formatter={v=>[`R$ ${v}k/mês`,"fat."]}/>
              <Bar dataKey="fat" radius={[2,2,0,0]}>
                {Object.entries(CSTATS).map(([k])=><Cell key={k} fill={CLUSTERS[k].color} fillOpacity={0.8}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{padding:"14px 16px"}}>
          <SL>Radar · perfil comparativo por cluster</SL>
          <ResponsiveContainer width="100%" height={170}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke={C.border}/>
              <PolarAngleAxis dataKey="m" tick={{fill:C.textDim,fontSize:9}}/>
              {Object.entries(CLUSTERS).map(([k,c])=>(
                <Radar key={k} name={c.label} dataKey={k} stroke={c.color} fill={c.color} fillOpacity={0.08} strokeWidth={1.5} dot={false}/>
              ))}
              <Legend iconSize={6} iconType="circle" wrapperStyle={{fontSize:9,paddingTop:4}}/>
              <Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.border2}`,fontSize:9,fontFamily:"Share Tech Mono,monospace"}}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <SL>Clusters estratégicos — clique para detalhar</SL>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:14}}>
        {Object.entries(CLUSTERS).map(([k,c])=>{
          const s=CSTATS[k];
          return(
            <div key={k} className="card" style={{padding:"14px 16px",borderLeft:`2px solid ${c.color}`,cursor:"pointer"}} onClick={()=>{setFc(k);setMod("clusters");}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <Dot color={c.color}/>
                <span style={{color:c.color,fontSize:11,fontFamily:"Orbitron,monospace",fontWeight:600}}>{c.label.toUpperCase()}</span>
                <span style={{marginLeft:"auto",color:C.textDim,fontSize:9}}>{s.skus} SKUs</span>
              </div>
              <div style={{fontSize:18,color:C.white,fontFamily:"Orbitron,monospace",fontWeight:600,marginBottom:2}}>R$ {s.fat}k</div>
              <div style={{fontSize:9,color:C.textDim,marginBottom:8}}>/mês · {s.pct_fat}% do portfólio</div>
              <Prog v={s.pct_fat} color={c.color}/>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:8,fontSize:10}}>
                <span style={{color:C.textDim}}>MC</span>
                <span style={{color:s.mc<0?C.red:C.green}}>{s.mc>0?"+":""}{s.mc}%</span>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:10}}>
                <span style={{color:C.textDim}}>Clientes/SKU</span>
                <span style={{color:C.textMid}}>~{s.cli}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{background:`${C.green}0a`,border:`1px solid ${C.greenDim}`,borderRadius:3,padding:"10px 16px",display:"flex",alignItems:"center",gap:12,fontSize:11}}>
        <span style={{color:C.green,flexShrink:0}}>►</span>
        <span style={{color:C.greenDim,flexShrink:0}}>agente_portfólio · insight automático</span>
        <span style={{color:C.textMid}}>Cluster Rentáveis (elasticidade -0,3): reajuste 5–8% projeta +R$21k/mês. Cluster Prejuízo: BX-P0605, BX-P1208, BX-P0904 com MC -21% → descontinuação imediata sem impacto no faturamento.</span>
        <button className="btn p" style={{marginLeft:"auto",flexShrink:0}} onClick={()=>setMod("assistente")}>ver_análise →</button>
      </div>
    </div>
  );
}

function Clusters({fc,setFc}){
  const filtered=fc?SKUS.filter(s=>s.cluster===fc):SKUS;
  return(
    <div className="fade" style={{padding:"20px 24px",overflow:"auto",height:"calc(100vh - 66px)"}}>
      <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:4}}>
        <span style={{fontFamily:"Orbitron,monospace",fontSize:17,fontWeight:600,color:C.white}}>Mapa de Clusters</span>
        <span style={{fontSize:10,color:C.textMid}}>// PCA 2D · MC × Faturamento · tamanho = volume</span>
        {fc&&<button className="btn" style={{marginLeft:8,fontSize:10}} onClick={()=>setFc(null)}>✕ limpar</button>}
      </div>
      <div style={{fontSize:9,color:C.textDim,marginBottom:14}}>{filtered.length} SKUs{fc?` · filtro: ${CLUSTERS[fc].label}`:""}</div>

      <div style={{display:"grid",gridTemplateColumns:"1.6fr 1fr",gap:10,marginBottom:14}}>
        <div className="card" style={{padding:"14px 16px"}}>
          <SL>MC (%) × Faturamento · tamanho proporcional ao volume mensal</SL>
          <ResponsiveContainer width="100%" height={290}>
            <ScatterChart margin={{top:10,right:10,bottom:20,left:0}}>
              <CartesianGrid strokeDasharray="2 4" stroke={C.border}/>
              <XAxis dataKey="mc" type="number" domain={[-30,75]} tick={{fill:C.textDim,fontSize:9}} axisLine={false} tickLine={false} unit="%" label={{value:"Margem de Contribuição (%)",position:"insideBottom",offset:-8,fill:C.textDim,fontSize:9}}/>
              <YAxis dataKey="fat" tick={{fill:C.textDim,fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`R$${v}k`}/>
              <ZAxis dataKey="vol" range={[30,350]}/>
              <Tooltip contentStyle={{background:C.panel,border:`1px solid ${C.border2}`,fontSize:10,fontFamily:"Share Tech Mono,monospace"}}
                content={({payload})=>{
                  if(!payload?.length)return null;
                  const d=payload[0].payload,c=CLUSTERS[d.cluster];
                  return(
                    <div style={{background:C.panel,border:`1px solid ${c.color}55`,borderRadius:2,padding:"8px 12px",fontSize:10}}>
                      <div style={{color:c.color,marginBottom:4}}>{d.id}</div>
                      <div style={{color:C.textMid,marginBottom:4}}>{d.name}</div>
                      <div style={{color:C.textDim}}>MC: <span style={{color:d.mc<0?C.red:C.green}}>{d.mc}%</span> · Fat: R${d.fat}k · Vol: {d.vol.toLocaleString()}</div>
                    </div>
                  );
                }}
              />
              {Object.entries(CLUSTERS).map(([k,c])=>(
                <Scatter key={k} name={c.label} data={SKUS.filter(s=>s.cluster===k)} fill={c.color} fillOpacity={fc&&fc!==k?.15:.8}/>
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:8}}>
          <SL>Perfil dos clusters — clique para filtrar</SL>
          {Object.entries(CLUSTERS).map(([k,c])=>{
            const s=CSTATS[k],sel=fc===k;
            return(
              <div key={k} onClick={()=>setFc(sel?null:k)} style={{border:`1px solid ${sel?c.color+"66":C.border}`,borderLeft:`2px solid ${c.color}`,padding:"10px 12px",cursor:"pointer",background:sel?`${c.color}0a`:"transparent",transition:"all .15s",borderRadius:2}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                  <Dot color={c.color}/>
                  <span style={{color:c.color,fontSize:10,fontFamily:"Orbitron,monospace",fontWeight:600}}>{c.label}</span>
                  <span style={{marginLeft:"auto",color:C.textDim,fontSize:9}}>{s.skus} SKUs · {s.pct_skus}%</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:4,fontSize:10}}>
                  {[["Fat.",`R$${s.fat}k`,""],["% Fat",`${s.pct_fat}%`,""],["MC",`${s.mc>0?"+":""}${s.mc}%`,s.mc<0?"red":""]].map(([l,v,r],i)=>(
                    <div key={i}><div style={{color:C.textDim}}>{l}</div><div style={{color:r==="red"?C.red:C.white}}>{v}</div></div>
                  ))}
                </div>
                <div style={{marginTop:8}}><Prog v={s.pct_fat} color={c.color}/></div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{overflow:"hidden"}}>
        <div style={{padding:"8px 14px",borderBottom:`1px solid ${C.border}`}}>
          <SL>SKUs · tabela detalhada · {filtered.length} itens</SL>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
            <thead>
              <tr style={{borderBottom:`1px solid ${C.border2}`}}>
                {["N° SKU","Produto","Cluster","MC %","Fat. Mensal","Volume","Elasticidade","Clientes"].map(h=>(
                  <th key={h} style={{textAlign:"left",padding:"7px 12px",fontSize:9,color:C.textDim,letterSpacing:1,fontWeight:400,textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(s=>{
                const c=CLUSTERS[s.cluster];
                return(
                  <tr key={s.id} className="row">
                    <td style={{padding:"7px 12px",color:C.green,whiteSpace:"nowrap"}}>{s.id}</td>
                    <td style={{padding:"7px 12px",color:C.text}}>{s.name}</td>
                    <td style={{padding:"7px 12px"}}><Tag label={c.label} color={c.color}/></td>
                    <td style={{padding:"7px 12px",color:s.mc<0?C.red:C.green}}>{s.mc>0?"+":""}{s.mc}%</td>
                    <td style={{padding:"7px 12px",color:C.teal}}>R$ {s.fat}k</td>
                    <td style={{padding:"7px 12px",color:C.textMid}}>{s.vol.toLocaleString()}</td>
                    <td style={{padding:"7px 12px",color:Math.abs(s.elast)>1.5?C.red:C.textMid}}>{s.elast}</td>
                    <td style={{padding:"7px 12px",color:C.textMid}}>{s.cli}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Portfolio(){
  const recs=[
    {cluster:"motores",icon:"▲",titulo:"Escalar",urgencia:"média",impacto:"+R$ 18k/mês com variações",
     acoes:["Manter 100% do portfólio: 10 SKUs geram 43% do faturamento (R$527k/mês)","Adicionar variações 28mm e 42mm nos top 3 SKUs — demanda latente confirmada","Priorizar disponibilidade de estoque — ruptura impacta 43% da receita total","Não alterar preço: elasticidade -0,8 indica sensibilidade moderada"]},
    {cluster:"rentaveis",icon:"⬆",titulo:"Precificar",urgencia:"alta",impacto:"+R$ 21k/mês (ação imediata)",
     acoes:["Aplicar reajuste 5–8% imediatamente — elasticidade -0,3 indica baixa sensibilidade","Projeção: +R$21k/mês em margem adicional sem redução de volume","Investir em posicionamento premium: MC 62,9% sustenta comunicação de valor","Expandir cobertura: 14 clientes/SKU — alto potencial de penetração"]},
    {cluster:"nicho",icon:"◈",titulo:"Racionalizar",urgencia:"baixa",impacto:"Redução 30% SKUs baixo giro",
     acoes:["Reduzir portfólio de 84 para ~60 SKUs: eliminar variações com <50 un/mês","Manter SKUs com clientes de alto valor ou contratos específicos","Avaliar precificação premium (+15–20%): clientes nicho menos sensíveis","Consolidar variações de cor sem diferenciação estratégica"]},
    {cluster:"prejuizo",icon:"▼",titulo:"Descontinuar",urgencia:"crítica",impacto:"Elimina R$ 7k/mês em prejuízo",
     acoes:["Descontinuar BX-P0605, BX-P1208, BX-P0904 — MC de -18% a -24%","Impacto zero no faturamento total (<0,6% da receita combinada)","Liberar capacidade produtiva para Motores e Rentáveis","Comunicar transição a clientes afetados com 60 dias de antecedência"]},
  ];
  const urgC={alta:C.yellow,crítica:C.red,média:C.teal,baixa:C.textMid};
  return(
    <div className="fade" style={{padding:"20px 24px",overflow:"auto",height:"calc(100vh - 66px)"}}>
      <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:4}}>
        <span style={{fontFamily:"Orbitron,monospace",fontSize:17,fontWeight:600,color:C.white}}>Otimização de Portfólio</span>
        <span style={{fontSize:10,color:C.textMid}}>// recomendações derivadas dos 4 clusters estratégicos</span>
      </div>
      <div style={{background:`${C.green}0d`,border:`1px solid ${C.greenDim}`,borderRadius:3,padding:"12px 20px",margin:"14px 0 16px",display:"flex",alignItems:"center",gap:24}}>
        <div><div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:2}}>OPORTUNIDADE IMEDIATA</div><div style={{fontFamily:"Orbitron,monospace",fontSize:26,fontWeight:700,color:C.green}}>+R$ 21k/mês</div><div style={{fontSize:10,color:C.textMid,marginTop:2}}>reajuste 5–8% · cluster Rentáveis · elasticidade -0,3</div></div>
        <div style={{width:1,height:44,background:C.border}}/>
        <div><div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:2}}>DESCONTINUAÇÃO</div><div style={{fontFamily:"Orbitron,monospace",fontSize:26,fontWeight:700,color:C.red}}>3 SKUs</div><div style={{fontSize:10,color:C.textMid,marginTop:2}}>BX-P0605 · BX-P1208 · BX-P0904</div></div>
        <div style={{width:1,height:44,background:C.border}}/>
        <div><div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:2}}>RACIONALIZAÇÃO NICHO</div><div style={{fontFamily:"Orbitron,monospace",fontSize:26,fontWeight:700,color:C.yellow}}>84 → 60</div><div style={{fontSize:10,color:C.textMid,marginTop:2}}>SKUs com &lt;50 un/mês</div></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        {recs.map(r=>{
          const c=CLUSTERS[r.cluster];
          return(
            <div key={r.cluster} className="card" style={{padding:"16px",borderTop:`2px solid ${c.color}`}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <span style={{color:c.color}}>{r.icon}</span>
                <span style={{fontFamily:"Orbitron,monospace",fontWeight:600,fontSize:11,color:c.color}}>{c.label.toUpperCase()}</span>
                <span style={{color:C.textDim,fontSize:10}}>// {r.titulo}</span>
                <span style={{marginLeft:"auto",fontSize:9,color:urgC[r.urgencia]}}>urgência: {r.urgencia}</span>
              </div>
              {r.acoes.map((a,i)=>(
                <div key={i} style={{display:"flex",gap:8,marginBottom:7,fontSize:11,color:C.textMid,lineHeight:1.5}}>
                  <span style={{color:c.color,flexShrink:0}}>›</span><span>{a}</span>
                </div>
              ))}
              <div style={{borderTop:`1px solid ${C.border}`,marginTop:10,paddingTop:8,display:"flex",justifyContent:"space-between",fontSize:10}}>
                <span style={{color:C.textDim}}>impacto projetado</span>
                <span style={{color:c.color}}>{r.impacto}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Predicao(){
  const [form,setForm]=useState({largura:32,rolo:50,preco:45,cat:"velcro",mkt:"industrial"});
  const [result,setResult]=useState(null);
  const [loading,setLoading]=useState(false);
  const [log,setLog]=useState([]);
  const run=()=>{
    setLoading(true);setResult(null);setLog([]);
    const steps=["Normalizando 62 features...","Rodando ensemble (6 algoritmos)...","Calculando probabilidades de cluster...","Gerando score de viabilidade..."];
    steps.forEach((s,i)=>setTimeout(()=>setLog(l=>[...l,s]),i*500));
    setTimeout(()=>{
      const score=Math.min(95,Math.max(38,(form.largura>20&&form.largura<45?20:5)+(form.rolo>25&&form.rolo<75?15:5)+(form.mkt==="industrial"?20:form.mkt==="automotivo"?15:5)+(form.preco>20&&form.preco<80?18:6)+Math.floor(Math.random()*12)));
      const cluster=score>=75?"rentaveis":score>=55?"motores":score>=40?"nicho":"prejuizo";
      const conf=Math.min(94,score+Math.floor(Math.random()*8));
      const fat=(cluster==="motores"?(18+Math.random()*25):cluster==="rentaveis"?(12+Math.random()*15):(3+Math.random()*8)).toFixed(1);
      setResult({score,cluster,conf,fat,rec:score>=70?"LANÇAR":score>=50?"REVISAR":"NÃO LANÇAR"});
      setLoading(false);
    },2400);
  };
  return(
    <div className="fade" style={{padding:"20px 24px",overflow:"auto",height:"calc(100vh - 66px)"}}>
      <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:4}}>
        <span style={{fontFamily:"Orbitron,monospace",fontSize:17,fontWeight:600,color:C.white}}>Predição Pré-Lançamento</span>
        <span style={{fontSize:10,color:C.textMid}}>// classifique um produto antes do lançamento · score médio 81/100 · conf. 87%</span>
      </div>
      <div style={{fontSize:9,color:C.textDim,marginBottom:18}}>engine treinado com 164 SKUs · 62 features · decisão de semanas para horas</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <div className="card" style={{padding:"18px"}}>
          <SL>Características do novo produto</SL>
          {[{label:"Largura (mm)",key:"largura",min:5,max:100,unit:"mm"},{label:"Comprimento do rolo (m)",key:"rolo",min:5,max:200,step:5,unit:"m"},{label:"Preço unitário (R$)",key:"preco",min:5,max:200,step:5,unit:"R$"}].map(f=>(
            <div key={f.key} style={{marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.textMid,marginBottom:7}}>
                <span>{f.label}</span><span style={{color:C.green}}>{f.unit} {form[f.key]}</span>
              </div>
              <input type="range" min={f.min} max={f.max} step={f.step||1} value={form[f.key]} onChange={e=>{setForm(p=>({...p,[f.key]:+e.target.value}));setResult(null);}}/>
            </div>
          ))}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
            {[{label:"Categoria",key:"cat",opts:["velcro","tira","fita","fecho"]},{label:"Mercado-alvo",key:"mkt",opts:["industrial","automotivo","moda","esportivo"]}].map(f=>(
              <div key={f.key}>
                <div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:7,textTransform:"uppercase"}}>{f.label}</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                  {f.opts.map(o=>(
                    <button key={o} className="btn" style={{background:form[f.key]===o?"rgba(77,255,136,.12)":"transparent",borderColor:form[f.key]===o?C.green:C.border2,color:form[f.key]===o?C.green:C.textMid,fontSize:9,padding:"3px 9px"}} onClick={()=>{setForm(p=>({...p,[f.key]:o}));setResult(null);}}>{o}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button className="btn p" disabled={loading} onClick={run} style={{width:"100%",padding:"9px",fontSize:11,letterSpacing:2}}>{loading?"processando...":"► executar_predição"}</button>
          {log.length>0&&(
            <div style={{marginTop:10,borderTop:`1px solid ${C.border}`,paddingTop:8}}>
              {log.map((l,i)=><div key={i} style={{fontSize:9,color:C.greenDim,marginBottom:2}}><span style={{color:C.green}}>› </span>{l}</div>)}
              {loading&&<span className="blink" style={{fontSize:10,color:C.green}}>█</span>}
            </div>
          )}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <div className="card scan" style={{padding:"18px",minHeight:190}}>
            <SL>Resultado da classificação</SL>
            {!result&&!loading&&<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:110,color:C.textDim,fontSize:11,flexDirection:"column",gap:8}}><span style={{fontSize:20,opacity:.4}}>◎</span>configure e execute a predição</div>}
            {loading&&!result&&<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:110,gap:6}}>{[0,1,2].map(i=><div key={i} className="td" style={{width:7,height:7,borderRadius:"50%",background:C.green}}/>)}</div>}
            {result&&!loading&&(()=>{
              const c=CLUSTERS[result.cluster],rC=result.rec==="LANÇAR"?C.green:result.rec==="REVISAR"?C.yellow:C.red;
              return(
                <div className="fade">
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                    <Dot color={c.color}/><span style={{fontFamily:"Orbitron,monospace",fontSize:15,fontWeight:700,color:c.color}}>{c.label.toUpperCase()}</span>
                    <Tag label={`${result.conf}% conf.`} color={c.color}/>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
                    {[["Score",`${result.score}/100`,result.score>=70?C.green:result.score>=50?C.yellow:C.red],["Fat. Proj.",`R$ ${result.fat}k/mês`,C.teal],["Decisão",result.rec,rC]].map(([l,v,cl])=>(
                      <div key={l} style={{background:"rgba(255,255,255,.03)",border:`1px solid ${C.border}`,borderRadius:2,padding:"9px 11px"}}>
                        <div style={{fontSize:9,color:C.textDim,letterSpacing:1,marginBottom:5,textTransform:"uppercase"}}>{l}</div>
                        <div style={{fontSize:14,color:cl,fontFamily:"Orbitron,monospace",fontWeight:600}}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <Prog v={result.score} color={result.score>=70?C.green:result.score>=50?C.yellow:C.red} h={4}/>
                </div>
              );
            })()}
          </div>
          <div className="card" style={{padding:"14px 16px"}}>
            <SL>Benchmark vs. portfólio atual</SL>
            {Object.entries(CLUSTERS).map(([k,c])=>{
              const s=CSTATS[k];
              return(
                <div key={k} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,opacity:result&&result.cluster!==k?.3:1,transition:"opacity .3s"}}>
                  <Dot color={c.color}/><span style={{color:c.color,fontSize:9,width:70}}>{c.label}</span>
                  <div style={{flex:1}}><Prog v={s.pct_fat} color={c.color}/></div>
                  <span style={{fontSize:9,color:C.textDim,width:60,textAlign:"right"}}>MC {s.mc>0?"+":""}{s.mc}%</span>
                  {result?.cluster===k&&<span style={{fontSize:9,color:c.color}}>◄</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Assistente(){
  const [msgs,setMsgs]=useState([{role:"assistant",text:"Olá! Sou o Agente de Inteligência de Portfólio da Bertex, conectado ao modelo ensemble (164 SKUs · 62 features · 4 clusters · 99,8% confiança).\n\nConsulte clusters, analise SKUs específicos, identifique oportunidades de margem ou simule estratégias — em linguagem natural."}]);
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(false);
  const [agentLog,setAgentLog]=useState(["Modelo ensemble carregado","164 SKUs indexados","Clusters disponíveis","Pronto para consultas"]);
  const bottomRef=useRef(null);

  const shortcuts=["quais SKUs devo descontinuar?","onde está a maior oportunidade de margem?","explique o cluster Motores","impacto do reajuste de preço nos Rentáveis","qual SKU tem melhor performance?","como funciona o modelo de predição?","compare os clusters Motores e Rentáveis"];

  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[msgs,loading]);

  const send=async(text)=>{
    const t=text||input.trim();
    if(!t)return;
    setInput("");
    setMsgs(m=>[...m,{role:"user",text:t}]);
    setLoading(true);
    const shortLog=t.length>30?t.slice(0,28)+"...":t;
    setAgentLog(l=>[...l,`Query: "${shortLog}"`]);
    try{
      const history=msgs.map(m=>({role:m.role,content:m.text}));
      const res=await fetch("/api/chat",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:BERTEX_CTX,messages:[...history,{role:"user",content:t}]})
      });
      const data=await res.json();
      const reply=data.content?.find(b=>b.type==="text")?.text||"Erro ao processar resposta.";
      setMsgs(m=>[...m,{role:"assistant",text:reply}]);
      setAgentLog(l=>[...l,"Resposta gerada"]);
    }catch(e){
      setMsgs(m=>[...m,{role:"assistant",text:"Erro de conexão. Verifique a rede."}]);
    }
    setLoading(false);
  };

  return(
    <div className="fade" style={{display:"flex",height:"calc(100vh - 66px)",overflow:"hidden"}}>
      <div style={{flex:1,display:"flex",flexDirection:"column",borderRight:`1px solid ${C.border}`}}>
        <div style={{padding:"12px 20px",borderBottom:`1px solid ${C.border}`,background:C.panel,flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontFamily:"Orbitron,monospace",fontSize:15,fontWeight:600,color:C.white}}>Assistente MROps</span>
            <Tag label="RAG · PORTFOLIO DATA" color={C.green}/>
            <Tag label="REAL-TIME" color={C.teal}/>
          </div>
          <div style={{fontSize:9,color:C.textDim,marginTop:3}}>// consultas em linguagem natural · clusters · SKUs · margens · estratégia de portfólio</div>
        </div>

        <div style={{flex:1,overflow:"auto",padding:"16px 20px",display:"flex",flexDirection:"column",gap:12}}>
          {msgs.map((m,i)=>(
            <div key={i} className="min" style={{display:"flex",gap:10,flexDirection:m.role==="user"?"row-reverse":"row",alignItems:"flex-start"}}>
              {m.role==="assistant"&&(
                <div style={{width:28,height:28,borderRadius:3,background:`${C.green}22`,border:`1px solid ${C.greenDim}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:11,color:C.green,fontFamily:"Orbitron,monospace"}}>B</div>
              )}
              <div style={{maxWidth:"74%",background:m.role==="user"?`${C.green}0f`:C.panel,border:`1px solid ${m.role==="user"?C.greenDim:C.border2}`,borderRadius:3,padding:"10px 14px",fontSize:12,color:C.text,lineHeight:1.75,whiteSpace:"pre-wrap"}}>
                {m.role==="assistant"&&<div style={{fontSize:9,color:C.greenDim,letterSpacing:1,marginBottom:5}}>agente_portfólio · bertex_intelligence</div>}
                {m.text}
              </div>
              {m.role==="user"&&(
                <div style={{width:28,height:28,borderRadius:3,background:`${C.teal}22`,border:`1px solid ${C.teal}55`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:11,color:C.teal,fontFamily:"Orbitron,monospace"}}>U</div>
              )}
            </div>
          ))}
          {loading&&(
            <div className="min" style={{display:"flex",gap:10,alignItems:"flex-start"}}>
              <div style={{width:28,height:28,borderRadius:3,background:`${C.green}22`,border:`1px solid ${C.greenDim}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:11,color:C.green,fontFamily:"Orbitron,monospace"}}>B</div>
              <div style={{background:C.panel,border:`1px solid ${C.border2}`,borderRadius:3,padding:"11px 15px",display:"flex",gap:5,alignItems:"center"}}>
                {[0,1,2].map(i=><div key={i} className="td" style={{width:6,height:6,borderRadius:"50%",background:C.green}}/>)}
                <span style={{fontSize:9,color:C.textDim,marginLeft:6}}>processando...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        <div style={{padding:"6px 20px 8px",borderTop:`1px solid ${C.border}`,display:"flex",flexWrap:"wrap",gap:5,flexShrink:0}}>
          {shortcuts.map(s=>(
            <div key={s} className="chip" onClick={()=>send(s)}>{s}</div>
          ))}
        </div>

        <div style={{padding:"10px 20px",borderTop:`1px solid ${C.border}`,display:"flex",gap:8,flexShrink:0}}>
          <span style={{color:C.greenDim,fontSize:14,display:"flex",alignItems:"center"}}>+</span>
          <input className="inp" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()} placeholder="_ consulte clusters, SKUs, margens, estratégias de portfólio..." disabled={loading}/>
          <button className="btn p" onClick={()=>send()} disabled={loading||!input.trim()} style={{padding:"8px 18px",fontSize:13,flexShrink:0}}>→</button>
        </div>
      </div>

      <div style={{width:220,padding:"14px",overflow:"auto",flexShrink:0}}>
        <SL>Fontes de dados</SL>
        {[["Modelo Ensemble","LIVE",C.green],["164 SKUs · 62 features","OK",C.green],["4 Clusters estratégicos","OK",C.green],["Módulo de Predição","OK",C.green]].map(([l,s,c])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 8px",borderBottom:`1px solid ${C.border}`,fontSize:10}}>
            <span style={{color:C.textMid}}>{l}</span>
            <Tag label={s} color={c}/>
          </div>
        ))}

        <SL>Log do agente</SL>
        {[...agentLog].reverse().slice(0,10).map((l,i)=>(
          <div key={i} style={{fontSize:9,color:i===0?C.green:C.textDim,padding:"4px 0",borderBottom:`1px solid ${C.border}`,display:"flex",gap:5}}>
            <span style={{color:i===0?C.green:C.greenDim,flexShrink:0}}>●</span>{l}
          </div>
        ))}

        <SL>Sessão atual</SL>
        <div style={{fontSize:9,color:C.textDim,lineHeight:2.2}}>
          <div>usuário: <span style={{color:C.textMid}}>bertex_demo</span></div>
          <div>perfil: <span style={{color:C.textMid}}>analista_sênior</span></div>
          <div>acesso: <span style={{color:C.textMid}}>portfólio + predição</span></div>
          <div>mensagens: <span style={{color:C.textMid}}>{msgs.length}</span></div>
        </div>
      </div>
    </div>
  );
}
