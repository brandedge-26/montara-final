/* eslint-disable */
// Vendored verbatim from the original site's mineral-lab.js — a
// self-contained WebGL/Canvas2D module, pure geometry, no external models,
// fonts or textures, no dependencies. Not subject to this project's lint
// rules; see lib/mineralLab.d.ts for its typed public API.
/**
 * MONTARA / material atlas. A procedural halite study, not a product scan.
 * Self-contained ES module. Pure geometry; no external models, fonts or textures.
 */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub = (a,b) => a.map((x,i)=>x-b[i]);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => a.map(x=>x/(Math.hypot(...a)||1));
function rand(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function rotate(p,rot){
  let [x,y,z]=p, [rx,ry,rz]=rot;
  [x,z]=[x*Math.cos(ry)+z*Math.sin(ry),z*Math.cos(ry)-x*Math.sin(ry)];
  [y,z]=[y*Math.cos(rx)-z*Math.sin(rx),z*Math.cos(rx)+y*Math.sin(rx)];
  return [x*Math.cos(rz)-y*Math.sin(rz),x*Math.sin(rz)+y*Math.cos(rz),z];
}
// Intersect the six cleavage planes with asymmetric fractures. Retain every
// polygon boundary so edge glints never reveal a triangle fan.
function cleavage(seed){
  const r=rand(seed), cube=[-1,1], faces=[];
  for(let axis=0;axis<3;axis++)for(const sign of cube){
    const n=[0,0,0];n[axis]=sign;
    const v=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>{
      const p=[0,0,0];p[axis]=sign;p[(axis+1)%3]=a;p[(axis+2)%3]=b;return p;
    });
    if(sign<0)v.reverse();faces.push({p:v,n});
  }
  for(let i=0;i<25;i++){
    const n=unit([r()*2-1,r()*2-1,r()*2-1]);
    const d=(i<8?.81:1.03)+r()*.27;
    const cap=[];
    for(const f of faces){
      const q=[];
      for(let j=0;j<f.p.length;j++){
        const a=f.p[j],b=f.p[(j+1)%f.p.length],da=dot(a,n)-d,db=dot(b,n)-d;
        if(da<=0)q.push(a);
        if((da<0)!==(db<0)){
          const t=da/(da-db), p=a.map((v,k)=>v+(b[k]-v)*t);
          q.push(p);if(!cap.some(x=>Math.hypot(...sub(x,p))<1e-5))cap.push(p);
        }
      }
      f.p=q.length>=3?q:[];
    }
    if(cap.length>=3){
      const c=cap.reduce((a,p)=>a.map((x,k)=>x+p[k]/cap.length),[0,0,0]);
      const u=unit(sub(cap[0],c)),v=cross(n,u);
      const angle=p=>Math.atan2(dot(sub(p,c),v),dot(sub(p,c),u));
      cap.sort((a,b)=>angle(a)-angle(b));faces.push({p:cap,n});
    }
  }return faces.filter(f=>f.p.length>=3);
}
function sculpture(){
  const pieces=[],r=rand(954);
  // Main cubic cleavage, split plates, and a scattering of slivers.
  const blocks=[
    [[-.16,.10,.00],[.72,.92,.66],[.14,-.15,-.19]],
    [[.27,-.42,.14],[.57,.56,.53],[-.1,.28,.19]],
    [[-.38,.56,.08],[.49,.57,.46],[.02,.25,-.18]],
    [[.29,.29,-.17],[.42,.68,.47],[-.12,.38,-.24]],
    [[-.49,-.39,.06],[.43,.52,.43],[.12,-.16,-.35]],
    [[-.05,.14,.48],[.46,.53,.25],[.16,.14,-.18]],
    [[-.34,-.29,.47],[.35,.41,.22],[.29,-.16,-.24]],
    [[.35,-.39,.39],[.34,.27,.25],[.18,-.31,.20]],
    [[-.28,.70,.28],[.31,.39,.22],[-.17,.15,-.27]],
    [[-.48,.18,.34],[.22,.40,.23],[.22,-.32,-.32]]
  ];
  for(let j=0;j<15;j++){
    const a=r()*Math.PI*2, y=r()*1.32-.65,rad=.54+(1-Math.abs(y))*.10;
    const s=.09+r()*.13;
    blocks.push([[Math.cos(a)*rad,y,Math.sin(a)*rad],[s,s*(.5+r()),s*(.44+r()*.61)],[r()*.5,r()*.7,-r()*.55]]);
  }
  blocks.push([[-1.19,.62,-.10],[.17,.14,.19],[.21,.64,-.42]],[[1.05,-.56,.34],[.105,.16,.13],[-.39,.50,.24]],[[.80,1.01,-.3],[.064,.095,.07],[.42,.33,-.2]],[[-.69,-.93,.42],[.052,.059,.08],[-.1,.2,.35]]);
  const golden=Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<blocks.length;i++){
    const [center,scale,rot]=blocks[i], faces=cleavage((i+1)*269+125);
    const radii=scale;
    const pieceFaces=faces.map(f=>{
      const p=f.p.map(pt=>rotate(pt.map((v,k)=>v*scale[k]),rot));
      const n=unit(rotate(f.n.map((v,k)=>v/scale[k]),rot));
      return {p,n,seed:r()};
    });
    const normal=unit([center[0]+.11,center[1]+.15,center[2]+.16]), a=i*golden+.52;
    const spread=Math.sqrt((i+.5)/blocks.length);
    pieces.push({faces:pieceFaces,center,radii,seed:r(),index:i,
      split:normal.map((v,k)=>v*(i<10?.29:i<25?.41:.25)*(k===1?.9:1)),
      bath:[Math.cos(a)*spread*1.16,(.5-spread)*.36+.15*Math.sin(i*3.23),Math.sin(a)*spread*.97],
      bathScale:(i<10?.25+.09*r():i<25?.58:1.10),
      home:[center[0]*(i<25?.58:.95),center[1]*1.18+.06,center[2]*.77],
      homeScale:i<10?.97:i<25?.90:1});
  }return pieces;
}
const VS=`
attribute vec3 aP, aN;
attribute vec2 aFace;
uniform vec2 uRot,uFit;
uniform vec3 uCenter;
uniform float uScale,uZoom;
varying vec3 vLocal,vN,vPos;
varying vec2 vFace;
vec3 turn(vec3 p){
  float a=cos(uRot.x),b=sin(uRot.x),c=cos(uRot.y),d=sin(uRot.y);
  p=vec3(a*p.x+b*p.z,p.y,a*p.z-b*p.x);
  return vec3(p.x,c*p.y-d*p.z,c*p.z+d*p.y);
}
void main(){
  vec3 p=turn(aP*uScale+uCenter);
  vLocal=aP;vN=turn(aN);vPos=p;vFace=aFace;
  float w=1.-p.z/6.8;
  gl_Position=vec4(p.xy*uFit*uZoom,-p.z*.19,w);
}`;
const FS=`
precision highp float;
varying vec3 vLocal,vN,vPos;
varying vec2 vFace;
uniform float uSeed,uWarm;
uniform vec3 uSize;
uniform sampler2D uStone;
// Tileable, smoothly interpolated 3-D density field stored in a 2-D atlas.
vec4 volume(vec3 p){
  vec3 v=fract(p)*32.; float z=floor(v.z);
  vec2 xy=mod(v.xy,32.)+.5;
  vec2 t=vec2(mod(z,8.),floor(z/8.))*34.;
  float z2=mod(z+1.,32.);
  vec2 t2=vec2(mod(z2,8.),floor(z2/8.))*34.;
  vec2 sz=vec2(272.,136.);
  return mix(texture2D(uStone,(t+xy+1.)/sz),texture2D(uStone,(t2+xy+1.)/sz),fract(v.z));
}
float sat(float x){return clamp(x,0.,1.);}
void main(){
  vec3 p=vLocal/max(.24,length(uSize)*.68);
  vec3 N=normalize(vN),V=normalize(vec3(0.,0.,6.8)-vPos);
  vec3 L=normalize(vec3(-.62,.94,1.18)), H=normalize(L+V);
  vec3 key=vec3(1.,.973,.944);
  vec3 seed=vec3(uSeed*.87,uSeed*.47,uSeed);
  vec4 field=volume(p*.235+seed), interior=volume(p*.55+seed+field.r*.08);
  vec4 face=volume(p*1.42+seed*.6),micro=volume(p*5.5+seed);
  float fog=sat(.59*field.r+.34*interior.g+.15*face.r);
  float rust=smoothstep(.40,.69,fog+.07*field.b+.07*uSeed);
  vec3 salt=mix(vec3(.973,.942,.927),vec3(.797,.587,.532),rust);
  salt=mix(salt,vec3(.911,.766,.712),smoothstep(.58,.82,field.g)*.64);
  salt=mix(salt,salt*vec3(1.,.906,.808),uWarm*.54);
  float stratum=p.y+p.x*.46-p.z*.39+.26*(field.g-.5)+.09*(interior.b-.5);
  float phase=fract(stratum*2.8+uSeed+.31*field.b+.075*face.r);
  float seam=exp(-abs(phase-.51)*61.)*smoothstep(.44,.64,field.r)*smoothstep(.34,.58,interior.b);
  float pale=exp(-abs(phase-.56)*62.)*smoothstep(.45,.66,interior.g);
  salt*=1.-seam*.12;salt=mix(salt,vec3(1.,.974,.942),pale*.46);
  // Trapped pockets and tiny warm impurities sit below the cleavage planes.
  float flecks=smoothstep(.58,.74,face.b)*smoothstep(.39,.69,field.r);
  salt*=1.-flecks*.125;
  // Minute discontinuous clear planes, blanched clouds, and iron-red inclusions.
  vec3 fracturePos=p+vec3(field.g,field.b,field.r)*.31;
  float fault=fract(dot(fracturePos,vec3(1.14,-.60,.39))*3.72+interior.b*.48);
  float slip=exp(-abs(fault-.5)*82.)*smoothstep(.40,.65,interior.r)*smoothstep(.48,.64,face.g);
  salt=mix(salt,vec3(.993,.955,.93),slip*.42+smoothstep(.54,.73,interior.b)*smoothstep(.45,.72,field.g)*.33);
  salt=mix(salt,vec3(.61,.405,.326),smoothstep(.58,.74,micro.g)*smoothstep(.56,.74,face.r)*.18);
  vec3 n=normalize(N+(micro.rgb-.5)*.064);
  float ndl=dot(n,L),nv=sat(dot(n,V));
  float wrap=sat((ndl+.42)/1.42);
  float side=sat(dot(n,normalize(vec3(.75,.32,-.55))));
  float fres=pow(1.-nv,3.2);
  float glint=pow(sat(dot(n,H)),48.);
  float depth=sat(1.-length(p*.69)); 
  vec3 body=salt*(.60+.38*wrap+.07*side);
  vec3 scatter=mix(vec3(.981,.837,.781),vec3(1.,.974,.947),fog);
  body=mix(body,scatter,(.09+side*.12+fres*.13)*(.6+fog*.54));
  body+=(interior.r-.5)*(.092+.04*depth)+(micro.r-.5)*.028+(vFace.x-.5)*.061;
  // Tall studio softboxes define the glassy planes without chrome reflections.
  vec3 R=reflect(-V,n);
  float strip=smoothstep(.36,.75,-R.x)*smoothstep(-.26,.34,R.y)*smoothstep(-.56,.6,R.z);
  float horizon=exp(-abs(R.y-.18)*11.)*sat(R.z+.4);
  body+=key*(glint*.115+strip*.072+horizon*.055+fres*.045);
  float edge=exp(-vFace.y*157.);
  body=mix(body,vec3(1.,.954,.914),edge*(.12+.16*wrap));
  gl_FragColor=vec4(clamp(body,0.,1.),1.);
}`;
const SHADOW_VS=`attribute vec2 aCorner; varying vec2 vUV;void main(){vUV=aCorner;gl_Position=vec4(aCorner,0.,1.);}`;
const SHADOW_FS=`precision mediump float;varying vec2 vUV;uniform vec2 uEllipse;uniform float uHeight;void main(){vec2 p=(vUV-vec2(0.,uHeight))/uEllipse;float g=exp(-dot(p,p)*2.5);gl_FragColor=vec4(.38,.31,.29,g*.18);}`;
function noiseBank(){
  const r=rand(843),grid=new Float32Array(32*32*32);
  for(let i=0;i<grid.length;i++)grid[i]=r();
  const at=(x,y,z)=>grid[(x&31)+32*((y&31)+32*(z&31))];
  const blend=(a,b,t)=>a+(b-a)*t;
  function noise(x,y,z){
    const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);
    let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
    return blend(blend(blend(at(X,Y,Z),at(X+1,Y,Z),a),blend(at(X,Y+1,Z),at(X+1,Y+1,Z),a),b),blend(blend(at(X,Y,Z+1),at(X+1,Y,Z+1),a),blend(at(X,Y+1,Z+1),at(X+1,Y+1,Z+1),a),b),c);
  }
  const out=new Uint8Array(272*136*4);
  for(let z=0;z<32;z++)for(let j=-1;j<=32;j++)for(let i=-1;i<=32;i++){
    const x=i&31,y=j&31;
    const idx=4*((z>>3)*34*272+(j+1)*272+(z%8)*34+i+1);
    for(let c=0;c<3;c++){
      const k=c*9;
      // Actual periodic lattice at each octave avoids seams on the cut planes.
      const field=(period)=>{
        const f=(n)=>n*period/32;
        const fx=f(x),fy=f(y),fz=f(z),X=Math.floor(fx),Y=Math.floor(fy),Z=Math.floor(fz);
        let a=fx-X,b=fy-Y,d=fz-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);d=d*d*(3-2*d);
        const h=(u,v,w)=>at(k+u%period,3*k+v%period,2*k+w%period);
        return blend(blend(blend(h(X,Y,Z),h(X+1,Y,Z),a),blend(h(X,Y+1,Z),h(X+1,Y+1,Z),a),b),blend(blend(h(X,Y,Z+1),h(X+1,Y,Z+1),a),blend(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),a),b),d);
      };
      out[idx+c]=Math.round(255*(field(4)*.47+field(8)*.30+field(16)*.17+noise(x+k,y+k,z+k)*.06));
    }out[idx+3]=255;
  }return out;
}
function glRenderer(gl,pieces){
  const resources=[], shaders=[];
  function program(a,b){
    const p=gl.createProgram();resources.push(()=>gl.deleteProgram(p));
    for(const [t,src] of [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){
      const s=gl.createShader(t);shaders.push(s);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;
  }
  const cleanup=()=>{for(const s of shaders)gl.deleteShader(s);for(const free of resources)free();};
  try {
    const prog=program(VS,FS),sh=program(SHADOW_VS,SHADOW_FS), ranges=[];
    const data=[];
    for(const piece of pieces){
      const start=data.length/8;
      for(const f of piece.faces){
        const ctr=f.p.reduce((a,p)=>a.map((x,k)=>x+p[k]/f.p.length),[0,0,0]);
        for(let i=0;i<f.p.length;i++){
          const a=f.p[i],b=f.p[(i+1)%f.p.length],line=unit(sub(b,a));
          const height=Math.hypot(...cross(sub(ctr,a),line));
          for(const [v,edge] of [[ctr,height],[a,0],[b,0]])data.push(...v,...f.n,f.seed,edge);
        }
      }ranges.push([start,data.length/8-start]);
    }
    function buffer(a){const b=gl.createBuffer();resources.push(()=>gl.deleteBuffer(b));gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return b;}
    const crystals=buffer(data),quad=buffer([-1,-1,1,-1,-1,1,1,1]);
    const tex=gl.createTexture();resources.push(()=>gl.deleteTexture(tex));gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,272,136,0,gl.RGBA,gl.UNSIGNED_BYTE,noiseBank());
    for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
    for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR);
    const loc=(p,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,gl.getUniformLocation(p,k)]));
    const u=loc(prog,'uRot uFit uCenter uScale uZoom uSeed uSize uWarm uStone'),s=loc(sh,'uEllipse uHeight');
    const att=['aP','aN','aFace'].map(n=>gl.getAttribLocation(prog,n)),corner=gl.getAttribLocation(sh,'aCorner');
    function attr(i,n,stride,offset){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride,offset);}
    const draw=(state,poses)=>{
      const {w,h,yaw,pitch,z,fit,shadowY,shadowX,shadowH,warm}=state;
      gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.useProgram(sh);gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(corner,2,0,0);
      gl.uniform2f(s.uEllipse,shadowX,shadowH);gl.uniform1f(s.uHeight,shadowY);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(corner);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,crystals);
      attr(att[0],3,32,0);attr(att[1],3,32,12);attr(att[2],2,32,24);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(u.uStone,0);
      gl.uniform2f(u.uRot,yaw,pitch);gl.uniform2f(u.uFit,...fit);gl.uniform1f(u.uZoom,z);gl.uniform1f(u.uWarm,warm);
      for(let i=0;i<pieces.length;i++){
        const o=pieces[i],p=poses[i];gl.uniform3f(u.uCenter,...p.center);gl.uniform1f(u.uScale,p.scale);
        gl.uniform1f(u.uSeed,o.seed);gl.uniform3f(u.uSize,...o.radii);gl.drawArrays(gl.TRIANGLES,...ranges[i]);
      }for(const a of att)gl.disableVertexAttribArray(a);
    };return {draw,dispose:cleanup};
  }catch(e){cleanup();throw e;}
}
// A mesh projection fallback keeps orbit, zoom, and all three studies usable on
// devices without a GPU context. Draw the very same cleavage polygons.
function paperRenderer(ctx,pieces){
  const r=rand(597),tile=document.createElement('canvas');tile.width=tile.height=160;
  const t=tile.getContext('2d'),pat=t&&(()=>{const a=t.createImageData(160,160);
    for(let i=0;i<a.data.length;i+=4){let g=r(),h=g>.49?255:101;a.data[i]=h;a.data[i+1]=h===255?250:76;a.data[i+2]=h===255?246:67;a.data[i+3]=Math.floor(6+24*r());}t.putImageData(a,0,0);return ctx.createPattern(tile,'repeat');})();
  const key=unit([-.62,.94,1.18]), convert=c=>'rgb('+c.map(x=>Math.round(clamp(x,0,255))).join(',')+')';
  return {dispose(){},draw(state,poses){
    const {w,h,yaw,pitch,z,fit,shadowY,shadowX,shadowH,warm}=state;
    const rot=[pitch,yaw,0], queue=[];
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(w*.5,h*(1-shadowY)*.5);ctx.scale(shadowX*w*.65,shadowH*h*.65);
    const glow=ctx.createRadialGradient(0,0,0,0,0,1);glow.addColorStop(0,'rgba(89,66,60,.14)');glow.addColorStop(1,'rgba(89,66,60,0)');ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore();
    for(let i=0;i<pieces.length;i++){
      const piece=pieces[i],pose=poses[i];
      for(const f of piece.faces){
        const n=rotate(f.n,rot),p=f.p.map(p=>rotate(p.map((v,k)=>v*pose.scale+pose.center[k]),rot));
        const c=p.reduce((a,v)=>a.map((x,k)=>x+v[k]/p.length),[0,0,0]);
        if(dot(n,[-c[0],-c[1],6.8-c[2]])<=0)continue;
        const xy=p.map(v=>{const k=z/(1-v[2]/6.8);return [(1+v[0]*fit[0]*k)*w*.5,(1-v[1]*fit[1]*k)*h*.5];});
        queue.push({xy,n,c,f,piece,i});
      }
    }
    queue.sort((a,b)=>a.c[2]-b.c[2]);
    for(const {xy,n,c,f,piece} of queue){
      const l=clamp((dot(n,key)+.42)/1.42,0,1);
      const shade=.71+l*.27+(.5-f.seed)*.055;
      const pink=clamp(.33+.27*Math.sin(f.seed*18.+piece.seed*8.)+.27*piece.seed,0,1);
      const tint=[247-pink*23,239-pink*(49+warm*10),233-pink*(51+warm*15)].map(v=>v*shade);
      const path=new Path2D();path.moveTo(...xy[0]);for(let j=1;j<xy.length;j++)path.lineTo(...xy[j]);path.closePath();
      const m=xy.reduce((a,p)=>[a[0]+p[0]/xy.length,a[1]+p[1]/xy.length],[0,0]);
      const end=xy.reduce((a,p)=>Math.hypot(p[0]-m[0],p[1]-m[1])>Math.hypot(a[0]-m[0],a[1]-m[1])?p:a,xy[0]);
      const grad=ctx.createLinearGradient(end[0],end[1],m[0]*2-end[0]+.001,m[1]*2-end[1]);
      grad.addColorStop(0,convert(tint));grad.addColorStop(.43,convert(tint.map((v,i)=>v+(i===0?6:3))));grad.addColorStop(.50,convert(tint.map(v=>v-2)));grad.addColorStop(.55,convert(tint.map(v=>v+7)));grad.addColorStop(1,convert(tint.map(v=>v+3)));
      ctx.fillStyle=grad;ctx.fill(path);ctx.lineWidth=.65;ctx.strokeStyle=convert(tint.map(v=>v+4));ctx.stroke(path);
      if(pat){ctx.fillStyle=pat;ctx.fill(path);}
    }
  }};
}
const EMPTY={dispose(){},setMode(){},setExploded(){},reset(){},zoomBy(){},orbitBy(){}};
const MODES=['mineral','bath','home'];
/**
 * @param {HTMLCanvasElement} canvas A canvas with an explicit CSS width/height.
 * @param {{mode?:'mineral'|'bath'|'home', exploded?:boolean, label?:string,
 *          autoRotate?:boolean, zoom?:number, interactive?:boolean}} options
 * @returns {{dispose:Function,setMode:Function,setExploded:Function,reset:Function,
 *            zoomBy:Function,orbitBy:Function}}
 */
export function mountMineralLab(canvas,options={}){
  if(!canvas||typeof canvas.getContext!=='function')return {...EMPTY};
  const pieces=sculpture(), glOptions={alpha:true,antialias:true,depth:true,stencil:false,premultipliedAlpha:false,powerPreference:'low-power'};
  const modeIndex=m=>Math.max(0,MODES.indexOf(m));
  let mode=modeIndex(options.mode),mix=[0,0,0],explode=options.exploded?1:0,spread=explode;
  mix[mode]=1;
  let gl=null,renderer=null,fallback=null,lost=false,disposed=false,inView=true;
  try{gl=canvas.getContext('webgl',glOptions);if(gl)renderer=glRenderer(gl,pieces);}catch{/* Fall back to the same projected mesh. */}
  if(!renderer){
    let ctx;try{ctx=canvas.getContext('2d');}catch{}
    if(!ctx&&canvas.parentNode){
      fallback=document.createElement('canvas');fallback.setAttribute('aria-hidden','true');
      Object.assign(fallback.style,{position:'absolute',pointerEvents:'none',width:'100%',height:'100%',inset:'0'});canvas.after(fallback);ctx=fallback.getContext('2d');
    }
    if(ctx)renderer=paperRenderer(ctx,pieces);
  }
  if(!renderer){canvas.dataset.mineralFallback='true';canvas.dispatchEvent(new CustomEvent('mineralfallback',{bubbles:true}));return {...EMPTY};}
  canvas.dataset.mineralRenderer=gl&&!fallback?'webgl':'canvas';
  const initial={touch:canvas.style.touchAction,cursor:canvas.style.cursor,tab:canvas.getAttribute('tabindex'),label:canvas.getAttribute('aria-label'),role:canvas.getAttribute('role')};
  const interactive=options.interactive!==false;
  if(interactive){
    canvas.style.touchAction='none';canvas.style.cursor='grab';
    if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
    if(!canvas.hasAttribute('aria-label'))canvas.setAttribute('aria-label',options.label||'Interactive mineral study. Drag or use the arrow keys to rotate. Use plus or minus to zoom, and Home to reset the view.');
  }
  if(!canvas.hasAttribute('role'))canvas.setAttribute('role','img');
  const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
  let reduced=!!motion?.matches,w=1,h=1,frame=0,last=0,time=0;
  const initZoom=clamp(Number(options.zoom)||1,.74,1.64),baseYaw=-.29,basePitch=.145;
  let yaw=baseYaw,pitch=basePitch,z=initZoom,ty=yaw,tp=pitch,tz=z;
  let holdUntil=0;
  const pointers=new Map(),handlers=[];
  const on=(node,event,fn,opt)=>{node.addEventListener(event,fn,opt);handlers.push(()=>node.removeEventListener(event,fn,opt));};
  const request=()=>{if(!frame&&!disposed&&!lost&&inView&&!document.hidden)frame=requestAnimationFrame(draw);};
  const manual=()=>{holdUntil=performance.now()+4100;request();};
  const orbitBy=(x,y)=>{ty+=Number(x)||0;tp=clamp(tp+(Number(y)||0),-1.02,1.02);manual();};
  const zoomBy=f=>{if(Number.isFinite(f)&&f>0){tz=clamp(tz*f,.74,1.64);manual();}};
  const reset=()=>{ty=baseYaw+Math.round((yaw-baseYaw)/(2*Math.PI))*2*Math.PI;tp=basePitch;tz=initZoom;manual();};
  const setExploded=v=>{explode=v?1:0;request();};
  const setMode=m=>{if(MODES.includes(m)){mode=modeIndex(m);request();}};
  function resize(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.7,Math.sqrt(1450000/(rect.width*rect.height||1)));
    w=Math.max(1,Math.round(rect.width*dpr));h=Math.max(1,Math.round(rect.height*dpr));
    for(const node of [canvas,fallback])if(node&&(node.width!==w||node.height!==h)){node.width=w;node.height=h;}
    request();
  }
  function draw(now){
    frame=0;if(disposed||lost||!inView||document.hidden){last=0;return;}
    if(!reduced&&last&&now-last<(gl&&!fallback?1000/38:1000/22)){request();return;}
    const dt=last?Math.min((now-last)/1000,.08):1/45;
    last=now;time+=reduced?0:dt;
    if(!reduced&&options.autoRotate!==false&&!pointers.size&&now>holdUntil)ty+=dt*.069;
    const alpha=reduced?1:1-Math.exp(-dt*11.5);
    yaw+=(ty-yaw)*alpha;pitch+=(tp-pitch)*alpha;z+=(tz-z)*alpha;
    spread+=(explode-spread)*alpha;mix=mix.map((v,i)=>v+((i===mode?1:0)-v)*alpha);
    const poses=pieces.map(o=>{
      const {index,center,bath,home,split}=o;
      const c=center.map((v,k)=>v*mix[0]+bath[k]*mix[1]+home[k]*mix[2]+split[k]*spread);
      const phase=time*.43+index*1.746;
      if(!reduced){
        c[1]+=.025*Math.sin(time*.57)+(index>=25?.036*Math.sin(phase):0);
        if(index>=25){c[0]+=.025*Math.cos(phase);c[2]+=.04*Math.sin(phase*.83);}
      }
      return {center:c,scale:mix[0]+mix[1]*o.bathScale+mix[2]*o.homeScale};
    });
    const aspect=w/h,fy=Math.min(.661,.655*aspect),fx=fy/aspect;
    const shadowY=-(1.29-.69*mix[1]+.12*mix[2])*fy*z;
    renderer.draw({w,h,yaw,pitch,z,fit:[fx,fy],shadowY,shadowX:(.95+mix[1]*.51)*fx*z,shadowH:(.095+.046*mix[1])*fy*z,warm:mix[2]},poses);
    if(!reduced)request();
  }
  if(interactive){
    on(canvas,'pointerdown',e=>{if(e.button!==0)return;pointers.set(e.pointerId,[e.clientX,e.clientY]);try{canvas.setPointerCapture(e.pointerId);}catch{}canvas.style.cursor='grabbing';manual();});
    const distance=()=>{const p=[...pointers.values()];return Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);};
    on(canvas,'pointermove',e=>{
      const old=pointers.get(e.pointerId);if(!old)return;
      const d=pointers.size===2?distance():0;pointers.set(e.pointerId,[e.clientX,e.clientY]);
      if(pointers.size===1)orbitBy((e.clientX-old[0])*.009,(e.clientY-old[1])*.007);
      else if(pointers.size===2&&d>4)zoomBy(distance()/d);
    });
    const release=e=>{pointers.delete(e.pointerId);if(!pointers.size)canvas.style.cursor='grab';manual();};
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(canvas,ev,release);
    on(canvas,'wheel',e=>{e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?250:1),-160,160)*.00165));},{passive:false});
    on(canvas,'keydown',e=>{
      const keys={ArrowLeft:()=>orbitBy(-.14,0),ArrowRight:()=>orbitBy(.14,0),ArrowUp:()=>orbitBy(0,-.13),ArrowDown:()=>orbitBy(0,.13),'+':()=>zoomBy(1.10),'=':()=>zoomBy(1.10),'-':()=>zoomBy(1/1.10),'_':()=>zoomBy(1/1.10),Home:reset,'0':reset};
      if(keys[e.key]){e.preventDefault();keys[e.key]();}
    });
  }
  const pause=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0;};
  on(document,'visibilitychange',()=>document.hidden?pause():request());
  if(motion){const change=e=>{reduced=e.matches;last=0;request();};if(motion.addEventListener)on(motion,'change',change);else if(motion.addListener){motion.addListener(change);handlers.push(()=>motion.removeListener(change));}}
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{inView=entries.some(e=>e.isIntersecting);if(inView)request();else pause();}):null;io?.observe(canvas);
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(canvas);on(window,'resize',resize,{passive:true});
  if(gl&&!fallback){
    on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;pause();});
    on(canvas,'webglcontextrestored',()=>{try{renderer=glRenderer(gl,pieces);lost=false;resize();}catch{canvas.dispatchEvent(new CustomEvent('mineralfallback',{bubbles:true}));}});
  }
  resize();
  const dispose=()=>{if(disposed)return;disposed=true;pause();io?.disconnect();ro?.disconnect();handlers.splice(0).forEach(fn=>fn());pointers.clear();renderer.dispose();fallback?.remove();
    canvas.style.touchAction=initial.touch;canvas.style.cursor=initial.cursor;delete canvas.dataset.mineralRenderer;
    for(const [attr,val] of [['tabindex',initial.tab],['aria-label',initial.label],['role',initial.role]])if(val===null)canvas.removeAttribute(attr);else canvas.setAttribute(attr,val);
  };
  return {dispose,setMode,setExploded,reset,zoomBy,orbitBy};
}
