"use client";

import { useEffect, useState } from "react";
import { Activity, AudioLines, Clock3, Crown, Headphones, Mic, MicOff, Play, Settings2, ShieldCheck, Sparkles, Users, Vote, Volume2, X, BrainCircuit, LoaderCircle } from "lucide-react";
import { participants, topics } from "@/lib/participants";
import LiveAvatarPanel from "@/components/live-avatar-panel";

type EngineInfo = { id: string; name: string };
type EngineStatus = "ready" | "thinking" | "done" | "error";
type TranscriptEntry = { participantId: string; participantName: string; content: string; model: string; provider?: string };

export default function Home() {
 const [live,setLive]=useState(false);
 const [topic,setTopic]=useState<{category:string;title:string}|null>(null);
 const [turn,setTurn]=useState(-1);
 const [round,setRound]=useState(1);
 const [mic,setMic]=useState(false);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("Sala pronta. Inicie uma reunião para sortear o tema.");
 const [engineMap,setEngineMap]=useState<Record<string,EngineInfo>>({});
 const [engineStatus,setEngineStatus]=useState<Record<string,EngineStatus>>({});
 const [transcript,setTranscript]=useState<TranscriptEntry[]>([]);
 const [engineProvider,setEngineProvider]=useState("FreeLLM / Kilo Gateway");

 useEffect(()=>{
  fetch("/api/ai/models").then(async response=>{
   if(!response.ok) throw new Error("Não foi possível consultar os motores gratuitos.");
   const data=await response.json();
   const mapped:Record<string,EngineInfo>={};
   for(const item of data.participants||[]) mapped[item.id]=item.engine;
   setEngineMap(mapped);
   setEngineProvider(data.provider||"FreeLLM / Kilo Gateway");
  }).catch(error=>setNotice(error instanceof Error?error.message:"Falha ao carregar os motores IA."));
 },[]);

 async function runAI(index:number,currentTopic:{category:string;title:string},history:TranscriptEntry[]){
  const participant=participants[index];
  setBusy(true);
  setEngineStatus(old=>({...old,[participant.id]:"thinking"}));
  setNotice(participant.name+" está analisando o tema e as falas anteriores...");
  try{
   const response=await fetch("/api/ai/respond",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
     participantId:participant.id,
     topic:currentTopic.title,
     history:history.map(item=>({speaker:item.participantName,content:item.content}))
    })
   });
   const data=await response.json();
   if(!response.ok) throw new Error(data.error||"O motor de IA não respondeu.");
   const entry:TranscriptEntry={
    participantId:participant.id,
    participantName:participant.name,
    content:data.content,
    model:data.model,
    provider:data.provider
   };
   setTranscript(old=>[...old,entry]);
   setEngineStatus(old=>({...old,[participant.id]:"done"}));
   setNotice(participant.name+" concluiu sua intervenção usando "+data.model+".");
  }catch(error){
   setEngineStatus(old=>({...old,[participant.id]:"error"}));
   setNotice(error instanceof Error?error.message:"Falha na resposta da IA.");
  }finally{setBusy(false);}
 }

 function start(){
  const pool=topics.filter(t=>t.title!==topic?.title);
  const selected=pool[Math.floor(Math.random()*pool.length)];
  setTopic(selected);
  setLive(true);
  setTurn(0);
  setRound(1);
  setTranscript([]);
  setEngineStatus({});
  void runAI(0,selected,[]);
 }
 function next(){
  if(busy||!topic)return;
  const nextIndex=turn<0?0:turn+1;
  if(nextIndex>=participants.length){
   setTurn(-1);
   setRound(value=>value+1);
   setNotice("Rodada concluída. Clique em Próximo participante para iniciar uma nova rodada.");
   return;
  }
  setTurn(nextIndex);
  void runAI(nextIndex,topic,transcript);
 }
 function end(){
  setLive(false);
  setTurn(-1);
  setMic(false);
  setBusy(false);
  setNotice("Reunião encerrada.");
 }

 const statusLabel=(status:EngineStatus|undefined)=>status==="thinking"?"PENSANDO":status==="done"?"JÁ FALOU":status==="error"?"FALHA":"PRONTO";

 return <main className="shell">
  <aside className="sidebar">
   <div className="brand"><div className="brandmark"><AudioLines/></div><div><b>MESA <em>10</em></b><small>CONSELHO DE INTELIGÊNCIAS</small></div></div>
   <label>ESPAÇO DE TRABALHO</label>
   <div className="nav active"><Users/> Sala de reuniões</div>
   <div className="nav" onClick={()=>setNotice("Central de inteligências será implementada na próxima etapa.")}><Sparkles/> Inteligências <small>EM BREVE</small></div>
   <div className="nav" onClick={()=>setNotice("Histórico será conectado ao Supabase.")}><Clock3/> Histórico</div>
   <div className="nav" onClick={()=>setNotice("Configurações de modelos, APIs e vozes serão implementadas.")}><Settings2/> Configurações</div>
   <div className="sidebottom">
    <div className="secure"><ShieldCheck/><span><b>Ambiente protegido</b><small>Credenciais mantidas fora da interface.</small></span></div>
    <div className="user"><div>J</div><span><b>Jorge</b><small>Presidente da mesa</small></span><Crown/></div>
   </div>
  </aside>
  <section className="main">
   <header><span>Conselho　/　<b>Sala principal</b></span><span className="env"><i/> AMBIENTE DE DEMONSTRAÇÃO</span></header>
   <div className="content">
    <div className="heading"><div><label>SEU CONSELHO, SUAS REGRAS</label><h1>Sala de reuniões</h1><p>Dez perspectivas artificiais. Uma conversa conduzida por você.</p></div><span className="pill"><i className={live?"green":"gray"}/>{live?"REUNIÃO EM ANDAMENTO":"AGUARDANDO REUNIÃO"}</span></div>
    <section className="meeting">
     <div className="meethead"><div><label>MESA REDONDA · 11 ASSENTOS</label><h2>{topic?topic.title:"A próxima grande discussão começa aqui."}</h2><p>{topic?topic.category:"Prepare a sala e reúna as dez inteligências para um debate."}</p></div><div className="round"><small>RODADA</small><b>{String(round).padStart(2,"0")}</b></div></div>
     {live&&<LiveAvatarPanel activeParticipantId={turn>=0?participants[turn].id:undefined}/>}
     <section className="ai-engine-board">
      <div className="ai-engine-head"><div><div className="ai-engine-title"><BrainCircuit size={15}/> DEZ MOTORES DE INTELIGÊNCIA ARTIFICIAL</div><p>Modelos gratuitos atribuídos aos especialistas · {engineProvider}</p></div><span className="ai-free-label">FREE</span></div>
      <div className="ai-engine-grid">
       {participants.map(person=>{
        const status=engineStatus[person.id]||"ready";
        const engine=engineMap[person.id];
        return <div className={"ai-engine-seat "+status} key={person.id}>
         <div><b>{person.name}</b><small>{engine?.name||"Descobrindo modelo gratuito..."}</small></div>
         <span className={"ai-engine-status "+status}>{statusLabel(status)}</span>
        </div>;
       })}
      </div>
      <p className="ai-privacy-note">Os modelos gratuitos podem registrar prompts e respostas para treinamento. Não envie informações pessoais, segredos ou dados confidenciais.</p>
      {transcript.length>0&&<div className="ai-transcript">
       <div className="ai-transcript-head"><b>Intervenções do conselho</b><span>{transcript.length} resposta(s)</span></div>
       {transcript.slice(-10).map((entry,index)=><article className="ai-speech" key={entry.participantId+"-"+index}>
        <div className="ai-speech-meta"><b>{entry.participantName}</b><small>{entry.model}</small></div>
        <p>{entry.content}</p>
       </article>)}
      </div>}
     </section>
     <div className="stage"><div className="orbit one"/><div className="orbit two"/><div className="core"><AudioLines/><b>MESA 10</b><small>{live?"DEBATE ATIVO":"CENTRO DO CONSELHO"}</small><div className="wave"><i/><i/><i/><i/><i/></div></div>
      {participants.map((p,i)=>{const angle=i/10*Math.PI*2-Math.PI/2,x=50+Math.cos(angle)*43,y=50+Math.sin(angle)*43;return <div key={p.id} className={"seat "+(turn===i?"speaking":"")} style={{left:x+"%",top:y+"%"}}><div className={"avatar "+p.color}>{p.initials}</div><b>{p.name}</b><small>{p.role}</small></div>})}
      <div className="human"><div>J</div><span><b>Jorge</b><small>SEU ASSENTO · PRESIDENTE</small></span><Crown/></div>
     </div>
     <div className="legend"><span><i/> Falando</span><span><i/> Aguardando</span><span><i/> Você</span></div>
     <div className="controls">{!live?<button className="primary" onClick={start}><Play size={16}/> Iniciar reunião e sortear tema</button>:<><button className="primary" onClick={next} disabled={busy}>{busy?<LoaderCircle className="spin" size={14}/>:null}{busy?"A IA está elaborando...":turn<0?"Iniciar próxima rodada":"Próximo participante"} <Play size={14}/></button><button className="secondary" onClick={()=>{setMic(!mic);setNotice(mic?"Microfone desativado.":"Microfone visual ativado; captura de áudio ainda não conectada.");}}>{mic?<Mic/>:<MicOff/>} {mic?"Microfone ligado":"Solicitar a palavra"}</button><button className="danger" onClick={end}><X/> Encerrar</button></>}</div>
    </section>
    <div className="lower">
     <section className="panel"><div className="panelhead"><div><h3>Composição da mesa</h3><p>Dez especialistas com perspectivas independentes</p></div><span>10 IAs</span></div><div className="people">{participants.map(p=><div className="person" key={p.id}><div className={"mini "+p.color}>{p.initials}</div><div><b>{p.name}</b><small>{p.specialty}</small></div><span className="voice"><Volume2 size={12}/> {p.voice==="female"?"Feminina":"Masculina"}</span></div>)}</div></section>
     <section className="panel agenda"><div className="panelhead"><div><h3>Condução do debate</h3><p>Regras da sessão</p></div><Activity/></div><div className="rule"><Users/><span><b>Um participante por vez</b><small>Ordem controlada para evitar sobreposição.</small></span></div><div className="rule"><Headphones/><span><b>Contexto compartilhado</b><small>Todos consideram as falas anteriores.</small></span></div><div className="rule"><Vote/><span><b>Discordância construtiva</b><small>Argumentos, contrapontos e revisão.</small></span></div><div className="notice"><Sparkles size={15}/>{notice}</div>{turn>=0&&<div className="now"><i/> NA VEZ DE FALAR · <b>{participants[turn].name}</b></div>}</section>
    </div>
    <footer>MESA 10 © 2026 · CONSELHO DE INTELIGÊNCIAS <span>VERSÃO 0.2.0 · MOTORES IA GRATUITOS</span></footer>
   </div>
  </section>
 </main>;
}
