const sets = [
['Coastal Sunset','2B4266 79A9D1 FFE4A6 F9AD73 EC7865','Midnight Blue|Ocean Blue|Pale Gold|Apricot|Coral'],
['Highland Mist','182D32 316660 91ADA0 E0E2C5 CD8056','Pine|Eucalyptus|Sage|Lichen|Copper'],
['Tokyo Nights','251F42 5747B2 9485FF F8A1DE FF5848','Ink|Iris|Periwinkle|Orchid|Poppy'],
['Citrus Grove','173F35 548352 A2BF58 FFD969 FF8C43','Evergreen|Basil|Pear|Lemon|Tangerine'],
['Indigo Tide','111C3A 204EA1 4287EA 77C9DA D3F5FA','Marine|Cobalt|Azure|Lagoon|Mist'],
['Clay Market','482D2C 9B4937 CA795D EBB696 FAEDDF','Cacao|Russet|Clay|Almond|Linen'],
['Metro Pop','222328 3058F9 F5F3E6 FFD949 EF513E','Charcoal|Ultramarine|Paper|Sunflower|Vermilion'],
['Berry Sorbet','3C234C 884582 D15C90 FF9191 FFDEBD','Plum|Mulberry|Raspberry|Guava|Peach'],
['Reef Break','122E3D 006977 42B9AD A4E2CB F8CE73','Abyss|Teal|Sea Glass|Mint|Sand'],
['Desert Bloom','402B53 A74C65 ED7761 FFBE75 F2E3C6','Dusk|Berry|Papaya|Marigold|Wheat'],
['Silver Lake','1D2936 42546A 7D90A0 B5C4CC EDF1F5','Graphite|Steel|Slate|Silver|Frost'],
['After Rain','192B4F 446598 8496C3 DDC7DE FBE5B0','Blue Ink|Denim|Bluebell|Mauve|Honey'],
['Cherry Soda','361F2A 83193A E3324A F8A199 FEE7DA','Espresso|Burgundy|Cherry|Melon|Blush'],
['Electric Lime','1C272B 166466 7BAA9F D0F96D F0F8DE','Black Pine|Spruce|Seagrass|Lime|Dew'],
['Alpine Dawn','273449 567485 93B8BC FFEABF DB704C','Nightfall|Harbor|Surf|Wheat|Ember'],
['Golden Hour','442B1D 9E5132 D48332 F4B631 FFE6A4','Walnut|Cinnamon|Caramel|Amber|Butter']
].map(([name,s,n])=>({name,colors:s.split(' ').map(x=>'#'+x),names:n.split('|')}));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>'#'+a.map(x=>Math.round(Math.min(255,Math.max(0,x))).toString(16).padStart(2,'0')).join('').toUpperCase();
const mix=(a,b,f)=>hex(rgb(a).map((v,i)=>v*(1-f)+rgb(b)[i]*f));
const linear=x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4;
function lum(h){const [r,g,b]=rgb(h).map(linear);return r*.2126+g*.7152+b*.0722}
function ratio(a,b){let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function ink(c){
 if(ratio(c,'#131923')>=4.5)return '#131923';
 return ratio(c,'#FFFFFF')>=4.5?'#FFFFFF':'#000000';
}
function parseCollection(raw){
 const list=JSON.parse(raw);
 if(!Array.isArray(list))throw Error('Invalid palette collection');
 return list.filter(p=>p&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=48&&
  Array.isArray(p.colors)&&p.colors.length===5&&p.colors.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)));
}
const distance=(a,b)=>a.reduce((s,x,i)=>s+(x-b[i])**2,0);
const colorNames=sets.flatMap(p=>p.colors.map((h,i)=>[rgb(h),p.names[i]]));
for(let [k,v] of Object.entries({Black:'000000',White:'FFFFFF',Red:'FF0000',Blue:'0000FF',Green:'008000',Yellow:'FFFF00',Cyan:'00FFFF',Magenta:'FF00FF',Purple:'800080',Violet:'8500FF',Pink:'FF78C6',Turquoise:'00DBBC',Grass:'29C843',Gray:'808080',Lime:'00FF00',Emerald:'009863'}))colorNames.push([rgb('#'+v),k]);
function colorName(h){let a=rgb(h),best=Infinity,name;for(const [b,n] of colorNames){const d=distance(a,b);if(d<best){best=d;name=n}}return name}
function generate(current,locks){
 const choices=sets.filter(s=>s.colors.some((c,i)=>!locks[i]&&current[i]!==c));
 const preset=choices[Math.floor(Math.random()*choices.length)];
 const colors=preset.colors.map((c,i)=>locks[i]?current[i]:mix(c,Math.random()>.5?'#FFFFFF':'#000000',Math.random()*.095));
 return {colors,name:locks.some(Boolean)?'Custom Palette':preset.name};
}
// Approximate full-severity color vision deficiencies in linear RGB.
const models=[
 null,
 [[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],
 [[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],
 [[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]],
 Array(3).fill([.2126,.7152,.0722])
];
function simulate(c,mode){
 if(!+mode)return c;
 let a=rgb(c).map(linear);
 return hex(models[mode].map(row=>row.reduce((s,x,i)=>s+x*a[i],0)).map(y=>255*(y<=.0031308?12.92*y:1.055*y**(1/2.4)-.055)));
}
function matchesImageType(bytes,type){
 const starts=signature=>signature.every((value,i)=>bytes[i]===value);
 if(type==='image/jpeg')return starts([255,216,255]);
 if(type==='image/png')return starts([137,80,78,71,13,10,26,10]);
 return type==='image/webp'&&starts([82,73,70,70])&&bytes.length>=12&&new DataView(bytes.buffer,bytes.byteOffset,12).getUint32(8)===0x57454250;
}
// Read the declared canvas size before asking the browser to decode pixels.
function imagePixels(buffer,type){
 const bytes=new Uint8Array(buffer),view=new DataView(buffer);
 if(!matchesImageType(bytes,type))return 0;
 if(type==='image/png'&&bytes.length>=24){
  return view.getUint32(16)*view.getUint32(20);
 }
 if(type==='image/webp'&&bytes.length>=30){
  const chunk=view.getUint32(12);
  /* VP8X */ if(chunk===0x56503858){
   const size=i=>1+view.getUint16(i,true)+bytes[i+2]*65536;
   return size(24)*size(27);
  }
  /* VP8L */ if(chunk===0x5650384c){
   const bits=view.getUint32(21,true);
   return (1+(bits&16383))*(1+((bits>>>14)&16383));
  }
  /* VP8  */ if(chunk===0x56503820)return (view.getUint16(26,true)&16383)*(view.getUint16(28,true)&16383);
 }
 if(type==='image/jpeg'){
  let i=2;
  while(i+3<bytes.length&&bytes[i]===255){
   while(bytes[i]===255)i++;
   const marker=bytes[i++];
   if(i+2>bytes.length||marker===218||marker===217)break;
   const length=view.getUint16(i);
   if(length<2||i+length>bytes.length)break;
   if(marker>=192&&marker<=207&&![196,200,204].includes(marker)&&length>=8){
    return view.getUint16(i+3)*view.getUint16(i+5);
   }
   i+=length;
  }
 }
 return 0;
}
function extract(bytes){
 const data=[];
 for(let i=0;i<bytes.length;i+=4)if(bytes[i+3]>100)data.push([bytes[i],bytes[i+1],bytes[i+2]]);
 if(!data.length)throw Error('The image is transparent. Choose another image.');
 let centers=[data[Math.floor(data.length/2)]],dists=data.map(()=>Infinity);
 while(centers.length<5){
  let far=0;
  data.forEach((p,i)=>{dists[i]=Math.min(dists[i],distance(p,centers.at(-1)));if(dists[i]>dists[far])far=i});
  if(!dists[far])break;centers.push(data[far]);
 }
 for(let j=0;j<12;j++){
  let totals=centers.map(()=>[0,0,0,0]);
  for(const p of data){
   let best=Infinity,idx=0;
   centers.forEach((c,i)=>{const d=distance(p,c);if(d<best){best=d;idx=i}});
   const t=totals[idx];t[0]+=p[0];t[1]+=p[1];t[2]+=p[2];t[3]++;
  }
  centers=totals.map((t,i)=>t[3]?t.slice(0,3).map(v=>v/t[3]):centers[i]);
 }
 const colors=[...new Set(centers.map(hex))],single=colors.length<5;
 const base=colors[0];let i=1;
 while(colors.length<5){let c=mix(base,lum(base)>.4?'#000000':'#FFFFFF',i++*.12);if(!colors.includes(c))colors.push(c)}
 return {colors:colors.sort((a,b)=>lum(a)-lum(b)),single};
}
