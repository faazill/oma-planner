import demo from '../config/demo.json';
import catalog from '../config/models.json';
export async function request(query,options={}){
 const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw Error('Missing cloud credentials');
 const response=await fetch(url.replace(/\/$/,'')+'/rest/v1/oma_private?'+query,{...options,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation,resolution=ignore-duplicates'},cache:'no-store'});
 if(!response.ok)throw Error('Cloud database request failed');
 return response.json();
}
export async function readCloud(mode){
 const query='mode=eq.'+mode;
 let [row]=await request(query);
 if(!row){
 const payload={...(mode.endsWith(':demo')?demo:{company:'My company',budget:0,tools:[],demo:false,revision:0}),models:catalog.models,geminiModel:'gemini-2.5-flash'};
 await request('on_conflict=mode',{method:'POST',body:JSON.stringify({mode,revision:0,payload})});
 [row]=await request(query);
 }
 return row.payload;
}
export async function writeCloud(mode,state){
 const rows=await request('mode=eq.'+mode+'&revision=eq.'+(state.revision-1),{method:'PATCH',body:JSON.stringify({revision:state.revision,payload:state})});
 if(!rows.length)throw Object.assign(Error('Workspace changed. Reload before saving.'),{status:409});
}
