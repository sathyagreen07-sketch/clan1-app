import React,{useState} from 'react'
import { FamilyTreeView } from './components/FamilyTreeView'
const person=(id,name,gender,generation,parentIds=[],partner)=>({id,name,gender,generation,parentIds,spouseIds:partner?[{partnerId:partner,status:'married'}]:[],siblingIds:[],initials:name[0],avatarBg:'#1b573f',roleLabel:name,city:'',birthYear:0})
const sample=[person('dad','Ravi Kumar','M',1,[],'mom'),person('mom','Anita Kumar','F',1,[],'dad'),person('sis','Meera Kumar','F',2,['mom','dad']),person('me','Arjun Kumar','M',2,['mom','dad'],'wife'),person('wife','Priya Kumar','F',2,[],'me'),person('son','Aarav Kumar','M',3,['me','wife']),person('girl','Diya Kumar','F',3,['me','wife'])]
export default function TreePreview(){
 const [people,set]=useState(sample),[profile,show]=useState(null)
 return <main className="h-dvh overflow-auto bg-[#faf9f2]"><div className="flex items-center justify-between px-5 h-16"><b className="text-2xl text-green-900 font-serif">Clan1</b><span className="text-sm">Sample tree · Changes reset on reload</span></div>
 <div className="p-4"><FamilyTreeView people={people} currentUserId="me" onSave={async changes=>set(prev=>[...new Map([...prev,...changes].map(p=>[p.id,p])).values()])} onSelectPerson={show}/></div>
 {profile&&<div className="fixed inset-0 z-[1200] bg-black/30 grid place-items-center" onClick={()=>show(null)}><div className="rounded-3xl p-8 bg-white"><h2 className="text-2xl">{profile.name}</h2><p className="my-4">Sample profile</p><button onClick={()=>show(null)}>Close</button></div></div>}
 </main>
}
