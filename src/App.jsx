import React, { useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'

const HOTSPOTS = [
  { id:'campus-network', title:'Campus Network (LAN/WLAN)', summary:'Fully managed LAN/Wi‑Fi engineered for airports; design → deploy → 24/7 ops.', useCases:['FIDS & kiosks','CCTV','Baggage tracking'], benefits:['Global reach','Proactive monitoring','OPEX model'], position:[-6,1.1,0] },
  { id:'wireless-continuity', title:'Wireless Continuity (Managed Satellite)', summary:'Business‑grade satellite for primary/backup links across remote or temporary areas.', useCases:['Remote stands','Temp terminals','Emergency deployments'], benefits:['Fast rollout','Single support','Resilient backup'], position:[6,1.1,-4] },
  { id:'mobile-wifi', title:'Mobile WiFi (MiFi Routers)', summary:'Secure 4G/5G/sat/broadband router for mobile and fixed wireless access.', useCases:['Mobile check‑in','Baggage carts','Coverage gaps'], benefits:['Seamless switching','Bundled services','24/7 support'], position:[3,1.1,-1.5] },
  { id:'mda', title:'Mobile Data Access (Aviation SIM/eSIM)', summary:'Managed global SIM/eSIM with private APN, secure DNS and central SIM portal.', useCases:['Ground ops','EFBs','IoT sensors'], benefits:['Eliminate white‑zones','Control roaming','Security & compliance'], position:[-1.5,1.1,2.2] },
  { id:'pon', title:'Passive Optical LAN (PON)', summary:'Fiber‑based POL replacing copper; long runs, fewer closets, lower power.', useCases:['Terminal overhauls','Lounges/Hotels','Multi‑tenant areas'], benefits:['Lower TCO','Energy efficient','High reliability'], position:[-3,1.1,-2.5] }
]

function Ground(){ return (
  <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
    <planeGeometry args={[40,26]} />
    <meshStandardMaterial color="#f5f5f7" />
  </mesh>
)}

function TerminalBlock({ position=[0,0.5,0], size=[6,1,10], color='#d8d8df' }){
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

function GateRow({ start=[2.5,0.4,-3], count=4, gap=1.6 }){
  const gates = Array.from({length:count}).map((_,i)=>[start[0]+i*gap,start[1],start[2]])
  return (<group>
    {gates.map((p,i)=>(
      <mesh key={i} position={p} castShadow receiveShadow>
        <boxGeometry args={[1,0.8,2]} />
        <meshStandardMaterial color="#e7e7ec" />
      </mesh>
    ))}
  </group>)
}

function ControlTower({ position=[-8,1.6,5] }){
  return (<group position={position}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[0.6,0.6,3,16]} />
      <meshStandardMaterial color="#cfcfe7" />
    </mesh>
    <mesh position={[0,2,0]} castShadow>
      <cylinderGeometry args={[1.2,0.8,0.9,16]} />
      <meshStandardMaterial color="#b8b8cc" />
    </mesh>
  </group>)
}

function Runway({ position=[6,0.01,-8], length=18, width=2.6 }){
  return (<group>
    <mesh position={position} rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[length,width]} />
      <meshStandardMaterial color="#dfe1e6" />
    </mesh>
    <mesh position={[position[0],0.05,position[2]]} castShadow>
      <boxGeometry args={[length*0.95,0.02,0.05]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
  </group>)
}

function Hotspot({ data, onSelect }){
  const [hovered,setHovered] = useState(false)
  const ref = useRef()
  useFrame(({ clock })=>{
    if(ref.current) ref.current.position.y = data.position[1] + Math.sin(clock.getElapsedTime()*2)*0.08
  })
  return (<group position={[data.position[0],data.position[1],data.position[2]]}>
    <mesh ref={ref}
      onPointerOver={()=>setHovered(true)}
      onPointerOut={()=>setHovered(false)}
      onClick={()=>onSelect(data)}
      castShadow>
      <sphereGeometry args={[0.25,24,24]} />
      <meshStandardMaterial color={hovered ? '#7e7eea' : '#8888ff'} />
    </mesh>
    <Html center distanceFactor={12} zIndexRange={[10,0]}>
      <div onClick={()=>onSelect(data)} style={{padding:'4px 8px',borderRadius:12,background:hovered?'#7e7eea':'#8f8f9b',color:'#fff',fontSize:12,whiteSpace:'nowrap',boxShadow:'0 2px 8px rgba(0,0,0,0.2)',cursor:'pointer'}}>＋ {data.title}</div>
    </Html>
  </group>)
}

function useResettableControls(){
  const controls = useRef()
  const [key,setKey] = useState(0)
  const reset = ()=> setKey(k=>k+1)
  const Controls = (props)=>(<OrbitControls key={key} ref={controls} enablePan enableZoom enableRotate {...props} />)
  return { Controls, reset }
}

export default function App(){
  const { Controls, reset } = useResettableControls()
  const [selected,setSelected] = useState(null)

  useEffect(()=>{
    const f = e => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', f)
    return ()=> window.removeEventListener('keydown', f)
  },[])

  return (<div className="app">
    <div className="side">
      <div style={{fontSize:28,fontWeight:800,letterSpacing:-0.5}}>SITA</div>
      <div className="mt8" style={{fontSize:18,opacity:.9}}>Airport</div>
      <div className="mt16" style={{fontSize:16,fontWeight:700}}>Next‑generation common use passenger processing:</div>
      <p className="mt8 small-muted">SITA Flex is our next‑generation platform with mobile‑enabled common‑use technology that facilitates contactless passenger processing, improved operational efficiency, and a seamless enhanced travel experience.</p>
      <div className="mt16 small-muted">(Prototype content • neutral branding)</div>
      <div className="mt24"><span className="badge">Prototype</span></div>
    </div>

    <div className="canvas-wrap">
      <Canvas shadows camera={{ position: [12,10,16], fov:45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[10,12,6]} intensity={0.9} castShadow />

        <Ground />
        <TerminalBlock position={[-4,0.5,1]} size={[8,1,8]} color="#dadbf0" />
        <TerminalBlock position={[3.5,0.5,-2]} size={[7,1,6]} color="#d6d7e6" />
        <GateRow />
        <ControlTower />
        <Runway />

        <Html position={[-4,1.6,5.2]} center>
          <div style={{fontSize:14,fontWeight:600,color:'#111'}}>LANDSIDE</div>
        </Html>
        <Html position={[4.5,1.6,-6.2]} center>
          <div style={{fontSize:14,fontWeight:600,color:'#111'}}>AIRSIDE</div>
        </Html>

        {HOTSPOTS.map(h=>(<Hotspot key={h.id} data={h} onSelect={setSelected} />))}
        <Controls makeDefault target={[0,0.2,0]} />
      </Canvas>
    </div>

    <div className={`drawer ${selected ? '' : 'hidden'}`}>
      <div className="head">
        <h3 style={{fontSize:16,fontWeight:700}}>{selected ? selected.title : ''}</h3>
        <button onClick={()=>setSelected(null)} style={{padding:'6px 10px',borderRadius:8,background:'#f2f2f2',border:0,cursor:'pointer'}}>Close</button>
      </div>
      {selected && (<div className="body">
        <p className="mt8">{selected.summary}</p>
        <div className="mt16" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <div>
            <div className="small-muted" style={{textTransform:'uppercase',letterSpacing:'0.04em'}}>Use cases</div>
            <ul>{selected.useCases.map((u,i)=>(<li key={i}>{u}</li>))}</ul>
          </div>
          <div>
            <div className="small-muted" style={{textTransform:'uppercase',letterSpacing:'0.04em'}}>Benefits</div>
            <ul>{selected.benefits.map((b,i)=>(<li key={i}>{b}</li>))}</ul>
          </div>
        </div>
      </div>)}
    </div>

    <button className="reset" onClick={()=>{ reset(); setSelected(null); }}>Reset</button>
  </div>)
}
