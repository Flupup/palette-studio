// Layered vector artwork. Every fill follows the five working colors.
function coast([night,sea,gold,peach,coral]){
 let seed=32;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 let trees='',glints='',waves='';
 const pine=(x,y,h)=>'<path fill="'+night+'" transform="translate('+x+' '+y+') scale('+h/100+')" d="M0 -100L-7 -73 -3 -75 -13 -55 -7 -58 -18 -37 -10 -41 -23 -14 -3 -19 -3 5 3 5 3 -18 20 -14 11 -35 19 -32 7 -58 13 -55 3 -74 7 -72Z"/>';
 for(let i=0;i<68;i++){
  let x=random()*148,y=223+x*.37;
  trees+=pine(x,y,10+random()*(1-x/158)*65);
 }
 for(let i=0;i<44;i++){
  let x=600-random()*93;
  trees+=pine(x,261+(600-x)*.34,12+random()*(x-500)*.41);
 }
 for(let i=0;i<92;i++){
  let y=184+random()*115,x=358+(random()-.5)*(55+(y-185)*.8);
  glints+='<rect x="'+x+'" y="'+y+'" width="'+(2+random()*34)+'" height="'+(1+random()*2)+'" rx="1" fill="'+(i%2?gold:peach)+'" opacity="'+(.28+random()*.65)+'"/>';
 }
 for(let i=0;i<85;i++){
  let x=random()*600,y=185+random()*115;
  waves+='<path d="M'+x+' '+y+'h'+(3+random()*68)+'" stroke="'+(i%2?gold:night)+'" opacity=".26" stroke-width="1.5"/>';
 }
 return `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sunset over a sailboat and coastal mountains">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${coral}"/><stop offset=".52" stop-color="${peach}"/><stop offset=".74" stop-color="${gold}"/></linearGradient>
 <linearGradient id="water" x2=".08" y2="1"><stop stop-color="${mix(peach,gold,.55)}"/><stop offset=".54" stop-color="${sea}"/><stop offset="1" stop-color="${mix(sea,night,.46)}"/></linearGradient>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <path fill="url(#sky)" d="M0 0h600v300H0z"/>
 <circle cx="368" cy="122" r="64" fill="${mix(gold,'#FFFFFF',.29)}"/>
 <path fill="${gold}" opacity=".43" d="M0 72H90l32 4 65 2 34 4H0ZM600 96H483l-28 4-64 3h209zM255 119h138l-35 4H242Z"/>
 <path fill="${mix(peach,coral,.64)}" d="M0 89L48 56 80 70 147 103 160 101 209 118 249 142 301 150 334 165 380 161 456 125 477 127 542 86 600 65V200H0Z"/>
 <path fill="${mix(coral,night,.27)}" d="M0 60L103 115 142 122 187 145 228 147 273 164 309 168 353 184 423 164 451 148 476 143 501 123 548 103 565 104 600 87V200H0Z"/>
 <path fill="${mix(sea,night,.15)}" d="M0 92L58 110 95 132 127 135 171 153 196 156 242 178 315 186 375 190 439 170 480 165 520 139 556 135 600 118V200H0Z"/>
 <path fill="url(#water)" d="M0 184H600V300H0Z"/>
 ${waves}${glints}
 <path fill="${mix(sea,night,.57)}" d="M0 132L69 153 95 165 152 172 212 195 0 201ZM600 139L547 159 514 163 492 179 440 190 600 199Z"/>
 <path fill="${night}" d="M0 156L50 171 75 188 150 203 0 216ZM600 154L538 178 516 192 473 201 600 210Z"/>
 <g transform="translate(309 226)"><path fill="${night}" d="M-32 -2H30L21 6H-24Z"/><path d="M0 0V-65" stroke="${night}" stroke-width="2"/><path fill="${mix(gold,'#FFFFFF',.56)}" d="M-3 -62L-5 -7H-27Q-11 -31 -3 -62ZM4 -51Q20 -32 23 -7H4Z"/><path stroke="${night}" d="M-18 10H19M-11 15H10" opacity=".65"/></g>
 <path d="M148 58q9 -1 15 7 2 -9 14 -12M190 84q8 -2 12 4 4 -7 12 -8M220 50q6 0 9 4 2 -6 9 -7" fill="none" stroke="${night}" stroke-width="2.5" stroke-linecap="round"/>
 <path fill="${night}" d="M0 206L74 237 130 251 176 274 212 278 259 300H0ZM600 241L510 276 447 300H600Z"/>${trees}
 ${pine(34,238,146)}${pine(78,258,106)}${pine(118,272,77)}${pine(553,291,63)}${pine(580,285,95)}
 <rect width="600" height="300" filter="url(#grain)" opacity=".16" style="mix-blend-mode:soft-light"/>
 </svg>`;
}
function identity([a,b,c,d,e]){
 let rays='';
 for(let i=0;i<32;i++)rays+='<path transform="rotate('+i*11.25+')" d="M-2 -19L-3.6 -52Q0 -61 3.6 -52L2 -19Z"/>';
 return `<svg viewBox="0 0 400 280" role="img" aria-label="Solara brand identity" style="background:${c}">
 <g transform="translate(200 91)" fill="${e}">${rays}<circle r="12"/></g>
 <text x="200" y="220" text-anchor="middle" fill="${a}" font-family="Georgia, 'Times New Roman',serif" font-size="87" letter-spacing="-5">Solara</text>
 </svg>`;
}
function dashboard([a,b,c,d,e]){
 const line='M0 89 C22 90 26 60 48 62 S83 87 103 63 S130 12 156 30 S193 66 212 48 S242 10 263 20 S281 29 300 6';
 return `<div class="pair"><span>Monthly revenue</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20V13h4v7zm7 0V4h4v16zm7 0V9h4v11z"/></svg></div>
 <div class="row"><strong>$24,860</strong><span class="gain" style="background:${c};color:${ink(c)}">+18.4%</span></div>
 <svg class="chart" role="img" aria-label="Revenue chart preview" viewBox="0 0 300 110" preserveAspectRatio="none">
 <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="${b}" stop-opacity=".85"/><stop offset="1" stop-color="${b}" stop-opacity=".03"/></linearGradient></defs>
 <path d="M0 10H300M0 52H300M0 95H300" stroke="currentColor" stroke-dasharray="3 5" opacity=".17" fill="none"/>
 <path d="${line} V110H0Z" fill="url(#area)"/>
 <path d="${line}" stroke="${mix(b,'#FFFFFF',.42)}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round" fill="none"/><circle cx="300" cy="6" r="5" fill="${d}"/>
 </svg><div class="axis"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span></div>`;
}
