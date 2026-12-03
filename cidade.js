Promise.all(['cidade-v2a.txt','cidade-v2b.txt'].map(p=>fetch(p).then(r=>{if(!r.ok)throw Error('Cidade indisponível');return r.text()}))).then(parts=>(0,eval)(parts.join(''))).catch(console.error);
