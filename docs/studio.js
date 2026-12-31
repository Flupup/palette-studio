'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const icons={
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 7l-3 7-7 3 3-7z',
 bookmark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4z',
 image:'M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5q0-2 2-2h9M3 17l6-6 4 4 3-3 5 5M8 7h.1M19 2v7m-3.5-3.5h7',
 pen:'M4 15 16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM14 5l5 5',
 undo:'M9 5 3 11l6 6M3 11h10q8 0 8 8',redo:'M15 5l6 6-6 6M21 11H11q-8 0-8 8',
 download:'M12 2v13M7 10l5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 shuffle:'M3 6h2q3 0 6 5l2 3q3 4 5 4h3m-3-3 3 3-3 3M3 18h2q2 0 4-3M14 8q2-2 4-2h3m-3-3 3 3-3 3',
 layout:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2zM3 9h18M10 9v12',
 contrast:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 2v20',
 blend:'M15 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM22 14a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Z',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',down:'M6 9l6 6 6-6',
 x:'M6 6l12 12M6 18 18 6',grip:'M8 5h.1M16 5h.1M8 12h.1m7.9 0h.1M8 19h.1m7.9 0h.1',
 lock:'M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5q-1 0-1-1v-9q0-1 1-1ZM7 10V7a5 5 0 0 1 10 0v3',
 unlock:'M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5q-1 0-1-1v-9q0-1 1-1ZM7 10V7a5 5 0 0 1 9.8-1.5',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5V4q0-2-2-2H5Q2 2 2 5v8q0 2 2 2h1',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',check:'M4 12l5 5L20 6'
};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}" ${k==='grip'?'style="stroke-width:3.5"':''}/>${k==='contrast'?'<path d="M12 2a10 10 0 0 1 0 20Z" fill="currentColor"/>':''}</svg>`;
all('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i));
const dialog=$('#modal'),body=$('#content'),palette=$('#palette'),view=$('#view'),vision=$('#vision');
const key='palettestudio.collections.v1',empty=()=>Array(5).fill(false);
let saved=[],state={name:sets[0].name,colors:[...sets[0].colors],locks:empty()},past=[],future=[],tab='preview',timer;
function readSaved(){return parseCollection(localStorage.getItem(key)??'[]')}
try{saved=readSaved()}catch{saved=[]}
window.addEventListener('storage',e=>{
 if(e.key!==key&&e.key!==null)return;
 try{saved=readSaved();refresh();if(dialog.open&&$('#remove'))collection(true)}catch{toast('Could not read saved palettes.')}
});
const cmd=k=>$('[data-action="'+k+'"]');
function toast(msg){
 const t=$('#toast');(dialog.open?dialog:document.body).append(t);t.textContent=msg;t.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('on'),2000)
}
function modal(title,html,large=false){
 $('#modalTitle').textContent=title;body.innerHTML=html;dialog.classList.toggle('large',large);if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
if(!('closedBy' in HTMLDialogElement.prototype))dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
dialog.onclose=()=>{document.body.append($('#toast'));body.replaceChildren()};
async function copy(text){
 try{await navigator.clipboard.writeText(text)}catch{
  const el=document.createElement('textarea');el.value=text;(dialog.open?dialog:document.body).append(el);el.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();
  if(!ok){modal('Copy manually','<textarea class="code" readonly rows="5"></textarea>');$('dialog textarea').value=text;$('dialog textarea').select();return}
 }
 toast(text.length===7?text+' copied':'Copied to clipboard')
}
function change(patch){
 let next={...state,...patch};if(JSON.stringify(next)===JSON.stringify(state))return;
 past.push(state);if(past.length>100)past.shift();future=[];state=next;render();
}
function travel(back){const [from,to]=back?[past,future]:[future,past];if(!from.length)return;to.push(state);state=from.pop();render()}
function loadPalette(p){dialog.close();change({name:p.name,colors:[...p.colors],locks:empty()})}
const isSaved=()=>saved.some(p=>p.name===state.name&&String(p.colors)===String(state.colors));
function refresh(){
 $('#count').hidden=!saved.length;$('#count').textContent=saved.length;
 cmd('save').innerHTML=isSaved()?icon('check')+'Saved':icon('bookmark')+'Save';
 cmd('undo').disabled=!past.length;cmd('redo').disabled=!future.length;
}
function storeSaved(next){
 try{
  const latest=readSaved();
  if(JSON.stringify(latest)!==JSON.stringify(saved)){
   saved=latest;refresh();toast('Saved palettes changed. Please try again.');return false
  }
  localStorage.setItem(key,JSON.stringify(next));saved=next;refresh();return true}
 catch{toast('Browser storage unavailable. Export a copy instead.');return false}
}
function render(){
 const active=document.activeElement;
 const slot=active.closest('.swatch')?.dataset.id;
 const control=active.classList[0];
 refresh();$('#title').textContent=state.name;$('#title').title=state.name;
 const visual=state.colors.map(c=>simulate(c,vision.value));
 palette.innerHTML=state.colors.map((c,i)=>{
 const lock=state.locks[i],label=(lock?'Unlock ':'Lock ')+c;
 return `<div class="swatch ${lum(visual[i])>.85?'light':''}" data-id="${i}" style="--color:${visual[i]};--fg:${ink(visual[i])}">
 <button class="face" aria-label="Edit ${c}" title="Edit color"><span>${icon('pen')}</span></button>
 <div class="pair"><button class="icon grip" aria-label="Move ${c}" title="Drag or click to move">${icon('grip')}</button>
 <button class="icon lock ${lock?'locked':''}" aria-label="${label}" aria-pressed="${lock}" title="${label} during generation">${icon(lock?'lock':'unlock')}</button></div>
 <div class="info"><button class="hex" title="Copy HEX" aria-label="Copy ${c}">${c}${icon('copy')}</button><div class="name">${colorName(c)}</div></div>
 </div>`
 }).join('');
 all('.swatch').forEach((el,i)=>{
  el.querySelector('.face').onclick=()=>edit(i);
  el.querySelector('.hex').onclick=()=>copy(state.colors[i]);
  el.querySelector('.lock').onclick=()=>{const locks=state.locks.slice();locks[i]=!locks[i];change({locks});all('.lock')[i].focus({preventScroll:true})};
  drag(el.querySelector('.grip'),i)
 });
 if(slot!==undefined)all('.swatch')[slot].querySelector('.'+control)?.focus({preventScroll:true});
 renderView();
}
function move(i,j){
 if(i===j)return;
 const shift=arr=>{let a=arr.slice();a.splice(j,0,...a.splice(i,1));return a};
 change({colors:shift(state.colors),locks:shift(state.locks)});all('.grip')[j].focus()
}
function drag(btn,i){
 let target=i,dragging=false;
 // A fast drag can start a browser fling that consumes the next tap.
 btn.addEventListener('touchmove',e=>{
  if(dragging&&e.cancelable)e.preventDefault()
 },{passive:false});
 btn.onpointerdown=e=>{
  if(e.button!==0)return;
  btn.setPointerCapture(e.pointerId);target=i;dragging=false;
  btn.onpointermove=ev=>{
   if(!dragging&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<6)return;
   dragging=true;
   let hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.swatch');
   target=hit?+hit.dataset.id:i;
   all('.swatch').forEach((s,j)=>{s.classList.toggle('target',target===j&&i!==j);s.classList.toggle('dragged',i===j)})
  };
  btn.onpointerup=btn.onpointercancel=ev=>{
   btn.onpointermove=null;
   all('.swatch').forEach(s=>s.classList.remove('target','dragged'));
   if(dragging&&ev.type==='pointerup')move(i,target)
  }
 };
 btn.onclick=e=>{
  if(e.detail&&dragging)return;
  modal('Move color','<div class="row">'+state.colors.map((c,j)=>`<button class="grow" style="background:${c};color:${ink(c)}" ${i===j?'disabled':''} aria-label="Move to position ${j+1}">${j+1}</button>`).join('')+'</div>');
  all('#content button').forEach((b,j)=>b.onclick=()=>{dialog.close();move(i,j)})
 }
}
const strip=colors=>colors.map(c=>'<span style="background:'+c+'"></span>').join('');
function collection(own){
 const list=own?saved:sets;
 modal(own?'Saved palettes':'Explore palettes',own&&!list.length?'<p>Save a palette to find it here on this browser.</p><button class="primary" data-action="close">Back to studio</button>':(own?'<p class="muted">Stored in this browser on this device.</p>':'')+'<div class="collection"></div>',!!list.length);
 list.forEach((p,i)=>{
  const tile=document.createElement('div');tile.className='tile';
  tile.innerHTML='<button class="strip">'+strip(p.colors)+'</button><div class="pair"><button></button>'+(own?'<button class="icon" aria-label="Remove saved palette">'+icon('trash')+'</button>':'')+'</div>';
  const [open,n,del]=tile.querySelectorAll('button');open.setAttribute('aria-label','Load '+p.name);n.textContent=p.name;n.title=p.name;
  open.onclick=n.onclick=()=>loadPalette(p);
  if(del)del.onclick=()=>{
   if(list!==saved){collection(true);return}
   modal('Remove saved palette?','<p></p><div class="row end"><button id="keep">Cancel</button><button id="remove" class="primary">Remove</button></div>');
   $('#content p').textContent=p.name;$('#keep').onclick=()=>collection(true);
   $('#remove').onclick=()=>{if(storeSaved(saved.filter((_,j)=>j!==i)))collection(true)}
  };
  $('.collection').append(tile)
 })
}
function nameForm(save){
 modal(save?'Save palette':'Rename palette',`<form><div class="strip">${strip(state.colors)}</div><label class="field">Palette name<input required id="newname" maxlength="48" autocomplete="off"></label>${save?'<p class="muted">Saved in this browser on this device.</p>':''}<div class="row end"><button type="button" data-action="close">Cancel</button><button class="primary">${save?'Save palette':'Rename'}</button></div></form>`);
 const input=$('#newname');input.value=state.name;input.select();input.oninput=()=>input.setCustomValidity('');
 $('form').onsubmit=e=>{
  e.preventDefault();let name=input.value.trim();
  if(!name){input.setCustomValidity('Enter a palette name.');input.reportValidity();return}
  if(save&&!saved.some(p=>p.name===name&&String(p.colors)===String(state.colors))&&!storeSaved([{name,colors:state.colors},...saved]))return;
  change({name});dialog.close();if(save)toast('Palette saved')
 }
}
function edit(i){
 let c=state.colors[i];
 modal('Edit color',`<form><label class="pick"><input type="color" aria-label="Choose color"><span>${icon('pen')} Pick a color</span></label>
 <label class="field">HEX<input id="value" autocomplete="off" spellcheck="false"></label>
 <div class="row">${['Red','Green','Blue'].map(s=>'<label class="field">'+s+'<input type="number" min="0" max="255" required></label>').join('')}</div>
 <div class="row end"><button data-action="close" type="button">Cancel</button><button class="primary">Apply color</button></div></form>`);
 const pick=$('.pick input'),value=$('#value'),fields=all('#content input[type=number]');
 function sync(h,origin){
  c=h.toUpperCase();$('.pick').style.background=c;pick.value=c;
  if(origin!==value)value.value=c;
  if(origin!==fields)fields.forEach((f,j)=>f.value=rgb(c)[j]);
  value.setCustomValidity('')
 }
 pick.oninput=()=>sync(pick.value);
 value.oninput=()=>{
  let h=value.value.trim().replace(/^#/,'');
  if(!/^([a-f0-9]{3}|[a-f0-9]{6})$/i.test(h)){value.setCustomValidity('Enter three or six hexadecimal digits.');return}
  sync('#'+(h.length===3?[...h].map(x=>x+x).join(''):h),value)
 };
 fields.forEach(f=>f.oninput=()=>{if(fields.every(x=>x.validity.valid))sync(hex(fields.map(x=>+x.value)),fields)});
 sync(c);$('form').onsubmit=e=>{e.preventDefault();let colors=state.colors.slice();colors[i]=c;dialog.close();change({colors})}
}
let pair=[0,2],stops=[1,4],angle=105;
function selectColor(label,v){
 return '<label class="field">'+label+'<select>'+state.colors.map((c,i)=>`<option value="${i}" ${v===i?'selected':''}>${c}</option>`).join('')+'</select></label>'
}
const gradient=c=>'linear-gradient('+angle+'deg, '+c[stops[0]]+', '+c[stops[1]]+')';
function renderView(){
 const colors=state.colors.map(c=>simulate(c,vision.value));
 all('#tabs button').forEach(b=>b.setAttribute('aria-pressed',String(tab===b.dataset.tab)));
 const note=+vision.value?'<p class="muted" style="margin-bottom:12px">Simulated colors are approximate. Codes, contrast scores and exports use the original colors.</p>':'';
 if(tab==='preview'){
  view.innerHTML=note+`<div class="samples"><div class="sample">${coast(colors)}</div><div class="sample">${identity(colors)}</div><div class="sample cardUI" style="background:${colors[0]};color:${ink(colors[0])}">${dashboard(colors)}</div></div>`;
  return
 }
 const contrast=tab==='contrast',ids=contrast?pair:stops;
 view.innerHTML=note+`<div class="tools"><div class="result"></div><div class="controls"><div class="row">${selectColor(contrast?'Text':'Start',ids[0])+selectColor(contrast?'Background':'End',ids[1])}</div>${contrast?'<div id="scores" aria-live="polite"></div>':'<label class="field"><span>Angle <output></output></span><input type="range" min="0" max="360" value="'+angle+'"></label><pre class="code"></pre><button class="border" id="gradcopy">'+icon('copy')+'Copy CSS</button>'}</div></div>`;
 const sample=$('.result');
 function update(){
  if(contrast){
   const n=ratio(state.colors[pair[0]],state.colors[pair[1]]);
   sample.style.background=colors[pair[1]];sample.style.color=colors[pair[0]];
   sample.innerHTML='<strong>Aa</strong><p>The quick brown fox jumps over the lazy dog.</p>';
   $('#scores').innerHTML='<h2>'+n.toFixed(2)+':1</h2><p>Normal text · '+(n>=7?'AAA pass':n>=4.5?'AA pass':'AA fail')+'</p><p>Large text · '+(n>=4.5?'AAA pass':n>=3?'AA pass':'AA fail')+'</p>'
  }else{
   sample.style.background=gradient(colors);$('output').textContent=angle+'°';$('.code').textContent='background: '+gradient(state.colors)+';'
  }
 }
 all('.controls select').forEach((s,i)=>s.onchange=()=>{ids[i]=+s.value;update()});
 if(!contrast){$('.controls input').oninput=e=>{angle=+e.target.value;update()};$('#gradcopy').onclick=()=>copy($('.code').textContent)}
 update()
}
function imagePalette(){
 modal('Image to palette',`<label class="drop">${icon('image')}<strong>Choose an image or drop it here</strong><span class="muted">JPG, PNG or WebP · Up to 20 MB and 32 megapixels</span><input aria-label="Choose image" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="muted">Images stay on your device.</p><div id="extracted" hidden></div><p class="hint" role="status"></p><button class="primary" id="use" disabled>Use palette</button>`);
 const drop=$('.drop'),input=drop.querySelector('input'),use=$('#use'),hint=$('.hint'),out=$('#extracted');
 let version=0;
 async function process(file){
  if(!file)return;
  const id=++version;out.hidden=true;use.disabled=true;hint.textContent='Sampling colors…';drop.querySelector('img')?.remove();
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024){hint.textContent='Choose a JPG, PNG or WebP file up to 20 MB.';return}
  const image=new Image(),url=URL.createObjectURL(file);
  try{
   const pixels=imagePixels(await file.arrayBuffer(),file.type);
   if(id!==version||!drop.isConnected)return;
   if(!pixels)throw Error('Invalid image');
   if(pixels>32000000){hint.textContent='Choose an image up to 32 megapixels.';return}
   image.src=url;await image.decode();if(id!==version||!drop.isConnected)return;
   const canvas=document.createElement('canvas'),scale=Math.min(1,128/Math.max(image.width,image.height));
   canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
   const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const {colors,single}=extract(ctx.getImageData(0,0,canvas.width,canvas.height).data);
   drop.prepend(image);image.alt='Selected image';drop.querySelector('strong').textContent='Choose another image';
   out.hidden=false;out.innerHTML='<div class="strip">'+strip(colors)+'</div>';
   hint.textContent=single?'Additional shades fill out this limited palette.':'Five colors sampled.';
   use.disabled=false;use.onclick=()=>loadPalette({name:'Image Palette',colors})
  }catch(err){if(id===version)hint.textContent=err.message.includes('transparent')?err.message:'Unable to read this image. Try another file.'}
  finally{URL.revokeObjectURL(url)}
 }
 input.onchange=()=>process(input.files[0]);drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');process(e.dataTransfer.files[0])}
}
function png(){
 const c=document.createElement('canvas');c.width=2000;c.height=1100;
 const g=c.getContext('2d');g.fillStyle='#FFFFFF';g.fillRect(0,0,c.width,c.height);g.fillStyle='#161925';g.font='bold 66px Arial';g.fillText(state.name,75,115,1800);
 state.colors.forEach((color,i)=>{
  const x=75+i*370;g.fillStyle=color;g.fillRect(x,180,370,820);g.fillStyle=ink(color);g.font='bold 54px Arial';g.fillText(color,x+36,892);g.font='32px Arial';g.fillText(colorName(color),x+36,950,305)
 });
 g.strokeStyle='#7286A5';g.lineWidth=10;g.strokeRect(5,5,c.width-10,c.height-10);
 g.strokeStyle='rgba(25,40,67,.22)';g.lineWidth=2;g.strokeRect(75,180,1850,820);
 return c
}
function download(blob,ext){
 if(!blob){toast('Could not prepare the download.');return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=(state.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'palette')+'.'+ext;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function exportPalette(){
 modal('Export palette','<div class="strip">'+strip(state.colors)+'</div><label class="field">Format<select id="format"><option value="png">PNG image</option><option value="css">CSS variables</option><option value="json">JSON</option><option value="hex">HEX values</option><option value="rgb">RGB values</option></select></label><div id="out"></div><div class="row end"><button class="border" id="copyout">'+icon('copy')+'Copy</button><button class="primary" id="download">'+icon('download')+'Download</button></div>');
 const format=$('#format'),colors=state.colors;
 const text={
  css:[':root {',...colors.map((c,i)=>'  --color-'+(i+1)+': '+c+';'),'}'].join('\n'),
  json:JSON.stringify({name:state.name,colors:colors.map(hex=>({hex,rgb:rgb(hex)}))},null,2),
  hex:colors.join('\n'),rgb:colors.map(c=>'rgb('+rgb(c).join(', ')+')').join('\n')
 };
 function update(){
  let f=format.value;
  $('#copyout').style.display=f==='png'?'none':'inline-flex';
  $('#out').innerHTML=f==='png'?'<p class="muted">2000 × 1100 pixels · Includes names and HEX codes</p>':'<pre class="code"></pre>';
  if(f!=='png')$('#out pre').textContent=text[f]
 }
 format.onchange=update;update();$('#copyout').onclick=()=>copy(text[format.value]);
 $('#download').onclick=()=>{
  let f=format.value;
  if(f==='png')png().toBlob(blob=>download(blob,'png'));
  else download(new Blob([text[f]],{type:f==='json'?'application/json':f==='css'?'text/css':'text/plain'}),['hex','rgb'].includes(f)?'txt':f)
 }
}
function nextPalette(){
 if(state.locks.every(Boolean)){toast('Unlock a color to generate a new palette.');return}
 change(generate(state.colors,state.locks))
}
const actions={rename:()=>nameForm(false),generate:nextPalette,save:()=>isSaved()?collection(true):nameForm(true),explore:()=>collection(false),saved:()=>collection(true),undo:()=>travel(true),redo:()=>travel(false),image:imagePalette,export:exportPalette,close:()=>dialog.close()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b)actions[b.dataset.action]()});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.target.matches('input,select,textarea')||e.altKey)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();travel(!e.shiftKey)}
 else if(e.code==='Space'&&!e.ctrlKey&&!e.metaKey&&(!e.target.closest('button')||e.target.matches(':not(:focus-visible)'))){e.preventDefault();if(!e.repeat)nextPalette()}
});
all('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderView()});
vision.onchange=render;render();
