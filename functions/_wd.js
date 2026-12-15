const UA={'User-Agent':'MistikEkip/1.0 (hobby game)'};
export async function wd(p){const r=await fetch('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...p,format:'json'}),{headers:UA});if(!r.ok)throw new Error('wd');return r.json()}
const BLOCK=['küfür','nazi','hitler','tecavüz','porno'];
export const bad=s=>BLOCK.some(w=>(s||'').toLowerCase().includes(w));
const hash=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h};
const ids=(e,p)=>(e.claims?.[p]||[]).map(c=>c.mainsnak?.datavalue?.value?.id).filter(Boolean);
const yr=(e,p)=>{const t=e.claims?.[p]?.[0]?.mainsnak?.datavalue?.value?.time;return t?parseInt(t.slice(0,5),10):null};
const AB=['g','z','c','k','d'];
const KEY={
g:/soldier|militar|warrior|general|wrestl|box|giant|knight|command|hero|monster|dragon|beast/,
z:/scien|invent|physic|mathemat|detective|philosoph|engineer|chemist|astronom|architect|painter|writer|scholar|polymath/,
c:/thie|athlet|spy|explor|pirate|outlaw|acrobat|hunter|archer|ninja/,
k:/politic|ruler|king|queen|emperor|sultan|monarch|pharaoh|leader|actor|singer|poet|musician|saint|prophet/,
d:/deity|god|wizard|witch|mage|sorcer|mytholog|mythical|vampire|ghost|spirit|angel|demon|fairy|magic|legend/};
export async function classify(id){
 const j=await wd({action:'wbgetentities',ids:id,props:'labels|descriptions|claims',languages:'tr|en'});
 const e=j.entities?.[id];if(!e||e.missing!==undefined)return{err:'Kayıt bulunamadı.'};
 const a31=ids(e,'P31'),a106=ids(e,'P106'),aO=[...ids(e,'P1080'),...ids(e,'P495'),...ids(e,'P27'),...ids(e,'P17')].slice(0,3);
 const all=[...new Set([...a31,...a106,...aO])].slice(0,40);
 const LE={},LT={};
 if(all.length){const r=await wd({action:'wbgetentities',ids:all.join('|'),props:'labels',languages:'tr|en'});
  for(const[k,v]of Object.entries(r.entities||{})){LE[k]=v.labels?.en?.value||'';LT[k]=v.labels?.tr?.value||v.labels?.en?.value||''}}
 const lt=a31.map(i=>LE[i]||'').join(' ').toLowerCase(),oc=a106.map(i=>LE[i]||'').join(' ').toLowerCase();
 const name=e.labels?.tr?.value||e.labels?.en?.value;
 const dsc=(e.descriptions?.tr?.value||e.descriptions?.en?.value||'').slice(0,80);
 if(!name)return{err:'Adı bulunamadı.'};
 if(bad(name)||bad(dsc))return{err:'Bu içerik kabul edilmiyor.'};
 const death=yr(e,'P570');let kind,era;
 if(a31.includes('Q5')){if(death==null)return{err:'Yaşayan gerçek kişiler kabul edilmiyor.'};kind='T';era=death<500?1:death<1500?2:death<1900?3:4}
 else if(/mytholog|deity|\bgods?\b|goddess|legend|mythical|folklore|monster|dragon|spirit|demigod/.test(lt)){kind='M';era=1}
 else if(/fictional|character/.test(lt)){kind='K';const p=yr(e,'P577');era=p==null?4:p<500?1:p<1500?2:p<1900?3:4}
 else return{err:'Bu kayıt karakter olarak tanınmadı.'};
 const text=lt+' '+oc+' '+dsc.toLowerCase();
 const base={K:40,M:45,T:30}[kind],T={K:240,M:270,T:220}[kind];
 const raw=AB.map((x,i)=>(x==='d'&&kind!=='M'?Math.max(5,base-25):base)+(KEY[x].test(text)?30:0)+hash(name+i)%21);
 const sum=raw.reduce((a,b)=>a+b,0);
 const abil=raw.map(v=>Math.min(100,Math.max(5,Math.round(v*T/sum))));
 const origin=(aO.map(i=>LT[i]).find(Boolean)||'Diğer').slice(0,24);
 return{wid:id,name,kind,abil,origin,era,descr:dsc||'Wikidata kaydından eklendi.'};
}
