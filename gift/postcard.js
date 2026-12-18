function lines(ctx,text,width){
  let out=[],line='';
  for(const word of text.trim().split(/\s+/)){
    if(line&&ctx.measureText(line+' '+word).width<=width){line+=' '+word;continue;}
    if(line){out.push(line);line='';}
    for(const c of word){
      if(ctx.measureText(line+c).width>width){out.push(line);line='';}
      line+=c;
    }
  }
  if(line)out.push(line);
  return out;
}
export async function saveGift(tenant,product,order){
  const studio=tenant==='studio',accent=studio?'#9B2A20':'#194434';
  const image=new Image();
  if(product.cover)image.src='./assets/'+product.cover+'.webp';
  const note=order.note.trim()||'Для тебя, с теплом.',who=order.to.trim()||'С праздником!';
  await Promise.all(['500 74px Caveat','500 36px Onest','600 52px "Cormorant Garamond"'].map(f=>document.fonts.load(f,'Для тебя '+who+note+' '+product.name)));
  const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1200;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff9ed';c.fillRect(0,0,1800,1200);
  c.fillStyle=accent;c.fillRect(44,44,788,1112);
  if(product.cover){
    await image.decode();
    const k=Math.max(788/image.width,1112/image.height);
    c.drawImage(image,(image.width-788/k)/2,(image.height-1112/k)/2,788/k,1112/k,44,44,788,1112);
  }else{
    c.fillStyle='#ffefd7';c.font='italic 600 128px "Cormorant Garamond"';c.textAlign='center';c.fillText(studio?'снято.':'Крошка',438,615);
  }
  c.save();c.translate(1600,164);c.strokeStyle=accent;c.lineWidth=4;
  for(let n=0;n<12;n++){c.beginPath();c.moveTo(0,0);c.lineTo(0,-73);c.moveTo(-14,-49);c.lineTo(0,-62);c.lineTo(14,-49);c.stroke();c.rotate(Math.PI/6);}
  c.restore();
  c.textAlign='left';c.fillStyle=accent;c.font='600 55px "Cormorant Garamond"';c.fillText(studio?'снято.':'Крошка',920,155);
  function block(text,y,height,size,family,color){
    let wrapped;
    for(;size>=16;size-=2){
      c.font='500 '+size+'px '+family;wrapped=lines(c,text,780);
      if(wrapped.length*size*1.3<height)break;
    }
    c.fillStyle=color;
    wrapped.forEach((s,i)=>c.fillText(s,920,y+size*(1+i*1.3),780));
  }
  block(who,280,245,88,'Caveat',accent);
  block(note,540,290,43,'Onest','#2a2824');
  c.fillStyle=accent;c.fillRect(920,865,770,2);
  block(product.name+' · '+product.detail,890,136,39,'Onest','#2a2824');
  c.fillStyle=accent;c.font='500 23px Onest';
  c.fillText('ДЕМО   /   ПОДАРОЧНАЯ ОТКРЫТКА БЕЗ ОПЛАТЫ',920,1110);
  const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
  if(!blob)throw new Error('PNG');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=studio?'otkrytka-snyato.png':'otkrytka-kroshka.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
