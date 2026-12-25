// Keep relationship edges independent of the historical generation labels.
export const partnerId = edge => typeof edge === 'string' ? edge : edge.partnerId
export function graphFor(people) {
  const nodes = new Map(people.map(p => [p.id, {person:p, parents:new Set(), children:new Set(), partners:new Set(), siblings:new Set()}]))
  function pair(a,b,type,back=type) {
    if (!nodes.has(a)||!nodes.has(b)||a===b) return
    nodes.get(a)[type].add(b)
    nodes.get(b)[back].add(a)
  }
  for (const p of people) {
    for (const parent of p.parentIds||[]) pair(p.id,parent,'parents','children')
    for (const partner of p.spouseIds||[]) pair(p.id,partnerId(partner),'partners')
    for (const sibling of p.siblingIds||[]) pair(p.id,sibling,'siblings')
  }
  return nodes
}
export function neighborhood(graph,id) {
  const n=graph.get(id)
  if(!n)return []
  const out=new Map([[id,'Self']])
  for(const [key,title] of [['parents','Parent'],['children','Child'],['partners','Partner'],['siblings','Sibling']])
    for(const keyId of n[key]) if(!out.has(keyId))out.set(keyId,title)
  for(const pid of n.parents) for(const sib of graph.get(pid).children) if(!out.has(sib))out.set(sib,'Sibling')
  return [...out].map(([key,kind])=>({...graph.get(key).person,kind}))
}

const GENERIC_RELATIONS = new Set(['', 'parent', 'child', 'family', 'relative', 'member', 'elder', 'sibling', 'partner', 'self', 'your tree']);

export function getExactRelationName(person, graphOrPeople, currentUserId, focusId) {
  if (!person) return 'Family';
  const refId = focusId || currentUserId;
  if (person.id === currentUserId) return 'You';
  if (person.id === refId) return 'In focus';

  const firstName = (person.name || '').trim().split(/\s+/)[0].toLowerCase();
  const fullName = (person.name || '').trim().toLowerCase();
  const pickSpecific = (val) => {
    const clean = (val || '').split('(')[0].trim();
    const low = clean.toLowerCase();
    if (!clean || GENERIC_RELATIONS.has(low) || low === firstName || low === fullName) return '';
    return clean;
  };

  if (refId === currentUserId) {
    const explicit = pickSpecific(person._treeSubTag) || pickSpecific(person.relationToCurrentUser) || pickSpecific(person.roleLabel);
    if (explicit) return explicit;
  }

  const graph = graphOrPeople instanceof Map ? graphOrPeople : graphFor(graphOrPeople || []);
  const ref = graph.get(refId);
  const g = person.gender === 'F' ? 'F' : person.gender === 'M' ? 'M' : '';
  if (ref) {
    if (ref.parents.has(person.id)) return g === 'M' ? 'Father' : g === 'F' ? 'Mother' : 'Parent';
    if (ref.partners.has(person.id)) return g === 'M' ? 'Husband' : g === 'F' ? 'Wife' : 'Spouse';
    if (ref.children.has(person.id)) return g === 'M' ? 'Son' : g === 'F' ? 'Daughter' : 'Child';
    if (ref.siblings.has(person.id) || [...ref.parents].some((pid) => graph.get(pid)?.children.has(person.id))) {
      return g === 'M' ? 'Brother' : g === 'F' ? 'Sister' : 'Sibling';
    }
    for (const pid of ref.parents) {
      const pNode = graph.get(pid);
      if (!pNode) continue;
      if (pNode.parents.has(person.id)) return g === 'M' ? 'Grandfather' : g === 'F' ? 'Grandmother' : 'Grandparent';
      if (pNode.siblings.has(person.id) || [...pNode.parents].some((gpid) => graph.get(gpid)?.children.has(person.id))) {
        return g === 'M' ? 'Uncle' : g === 'F' ? 'Aunt' : 'Aunt / Uncle';
      }
      for (const gpid of pNode.parents) {
        const gpNode = graph.get(gpid);
        if (!gpNode) continue;
        if (gpNode.parents.has(person.id)) return g === 'M' ? 'Great-Grandfather' : g === 'F' ? 'Great-Grandmother' : 'Great-Grandparent';
        for (const uaId of gpNode.children) {
          if (uaId !== pid && graph.get(uaId)?.children.has(person.id)) return '1st Cousin';
        }
      }
    }
    for (const cid of ref.children) {
      if (graph.get(cid)?.children.has(person.id)) return g === 'M' ? 'Grandson' : g === 'F' ? 'Granddaughter' : 'Grandchild';
    }
    for (const sid of ref.siblings) {
      if (graph.get(sid)?.children.has(person.id)) return g === 'M' ? 'Nephew' : g === 'F' ? 'Niece' : 'Nephew / Niece';
    }
  }
  return pickSpecific(person.relationToCurrentUser) || pickSpecific(person.roleLabel) || 'Family';
}
export function generationMap(graph,id) {
  const levels=new Map([[id,2]])
  const queue=[id]
  for(let i=0;i<queue.length;i++){
    const current=queue[i],n=graph.get(current)
    if(!n)continue
    for(const [k,step] of [['parents',-1],['children',1],['partners',0],['siblings',0]]){
      for(const next of n[k]) if(!levels.has(next)){
        levels.set(next,levels.get(current)+step)
        queue.push(next)
      }
    }
  }
  return levels
}
export function buildChange(people,owner,base,kind,name,existing,other,year,gender){
  const graph=graphFor(people),source=graph.get(base)
  if(!source||!graph.has(owner))throw Error('Please reopen your tree.')
  const clean=name.trim()
  if(!existing&&(!clean||clean.length>80))throw Error('Enter a name with up to 80 characters.')
  if(year&&(!Number.isInteger(+year)||+year<1||+year>new Date().getFullYear()))throw Error('Check the birth year.')
  if(existing&&(!graph.has(existing)||neighborhood(graph,base).some(p=>p.id===existing)))throw Error('Choose a different person. This person is already connected.')
  const id=existing||'ph-'+crypto.randomUUID()
  const level=generationMap(graph,owner).get(base)??source.person.generation??2
  const generation=level+({Child:1,Parent:-1,Partner:0,Sibling:0})[kind]
  const created=existing?null:{id,name:clean,ownerUserId:owner,isPlaceholder:true,isVerified:false,gender,birthYear:year?+year:0,generation,
    roleLabel:kind,relationToCurrentUser:base===owner?kind:'Relative',initials:clean.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase(),
    avatarBg:'#32654e',city:'',country:'',bio:'',parentIds:[],spouseIds:[],siblingIds:[],networkTags:['Family'],privacyLevel:'immediate'}
  const edits=new Map()
  function add(key,field,value){
    const row=edits.get(key)||{...(key===id&&created?created:graph.get(key).person)}
    row[field]=[...(row[field]||[]),value]
    if(field==='parentIds'&&row[field].length>2)throw Error('This person already has two parents.')
    edits.set(key,row)
  }
  if(created)edits.set(id,created)
  if(kind==='Parent')add(base,'parentIds',id)
  if(kind==='Child'){
    add(id,'parentIds',base)
    if(other&&source.partners.has(other))add(id,'parentIds',other)
  }
  if(kind==='Partner'){
    add(base,'spouseIds',{partnerId:id,status:'married'})
    add(id,'spouseIds',{partnerId:base,status:'married'})
  }
  if(kind==='Sibling'){
    add(base,'siblingIds',id);add(id,'siblingIds',base)
    if(created)for(const pid of source.parents)add(id,'parentIds',pid)
  }
  const next=people.map(p=>edits.get(p.id)||p)
  if(created)next.push(edits.get(id))
  const g=graphFor(next)
  // Check the connected component for cycles and contradictory generation offsets.
  const levels=generationMap(g,base)
  for(const [key,v] of levels){
    const n=g.get(key)
    if([...n.parents].some(p=>levels.get(p)!==v-1)||[...n.siblings,...n.partners].some(p=>levels.get(p)!==v))
      throw Error('This link would put a person in conflicting generations. Check the existing links.')
  }
  return [...edits.values()]
}

export function unlink(people,a,b){
  const changed=[]
  for(const [id,other] of [[a,b],[b,a]]){
    const person=people.find(p=>p.id===id)
    if(!person)throw Error('Member no longer available.')
    const parentIds=(person.parentIds||[]).filter(p=>p!==other)
    const siblingIds=(person.siblingIds||[]).filter(p=>p!==other)
    const spouseIds=(person.spouseIds||[]).filter(p=>partnerId(p)!==other)
    if(parentIds.length!==person.parentIds.length||siblingIds.length!==(person.siblingIds||[]).length||spouseIds.length!==person.spouseIds.length)
       changed.push({...person,parentIds,siblingIds,spouseIds})
  }
  return changed
}
