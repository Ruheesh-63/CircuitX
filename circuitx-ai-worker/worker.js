const corsHeaders = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Content-Type':'application/json; charset=utf-8'};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:corsHeaders});
export default { async fetch(request,env) {
  if(request.method==='OPTIONS') return new Response(null,{headers:corsHeaders});
  if(request.method!=='POST') return reply({error:'Method not allowed'},405);
  const origin=request.headers.get('Origin')||''; const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(allowed.length&&!allowed.includes(origin)) return reply({error:'Origin not allowed'},403);
  const auth=request.headers.get('Authorization')||''; const idToken=auth.startsWith('Bearer ')?auth.slice(7):'';
  if(!idToken) return reply({error:'Sign in is required.'},401);
  const verify=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(env.FIREBASE_WEB_API_KEY),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
  const identity=await verify.json().catch(()=>({})); const user=identity.users?.[0];
  if(!verify.ok||!user||user.emailVerified!==true||user.disabled===true||!user.localId) return reply({error:'A valid, email-verified CircuitX account is required.'},401);
  let body; try{body=await request.json()}catch{return reply({error:'Invalid JSON.'},400)}
  const prompt=String(body.prompt||'').trim(); if(!prompt||prompt.length>6000)return reply({error:'Prompt must be 1 to 6000 characters.'},400);
  const provider=body.provider==='openai'?'openai':'gemini';
  const system="You are CircuitX AI, a careful electronics learning assistant. Help with Arduino, ESP32, sensors, IoT, embedded C/C++, wiring concepts and debugging. Reply in Tamil when the user writes Tamil, otherwise use the user's language. Ask for board and pin details when needed. Never pretend to have tested hardware. Highlight voltage/current and mains-electricity safety. Format code clearly.";
  try { let answer='';
    if(provider==='openai'){
      if(!env.OPENAI_API_KEY)return reply({error:'OpenAI is not configured on the AI Worker.'},503);
      const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:env.OPENAI_MODEL||'gpt-4.1-mini',instructions:system,input:prompt,max_output_tokens:1800})});
      const d=await r.json();if(!r.ok)return reply({error:d.error?.message||'OpenAI request failed.'},502);answer=d.output?.flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n')||'';
    } else {
      if(!env.GEMINI_API_KEY)return reply({error:'Gemini is not configured on the AI Worker.'},503);
      const model=env.GEMINI_MODEL||'gemini-2.5-flash';const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:1800,temperature:0.4}})});
      const d=await r.json();if(!r.ok)return reply({error:d.error?.message||'Gemini request failed.'},502);answer=d.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join('\n')||'';
    } return reply({answer:answer||'No response text was returned.'});
  }catch{return reply({error:'AI provider temporarily unavailable.'},502)}
}};
