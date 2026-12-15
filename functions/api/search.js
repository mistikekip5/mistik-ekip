import {wd,bad} from '../_wd.js';
export async function onRequestGet({request}){
 const q=(new URL(request.url).searchParams.get('q')||'').trim().slice(0,40);
 if(q.length<2||bad(q))return Response.json([]);
 try{const j=await wd({action:'wbsearchentities',search:q,language:'tr',uselang:'tr',limit:'7',type:'item'});
  return Response.json((j.search||[]).map(x=>({id:x.id,label:x.label,description:x.description||''})));
 }catch(e){return Response.json([],{status:502})}
}
