(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const cityCanvas=document.querySelector('#city-canvas');
  const places={praca:'Praça',entrada:'Entrada',estrada:'Estrada'};
  const starter=()=>({money:0,sales:0,level:1,products:[
    {name:'Bolo de chocolate',price:12},
    {name:'Suco gelado',price:8},
    {name:'Hambúrguer',price:15}
  ],outdoorOwned:false,outdoor:''});
  let game=starter(),client=null;
  const faces=['😄','😎','😊','🤩','😋','😁','🥳'];
  const messages=['Cheguei pra fazer umas comprinhas!','Ouvi falar bem da sua loja!','Que vitrine bonita!','Vim escolher algo gostoso!','Hoje eu vou me mimar!'];
  function money(n){return new Intl.NumberFormat('pt-BR').format(n)}
  function cost(){return game.level*50}
  function updateOutdoorVisual(dispatch=false){
    cityCanvas.dataset.outdoor=game.outdoor||'';
    if(dispatch)cityCanvas.dispatchEvent(new CustomEvent('city-outdoor-changed',{bubbles:true}));
  }
  function setClientDisplay(title,text,avatar='🙂',button='Chamar cliente'){
    $('customer-title').textContent=title;
    $('customer-text').textContent=text;
    $('avatar').textContent=avatar;
    $('serve').textContent=button;
  }
  function renderOutdoor(){
    $('outdoor-state').textContent=game.outdoorOwned
      ? (game.outdoor ? 'Outdoor comprado · instalado na '+places[game.outdoor]+'. Trocar o lugar é grátis.' : 'Outdoor comprado · escolha onde instalar. Trocar o lugar é grátis.')
      : 'Compre uma vez por 🪙 600 e escolha onde instalar.';
    $('outdoor-buy').disabled=game.outdoorOwned;
    $('outdoor-buy').textContent=game.outdoorOwned?'Outdoor comprado':'Comprar outdoor · 🪙 600';
    document.querySelectorAll('[data-outdoor-place]').forEach(button=>{
      const place=button.dataset.outdoorPlace;
      button.disabled=!game.outdoorOwned;
      button.setAttribute('aria-pressed',game.outdoor===place?'true':'false');
      button.classList.toggle('selected',game.outdoor===place);
    });
    updateOutdoorVisual();
  }
  function render(){
    $('money').textContent='🪙 '+money(game.money);
    $('sales').textContent=money(game.sales);
    $('level').textContent=game.level;
    $('bonus').textContent='Bônus: +'+((game.level-1)*10)+'%';
    $('count').textContent=game.products.length+' '+(game.products.length===1?'produto':'produtos');
    $('upgrade-desc').textContent='Cada nível aumenta em 10% o valor de cada venda. Próximo: +'+(game.level*10)+'%.';
    $('upgrade').textContent='Melhorar · 🪙 '+money(cost());
    $('upgrade').disabled=game.money<cost()||game.level>=20;
    if(game.level>=20){$('upgrade').textContent='Nível máximo';$('upgrade-desc').textContent='Sua loja chegou ao nível máximo!'}
    const list=$('products');
    list.replaceChildren();
    if(!game.products.length){const p=document.createElement('p');p.className='empty';p.textContent='Adicione um produto para começar a vender.';list.append(p)}
    game.products.forEach((p,i)=>{
      const row=document.createElement('div');row.className='product';
      const icon=document.createElement('div');icon.className='icon';icon.textContent='📦';
      const info=document.createElement('div');info.className='info';
      const title=document.createElement('div');title.className='name';title.textContent=p.name;
      const sub=document.createElement('div');sub.className='small';sub.textContent='🪙 '+money(p.price)+' por venda';
      info.append(title,sub);
      const edit=document.createElement('button');edit.type='button';edit.className='ghost';edit.textContent='Editar';edit.setAttribute('aria-label','Editar '+p.name);
      edit.onclick=()=>{let name=prompt('Nome do produto:',p.name);if(name===null)return;name=name.trim();if(!name||name.length>32){$('message').textContent='Use um nome de 1 a 32 caracteres.';return}let price=prompt('Preço em moedas (1 a 999):',p.price);if(price===null)return;price=Number(price);if(!Number.isInteger(price)||price<1||price>999){$('message').textContent='O preço precisa ser um número inteiro de 1 a 999.';return}game.products[i]={name,price};$('message').textContent='Produto atualizado!';render()};
      const del=document.createElement('button');del.type='button';del.className='ghost';del.textContent='✕';del.setAttribute('aria-label','Remover '+p.name);
      del.onclick=()=>{game.products.splice(i,1);if(client&&client.index===i){client=null;setClientDisplay('Cliente saiu','Chame outra pessoa pra comprar.','🙂','Chamar cliente')}else if(client&&client.index>i)client.index--;$('message').textContent='Produto removido.';render()};
      row.append(icon,info,edit,del);list.append(row);
    });
    renderOutdoor();
  }
  function arrive(){
    if(client||!game.products.length)return false;
    const i=Math.floor(Math.random()*game.products.length);
    client={index:i};
    $('avatar').textContent=faces[Math.floor(Math.random()*faces.length)];
    $('customer-title').textContent='Um cliente chegou!';
    $('customer-text').textContent=messages[Math.floor(Math.random()*messages.length)]+' Quero '+game.products[i].name+'.';
    $('serve').textContent='Fazer venda';
    return true;
  }
  $('serve').onclick=()=>{
    if(!game.products.length){$('message').textContent='Adicione um produto na vitrine primeiro!';return}
    if(!client){arrive();$('message').textContent='';return}
    const product=game.products[client.index];
    const earned=Math.round(product.price*(1+(game.level-1)*.1));
    game.money+=earned;game.sales++;
    $('customer-title').textContent='Venda feita!';
    $('customer-text').textContent='O cliente comprou '+product.name+'.';
    $('message').textContent='Você ganhou 🪙 '+money(earned)+'!';
    $('avatar').textContent='🎉';$('serve').textContent='Chamar próximo cliente';client=null;render();
  };
  $('product-form').addEventListener('submit',e=>{
    e.preventDefault();
    const name=$('product-name').value.trim(),price=Number($('product-price').value);
    if(!name||name.length>32||!Number.isInteger(price)||price<1||price>999){$('message').textContent='Preencha o nome e um preço inteiro de 1 a 999.';return}
    if(game.products.length>=30){$('message').textContent='Sua vitrine já tem 30 produtos.';return}
    game.products.push({name,price});$('product-name').value='';$('product-price').value=10;$('message').textContent=name+' foi adicionado à vitrine!';render();
  });
  $('upgrade').onclick=()=>{const c=cost();if(game.money<c||game.level>=20)return;game.money-=c;game.level++;$('message').textContent='Loja melhorada! Agora as vendas valem mais.';render()};
  $('outdoor-buy').onclick=()=>{
    if(game.outdoorOwned)return;
    if(game.money<600){$('message').textContent='Saldo insuficiente: o outdoor custa 🪙 600 e você tem 🪙 '+money(game.money)+'. Faça mais vendas para juntar moedas.';return}
    game.money-=600;game.outdoorOwned=true;
    $('message').textContent='Outdoor comprado por 🪙 600! Agora escolha um dos três lugares para instalar.';
    render();updateOutdoorVisual(true);
  };
  document.querySelectorAll('[data-outdoor-place]').forEach(button=>button.addEventListener('click',()=>{
    const place=button.dataset.outdoorPlace;
    if(!game.outdoorOwned)return;
    if(!Object.prototype.hasOwnProperty.call(places,place))return;
    if(game.outdoor===place){$('message').textContent='O outdoor já está na '+places[place]+'.';return}
    game.outdoor=place;
    $('message').textContent='Outdoor instalado na '+places[place]+'. Trocar de lugar não custa moedas.';
    render();updateOutdoorVisual(true);
  }));
  $('save').onclick=()=>{
    const backup={app:'minha-lojinha',version:1,money:game.money,sales:game.sales,level:game.level,products:game.products.map(p=>({name:p.name,price:p.price})),outdoorOwned:game.outdoorOwned,outdoor:game.outdoor};
    const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='minha-lojinha-progresso.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('save-msg').textContent='Download iniciado. Guarde o arquivo pra carregar depois.';
  };
  $('load').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>100000)throw Error();
      const v=JSON.parse(await f.text());
      const outdoorOwned=v.outdoorOwned===undefined?false:v.outdoorOwned;
      const outdoor=v.outdoor===undefined?'':v.outdoor;
      if(v.app!=='minha-lojinha'||v.version!==1||!Number.isSafeInteger(v.money)||v.money<0||!Number.isSafeInteger(v.sales)||v.sales<0||!Number.isInteger(v.level)||v.level<1||v.level>20||!Array.isArray(v.products)||v.products.length>30||!v.products.every(p=>p&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=32&&Number.isInteger(p.price)&&p.price>=1&&p.price<=999)||typeof outdoorOwned!=='boolean'||!['','praca','entrada','estrada'].includes(outdoor)||(!outdoorOwned&&outdoor!==''))throw Error();
      game={money:v.money,sales:v.sales,level:v.level,products:v.products.map(p=>({name:p.name,price:p.price})),outdoorOwned,outdoor};
      client=null;setClientDisplay('Sua loja está aberta!','Chame alguém pra continuar vendendo.','🙂','Chamar cliente');
      $('save-msg').textContent='Progresso carregado com sucesso!';$('message').textContent='Sua lojinha voltou!';render();updateOutdoorVisual(true);
    }catch(err){$('save-msg').textContent='Não consegui carregar. Escolha um arquivo de progresso válido da Minha Lojinha.'}
    e.target.value='';
  };
  render();
  updateOutdoorVisual();
  setInterval(()=>{if(!client&&game.products.length)arrive()},4000);
})();
