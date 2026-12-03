Promise.all(['cidade-a.txt','cidade-b.txt'].map(p=>fetch(p).then(r=>{if(!r.ok)throw Error('Cidade indisponível');return r.text()}))).then(parts=>(0,eval)(parts.join(''))).catch(console.error);
