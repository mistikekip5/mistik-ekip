export async function onRequestGet({env}){
 const {results}=await env.DB.prepare("SELECT name n,kind k,abil a,origin o,era e,descr d FROM characters WHERE status='approved' ORDER BY name").all();
 return Response.json(results.map(r=>({...r,a:JSON.parse(r.a)})),{headers:{'cache-control':'public, max-age=60'}});
}
