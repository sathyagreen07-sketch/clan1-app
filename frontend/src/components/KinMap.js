import React,{useState,useEffect,useRef,useMemo} from 'react'
import {Plus,Minus,Maximize,LocateFixed,Search,X,Heart} from 'lucide-react'
import {hills,portrait} from './Forest'
import {graphFor,neighborhood,generationMap,buildChange,unlink,getExactRelationName} from '../utils/treeGraph'
import './kin.css'

function Face({p}){
  if(p.avatarUrl)return <img className="kinFace" alt="" src={p.avatarUrl}/>
  const num=[...p.id].reduce((s,c)=>s+c.charCodeAt(0),0)
  const face=p.generation<=1?(p.gender==='F'?1:0):p.gender==='F'?[2,4,6][num%3]:[3,5,7][num%3]
  return <span className="kinFace" dangerouslySetInnerHTML={{__html:portrait({face})}}/>
}
function Sheet({title,close,children}){
 const ref=useRef(null)
 useEffect(()=>{const el=ref.current;el.showModal();return ()=>el.close()},[])
 return <dialog ref={ref} className="kinSheet" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
  <div><div className="kinRow"><h2>{title}</h2><button aria-label="Close" onClick={close}><X/></button></div>{children}</div>
 </dialog>
}
const KIN_RELATION_OPTIONS = [
  { label: 'Father', kind: 'Parent', gender: 'M' },
  { label: 'Mother', kind: 'Parent', gender: 'F' },
  { label: 'Grandfather', kind: 'Parent', gender: 'M' },
  { label: 'Grandmother', kind: 'Parent', gender: 'F' },
  { label: 'Spouse / Partner', kind: 'Partner', gender: 'Other' },
  { label: 'Husband', kind: 'Partner', gender: 'M' },
  { label: 'Wife', kind: 'Partner', gender: 'F' },
  { label: 'Brother', kind: 'Sibling', gender: 'M' },
  { label: 'Sister', kind: 'Sibling', gender: 'F' },
  { label: 'Son', kind: 'Child', gender: 'M' },
  { label: 'Daughter', kind: 'Child', gender: 'F' },
  { label: 'Uncle', kind: 'Sibling', gender: 'M' },
  { label: 'Aunt', kind: 'Sibling', gender: 'F' },
  { label: '1st Cousin', kind: 'Sibling', gender: 'Other' },
  { label: '2nd Cousin', kind: 'Sibling', gender: 'Other' },
  { label: 'Nephew', kind: 'Child', gender: 'M' },
  { label: 'Niece', kind: 'Child', gender: 'F' },
  { label: 'Grandchild', kind: 'Child', gender: 'Other' },
];

function Relative({person,people,owner,close,onSave,onAdvanced}){
 const [selectedRel,setSelectedRel]=useState('Father'),[existing,setExisting]=useState(false),[msg,message]=useState(''),[busy,wait]=useState(false)
 const g=graphFor(people),node=g.get(person.id),near=neighborhood(g,person.id),options=people.filter(p=>!near.some(x=>x.id===p.id))
 const relMeta=KIN_RELATION_OPTIONS.find(r=>r.label===selectedRel)||KIN_RELATION_OPTIONS[0]
 const kind=relMeta.kind
 async function submit(e){
  e.preventDefault()
  if(busy)return
  if(kind==='Parent'&&node.parents.size>=2){message('This person already has two parents.');return}
  const v=Object.fromEntries(new FormData(e.currentTarget))
  try{
    wait(true)
    const changes=buildChange(people,owner,person.id,kind,v.name||'',v.existing,v.other,v.year,v.gender||relMeta.gender||'Other').map(row=>{
      if(!v.existing&&row.ownerUserId===owner&&row.isPlaceholder&&row.id!=='p-self'&&row.name===(v.name||'').trim()){
        return {...row,roleLabel:selectedRel,relationToCurrentUser:selectedRel}
      }
      return row
    })
    await onSave(changes)
    close()
  }catch(err){message(err.message||'Could not save this link. Please retry.')}
  finally{wait(false)}
 }
 return <Sheet title="Add a relative" close={close}>
  <p>Who are you adding for <b>{person.name}</b>?</p>
  <form onSubmit={submit}>
   <label>Relationship<select value={selectedRel} onChange={e=>{setSelectedRel(e.target.value);message('')}}>
     {KIN_RELATION_OPTIONS.map(r=><option key={r.label} value={r.label} disabled={r.kind==='Parent'&&node.parents.size>=2}>{r.label}{r.kind==='Parent'&&node.parents.size>=2?' (2 parents set)':''}</option>)}
   </select></label>
   {options.length>0&&<label className="kinCheck"><input type="checkbox" checked={existing} onChange={e=>setExisting(e.target.checked)}/>Already in my tree</label>}
   {existing?<label>Choose a member<select required name="existing"><option value="">Choose a name</option>{options.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>:<>
    <label>Full name<input name="name" required autoFocus maxLength={80}/></label>
    <label>Birth year (optional)<input type="number" inputMode="numeric" min="1" max={new Date().getFullYear()} name="year"/></label>
    <label>Gender (optional)<select name="gender" key={relMeta.gender} defaultValue={relMeta.gender}><option value="Other">Unspecified</option><option value="F">Female</option><option value="M">Male</option></select></label>
    {kind==='Sibling'&&node.parents.size>0&&<p>Shares the parents listed for {person.name}.</p>}
   </>}
   {kind==='Child'&&node.partners.size>0&&<label>Other parent<select name="other"><option value="">Leave unlinked</option>{[...node.partners].map(id=><option key={id} value={id}>{g.get(id).person.name}</option>)}</select></label>}
   {msg&&<p role="alert">{msg}</p>}
   <button className="kinPrimary" disabled={busy}>{busy?'Saving…':'Save to tree'}</button>
  </form>
  {onAdvanced&&<button className="kinAdvanced" onClick={onAdvanced}>Add a connected account or send an invitation</button>}
 </Sheet>
}

export function KinMap({people,currentUserId,readOnly,onSave,onSelectPerson,onAdvanced,request}){
 const [selected,select]=useState(currentUserId),[panel,open]=useState(null),[q,query]=useState(''),[size,setSize]=useState([700,640]),[cam,move]=useState([0,0,1])
 const stage=useRef(null),worldRef=useRef(null),drag=useRef(null),moved=useRef(false)
 const graph=useMemo(()=>graphFor(people),[people])
 const id=graph.has(selected)?selected:graph.has(currentUserId)?currentUserId:people[0]?.id
 const layout=useMemo(()=>{
  const rows=neighborhood(graph,id),level=generationMap(graph,currentUserId),me=graph.get(id)?.person
  const by=kind=>rows.filter(p=>p.kind===kind)
  const parents=by('Parent'),partners=by('Partner'),kids=by('Child'),side=by('Sibling')
  const pos=new Map(),gap=219,step=209
  function put(list,y,center=0){list.forEach((p,i)=>pos.set(p.id,[(i-(list.length-1)/2)*gap+center,y]))}
  put([...side,...by('Self'),...partners],0)
  const fx=pos.get(id)?.[0]||0
  put(parents,step)
  const co=p=>partners.find(other=>graph.get(p.id).parents.has(other.id))
  put(kids,-step,kids.length&&kids.every(p=>co(p)===partners[0])&&partners.length?fx+gap/2:fx)
  const coords=[...pos.values()],xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),min=Math.min(0,...xs),max=Math.max(0,...xs),top=Math.min(0,...ys),bottom=Math.max(0,...ys)
  const [w,h]=size
  const fit=Math.max(.52,Math.min(1.15,(w-20)/(max-min+200),(h-122)/(bottom-top+158)))
  const cx=w/2-((max-min+200)*fit>w?fx:(max+min)/2)*fit,cy=h/2-(top+bottom)/2*fit
  const links=[],hearts=[]
  function line(d){links.push(<path key={links.length} d={d}/>)}
  function couple(x,y){hearts.push(<span className="kinHeart" key={hearts.length} style={{left:x,top:y}}><Heart size={15} fill="currentColor"/></span>)}
  function branch(a,y1,b,y2,shared){
   const dir=Math.sign(y2-y1)||1,mid=(y1+y2)/2,r=Math.min(14,Math.abs(b-a)/2)*Math.sign(b-a)
   line('M'+a+' '+(y1+(shared?0:65*dir))+'V'+mid+'H'+(b-r)+'Q'+b+' '+mid+' '+b+' '+(mid+Math.abs(r)*dir)+'V'+(y2-65*dir))
  }
  if(parents.length>1){
    line('M'+pos.get(parents[0].id)[0]+' '+step+'H'+pos.get(parents.at(-1).id)[0])
    if(graph.get(parents[0].id).partners.has(parents[1].id))couple(0,step)
  }
  if(parents.length)branch(0,step,fx,0,parents.length>1)
  for(const s of side){
    const shared=parents.filter(p=>graph.get(s.id).parents.has(p.id))
    if(shared.length)branch(shared.length===1?pos.get(shared[0].id)[0]:0,step,pos.get(s.id)[0],0,shared.length>1)
    else line('M'+fx+' 0H'+pos.get(s.id)[0])
  }
  if(partners.length){line('M'+fx+' 0H'+pos.get(partners.at(-1).id)[0]);couple(fx+gap/2,0)}
  kids.forEach(p=>{const other=co(p);branch(other?pos.get(other.id)[0]-gap/2:fx,0,pos.get(p.id)[0],-step,!!other)})
  return {rows,level,me,pos,fit,cx,cy,links,hearts}
 },[graph,id,currentUserId,size])
 const {rows,level,pos,fit,cx,cy,links,hearts}=layout
 const reset=()=>move([0,0,1])
 useEffect(()=>{const obs=new ResizeObserver(([r])=>setSize([r.contentRect.width,r.contentRect.height]));obs.observe(stage.current);return()=>obs.disconnect()},[])
 useEffect(()=>{reset()},[id,people.length])
 useEffect(()=>{if(request&&!readOnly)open({add:id})},[request])
 function zoom(f){move(([x,y,z])=>[x,y,Math.max(.45,Math.min(3,z*f))])}
 function center(key){select(key);reset();open(null)}
 const active=graph.get(panel?.add||panel?.person||panel?.unlink)?.person
 const removed=active&&id!==active.id&&!readOnly?unlink(people,id,active.id):[]
 const scale=fit*cam[2]
 const endDrag=()=>{
  if(drag.current&&moved.current){
   const d=drag.current
   move([d.curX,d.curY,d.z])
  }
  drag.current=null
 }
 return <div ref={stage} className="kinStage" onTouchMove={e=>e.stopPropagation()}>
  <div className="kinHills" dangerouslySetInnerHTML={{__html:hills}}/>
  <div className="kinSurface" onWheel={e=>zoom(e.deltaY>0?.9:1.1)}
    onPointerDown={e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,ox:cam[0],oy:cam[1],curX:cam[0],curY:cam[1],z:cam[2]};moved.current=false}}
    onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!moved.current&&Math.hypot(dx,dy)>6){moved.current=true;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}if(moved.current){d.curX=d.ox+dx;d.curY=d.oy+dy;if(worldRef.current)worldRef.current.style.transform='translate('+(cx+d.curX)+'px,'+(cy+d.curY)+'px) scale('+scale+')'}}}
    onPointerUp={endDrag} onPointerCancel={endDrag}
    onClickCapture={e=>{if(moved.current){e.stopPropagation();moved.current=false}}}>
    <div ref={worldRef} className="kinWorld" style={{transform:'translate('+(cx+cam[0])+'px,'+(cy+cam[1])+'px) scale('+scale+')'}}>
    <svg width="1" height="1" style={{overflow:'visible',position:'absolute'}} stroke="#789883" strokeWidth="2.4" fill="none">{links}</svg>{hearts}
    {rows.map(p=>{const [x,y]=pos.get(p.id);return <div key={p.id} className="kinWrap" style={{left:x-87,top:y-66}}>
      <button className={'kinPerson '+(p.id===id?'kinFocus':'')} onClick={()=>{if(!moved.current)open({person:p.id})}}><Face p={p}/><b>{p.name}</b><small>{getExactRelationName(p,graph,currentUserId,id)}</small></button>
      {!readOnly&&<button className="kinPlus" aria-label={'Add relative to '+p.name} onClick={()=>{if(!moved.current)open({add:p.id})}}><Plus size={18}/></button>}
    </div>})}
    </div>
  </div>
  <div className="kinTitle"><div><h2>Family tree</h2><p>{people.length} {people.length===1?'member':'members'} · {new Set(level.values()).size} {new Set(level.values()).size===1?'generation':'generations'}</p></div>
   <button onClick={()=>{query('');open({search:true})}} aria-label="Search family"><Search size={19}/></button></div>
  {rows.length===1&&<div className="kinHint">{readOnly?'Use search to find other members.':people.length>1?'Use search to find a member or + to connect one.':'Tap + on your card to add your first relative.'}</div>}
  <div className="kinBottom"><div><button onClick={()=>zoom(.85)} aria-label="Zoom out"><Minus size={18}/></button>{Math.round(scale*100)}%<button onClick={()=>zoom(1.18)} aria-label="Zoom in"><Plus size={18}/></button><button onClick={reset} aria-label="Reset view"><Maximize size={17}/></button></div><button onClick={()=>center(currentUserId)}><LocateFixed size={17}/>{readOnly?'Home':'Find me'}</button></div>
  {panel?.search&&<Sheet title="Find family" close={()=>open(null)}><input autoFocus type="search" aria-label="Name" placeholder="Search by name" value={q} onChange={e=>query(e.target.value)}/>{people.filter(p=>p.name.toLowerCase().includes(q.trim().toLowerCase())).map(p=><button key={p.id} className="kinResult" onClick={()=>center(p.id)}><Face p={p}/>{p.name}</button>)}</Sheet>}
  {panel?.person&&active&&<Sheet title={active.name} close={()=>open(null)}><p>{active.birthYear>0?'Born '+active.birthYear+' · ':''}{neighborhood(graph,active.id).length-1} close relatives</p>
    <button className="kinPrimary" onClick={()=>center(active.id)}>Explore this branch</button>
    <button className="kinAdvanced" onClick={()=>{open(null);onSelectPerson(active)}}>Open profile</button>
    {!readOnly&&<button className="kinAdvanced" onClick={()=>open({add:active.id})}>Add relative</button>}
    {!!removed.length&&<button className="kinAdvanced" onClick={()=>open({unlink:active.id})}>Remove direct link</button>}
    {!readOnly&&active.id!==id&&!removed.length&&<p>These siblings share a parent. Open that parent’s branch to change the link.</p>}
  </Sheet>}
  {panel?.unlink&&active&&<Sheet title="Remove this link?" close={()=>open(null)}>
    <p>Remove the direct link between {me.name} and {active.name}? Both profiles stay in your tree. Shared parents still imply a sibling relationship.</p>
    {panel.error&&<p role="alert">{panel.error}</p>}
    <button disabled={panel.busy} className="kinPrimary" onClick={async()=>{
      open({...panel,busy:true})
      try{await onSave(removed);open(null)}catch(e){open({...panel,busy:false,error:e.message})}
    }}>Remove link</button>
  </Sheet>}
  {panel?.add&&active&&!readOnly&&<Relative person={active} people={people} owner={currentUserId} close={()=>open(null)} onAdvanced={onAdvanced&&(()=>{open(null);onAdvanced()})} onSave={async changes=>{await onSave(changes);center(active.id)}}/>}
 </div>
}
