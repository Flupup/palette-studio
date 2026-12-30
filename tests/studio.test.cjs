const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', 'docs');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const code = read('core.js') + '\n' + read('art.js');
const api = vm.runInNewContext(code + '\n({imagePixels,parseCollection,matchesImageType,sets,rgb,hex,mix,lum,ratio,ink,colorName,generate,simulate,extract,coast,identity,dashboard})');
const initial = ['#2B4266','#79A9D1','#FFE4A6','#F9AD73','#EC7865'];
const valid = /^#[0-9A-F]{6}$/;
const rgba = colors => Uint8ClampedArray.from(colors.flatMap(c => [...api.rgb(c),255]));

test('Every HTML resource is bundled and uses a relative path', () => {
  const resources = [...read('index.html').matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(resources.length,6);
  for (const name of resources) {
    assert.match(name,/^[a-z.]+$/);
    assert.ok(fs.statSync(path.join(root,name)).isFile());
  }
});
test('All classic scripts parse in a shared scope', () => {
  new vm.Script(code+'\n'+read('studio.js'));
});
test('The initial palette is Coastal Sunset', () => {
  assert.equal(api.sets[0].name,'Coastal Sunset');
  assert.deepEqual([...api.sets[0].colors],initial);
  assert.deepEqual(initial.map(api.colorName),['Midnight Blue','Ocean Blue','Pale Gold','Apricot','Coral']);
});
test('The gallery has 16 unique palettes with five distinct colors each', () => {
  assert.equal(new Set(api.sets.map(p=>p.name)).size,16);
  for (const p of api.sets) {
    assert.equal(p.colors.length,5);
    assert.equal(new Set(p.colors).size,5);
    p.colors.forEach(c=>assert.match(c,valid));
  }
});
test('RGB round trips, clamps out-of-range channels and rounds fractions', () => {
  for (const p of api.sets) for(const c of p.colors) assert.equal(api.hex(api.rgb(c)),c);
  assert.equal(api.hex([-4,126.9,290]),'#007FFF');
});
test('Mixing preserves endpoints and rounds the midpoint', () => {
  for(const [t,expected] of [[0,'#000000'],[.5,'#808080'],[1,'#FFFFFF']])
    assert.equal(api.mix('#000000','#FFFFFF',t),expected);
});
test('Contrast matches known reference pairs', () => {
  assert.equal(api.ratio('#000000','#FFFFFF'),21);
  assert.equal(api.ratio('#777777','#777777'),1);
  assert.ok(Math.abs(api.ratio('#777777','#FFFFFF')-4.47809)<.00001);
  assert.equal(api.lum('#FF0000'),.2126);
});
test('Contrast is symmetric and bounded for every starter pair', () => {
  for(const a of initial)for(const b of initial){
    const ratio=api.ratio(a,b);
    assert.ok(ratio>=1&&ratio<=21);
    assert.equal(ratio,api.ratio(b,a));
  }
});
test('Default swatch labels have at least 4.5 to 1 contrast', () => {
  for(const c of initial)assert.ok(api.ratio(c,api.ink(c))>=4.5);
});
test('The outer frame is distinct on four sample portfolio backgrounds', () => {
  const frame=read('studio.css').match(/--frame:(#[a-f0-9]{6})/i)[1];
  for (const bg of ['#FFFFFF','#F9F5EC','#1D2D56','#0E1525'])assert.ok(api.ratio(frame,bg)>=3);
  assert.ok(read('studio.js').toLowerCase().includes(frame.toLowerCase()));
});
test('Generating preserves locks across all 31 combinations with at least one free slot', () => {
  for(let mask=0;mask<31;mask++){
    const locked=initial.map((_,i)=>Boolean(mask&(1<<i)));
    const p=api.generate(Object.freeze([...initial]),locked);
    assert.equal(p.colors.length,5);
    p.colors.forEach((c,i)=>{assert.match(c,valid);if(locked[i])assert.equal(c,initial[i])});
  }
});
test('Color vision modes return display colors and preserve the source', () => {
  for(const c of initial){
    assert.equal(api.simulate(c,0),c);
    for(let m=1;m<=4;m++)assert.match(api.simulate(c,m),valid);
    assert.equal(new Set(api.rgb(api.simulate(c,4))).size,1);
  }
});
test('Five flat image colors are recovered in luminance order', () => {
  const out=api.extract(rgba(initial));
  assert.equal(out.single,false);
  assert.deepEqual([...out.colors],initial.toSorted((a,b)=>api.lum(a)-api.lum(b)));
});
test('Transparent pixels are excluded from clustering', () => {
  const data=Uint8ClampedArray.from([255,0,0,0,...rgba(initial)]);
  assert.deepEqual(Array.from(api.extract(data).colors).toSorted(),initial.toSorted());
  assert.throws(()=>api.extract([0,0,0,0]),/transparent/);
});
test('A single color produces a five-shade result', () => {
  for(const c of ['#000000','#FFFFFF','#709090']){
    const p=api.extract(rgba([c]));
    assert.ok(p.single);
    assert.equal(new Set(p.colors).size,5);
    assert.ok(p.colors.includes(c));
  }
});
test('Three preview renderers update with the palette and return stable markup', () => {
  for(const render of [api.coast,api.identity,api.dashboard]){
    const html=render(initial);
    assert.equal(html,render(initial));
    assert.notEqual(html,render(api.sets[1].colors));
    assert.doesNotMatch(html,/NaN|undefined|<script/i);
  }
});

test('Swatch labels remain readable across the luminance transition', () => {
  for (let i=0;i<256;i++) {
    const c=api.hex([i,i,i]);
    assert.ok(api.ratio(c,api.ink(c))>=4.5,c);
  }
});
test('Stored palettes require a bounded name and five HEX strings', () => {
  const good={name:'Sunset',colors:initial};
  const records=[good,null,{...good,name:' '},{...good,name:'x'.repeat(49)},
    {...good,colors:initial.map(c=>[c])},{...good,colors:initial.slice(1)}];
  assert.deepEqual(structuredClone(api.parseCollection(JSON.stringify(records))),[good]);
  assert.throws(()=>api.parseCollection('{}'));
});
test('Image signatures must agree with the selected file type', () => {
  for (const [type,header] of Object.entries({
    jpeg:'ffd8ff',png:'89504e470d0a1a0a',webp:'524946460000000057454250'
  })) {
    const bytes=Buffer.from(header,'hex');
    assert.equal(api.matchesImageType(bytes,'image/'+type),true);
    assert.equal(api.matchesImageType(bytes.slice(0,-1),'image/'+type),false);
    assert.equal(api.matchesImageType(Buffer.from('invalid'),'image/'+type),false);
  }
});

test('Image dimensions are read before sampling and truncated headers fail closed', () => {
  for (const [type,header,pixels] of [
    ['png','89504e470d0a1a0a0000000d494844520000271000001388',50000000],
    ['jpeg','ffd8ffe000040000ffc00008080010002000',512],
    ['webp','524946461600000057454250565038580a000000000000000f00001f0000',512],
    ['webp','524946461600000057454250565038200a0000000000009d012a10002000',512],
    ['webp','5249464616000000574542505650384c0a0000002f0fc007000000000000',512]
  ]) {
    const data=Uint8Array.from(Buffer.from(header,'hex'));
    assert.equal(api.imagePixels(data.buffer,'image/'+type),pixels);
    assert.equal(api.imagePixels(data.slice(0,15).buffer,'image/'+type),0);
  }
});
