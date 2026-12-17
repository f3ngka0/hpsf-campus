// Vegetation pass for the published GLB. Work in world space before the engine
// combines materials, so one crown can span light, medium and dark leaf batches.
window.createCampusCanopy = function({Attribute,Mesh,InstancedMesh,CanvasTexture,Basic,srgb,sun,merge}) {
  const groups=new Map(), trees=[], batches=[], time={value:0};
  const lawns=[],grassTiles=[];
  const understory=window.createCampusUnderstory({Attribute,InstancedMesh,CanvasTexture,time});
  let roundPath;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const light={value:sun.position.clone().normalize()};
  const wind=`
    uniform float treeTime;
    attribute vec4 branchMotion; // root to tip, tree phase, card phase, crown height
    varying float canopyHeight;
  `;
  function shade(source,leaf){
    const m=source.clone();
    m.transparent=false;
    m.depthWrite=true;
    if(leaf){
      // Normal-map perturbation and flipping the backs of two-sided cards
      // both destroy the continuous ellipsoid normal.
      m.normalMap=null;
      m.flatShading=false;
      if(m.map)m.alphaTest=Math.max(0.42,m.alphaTest);
    }
    m.customProgramCacheKey=()=>leaf?"crown-envelope":"crown-trunk";
    m.onBeforeCompile=shader=>{
      shader.uniforms.treeTime=time;
      shader.uniforms.crownSun=light;
      shader.vertexShader=wind+shader.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float weight=branchMotion.x;
        float phase=branchMotion.y;
        float sway=sin(treeTime*0.92+phase)+0.38*sin(treeTime*1.48+phase*1.63);
        transformed.xz+=vec2(0.107,0.054)*weight*weight*sway;
        canopyHeight=branchMotion.w;
        ${leaf?`
        float wave=sin(treeTime*4.1+branchMotion.z)+0.42*sin(treeTime*6.7+phase+branchMotion.z*2.0);
        transformed+=vec3(0.012,0.019,-0.012)*wave*weight;`:""}
      `);
      if(!leaf)return;
      shader.fragmentShader="uniform vec3 crownSun;\nvarying float canopyHeight;\n"+shader.fragmentShader
        .replace("#include <normal_fragment_maps>","normal=normalize(vNormal);")
        .replace("#include <opaque_fragment>",`
          vec3 sunDir=normalize(mat3(viewMatrix)*crownSun);
          vec3 eyeDir=normalize(vViewPosition);
          float incidence=dot(normal,sunDir);
          float bandA=smoothstep(-0.34,0.02,incidence);
          float bandB=smoothstep(0.33,0.72,incidence);
          vec3 tone=mix(vec3(0.42,0.55,0.77),vec3(0.86,0.92,0.91),bandA);
          tone=mix(tone,vec3(1.44,1.30,0.96),bandB);
          float vertical=mix(0.68,1.12,smoothstep(0.04,0.96,canopyHeight));
          float back=smoothstep(-0.10,0.74,-dot(sunDir,eyeDir));
          float rim=pow(1.0-clamp(abs(dot(normal,eyeDir)),0.0,1.0),2.5);
          vec3 scatter=vec3(0.106,0.071,0.009)*back*rim;
          // Keep some direct light, day/dusk tint and received shadows.
          outgoingLight=mix(diffuseColor.rgb*tone*vertical,outgoingLight,0.26)+scatter;
          #include <opaque_fragment>
        `);
    };
    if(!leaf)understory.coat(m,"bark");
    return m;
  }

  // Use the same ground-contact field as the soil and path shaders.
  function plantGrass(parent){
    if(!lawns.length)return;
    let seed=621574;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const blade=new lawns[0].geo.constructor(),positions=[],colors=[],normals=[];
    // Curved tufts. Splayed outer blades are shorter than the upright heart.
    const indices=[];
    for(let i=0;i<10;i++){
      const a=i*2.4+rnd()*.34,t=(i+.4)/10;
      const x=Math.cos(a),z=Math.sin(a),r=.012+t*.04;
      const w=.006+rnd()*.007,h=.132+.103*rnd()-.079*t,reach=.044+.148*t;
      const n=positions.length/3;
      function point(radius,y,width,red,green,blue){
        positions.push(x*radius-z*width,y,z*radius+x*width);
        normals.push(.25*x,.968,.25*z);
        colors.push(red,green,blue);
      }
      point(r,0,-w,.052,.078,.023);
      point(r,0,w,.066,.101,.034);
      point(r+reach*.29,h*.66,-w*.69,.098,.189,.041);
      point(r+reach*.29,h*.66,w*.69,.124,.227,.053);
      point(r+reach,h,0,.198+.081*rnd(),.314+.13*rnd(),.079);
      indices.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4);
    }
    blade.setIndex(indices);
    blade.setAttribute("position",new Attribute(new Float32Array(positions),3));
    blade.setAttribute("normal",new Attribute(new Float32Array(normals),3));
    blade.setAttribute("color",new Attribute(new Float32Array(colors),3));
    const material=lawns[0].material.clone();
    material.name="academic-short-grass";
    material.color.set(0xffffff);
    material.vertexColors=true;
    material.map=material.normalMap=null;
    material.side=2;
    material.transparent=false;
    material.flatShading=false;
    material.customProgramCacheKey=()=>"academic-short-grass";
    material.onBeforeCompile=shader=>{
      shader.uniforms.treeTime=time;
      shader.vertexShader="uniform float treeTime;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 root=(modelMatrix*instanceMatrix[3]).xyz;
        float detail=1.0-smoothstep(46.0,76.0,distance(root,cameraPosition));
        transformed.x+=position.y*position.y*.8*sin(treeTime*1.86+root.x*.62+root.z*.44);
        transformed.y*=detail;
      `);
      shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_maps>","normal=normalize(vNormal);");
    };
    const tiles=new Map();
    for(const {geo,name} of lawns){
      const p=geo.attributes.position.array,ix=geo.index.array;
      geo.computeBoundingBox();
      const y=geo.boundingBox.max.y;
      const faces=[],boundary=new Map();
      // Extrusion walls and caps may be separate primitives. Cancel the
      // shared diagonals of the cap to recover only the real paving edges.
      function edge(a,b){
        const ka=p[a]+","+p[a+2],kb=p[b]+","+p[b+2];
        if(ka===kb)return;
        const key=ka<kb?ka+";"+kb:kb+";"+ka;
        if(boundary.delete(key))return;
        const dx=p[b]-p[a],dz=p[b+2]-p[a+2];
        boundary.set(key,[p[a],p[a+2],dx,dz,dx*dx+dz*dz]);
      }
      for(let i=0;i<ix.length;i+=3){
        const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
        const top=[a,b,c].filter(v=>Math.abs(p[v+1]-y)<0.003);
        if(top.length===3){
          // Some box lawns arrive as six meshes. Only keep the upward cap.
          if((p[b+2]-p[a+2])*(p[c]-p[a])>(p[b]-p[a])*(p[c+2]-p[a+2])){
            faces.push(top);
            edge(a,b);edge(b,c);edge(c,a);
          }
        }
      }
      const edges=[...boundary.values()];
      const inset=name==="d3-yard-grass" ? .088 : .16;
      for(const [a,b,c] of faces){
        const dx=p[b]-p[a],dz=p[b+2]-p[a+2],ex=p[c]-p[a],ez=p[c+2]-p[a+2];
        const count=Math.round(Math.abs(dx*ez-dz*ex)*13.5);
        for(let k=0;k<count;k++){
          let u=rnd(),v=rnd();
          if(u+v>1){u=1-u;v=1-v;}
          const x=p[a]+dx*u+ex*v,z=p[a+2]+dz*u+ez*v;
          if(roundPath&&(x-roundPath.x)**2+(z-roundPath.z)**2<roundPath.r2)continue;
          if(name==="mon-grass-strip"&&x<93.55&&z>-83.6&&z<-71.9)continue;
          if(name==="ntd-east-green-buffer"&&x<-124.08)continue;
          if(edges.some(([ax,az,tx,tz,len])=>{
            const f=Math.max(0,Math.min(1,((x-ax)*tx+(z-az)*tz)/len));
            return (x-ax-f*tx)**2+(z-az-f*tz)**2<inset*inset;
          }))continue;
          const [roots,shade]=understory.cover(x,z);
          const lush=.5+.22*Math.sin(x*1.4+z*.43)+.16*Math.cos(z*1.84-x*.61)+.12*Math.sin(x*4.54-z*3.87);
          if(rnd()>(.45+.63*lush)*(1-.94*roots))continue;
          const key=Math.floor(x/12)+","+Math.floor(z/12);
          if(!tiles.has(key))tiles.set(key,[]);
          const size=(.42+rnd()*.51+lush*.56)*(1-.51*roots);
          tiles.get(key).push([x,y-.008,z,size,(1-.46*shade)*(1-.31*roots),lush]);
        }
      }
    }
    const matrix=parent.matrix.clone(),scale=parent.matrix.clone(),tint=material.color.clone();
    for(const roots of tiles.values()){
      // Shuffle across triangle boundaries so distance thinning leaves no bare strips.
      for(let i=roots.length-1;i>0;i--){
        const j=Math.floor(rnd()*(i+1));
        [roots[i],roots[j]]=[roots[j],roots[i]];
      }
      const mesh=new InstancedMesh(blade,material,roots.length);
      mesh.name="courtyard-grass";
      roots.forEach(([x,y,z,s,light,lush],i)=>{
        const spread=.64+s*.46;
        matrix.makeRotationY(rnd()*Math.PI*2).multiply(scale.makeScale(spread,s,spread));
        mesh.setMatrixAt(i,matrix.setPosition(x,y,z));
        const dry=.35*rnd()+.65*(1-lush);
        mesh.setColorAt(i,tint.setRGB((.63+dry*.57)*light,(.94-dry*.13)*light,(.86-dry*.2)*light));
      });
      mesh.receiveShadow=true;
      mesh.computeBoundingSphere();
      parent.add(mesh);
      grassTiles.push(mesh);
    }
    lawns.length=0;
  }

  function collect(mesh,geo){
    // GLTFLoader splits extrusions into separate caps and walls. The node
    // carries the lawn name while the primitives are e.g. "…-mesh_1".
    const name=mesh.name.replace(/_\d+$/,"").replace(/-mesh$/,""), mat=mesh.material;
    if(name==="off-n-mosaic-circle"){
      geo.computeBoundingBox();
      const {min,max}=geo.boundingBox;
      roundPath={x:(min.x+max.x)/2,z:(min.z+max.z)/2,r2:((max.x-min.x)/2+0.15)**2};
    }
    const lawn=/^(?:t12-lawn-poly|off-n-grass|north-dorm3-lawn|d3-yard-grass|fz-boulder-bed|(?:sou|ntd|ne)-tree-beds|ntd-east-green-buffer|mon-grass-strip|garden-lawn-[a-z]+|grove-grass-patches|dp-front-garden-lawn|dp-se-sign-lawn|bz-west-shore-lawn)$/.test(name);
    if(geo.index&&lawn)lawns.push({geo,material:mat,name});
    understory.collect(name,geo,mat,lawn);
    // These two sets of oversized sprays have been replaced by small shoots
    // oriented to their clipped crowns. Keep the other, free-standing plants.
    if(/^(?:ave-shrubs|garden-shrub)-[lmd]$/.test(name))return true;
    const match=/^(.+)-(bark|leaf-[lmd])$/.exec(name);
    const card=/^flora-card-/.test(mat.name);
    const woody=match && /(?:broadleaf|grove-lake-trees|well-tree)/.test(match[1]);
    const individual=/^(street-tree-[ns]|broadleaf-track-\d+)$/.test(mesh.parent?.name);
    const willow=/^willow-(trunks|crowns-\w+|fronds-alpha)$/.test(name);
    if(!geo.index||(!woody&&!card&&!individual&&!willow))return false;
    const leaf=individual?card:willow?name!=="willow-trunks":!woody||match[2]!=="bark";
    const key=individual?mesh.parent:willow?"willow":woody?match[1]:name;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({name,geo,mat,leaf,card,individual,willow});
    return true;
  }

  // Tubes are disconnected even in the old merged trunk meshes. Recover
  // their components from triangle connectivity, independent of vertex order.
  function trunks(g){
    const p=g.attributes.position.array, ix=g.index.array;
    const roots=Int32Array.from({length:p.length/3},(_,i)=>i);
    function root(i){
      while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i];}
      return i;
    }
    for(let i=0;i<ix.length;i+=3){
      const a=root(ix[i]);
      roots[root(ix[i+1])]=a;roots[root(ix[i+2])]=a;
    }
    const parts=new Map();
    for(let i=0;i<ix.length;i+=3){
      const k=root(ix[i]);
      if(!parts.has(k))parts.set(k,{low:Infinity,high:-Infinity,indices:[]});
      const part=parts.get(k);
      for(let j=i;j<i+3;j++){
        const v=ix[j],y=p[v*3+1];
        part.indices.push(v);
        if(y<part.low){part.low=y;part.x=p[v*3];part.z=p[v*3+2];}
        if(y>part.high){part.high=y;part.tx=p[v*3];part.tz=p[v*3+2];}
      }
    }
    return [...parts.values()];
  }
  function tree(x,y,z){
    const t={id:trees.length,x,y,z,phase:x*0.53+z*0.29,min:[Infinity,Infinity,Infinity],
      max:[-Infinity,-Infinity,-Infinity],samples:[],far:false};
    trees.push(t);
    return t;
  }
  function closest(list,x,z){
    let best=Infinity,found;
    for(const t of list){
      const d=(x-t.x)**2+(z-t.z)**2;
      if(d<best){best=d;found=t;}
    }
    return found;
  }
  // Recover the rings of the low-sided tubes exported by buildBroadleafBatch.
  // The GLB may reorder triangles and remove unused UVs, so project the points
  // onto the tube axis before averaging each ring. Keep unrelated meshes intact.
  function refineTrees(bark,tubes){
    if(!/broadleaf|grove-lake-trees/.test(bark.name))return;
    const src=bark.geo.attributes.position.array;
    const sub=(a,b)=>a.map((v,i)=>v-b[i]);
    const add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s);
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
    const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
    const mix=(a,b,f)=>add(a,sub(b,a),f);
    const parts=[];
    for(const tube of tubes){
      const stem=tube.indices.length===120;
      if(!stem&&tube.indices.length!==72)return;
      const sides=stem?5:4,unique=new Map();
      for(const i of tube.indices){
        const q=[src[3*i],src[3*i+1],src[3*i+2]];
        unique.set(q.join(),q);
      }
      const pts=Array.from(unique.values());
      if(pts.length!==sides*sides)return;
      let axis=[tube.tx-tube.x,tube.high-tube.low,tube.tz-tube.z];
      for(let pass=0;pass<2;pass++){
        pts.sort((a,b)=>dot(a,axis)-dot(b,axis));
        axis=sub(pts.at(-1),pts[0]);
      }
      const path=[];
      for(let i=0;i<pts.length;i+=sides){
        const center=[0,0,0];
        for(let k=i;k<i+sides;k++)for(let j=0;j<3;j++)center[j]+=pts[k][j]/sides;
        path.push(center);
      }
      const r=Math.hypot(...sub(pts[0],path[0]));
      if(r<.025||r>.72)return;
      parts.push({stem,path,r,id:bark.ids[tube.indices[0]]});
    }
    const P=[],I=[],owners=[];
    // A parallel-transport frame keeps bark ridges continuous around bends.
    function limb(path,radii,n,id,phase,flare=false){
      let u;
      for(let k=0;k<path.length;k++){
        const tangent=unit(sub(path[Math.min(path.length-1,k+1)],path[Math.max(0,k-1)]));
        if(!u)u=Math.abs(tangent[1])>.9?[1,0,0]:[0,1,0];
        const v=unit(cross(tangent,u));
        u=cross(v,tangent);
        const start=owners.length;
        for(let j=0;j<n;j++){
          const angle=j*2*Math.PI/n;
          const ridge=Math.sin(angle*5+phase)+.55*Math.sin(angle*3-phase);
          const r=radii[k]*(1+ridge*(flare&&k<2 ? .15 : .036));
          P.push(...add(add(path[k],u,r*Math.cos(angle)),v,r*Math.sin(angle)));
          owners.push(id);
          if(k){
            const a=start+j,b=start+(j+1)%n;
            I.push(a-n,b-n,a,b-n,b,a);
          }
        }
      }
    }
    for(const {path,r,stem,id} of parts){
      const a=path[0],b=path[1],end=path.at(-1);
      const phase=a[0]*27.3+a[2]*5.14;
      if(stem){
        const origin=[a[0],a[1]-.095,a[2]];
        limb([origin,mix(a,b,.16),mix(a,b,.48),...path.slice(1)],
          [1.66,1.36,1.13,1,.91,.83,.68].map(x=>r*x),12,id,phase,true);
        for(let i=0;i<5;i++){
          const angle=phase+i*2.4,d=[Math.cos(angle),0,Math.sin(angle)],side=[-d[2],0,d[0]];
          const span=r*(2.38+1.03*Math.sin(angle*3));
          const tip=add(origin,d,span);
          const foot=add(add(a,d,r*1.22),side,r*.18);
          limb([add(mix(a,b,.36),d,r*.66),foot,add(mix(foot,tip,.53),side,r*.3),tip],
            [r*.24,r*.54,r*.28,.007],6,id,angle);
        }
      }else{
        const side=unit(cross(sub(end,a),[0,1,0]));
        const elbow=add(b,side,.13*Math.sin(phase));
        limb([a,elbow,path[2],end],[1.32,1,.69,.23].map(x=>x*r),7,id,phase);
        for(const sign of [-1,1]){
          const start=sign===1?elbow:path[2];
          const tip=add(mix(start,end,.85),side,sign*(.54+.26*Math.cos(phase)));
          tip[1]+=.33+.29*Math.sin(phase);
          const fork=add(mix(start,tip,.52),side,sign*.14);
          limb([start,fork,tip],[r*.55,r*.31,.009],5,id,phase);
        }
      }
    }
    const g=new bark.geo.constructor();
    g.setAttribute("position",new Attribute(new Float32Array(P),3));
    g.setIndex(I);
    g.computeVertexNormals();
    bark.geo=g;
    bark.ids=new Int32Array(owners);
  }
  function assign(parts){
    const {individual,willow}=parts[0];
    const bark=parts.find(p=>individual?p.name==="trunk":!p.leaf);
    const tubes=bark?trunks(bark.geo):[];
    // addWeepingWillow emits one leaning trunk and four branches per tree.
    // Its hanging curtains may be closer to the next trunk than to their own.
    const ordered=willow&&tubes.length>0&&tubes.length%5===0;
    const local=tubes.filter((b,i)=>ordered?i%5===0:b.low<1.35&&b.high-b.low>1.1)
      .map(b=>tree((b.x+b.tx)*0.5,b.low,(b.z+b.tz)*0.5));
    if(individual){
      if(!local.length){
        const geo=(bark||parts[0]).geo;
        geo.computeBoundingBox();
        const {min,max}=geo.boundingBox;
        local.push(tree((min.x+max.x)/2,min.y,(min.z+max.z)/2));
      }
      for(const p of parts){
        if(!p.leaf)p.ids=new Int32Array(p.geo.attributes.position.count).fill(local[0].id);
      }
    }else if(bark&&local.length){
      bark.ids=new Int32Array(bark.geo.attributes.position.count);
      for(const [i,tube] of tubes.entries()){
        const t=ordered?local[Math.floor(i/5)]:closest(local,tube.x,tube.z);
        for(const i of tube.indices)bark.ids[i]=t.id;
      }
      if(!willow)refineTrees(bark,tubes);
    }
    for(const item of parts){
      if(!item.leaf)continue;
      const {geo,card}=item,p=geo.attributes.position.array,index=geo.index.array;
      const ids=item.ids=new Int32Array(p.length/3).fill(-1);
      const phase=item.phase=new Float32Array(ids.length);
      // A leaf card is four triangles sharing the arched centre. Older solid
      // crowns consist of groups of twenty triangles per icosahedron.
      const stride=card?12:willow?6:60;
      const perTree=ordered?index.length/local.length:0;
      for(let i=0;i<index.length;i+=stride){
        const end=Math.min(i+stride,index.length);
        let x=0,y=0,z=0;
        for(let j=i;j<end;j++){
          const k=index[j]*3;x+=p[k];y+=p[k+1];z+=p[k+2];
        }
        x/=end-i;y/=end-i;z/=end-i;
        const t=perTree&&perTree%stride===0?local[Math.floor(i/perTree)]:closest(local,x,z);
        const seed=x*17.17+y*31.71+z*9.36;
        if(willow&&t)t.willow=true;
        if(t)t.samples.push([x,y,z]);
        for(let j=i;j<end;j++){
          const v=index[j];
          phase[v]=seed;
          if(!t)continue;
          ids[v]=t.id;
          for(let d=0;d<3;d++){
            t.min[d]=Math.min(t.min[d],p[v*3+d]);
            t.max[d]=Math.max(t.max[d],p[v*3+d]);
          }
        }
      }
    }
    for(const t of local){
      if(!t.samples.length)continue;
      t.center=t.min.map((v,k)=>(v+t.max[k])*0.5);
      t.radius=t.min.map((v,k)=>Math.max(0.15,(t.max[k]-v)*0.5));
      t.top=t.max[1];
    }
  }
  function transfer(item){
    const {geo,ids,phase,leaf}=item;
    const count=geo.attributes.position.count,p=geo.attributes.position.array;
    const motion=new Float32Array(count*4);
    if(!geo.attributes.normal)geo.computeVertexNormals();
    const old=geo.attributes.normal;
    const normals=leaf?new Float32Array(count*3):null;
    for(let i=0;i<count;i++){
      const t=trees[ids?.[i]],k=i*3,x=p[k],y=p[k+1],z=p[k+2];
      const fit=t?.center;
      let height=0.5;
      if(leaf){
        let nx,ny,nz;
        if(fit){
          nx=(x-fit[0])/(t.radius[0]**2);
          ny=(y-fit[1])/(t.radius[1]**2);
          nz=(z-fit[2])/(t.radius[2]**2);
          height=(y-t.min[1])/(2*t.radius[1]);
        }else{
          // Shrub, pine and willow sprays already carry local outward normals.
          nx=old.getX(i);ny=old.getY(i);nz=old.getZ(i);
          height=0.5+0.43*ny;
        }
        const length=Math.hypot(nx,ny,nz)||1;
        normals[k]=nx/length;normals[k+1]=ny/length;normals[k+2]=nz/length;
      }
      motion[4*i]=fit?Math.max(0,(y-t.y)/(t.top-t.y)):Math.min(0.85,Math.max(0,y*0.09));
      motion[4*i+1]=fit?t.phase:x*0.19+z*0.14;
      motion[4*i+2]=phase?.[i]||0;
      motion[4*i+3]=height;
    }
    if(leaf)geo.setAttribute("normal",new Attribute(normals,3));
    geo.setAttribute("branchMotion",new Attribute(motion,4));
  }

  // Keep draw calls batched by material. Repack triangle indices only when
  // a tree crosses a distance threshold, not every frame or on every leaf.
  function register(mesh,owners,far){
    if(!far&&!owners.some(id=>trees[id]?.center))return;
    const g=mesh.geometry, live=g.index.array;
    const all=live.slice(), spans=[];
    for(let i=0;i<all.length;i+=3){
      const t=trees[owners[all[i]]],last=spans.at(-1);
      if(last&&last.t===t)last.end=i+3;
      else spans.push({t,start:i,end:i+3});
    }
    const members=[...new Set(spans.map(s=>s.t).filter(Boolean))];
    batches.push(initial=>{
      if(!initial&&!members.some(t=>t.changed))return;
      let len=0;
      for(const {t,start,end} of spans){
        if(!!t?.far!==far)continue;
        live.set(all.subarray(start,end),len);len+=end-start;
      }
      g.setDrawRange(0,len);
      mesh.visible=len!==0;
      g.index.needsUpdate=true;
    });
  }

  // Bake small per-tree impostors once from the existing diffuse image and
  // measured spray positions. Side and overhead views share a single atlas.
  function distant(parent,template,image,willowImage){
    const list=trees.filter(t=>t.center);
    if(!list.length||!image)return false;
    const tile=96,cols=Math.ceil(Math.sqrt(list.length*2)),size=tile*cols;
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext("2d");
    const stamp=document.createElement("canvas");
    stamp.width=stamp.height=48;
    const willowStamp=stamp.cloneNode();
    stamp.getContext("2d").drawImage(image,0,0,48,48);
    willowStamp.getContext("2d").drawImage(willowImage||image,0,0,48,48);
    const pos=[],uv=[],quad=[],owner=[],index=[];
    for(const [i,t] of list.entries()){
      const [cx,cy,cz]=t.center,[rx,ry,rz]=t.radius;
      const width=(rx+rz)*1.05,h=t.top-t.y;
      for(let top=0;top<2;top++){
        const cell=2*i+top,ox=(cell%cols)*tile,oy=Math.floor(cell/cols)*tile;
        const widthPx=tile-6;
        ctx.save();ctx.translate(ox+3,oy+3);
        ctx.beginPath();ctx.rect(0,0,widthPx,widthPx);ctx.clip();
        if(!top){
          ctx.strokeStyle="#66503c";ctx.lineCap="round";
          for(const d of [-1,0,1]){
            ctx.lineWidth=d?2:3.6;ctx.beginPath();
            ctx.moveTo(45,90);ctx.lineTo(45,57);ctx.lineTo(45+d*19,31);ctx.stroke();
          }
        }
        const depth=top?1:2;
        t.samples.sort((a,b)=>a[depth]-b[depth]);
        for(const [x,y,z] of t.samples){
          const u=45+widthPx*(x-cx)/width;
          const v=top?45+widthPx*(z-cz)/width:widthPx*(t.top-y)/h;
          const s=widthPx*0.39;
          const height=top?s:s*width/h;
          ctx.drawImage(t.willow?willowStamp:stamp,u-s/2,v-height/2,s,height);
        }
        ctx.globalCompositeOperation="source-atop";
        const gradient=ctx.createLinearGradient(0,0,0,90);
        gradient.addColorStop(0,"rgba(131,147,69,0.12)");
        gradient.addColorStop(.52,"rgba(24,59,42,0.29)");
        gradient.addColorStop(1,"rgba(18,35,44,0.51)");
        ctx.fillStyle=gradient;ctx.fillRect(0,0,90,90);ctx.restore();
      }
      const base=owner.length;
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        pos.push(cx,cy,cz);owner.push(t.id);
        quad.push(width*tile/90,h*tile/90,(t.top+t.y)/2-cy,t.phase);
        uv.push(u,v);
      }
      index.push(base,base+1,base+2,base,base+2,base+3);
    }
    const g=new template.constructor();
    g.setAttribute("position",new Attribute(new Float32Array(pos),3));
    g.setAttribute("uv",new Attribute(new Float32Array(uv),2));
    g.setAttribute("billboard",new Attribute(new Float32Array(quad),4));
    g.setAttribute("tileId",new Attribute(Float32Array.from(owner,(_,i)=>2*Math.floor(i/4)),1));
    g.setIndex(index);
    const map=new CanvasTexture(canvas);
    map.colorSpace=srgb;map.generateMipmaps=true;
    const m=new Basic({map,alphaTest:0.42,transparent:false,depthWrite:true});
    m.name="tree-billboard";
    m.onBeforeCompile=shader=>{
      shader.uniforms.treeTime=time;
      shader.vertexShader="uniform float treeTime; attribute vec4 billboard; attribute float tileId;\n"+shader.vertexShader
        .replace("#include <project_vertex>",`
          vec4 mvPosition=modelViewMatrix*vec4(position,1.0);
          float topView=step(0.66,abs(viewMatrix[1][2]));
          float cell=tileId+topView;
          float cols=${cols}.0;
          vMapUv=(vec2(mod(cell,cols),cols-1.0-floor(cell/cols))+uv)/cols;
          mvPosition.xy+=(uv-0.5)*vec2(billboard.x,mix(billboard.y,billboard.x,topView));
          mvPosition.y+=billboard.z*(1.0-topView);
          mvPosition.x+=0.09*uv.y*sin(treeTime*0.92+billboard.w);
          gl_Position=projectionMatrix*mvPosition;
        `);
    };
    const mesh=new Mesh(g,m);
    mesh.name="campus-distant-trees";
    mesh.frustumCulled=false;
    parent.add(mesh);register(mesh,owner,true);
    return true;
  }

  function attach(parent,scene){
    if(lawns.length)understory.attach(parent,lawns[0].geo,lawns[0].material);
    plantGrass(parent);
    const buckets=new Map();
    let image,willowImage,template;
    for(const parts of groups.values()){
      assign(parts);
      for(const item of parts){
        transfer(item);
        const {geo,mat,leaf}=item;
        if(mat.name.startsWith("flora-card-broadleaf-"))image=mat.map?.image||image;
        if(mat.name.startsWith("flora-card-willow-"))willowImage=mat.map?.image||willowImage;
        template=geo;
        const key=mat.uuid+":"+Object.keys(geo.attributes).sort().map(name=>{
          const a=geo.attributes[name];
          return [name,a.itemSize,a.normalized,a.array.constructor.name].join(":");
        }).join(",");
        if(!buckets.has(key))buckets.set(key,{mat,leaf,items:[]});
        buckets.get(key).items.push(item);
      }
    }
    for(const {mat,leaf,items} of buckets.values()){
      const geos=items.map(it=>it.geo);
      const g=geos.length===1?geos[0]:merge(geos,false);
      const ids=new Int32Array(g.attributes.position.count).fill(-1);
      let offset=0;
      for(const item of items){
        if(item.ids)ids.set(item.ids,offset);
        offset+=item.geo.attributes.position.count;
      }
      const mesh=new Mesh(g,shade(mat,leaf));
      mesh.name="foliage-"+mat.name;
      mesh.receiveShadow=true;
      mesh.castShadow=true;
      g.computeBoundingSphere();g.boundingSphere.radius+=0.3;
      parent.add(mesh);register(mesh,ids,false);
    }
    const lod=distant(parent,template,image,willowImage);
    groups.clear();
    for(const t of trees)delete t.samples;
    let initial=true;
    const previous=scene.onBeforeRender;
    scene.onBeforeRender=function(renderer,world,camera,...rest){
      previous?.call(this,renderer,world,camera,...rest);
      time.value=reduced.matches?0:performance.now()*0.001;
      light.value.copy(sun.position).normalize();
      understory.update(camera);
      for(const tile of grassTiles){
        const bounds=tile.boundingSphere;
        const distance=Math.max(0,bounds.center.distanceTo(camera.position)-bounds.radius);
        tile.visible=distance<76;
        if(tile.visible)tile.count=Math.ceil(tile.instanceMatrix.count*Math.max(.19,Math.min(1,18/Math.max(1,distance))));
      }
      if(!lod)return;
      let dirty=initial;
      const {x,y,z}=camera.position;
      for(const t of trees){
        if(!t.center)continue;
        const [cx,cy,cz]=t.center;
        const limit=(t.far?117:132)*Math.max(0.87,Math.min(1.34,(t.top-t.y)/10));
        const far=(cx-x)**2+(cy-y)**2+(cz-z)**2>limit*limit;
        t.changed=far!==t.far;
        if(t.changed){dirty=true;t.far=far;}
      }
      if(dirty)for(const update of batches)update(initial);
      initial=false;
    };
  }
  return {collect,attach,get animated(){return trees.length>0&&!reduced.matches;}};
};
