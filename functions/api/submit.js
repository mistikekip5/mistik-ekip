import {classify} from '../_wd.js';
const J=(m,s=200)=>Response.json({message:m},{status:s});
export async function onRequestPost({request,env}){
 let id;try{id=(await request.json()).id}catch(e){return J('Geçersiz istek.',400)}
 if(!/^Q\d{1,12}$/.test(id||''))return J('Geçersiz kayıt.',400);
 const ip=request.headers.get('CF-Connecting-IP')||'x';
 const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+(env.SALT||'mistik')));
 const iph=[...new Uint8Array(buf)].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('');
 const now=Date.now();
 const n=await env.DB.prepare('SELECT COUNT(*) c FROM characters WHERE iph=?1 AND created>?2').bind(iph,now-864e5).first();
 if(n.c>=5)return J('Bugün çok fazla öneri gönderdin, yarın tekrar dene.',429);
 const ex=await env.DB.prepare('SELECT status FROM characters WHERE wid=?1').bind(id).first();
 if(ex)return J(ex.status==='approved'?'Bu karakter zaten listede.':ex.status==='rejected'?'Bu karakter kabul edilmedi.':'Bu karakter zaten onay bekliyor.',409);
 let c;try{c=await classify(id)}catch(e){return J('Wikidata şu an yanıt vermedi.',502)}
 if(c.err)return J(c.err,422);
 await env.DB.prepare('INSERT INTO characters(wid,name,kind,abil,origin,era,descr,status,iph,created) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)')
  .bind(c.wid,c.name,c.kind,JSON.stringify(c.abil),c.origin,c.era,c.descr,'pending',iph,now).run();
 return J('Öneriniz alındı. Onaylanınca listede görünecek.');
}
