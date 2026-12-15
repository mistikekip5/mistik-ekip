const ok=(r,env)=>!!env.ADMIN_TOKEN&&r.headers.get('x-admin')===env.ADMIN_TOKEN;
export async function onRequestGet({request,env}){
 if(!ok(request,env))return new Response('no',{status:401});
 const {results}=await env.DB.prepare("SELECT id,name,kind,abil,origin,era,descr,wid FROM characters WHERE status='pending' ORDER BY created LIMIT 50").all();
 return Response.json(results);
}
export async function onRequestPost({request,env}){
 if(!ok(request,env))return new Response('no',{status:401});
 const {id,action}=await request.json();
 if(!['approve','reject'].includes(action))return new Response('bad',{status:400});
 await env.DB.prepare('UPDATE characters SET status=?1 WHERE id=?2').bind(action==='approve'?'approved':'rejected',id).run();
 return Response.json({ok:true});
}
