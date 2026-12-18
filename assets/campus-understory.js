// World-space planting pass for the published campus. Keep the surveyed shapes
// and use their actual surfaces for clipped growth, shade and ground contact.
window.createCampusUnderstory=function({Attribute,InstancedMesh,CanvasTexture,time}){
  let seed=48721;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const foliage=/^(?:garden-foliage-\d|ave-topiary-core|hedge-(?:ave-green|cen-box|dwarf-green|sou-box)|final-(?:hedge|leaf)|tb-(?:hedge-\w+|leaf-bright)|lake-(?:hedge|leaf-gold)|spt-(?:shrub-dark|leaf-c)|canopy-(?:ave-|cen-)?leaf-\w+|drm-leaf|canopy-drm-leaf-d|wc-shrub-yellow|sou-burgundy-leaf|leaf-croton-bronze|leaf-(?:light|mid|dark)|edge-foliage-(?:sage|moss)|pa-leaf(?:-light|-dark)?)$/;
  const wood=/^(?:tree-.*bark.*|spt-tree-bark|spt-pine-bark|(?:well|zl|garden|willow|wc|ntd|ne|dx|pa)-bark|bark)$/;
  const floor=/^(?:ground-\w+-(?:concrete|greytile|redbrick|grassblock|pinktile|pinkwalk|forecourt)|(?:garden|spt|zl|lake|ne|ntd|wc|tb)-concrete|lake-sidewalk-greytile|zl-sidewalk|grove-(?:earth|hex|pebble)|ave-soil|soil-corridor|.*-pit-soil|ground-soil|soil-drm|dp-grass-block-stone|grass-block-white|dx-paving)$/;
  const surfaces=[],tiles=[],patched=new WeakSet(),marked=new Set();
  const masonry=/^(?:cen-(?:fence-brick|play-brick|office-plaster|white-verttile)|(?:ec|ave|drm|sou|eg)-white-tile|(?:ec|ave|sou)-old-plaster|drm-(?:fence-brick|plaster-wall|tile-plinth)|sou-(?:white-plaster|cream-wall|red-brickwall)|ntd-wall-\w+|spt-gym-(?:wall|plinth)|music-(?:cream|pink)|lake-(?:white-plaster|stone-mid|stone-light|brick-rev)|bianzhou-wall|zl-bank-rock|garden-stone|ground-\w+-curb|willow-curb|lake-road-curb|tb-beige-tile)$/;
  // 25 cm texels, red = root/underbrush, green = diffuse shade, blue = plinth.
  const size=2048,mask=document.createElement("canvas");
  mask.width=mask.height=size;
  const ctx=mask.getContext("2d"),field=ctx.createImageData(size,size);
  const map=new CanvasTexture(mask);
  map.flipY=false;map.premultiplyAlpha=false;
  function index(x,z){
    return 4*(Math.floor(4*x+1120)+size*Math.floor(4*z+1024));
  }
  function mark(x,z,r,channel,amount){
    const u=4*x+1120,v=4*z+1024,d=4*r;
    for(let j=Math.max(0,Math.floor(v-d));j<=Math.min(size-1,v+d);j++){
      for(let i=Math.max(0,Math.floor(u-d));i<=Math.min(size-1,u+d);i++){
        const k=4*(j*size+i)+channel;
        const f=1-((i+.5-u)**2+(j+.5-v)**2)/(d*d);
        if(f>0)field.data[k]=Math.max(field.data[k],amount*f*f);
      }
    }
  }
  function markBase(x,z,trunk){
    const id=Math.round(x*2)+4096*Math.round(z*2)+(trunk?1e7:0);
    if(marked.has(id))return;
    marked.add(id);
    mark(x,z,trunk?1.18:.8,0,trunk?254:212);
    mark(x,z,trunk?5.4:1.46,1,trunk?195:177);
  }
  // Intersect vertical triangles with the ground band. Using the actual
  // segments keeps islands of debris out of door openings and archways.
  function traceFooting(geo,low=false){
    const p=geo.attributes.position.array,ix=geo.index.array;
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
      const lo=Math.min(p[a+1],p[b+1],p[c+1]),hi=Math.max(p[a+1],p[b+1],p[c+1]);
      if(lo>.23||hi<(low?.105:.12)||hi-lo<(low?.018:.052))continue;
      const y=Math.min(hi-.005,Math.max(lo+.005,.16));
      let start;
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        if((p[u+1]>y)===(p[v+1]>y))continue;
        const t=(y-p[u+1])/(p[v+1]-p[u+1]);
        const x=p[u]+(p[v]-p[u])*t,z=p[u+2]+(p[v+2]-p[u+2])*t;
        if(!start){start=[x,z];continue;}
        const dx=x-start[0],dz=z-start[1],n=Math.ceil(Math.hypot(dx,dz)*5);
        for(let j=0;j<n;j++)mark(x-dx*j/n,z-dz*j/n,low?.85:.57,2,255);
      }
    }
  }
  // Fine footprint only for the grove. Reject plants on buried soil below
  // the winding paths and table pads, even at the junctions between strips.
  const paving=document.createElement("canvas");
  paving.width=640;paving.height=1408;
  const plan=paving.getContext("2d");
  plan.setTransform(16,0,0,16,132*16,56*16);
  let paved;
  function tracePaving(geo){
    const p=geo.attributes.position.array,ix=geo.index.array;
    plan.beginPath();
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
      if((p[b+2]-p[a+2])*(p[c]-p[a])<=(p[c+2]-p[a+2])*(p[b]-p[a]))continue;
      if(p[a+1]>.68)continue;
      plan.moveTo(p[a],p[a+2]);plan.lineTo(p[b],p[b+2]);plan.lineTo(p[c],p[c+2]);plan.closePath();
    }
    plan.fill();
    plan.lineWidth=.095;plan.stroke();
  }
  function onPaving(x,z){
    const u=Math.floor((x+132)*16),v=Math.floor((z+56)*16);
    return u>=0&&v>=0&&u<paving.width&&v<paving.height&&paved[4*(v*paving.width+u)+3]>90;
  }
  // Tileable bands of variation, sampled in metres, independent of mesh UVs.
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=256;
  const brush=canvas.getContext("2d"),pixels=brush.createImageData(256,256);
  for(const [channel,n] of [[0,8],[1,36],[2,128]]){
    const values=Float32Array.from({length:n*n},random);
    const at=(x,z)=>values[x%n+z%n*n];
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      const x=i*n/256,z=j*n/256,a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;
      const k=4*(j*256+i);
      pixels.data[k+channel]=255*((at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v);
      pixels.data[k+3]=255;
    }
  }
  brush.putImageData(pixels,0,0);
  const noise=new CanvasTexture(canvas);
  noise.flipY=false;
  noise.wrapS=noise.wrapT=1000; // THREE.RepeatWrapping
  // Small overlapping leaves for the inner mass and middle distance.
  // Wrap stamps over both edges so there is no seam between repeats.
  const sheet=document.createElement("canvas");
  sheet.width=sheet.height=384;
  const pen=sheet.getContext("2d");
  pen.fillStyle="#444";pen.fillRect(0,0,384,384);
  for(let i=0;i<1380;i++){
    const x=random()*384,y=random()*384,a=random()*Math.PI*2;
    const h=7+8*random(),w=h*(.36+.23*random()),tone=90+133*random();
    for(const dx of [0,x<192?384:-384])for(const dy of [0,y<192?384:-384]){
      if(x+dx< -18||x+dx>402||y+dy< -18||y+dy>402)continue;
      pen.save();pen.translate(x+dx,y+dy);pen.rotate(a);
      const fill=pen.createLinearGradient(0,-h,0,h);
      fill.addColorStop(0,"rgb("+tone+",0,0)");
      fill.addColorStop(1,"rgb("+tone*.49+",0,0)");
      pen.fillStyle=fill;
      pen.beginPath();pen.moveTo(0,-h);
      pen.bezierCurveTo(w*1.55,-h*.57,w*1.09,h*.46,0,h);
      pen.bezierCurveTo(-w,h*.49,-w*1.46,-h*.67,0,-h);
      pen.fill();pen.strokeStyle="rgba(255,0,0,.35)";
      pen.beginPath();pen.moveTo(0,-h*.85);pen.lineTo(0,h);pen.stroke();
      pen.restore();
    }
  }
  const leafLayer=new CanvasTexture(sheet);
  leafLayer.wrapS=leafLayer.wrapT=noise.wrapS;
  const surfaceCode={
    earth:`
      vec3 occ=texture2D(plantMask,(site.xz+vec2(280.,256.))/512.).rgb;
      vec3 earthNoise=texture2D(plantNoise,site.xz*.085).rgb;
      vec3 grit=texture2D(plantNoise,site.xz*.59+earthNoise.r*.045).rgb;
      float damp=clamp(.47*occ.r+.46*occ.b+.39*earthNoise.r+.41*earthNoise.g-.24,0.,1.);
      float moss=smoothstep(.49,.84,damp*.55+grit.r*.36+grit.g*.23);
      vec3 dust=mix(vec3(.397,.318,.233),vec3(.144,.086,.047),damp);
      dust=mix(dust,vec3(.122,.142,.052),moss*.74);
      float grain=texture2D(plantNoise,site.xz*1.27).b;
      diffuseColor.rgb=dust*(.55+.33*grit.b+.31*grain+.21*earthNoise.b)*(1.-.31*occ.g-.16*occ.r);
    `,
    granite:`
      vec3 axis=abs(normalize(cross(dFdx(site),dFdy(site))));
      vec2 uv=axis.y>.71?site.xz:(axis.x>axis.z?site.zy:site.xy);
      vec3 stains=texture2D(plantNoise,uv*.42).rgb;
      vec3 grain=texture2D(plantNoise,uv*1.55).rgb;
      float upright=1.-axis.y;
      float base=1.-smoothstep(.16,.51,site.y);
      float back=smoothstep(.73,.95,site.y);
      float film=smoothstep(.49,.74,.52*stains.r+.24*stains.g+.24*grain.g+.14*back);
      vec3 lichen=mix(vec3(.118,.122,.072),vec3(.21,.275,.082),stains.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,lichen,film*(.17+.67*upright));
      diffuseColor.rgb*=(.55+.27*grain.b+.21*grain.g+.28*stains.b)*(1.-.37*base-.12*upright);
    `,
    leaves:`
      vec3 w=abs(cross(dFdx(site),dFdy(site)));
      w*=w;
      w/=max(dot(w,vec3(1.)),1e-14);
      float leaf=dot(w,vec3(texture2D(leafLayer,site.zy*.91).r,
        texture2D(leafLayer,site.xz*.83).r,texture2D(leafLayer,site.xy*.93).r));
      vec3 grain=texture2D(plantNoise,vec2(site.x+.42*site.z,site.z+site.y)*.48).rgb;
      diffuseColor.rgb*=(.21+1.56*leaf)*(.69+.64*grain.r);
    `,
    bark:`
      vec2 uvA=vec2(site.x+.58*site.z,site.y);
      vec2 uvB=vec2(site.z-.41*site.x,site.y);
      vec3 stain=texture2D(plantNoise,uvB*.49).rgb;
      vec3 grain=texture2D(plantNoise,uvA*vec2(1.23,.19)+stain.r*.076).rgb;
      float grooves=texture2D(plantNoise,uvB*vec2(.92,.16)+grain.r*.07).g;
      float fleck=smoothstep(.61,.88,.48*stain.r+.3*stain.g+.22*stain.b);
      vec3 bark=mix(vec3(.066,.047,.036),vec3(.27,.238,.18),grain.r*.48+grooves*.52);
      bark=mix(bark,vec3(.32,.348,.23),fleck*.71);
      bark*=.55+.48*smoothstep(.04,.97,site.y+grain.g*.3);
      diffuseColor.rgb=mix(diffuseColor.rgb,bark*(.47+grain.g*.56+grain.b*.33),.91);
    `,
    lawn:`
      vec2 occ=texture2D(plantMask,(site.xz+vec2(280.,256.))/512.).rg;
      vec3 n=texture2D(plantNoise,site.xz*.23).rgb;
      float blades=texture2D(plantNoise,site.xz*.57).b;
      float wear=clamp(occ.r*1.28+.24*(n.g-.5)+.18*(n.b-.5),0.,1.);
      vec3 meadow=mix(vec3(.077,.126,.033),vec3(.231,.297,.078),n.r*.53+n.g*.47);
      vec3 mulch=mix(vec3(.082,.052,.028),vec3(.24,.165,.082),n.b);
      diffuseColor.rgb=mix(meadow,mulch,wear)*(.65+.55*blades+.15*n.b)*(1.-.43*occ.g);
    `,
    wall:`
      vec2 plane=vec2(site.x+site.z,site.y);
      vec3 aged=texture2D(plantNoise,plane*.24).rgb;
      vec3 grain=texture2D(plantNoise,plane*.86).rgb;
      float streak=texture2D(plantNoise,plane*vec2(.42,.063)).g;
      float wet=1.-smoothstep(.06,.21+aged.r*.54+streak*.15,site.y+.11*grain.g);
      #ifdef MUSIC_PLASTER
        wet=1.-smoothstep(.57,.77+aged.r*.84+streak*.28,site.y+.22*grain.g);
        wet=max(wet,smoothstep(3.14,3.68,site.y)*aged.g*.65);
        diffuseColor.rgb*=.68+.32*aged.r+.16*grain.b;
      #endif
      float moss=smoothstep(.39,.76,.35*aged.r+.36*aged.g+.29*grain.b);
      vec3 patina=mix(vec3(.116,.09,.067),vec3(.071,.098,.037),moss);
      float fade=1.-smoothstep(.62,2.95,site.y);
      diffuseColor.rgb*=1.-fade*(.16*(1.-grain.g)+.11*streak*aged.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,patina,wet*(.28+.51*moss));
    `,
    path:`
      vec3 occ=texture2D(plantMask,(site.xz+vec2(280.,256.))/512.).rgb;
      vec3 n=texture2D(plantNoise,site.xz*.18).rgb;
      float fleck=texture2D(plantNoise,site.xz*.61).b;
      float shadow=occ.g*(.22+.51*n.g+.15*n.r+.19*fleck);
      float dust=clamp(occ.r*(.51+.46*n.b)+occ.g*smoothstep(.52,.82,n.r*.53+fleck*.47)*.27,0.,.89);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.103,.062)*(.56+.75*fleck),dust);
      diffuseColor.rgb*=(1.-shadow)*(.87+.09*n.r+.095*n.b);
      float border=occ.b*(.19+n.g*.3+.23*fleck);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.097,.09,.047),border);
      #ifdef GROVE_HEX
        float stone=dot(diffuseColor.rgb,vec3(.24,.64,.12));
        float joint=1.-smoothstep(.15,.31,stone);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(stone),.55);
        diffuseColor.rgb*=(.69+.28*n.g+.34*fleck)*(1.-.42*joint);
      #endif
    `
  };
  function coat(mat,kind){
    if(patched.has(mat))return;
    patched.add(mat);
    const before=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>cacheKey+"-understory-"+kind;
    mat.onBeforeCompile=function(s,renderer){
      before.call(this,s,renderer);
      s.uniforms.plantMask={value:map};s.uniforms.plantNoise={value:noise};
      if(kind==="leaves")s.uniforms.leafLayer={value:leafLayer};
      s.vertexShader="varying vec3 site;\n"+s.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\n site=position;");
      s.fragmentShader="varying vec3 site; uniform sampler2D plantMask,plantNoise,leafLayer;\n"+s.fragmentShader
        .replace("#include <color_fragment>","#include <color_fragment>\n{"+surfaceCode[kind]+"\n}");
    };
  }
  function collect(name,geo,mat,lawn){
    const key=mat.name;
    if(!geo.index)return;
    const path=key==="grove-pebble"||key==="grove-hex";
    if(path||name==="mu-base"||name==="mu-steps"||name==="grove-bamboo-bed"||name==="grove-grass-patches"){
      tracePaving(geo);
      if(path)traceFooting(geo,true);
    }
    if(key==="grove-hex"){
      mat.defines={...mat.defines,GROVE_HEX:1};
      // Cylinder caps have unit UVs. Keep the same 30 cm blocks on every pad.
      const {position,uv}=geo.attributes;
      if(uv)for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/2.69,position.getZ(i)/2.81);
    }
    if(key==="grove-granite"){
      traceFooting(geo);
      coat(mat,"granite");
      return;
    }
    if(key==="music-cream"||key==="music-pink")mat.defines={...mat.defines,MUSIC_PLASTER:1};
    if(foliage.test(key)||key==="drm-leaf-light"||/^(?:bridge-abutment-bushes|dp-se-corner-bush|planter-shrub-green|wc-(?:hero|broadleaf-trees)-leaf-[lmd])$/.test(name)){
      const berry=/purple|burgundy|bronze/.test(key),gold=/gold|yellow/.test(key);
      const color=berry?0x784133:gold?0x899245:/foliage-2|light|bright/.test(key)?0x688747:0x496a39;
      mat.color.set(color);
      mat.map=mat.normalMap=null;
      mat.roughness=.95;
      coat(mat,"leaves");
      surfaces.push({geo,kind:"leaves",berry,gold,oldTree:/^(?:leaf-|edge-foliage|wc-)/.test(key)});
      return;
    }
    if(key==="grove-culm"){
      const p=geo.attributes.position.array;
      for(let i=0;i<p.length;i+=3)if(p[i+1]<.67)markBase(p[i],p[i+2],false);
    }
    if(wood.test(key)||key==="lake-bark"||/^(?:ave-palms-trunks|cen-palms-trunks|art-palms-trunks|grove-palms-trunks|grove-lake-trees-bark)$/.test(name)||key==="palm-royal-bark"){
      const p=geo.attributes.position.array;
      for(let i=0;i<p.length;i+=3)if(p[i+1]<.51&&p[i+1]>-.55)markBase(p[i],p[i+2],true);
      if(wood.test(key)||key==="lake-bark"||name==="grove-lake-trees-bark")coat(mat,"bark");
      return;
    }
    if(masonry.test(key)){
      coat(mat,"wall");
      traceFooting(geo);
    }else if(lawn||floor.test(key)||key==="garden-slabs"||key==="dp-courtyard-tile"||key==="ground-drm-yellowtile"){
      if(key==="grove-earth")mat.map=null;
      coat(mat,lawn?"lawn":key==="grove-earth"?"earth":"path");
      surfaces.push({geo,kind:lawn?"lawn":"path",pit:key==="ave-soil"||key==="cen-pit-soil",
        woodland:key==="grove-earth",groveWalk:path,pavers:/tile|slabs|brick|grassblock|pebble|grove-hex/.test(key)});
    }
  }
  // Sample the exposed triangles, not their bounding boxes. This respects
  // holes in the paving, the bend of the hedge, and the raised planters.
  function scatter({geo,kind,berry,gold,oldTree,pit,woodland,pavers,groveWalk},buckets){
    const p=geo.attributes.position.array,ix=geo.index.array,leaf=kind==="leaves";
    const density=leaf?(oldTree?1.25:24):pit?13:woodland?28:pavers?6:kind==="path"?3.05:3.7;
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
      const x=p[a],y=p[a+1],z=p[a+2];
      const ux=p[b]-x,uy=p[b+1]-y,uz=p[b+2]-z;
      const vx=p[c]-x,vy=p[c+1]-y,vz=p[c+2]-z;
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      const area=Math.hypot(nx,ny,nz);
      if(!area||ny<(leaf?-.28:.995)*area)continue;
      if(!leaf&&(y>1||y<-.12||Math.abs(uy)+Math.abs(vy)>.02))continue;
      const n=Math.floor(area*density*.5+random());
      for(let j=0;j<n;j++){
        let u=random(),v=random();
        if(u+v>1){u=1-u;v=1-v;}
        const X=x+ux*u+vx*v,Y=y+uy*u+vy*v,Z=z+uz*u+vz*v;
        let scale,tint,style;
        if(leaf){
          if(Y<1.05&&Y>0)markBase(X,Z,false);
          if(Y<.18)continue;
          const tone=.58+.74*random()+.16*ny/area;
          scale=(oldTree?2.6:1)*(.57+.76*random());
          tint=berry?[.24* tone,.055*tone,.034*tone]:gold?[.28*tone,.3*tone,.05*tone]:
            [.087*tone,.175*tone,.043*tone];
          style="shoot";
        }else{
          const k=index(X,Z);
          const root=field.data[k]/255,shade=field.data[k+1]/255,border=field.data[k+2]/255;
          const drift=.5+.24*Math.sin(2.3*X+Z)+.26*Math.sin(4.2*Z-X*.8);
          if(woodland){
            if(Y<.5&&onPaving(X,Z))continue;
            if(Z>=24&&random()>.2)continue;
            const driftCover=.036+(.12*shade+.73*root+.98*border)*(.37+1.21*drift);
            if(random()>driftCover)continue;
          }else if(random()>shade*(.13+.53*drift)+root*.86+border*.96)continue;
          const green=woodland?drift>.43&&root<.84&&random()<.35:
            groveWalk?false:
            pit?random()<.46:kind==="lawn"?random()<.24:border>.26&&drift>.39&&random()<.48;
          style=green?"herb":(woodland||border>.14)&&random()<.39?"grit":"litter";
          scale=green? .65+random()*.87:.54+random()*.94;
          if(pit&&green)scale*=.66;
          const f=random();
          tint=green?[.115,.238,.052]:[.13+.24*f,.075+.13*f,.032+.029*f];
          if(green&&woodland){
            if(f<.57)style="groundcover";
            tint=[.058+.082*f,.096+.135*f,.026+.017*f];
          }
          if(green&&!pit&&kind==="path")scale*=woodland?.76:.46;
          if(style==="grit")tint=[.16+.22*f,.127+.2*f,.085+.18*f];
          if(style==="litter"&&woodland){
            scale*=.77+.52*drift;
            tint=[.073+.31*f,.048+.14*f,.019+.057*f];
          }
        }
        const key=style+":"+Math.floor(X/18)+":"+Math.floor(Z/18);
        let tile=buckets.get(key);
        if(!tile)buckets.set(key,tile={style,points:[]});
        tile.points.push([X,Y,Z,nx/area,ny/area,nz/area,scale,...tint]);
      }
    }
  }
  // Small folded blades with a ridge and a lighter new tip. Local +Y points
  // away from the supporting surface. The scattered litter lies flat.
  function detailGeometry(Geometry,style){
    const g=new Geometry(),p=[],colors=[],normals=[],ix=[];
    const herb=style==="herb",single=style==="litter",grit=style==="grit",low=style==="groundcover";
    const count=grit?0:single?1:low?11:herb?8:6;
    for(let i=0;i<count;i++){
      const angle=i*2.4+random()*.58,dx=Math.cos(angle),dz=Math.sin(angle);
      const length=single? .117:low? .065+.113*random():herb? .11+.07*random():.052+.046*random();
      const width=length*(single? .227:low?.19:herb? .087:.315);
      const base=single? .005:herb||low?-.006:-.021+i*.014;
      const rise=single? .003:low?.025+.05*random():herb? .035+.12*random():.019+.042*random();
      const n=p.length/3;
      function vertex(t,side,ridge,brightness){
        const d=single?t-.5:t;
        const arch=t*(1-t)*(herb?.24:low?.1:0);
        const edge=side*width*(low?t*1.28:1);
        p.push(dx*d*length-dz*edge,base+t*rise+ridge+arch,dz*d*length+dx*edge);
        colors.push(brightness,brightness,brightness*(1.1-.18*t));
        normals.push(.26*dx-.22*side*dz,.94,.26*dz+.22*side*dx);
      }
      vertex(0,0,0,.48);
      vertex(.32,-.87,0,.76);
      vertex(.51,0,single? .008:.013,1.24);
      vertex(.39,1,.003,.88);
      vertex(.71,-.89,.005,1.16);
      vertex(.78,.72,.004,.97);
      vertex(1,0,.001,1.18+.26*i/count);
      ix.push(n,n+2,n+1,n,n+3,n+2,n+1,n+2,n+4,n+2,n+3,n+5,n+4,n+2,n+6,n+2,n+5,n+6);
    }
    if(grit){
      for(let j=0;j<4;j++){
        const x=random()*.17,z=random()*.13,r=.008+.027*random(),base=p.length/3;
        p.push(x,r*.68,z);
        normals.push(0,1,0);colors.push(1,1,1);
        for(let i=0;i<5;i++){
          const a=i*2*Math.PI/5;
          p.push(x+Math.cos(a)*r*1.4,-.002,z+Math.sin(a)*r);
          normals.push(Math.cos(a),.52,Math.sin(a));colors.push(.53,.53,.53);
          ix.push(base,base+1+(i+1)%5,base+1+i);
        }
      }
    }
    if(style==="shoot"){
      const n=p.length/3;
      p.push(-.004,-.035,0,.004,-.035,0,0,.073,0);
      for(let j=0;j<3;j++){colors.push(.54,.25,.27);normals.push(0,1,0);}
      ix.push(n,n+1,n+2);
    }
    for(const [key,values] of [["position",p],["color",colors],["normal",normals]])
      g.setAttribute(key,new Attribute(new Float32Array(values),3));
    g.setIndex(ix);
    return g;
  }
  function attach(parent,template,source){
    const buckets=new Map();
    paved=plan.getImageData(0,0,paving.width,paving.height).data;
    for(const entry of surfaces)if(entry.kind==="leaves")scatter(entry,buckets);
    for(const entry of surfaces)if(entry.kind!=="leaves")scatter(entry,buckets);
    surfaces.length=0;
    paved=null;
    paving.width=paving.height=1;
    marked.clear();
    for(let i=3;i<field.data.length;i+=4)field.data[i]=255;
    ctx.putImageData(field,0,0);
    map.needsUpdate=true;
    const mat=source.clone();
    mat.name="small-leaves";
    mat.map=mat.normalMap=mat.bumpMap=mat.roughnessMap=null;
    mat.vertexColors=true;mat.flatShading=false;
    mat.color.set(0xffffff);mat.side=2;mat.roughness=.96;
    mat.customProgramCacheKey=()=>"small-leaves";
    mat.onBeforeCompile=s=>{
      s.uniforms.plantTime=time;
      s.vertexShader="uniform float plantTime;\n"+s.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 anchor=instanceMatrix[3].xyz;
        transformed.x+=max(0.,position.y-.022)*.048*sin(plantTime*2.4+anchor.x*2.+anchor.z*1.7);
      `);
      s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>",
        "normal=normalize(vNormal);");
    };
    const shapes={},m=parent.matrix.clone(),color=mat.color.clone();
    for(const {points,style} of buckets.values()){
      const shape=shapes[style]??=detailGeometry(template.constructor,style);
      const mesh=new InstancedMesh(shape,mat,points.length);
      mesh.name="understory-"+style;
      for(let i=points.length-1;i>=0;i--){
        const j=Math.floor(random()*(i+1));
        const [x,y,z,nx,ny,nz,s,r,g,b]=points[j];
        points[j]=points[i];
        // Build a tangent basis, spin around the normal and tilt shoots up.
        const ax=random()*Math.PI*2,u=Math.cos(ax),v=Math.sin(ax);
        const len=Math.hypot(nx,nz),tx=len?nz/len:1,tz=len?-nx/len:0;
        const bx=-tz*ny,by=tz*nx-tx*nz,bz=tx*ny;
        const lift=style==="shoot"? .38:0;
        m.set(
          s*(u*tx+v*bx),nx*s,s*(u*bx-v*tx),x,
          s*v*by,(ny+lift)*s,s*u*by,y,
          s*(u*tz+v*bz),nz*s,s*(u*bz-v*tz),z,
          0,0,0,1);
        mesh.setMatrixAt(i,m);
        mesh.setColorAt(i,color.setRGB(r,g,b));
      }
      mesh.receiveShadow=true;
      mesh.computeBoundingSphere();
      parent.add(mesh);
      tiles.push(mesh);
    }
  }
  function update(camera){
    for(const tile of tiles){
      const d=tile.boundingSphere.center.distanceTo(camera.position)-tile.boundingSphere.radius;
      const reach=tile.name==="understory-shoot"?49:29;
      tile.visible=d<reach;
      if(tile.visible)tile.count=Math.ceil(tile.instanceMatrix.count*clamp((reach-d)/(reach*.76)));
    }
  }
  function cover(x,z){
    const k=index(x,z);
    return [field.data[k]/255,field.data[k+1]/255];
  }
  return {collect,coat,attach,update,cover};
};
