// Sky garden. Metres, seconds, Y up. The visitor looks along -Z.
(() => {
  const stage = document.getElementById('intro-overlay');
  if (!stage || location.hash || !window.Garden3D) return;
  const preview=stage.hasAttribute('data-preview');
  if (!preview) {
    try { if (sessionStorage.getItem('introSeen')) return; } catch {}
  }
  const canvas = stage.querySelector('canvas');
  const T = window.Garden3D, V = T.Vector3;
  if (!canvas.getContext('webgl2', {alpha:true, antialias:true})) return;
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(47,1,.1,100);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, last, portrait, c;
  const root = document.documentElement;
  const events = new AbortController();
  const options = {signal: events.signal};
  function enter() {
    events.abort();
    cancelAnimationFrame(frame);
    stage.classList.add('leaving');
    root.classList.remove('garden-open');
    if (preview) return location.reload();
    try { sessionStorage.setItem('introSeen', '1'); } catch {}
    setTimeout(() => {
      stage.hidden = true;
      scene.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
      for(const shell of [chest,face,hips]) shell.children[0].material.uniforms.art.value.dispose();
      sheet.geometry.dispose();
      paper.dispose();
      target.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    }, still.matches ? 0 : 620);
  }
  stage.addEventListener('click', enter, options);
  window.addEventListener('keydown', e => {
    if (['Enter',' ','Escape'].includes(e.key)) {
      e.preventDefault();
      enter();
    } else if (e.key === 'Tab') enter();
  }, options);

  const {sin, cos, PI} = Math;
  const ink = '#242622';
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(t) {
    t = Math.max(0, Math.min(1,t));
    return t*t*(3-2*t);
  }
  function paint(path,fill,line) {
    c.fillStyle = fill;
    c.fill(path);
    if (line) {
      c.strokeStyle = ink;
      c.lineWidth = line;
      c.stroke(path);
    }
  }
  function shape(d,fill,line=2.4) { paint(new Path2D(d),fill,line); }
  function oval(x,y,a,b,color,line=0,angle=0) {
    const p = new Path2D();
    p.ellipse(x,y,a,b,angle,0,2*PI);
    paint(p,color,line);
  }
  function metal(r) {
    const g = c.createLinearGradient(-r,0,r,0);
    ['#e1c7a5','#968377','#766962','#635959','#48464a','#38383e','#696057']
      .forEach((color,i) => g.addColorStop([0,.07,.23,.61,.65,.94,1][i],color));
    return g;
  }
  // Stable flecks, hanging tendrils and tiny leaves along the armor.
  function moss(x,y,w,h,seed) {
    const random = () => (seed = seed*16807%2147483647)/2147483647;
    for (let i=0;i<135;i++) {
      const u = random()*2-1, v = random(), edge = Math.sqrt(1-u*u);
      const px=x+w*u, py=y+edge*h*(v-.55);
      const shade = Math.floor(Math.min(4, (v+.16*u+.25*random()+.16)*3.2));
      const color = ['#d5db89','#9db762','#658d4a','#40643e','#244435'][shade];
      oval(px,py,2+random()*6,2+random()*4,color,0,-.45);
      if (i%9===0) oval(px,py+6,1.1,random()*15,color,0,.14);
    }
  }
  function head() {
    shape('M-77 65 Q-85 -79 -9 -91 Q77 -101 75 61 Q6 39 -77 65Z',metal(80));
    oval(-1,62,76,17,'#2e302c',2);
    shape('M-77 9 Q-73 -81 -4 -80 Q70 -83 64 -13 Q62 16 16 19 L-39 26 Q-73 30 -77 9','#866b67',3);
    shape('M-73 10 Q-72 -53 -25 -66 L-39 -26 L-25 -11 L-46 21 Q-67 24 -73 10','#9e827b',0);
    shape('M-26 23 L-5 -15 L30 -32 L10 2 L26 15Z','#977974',0);
    for (const [x,y,r] of [[-45,-6,13],[27,-22,26]]) {
      oval(x,y,r,r*1.03,'#62473d',3);
      oval(x-1,y+2,r*.8,r*.83,'#191919',2);
      oval(x-2,y+4,r*.56,r*.56,'#413339');
      oval(x-3,y+2,r*.43,r*.43,'#160f17');
      oval(x-6,y-3,r*.13,r*.1,'#746568');
    }
    for (const [x,y] of [[-15,-14],[-15,2]]) oval(x,y,4,4,'#322421');
    moss(-5,-78,49,23,18);
    moss(-39,-58,34,26,15);
    moss(50,24,23,32,47);
    moss(34,18,29,19,32);
    moss(-28,-39,36,22,92);
    moss(11,-72,48,20,91);
    moss(46,40,19,27,73);
    shape('M48 26 Q42 54 39 98 Q38 55 34 36','#475c2e',0);
  }
  function torso() {
    // One continuous breastplate with a low, gently bowed seam.
    c.fillStyle=metal(166);
    c.fillRect(-166,-175,332,350);
    shape('M-166 -175 H166 V-20 Q15 32 -166 -16Z','#85816a',0);
    shape('M-166 -16 Q15 32 166 -20 L166 -15 Q15 38 -166 -11Z','#302e29',0);
    shape('M-166 -11 Q15 38 166 -15 Q15 42 -166 -9Z','#c0ae87',0);
    oval(46,-18,5,6,'#713c2e',1.5);
    oval(45,-20,2,2,'#d29766');
    moss(-89,-145,77,32,38);
    moss(79,-136,73,49,51);
    moss(137,-91,29,47,42);
  }
  function hipArmor(){
    c.fillStyle=metal(104);
    c.fillRect(-104,-78,208,156);
    shape('M-104 -78 H104 V-41 Q0 -12 -104 -41Z','#787761',0);
    shape('M-104 -41 Q0 -12 104 -41 L104 -37 Q0 -8 -104 -37Z','#302f28',0);
  }

  function group(parent,x=0,y=0,z=0) {
    const o=new T.Group();
    parent.add(o);
    o.position.set(x,y,z);
    return o;
  }
  function mesh(parent,geometry,material,x=0,y=0,z=0) {
    const o=new T.Mesh(geometry,material);
    o.position.set(x,y,z);
    o.castShadow=true;
    parent.add(o);
    return o;
  }
  // Broad pigment shadows and dry, uneven highlights. Coordinates stay
  // attached to the surface as the limbs swing through the light.
  function pigment(color,map=null,wear=0) {
    return new T.ShaderMaterial({
      uniforms:{base:{value:new T.Color(color)}, art:{value:map}, wear:{value:wear}},
      defines:map ? {PAINTED:1} : {},
      vertexShader:`
        varying vec3 n, localPoint;
        varying vec2 sheetUV;
        void main(){
          n=normalMatrix*normal;
          localPoint=position;
          sheetUV=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 n, localPoint;
        varying vec2 sheetUV;
        uniform vec3 base;
        uniform sampler2D art;
        uniform float wear;
        float fleck(vec2 cell){
          vec3 t=fract(cell.xyx*vec3(.1031,.11369,.13787));
          t+=dot(t,t.yzx+19.19);
          return fract((t.x+t.y)*t.z);
        }
        float stain(vec2 pos){
          vec2 i=floor(pos), f=fract(pos);
          f=f*f*(3.-2.*f);
          return mix(mix(fleck(i),fleck(i+vec2(1,0)),f.x),
                     mix(fleck(i+vec2(0,1)),fleck(i+vec2(1)),f.x),f.y);
        }
        void main(){
          vec3 normalDir=normalize(n);
          vec3 dye=base;
          #ifdef PAINTED
            dye*=texture2D(art,sheetUV).rgb;
          #endif
          vec2 p=localPoint.xy+localPoint.z*vec2(.38,.16);
          // Connected islands of verdigris, rough lichen and exposed alloy.
          // Limb UVs run continuously across the individual armor plates.
          if(wear>0.){
            vec2 st=sheetUV*vec2(8.,6.);
            float cloud=stain(st);
            float crust=stain(st*3.7);
            float grit=stain(st*13.1);
            float cover=.53*cloud+.28*crust+.19*grit;
            float green=smoothstep(.39,.60,cover)*wear;
            dye=mix(dye,vec3(.046,.094,.063),green*.88);
            vec3 lichen=mix(vec3(.066,.125,.041),vec3(.44,.50,.18),grit);
            dye=mix(dye,lichen,wear*smoothstep(.58,.74,cover));
            dye*=.67+.43*crust+.34*grit;
            dye+=vec3(.24,.205,.145)*smoothstep(.79,.94,grit)*(1.-green);
          }
          float brush=sin(25.*p.x-12.*p.y+2.*sin(7.*p.y))*.045
                     +sin(61.*p.x-24.*p.y+sin(31.*p.x))*.022;
          float light=dot(normalDir,normalize(vec3(-.58,.77,.39)))+brush;
          float wash=smoothstep(-.22,.06,light);
          float sunlit=smoothstep(.48,.65,light);
          vec3 shade=mix(vec3(.38,.47,.62),vec3(.84,.9,.86),wash);
          shade+=vec3(.48,.39,.24)*sunlit;
          vec3 ink=dye*(shade+brush)+vec3(.004,.009,.015)*(1.-wash);
          float edge=1.-smoothstep(.07,.32,normalDir.z+brush);
          ink=mix(ink,vec3(.014,.016,.021),edge*.72);
          ink+=vec3(.46,.39,.19)*edge*smoothstep(.45,.84,light);
          gl_FragColor=vec4(ink,1.);
          #include <colorspace_fragment>
        }`
    });
  }
  const finish=color=>pigment(color);

  const bronze=pigment(0x797569,null,.93), dark=finish(0x302e31), rim=pigment(0x585952,null,.68);
  const worn=pigment(0xaaa28c,null,.54);
  const sphere=new T.SphereGeometry(1,28,18);
  const tuft=new T.SphereGeometry(1,9,6);
  function oval3(parent,mat,x,y,z,a,b,d) {
    const o=mesh(parent,a<.13 ? tuft : sphere,mat,x,y,z);
    o.scale.set(a,b,d);
    return o;
  }
  // Normalized horizontal sections. Broad shoulders roll into a narrower
  // belly, while the hip shell has a flatter crown and a round lower edge.
  function section(y,hip=false){
    const widest=hip ? .24 : .36;
    const t=y>widest ? (y-widest)/(1-widest) : (widest-y)/(1+widest);
    const power=y>widest ? (hip ? 3.6 : 2.45) : (hip ? 1.8 : 2.42);
    return Math.sqrt(Math.max(0,1-t**power));
  }
  // Map the original painted armor onto convex shells using frontal coordinates.
  function shell(parent,draw,w,h,cy,depth) {
    const sheet=document.createElement('canvas');
    sheet.width=w*4; sheet.height=h*4;
    c=sheet.getContext('2d');
    c.scale(2,2); c.translate(w,h-cy);
    c.fillStyle=metal(w); c.fillRect(-w,cy-h,2*w,2*h);
    draw();
    // Layer translucent, tapered strokes into the face and breastplate.
    let state=53;
    const dab=()=> (state=state*16807%2147483647)/2147483647;
    for(let i=0;i<560;i++){
      const x=(dab()*2-1)*w,y=cy+(dab()*2-1)*h;
      const len=3+dab()*h*.24;
      const wide=.28+dab()*len*.19;
      shape(`M${x} ${y} l${len*.62} ${-len} l${wide} ${wide*.2} Z`,
        i%3 ? '#17142917' : '#ffedbc24',0);
    }
    const map=new T.CanvasTexture(sheet);
    map.colorSpace=T.SRGBColorSpace;
    const geo=new T.SphereGeometry(1,64,48);
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++){
      const y=p.getY(i);
      // The helmet is a bell with a broad, almost flat underside.
      const k=draw===head
        ? (y>0 ? 1-.09*y : (1-.04*y)/Math.sqrt(Math.max(.014,1-y*y)))
        : section(y,draw===hipArmor)/Math.sqrt(Math.max(1e-8,1-y*y));
      const x=p.getX(i)*k;
      p.setXYZ(i,x,y,p.getZ(i)*k);
      uv.setXY(i,.5+.48*x,.5+.5*y);
    }
    geo.computeVertexNormals();
    const o=mesh(parent,geo,pigment(0xffffff,map,draw===head ? .12 : .82));
    o.scale.set(w*.005,h*.005,depth);
  }
  const sun=new T.DirectionalLight(0xffedc7,2.25);
  sun.position.set(-6,10,4); sun.target.position.z=-4;
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.1,far:35});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.normalBias=.018;
  scene.add(sun,sun.target,new T.HemisphereLight(0xfffaff,0xbacb98,1.72));

  // A level walking lane with low grassy banks. Both rendering and contact
  // sample the same elevation. The painted sky stays behind the terrain.
  function ground(x,z) {
    return ease((Math.abs(x)-.95)/2)*(.13+.09*sin(2*x+z)*cos(z*1.3));
  }
  const terrain=new T.PlaneGeometry(76,36,152,144);
  terrain.rotateX(-PI/2); terrain.translate(0,0,-12);
  const vertices=terrain.attributes.position;
  for(let i=0;i<vertices.count;i++)
    vertices.setY(i,ground(vertices.getX(i),vertices.getZ(i)));
  terrain.computeVertexNormals();
  const garden=new T.TextureLoader().load(getComputedStyle(stage).backgroundImage.slice(5,-2),()=>{
    sky.visible=true;
    field.visible=true;
    if(!events.signal.aborted) resize();
  });
  garden.colorSpace=T.SRGBColorSpace;
  const field=mesh(scene,terrain,new T.MeshBasicMaterial({map:garden}));
  field.castShadow=false;
  field.visible=false;
  const shade=mesh(scene,terrain,new T.ShadowMaterial({opacity:.42,color:0x12231c}));
  shade.position.y=.002;
  shade.receiveShadow=true;
  shade.castShadow=false;

  const body=group(scene), chest=group(body,0,1.295), face=group(body,0,2.505,.04);
  shell(chest,torso,166,175,0,.62);
  shell(face,head,78,91,-9,.355);
  face.scale.setScalar(.56);
  oval3(body,dark,0,2.17,0,.066,.17,.066);
  for(const side of [-1,1]){
    const clasp=group(chest,side*.428,-.008,.507);
    clasp.rotation.y=side*.43;
    oval3(clasp,dark,0,0,0,.125,.245,.077);
    oval3(clasp,bronze,0,0,.027,.118,.235,.083);
  }
  // Keep the leg pivots inside the bowl as the torso leans forward.
  const hips=group(body,0,.054,0);
  shell(hips,hipArmor,104,78,0,.433);
  mesh(body,new T.CylinderGeometry(.355,.39,.137,48),rim,0,.403);
  oval3(body,dark,0,.432,0,.376,.036,.365);
  oval3(hips,dark,0,.032,.408,.108,.158,.049);
  oval3(hips,bronze,0,.04,.426,.094,.143,.055);
  oval3(face,dark,0,-.45,0,.406,.028,.365);
  // A broad rectangular cross-section with four short corner arcs.
  // The narrow seam and the armor use the same outline.
  const depthRatio=.55;
  function flatPlate(a,b,height,offset,index,count){
    const xyz=[],uv=[],faces=[],outline=[];
    for(let corner=0;corner<4;corner++){
      const cx=corner<2 ? .77 : -.77, cz=corner===0 || corner===3 ? .32 : -.32;
      for(let j=0;j<=4;j++){
        const angle=(corner+j/4)*PI/2;
        outline.push([cx+.23*sin(angle),cz+.23*cos(angle)]);
      }
    }
    // Split the UV seam at the middle of the rear face.
    const profile=[[0,depthRatio],...outline,[0,depthRatio]];
    const cols=profile.length, distance=[0];
    for(let j=1;j<cols;j++){
      distance.push(distance[j-1]+Math.hypot(profile[j][0]-profile[j-1][0],
        profile[j][1]-profile[j-1][1]));
    }
    const rings=[[0,.948],[.065,1],[.935,1],[1,.948]];
    rings.forEach(([t,scale],row)=>{
      const radius=mix(a,b,t)*scale;
      profile.forEach(([x,z],j)=>{
        xyz.push(x*radius,(t-.5)*height,z*radius);
        uv.push(offset+distance[j]/distance[cols-1],offset+(index+t)/count);
        if(row && j){
          const k=row*cols+j;
          faces.push(k-cols-1,k-cols,k,k-cols-1,k,k-1);
        }
      });
    });
    for(const end of [0,1]){
      const start=end*(rings.length-1)*cols, center=xyz.length/3;
      xyz.push(0,(end-.5)*height,0);
      uv.push(.5,.5);
      for(let j=0;j<cols-1;j++){
        const k=(start+j)*3;
        xyz.push(xyz[k],xyz[k+1],xyz[k+2]);
        uv.push(.5+.45*profile[j][0],.5+.8*profile[j][1]);
        const left=center+1+j,right=center+1+(j+1)%(cols-1);
        faces.push(center,end ? left : right,end ? right : left);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return geo;
  }
  let stack=0;
  function segments(parent,n,r,end) {
    const offset=stack++*1.71;
    const pieces=[];
    for(let i=0;i<n;i++){
      const a=mix(r,end,i/n),b=mix(r,end,(i+1)/n);
      const part=group(parent);
      mesh(part,flatPlate(a,b,.965,offset,i,n),bronze);
      mesh(part,flatPlate(a*.96,a*.96,.103,offset,i,n),dark,0,-.49);
      pieces.push(part);
    }
    return (a,b)=>{
      const delta=b.clone().sub(a),len=delta.length()/n;
      delta.normalize();
      pieces.forEach((o,i)=>{
        o.position.copy(a).lerp(b,(i+.5)/n);
        o.scale.y=len*1.008;
        // Keep the wide face across the limb even when it points straight down.
        o.rotation.set(Math.atan2(delta.z,delta.y),0,-Math.asin(delta.x),'XZY');
      });
    };
  }
  // Three tapered fingers and a shorter, parallel thumb.
  // Broader ends keep the finger plates close together at the knuckles.
  const fingerPlate=new T.SphereGeometry(1,14,12);
  const points=fingerPlate.attributes.position;
  for(let i=0;i<points.count;i++){
    const y=points.getY(i);
    points.setY(i,Math.sign(y)*(1-(1-Math.abs(y))**2));
  }
  fingerPlate.computeVertexNormals();
  function makeHand(side){
    const hand=group(scene);
    hand.scale.set(1.08,1.22,.86);
    oval3(hand,rim,0,0,0,.145,.13,.115);
    oval3(hand,bronze,0,-.104,0,.189,.188,.096);
    oval3(hand,worn,0,-.13,-.055,.149,.113,.048);
    const digits=[];
    for(let i=0;i<4;i++){
      const thumb=i===3;
      const base=group(hand,side*(thumb ? .193 : (i-1)*.098),
        thumb ? -.079 : -.23+.006*(i-1)**2,thumb ? .014 : 0);
      const links=thumb ? [.149,.126] : [.45,.32,.23].map(t=>t*[.43,.466,.456][i]);
      let joint=base;
      const pivots=[];
      links.forEach((len,j)=>{
        const r=(thumb ? .047 : .049)-j*.0025;
        pivots.push(joint);
        oval3(joint,dark,0,0,0,r,r*.94,r);
        mesh(joint,fingerPlate,j===0 ? bronze : worn,0,-len*.50,0).scale.set(r*.99,len*.51,r*.91);
        oval3(joint,rim,0,-len*.87,0,r*.82,.013,r*.82);
        joint=group(joint,0,-len,0);
      });
      digits.push({pivots,tip:joint});
    }
    return {hand,digits};
  }
  // A loose blossom faces out of the palm.
  const flower=group(scene), petals=finish(0xfff6e5);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    oval3(flower,petals,.021*sin(a),.021*cos(a),0,.014,.021,.008).rotation.z=-a;
  }
  oval3(flower,finish(0xffac36),0,0,.008,.012,.012,.008);
  const stride=1.13, count=11, period=.89, start=-(count-1)*stride;
  const offerStart=.55+count*period+.23;
  const legs=[-1,1].map(side=>{
    const foot=group(scene);
    oval3(foot,dark,0,-.073,.06,.245,.067,.35);
    oval3(foot,bronze,0,.013,.05,.23,.143,.33);
    const shoulder=group(body,side*.87,1.69);
    oval3(shoulder,rim,0,0,0,.186,.196,.205);
    const {hand,digits}=makeHand(side);
    return {side,foot,hand,digits,shoulder,thigh:segments(scene,3,.244,.221),
      shin:segments(scene,4,.222,.159),armUpper:segments(scene,6,.204,.185),armLower:segments(scene,6,.185,.13),
      p:new V(side*.318,.14,start),v:new V(),contact:true};
  });

  const offeringHand=legs[0].hand;
  offeringHand.add(flower);
  const middle=legs[0].digits[1], index=legs[0].digits[2];
  const indexPoint=new V(), middlePoint=new V();
  function fingerContact({pivots},point){
    point.set(0,0,.045);
    for(let j=pivots.length-1;j>=0;j--){
      point.applyQuaternion(pivots[j].quaternion).add(pivots[j].position);
    }
    return point;
  }
  function placeFlower(){
    // Follow the midpoint and average bend of both fingers in palm coordinates.
    flower.position.copy(fingerContact(index,indexPoint)).lerp(fingerContact(middle,middlePoint),.5);
    flower.rotation.x=0;
    for(let j=0;j<index.pivots.length;j++)
      flower.rotation.x+=(index.pivots[j].rotation.x+middle.pivots[j].rotation.x)*.5;
  }

  // Reduced-order biped. Ballistic swing feet with horizontal motor control,
  // inelastic ground contact, and a spring-supported pelvis. SI units.
  const dt=1/120, gravity=9.81, mass=680, footMass=43, flight=.59;
  const pelvis=new V(0,2.34,start), velocity=new V();
  let time=0, step=-1, swing=0, swingSpeed=0;
  let trackZ=start, trackSpeed=0;
  function simulate(){
    time+=dt;
    const beat=Math.max(0,(time-.55)/period);
    const index=Math.floor(beat), phase=beat-index;
    const moving=legs[index%2];
    if(time>=.55 && index<count && index!==step) {
      step=index;
      moving.contact=false;
      moving.v.y=gravity*(flight+dt)/2;
      moving.from=moving.p.z;
      moving.to=start+Math.min(index+1,count-1)*stride;
    }
    for(const leg of legs){
      if(leg.contact) continue;
      const {p,v}=leg;
      const u=Math.min(1,phase*period/(flight-.02));
      const target=mix(leg.from,leg.to,ease(u));
      v.z=(target-p.z)/dt;
      v.y-=gravity*dt;
      p.addScaledVector(v,dt);
      const floor=ground(p.x,p.z)+.14;
      if(p.y<=floor && v.y<0){
        const impulse=-v.y*footMass;
        p.y=floor;
        leg.contact=true;
        v.set(0,0,0);
        velocity.y-=impulse/mass;
      }
    }
    // Transfer weight during double support. The stance leg supplies the
    // vertical reaction, limited to compression, and horizontal traction.
    const support=legs.filter(l=>l.contact);
    const lateral=index<count ? -moving.side*.255*ease(time/.55)*cos(PI*ease((phase-.55)/.45)) : 0;
    const ahead=start+stride*Math.max(0,Math.min(count-1,beat-.06));
    // Critically damp the camera target on the same clock as the walk.
    // This follows forward progress without reacting to landing impulses.
    trackSpeed+=(100*(ahead-trackZ)-20*trackSpeed)*dt;
    trackZ+=trackSpeed*dt;
    const rest=2.305+(support.length===1 ? .057 : 0);
    let normal=0;
    for(const l of support){
      const compression=rest+ground(l.p.x,l.p.z)-pelvis.y;
      normal+=Math.max(0,mass*(gravity+155*compression-13*velocity.y)/support.length);
    }
    const traction=new V(65*(lateral-pelvis.x)-13*velocity.x,0,
      85*(ahead-pelvis.z)-17*velocity.z).clampLength(0,.9*normal/mass);
    traction.y=normal/mass-gravity;
    velocity.addScaledVector(traction,dt);
    pelvis.addScaledVector(velocity,dt);

    const split=legs[0].p.z-legs[1].p.z;
    swingSpeed+=(30*(split*.57-swing)-7*swingSpeed)*dt;
    swing+=swingSpeed*dt;
  }
  function pose(){
    const reach=ease((time-offerStart)/2.1);
    body.position.copy(pelvis);
    body.rotation.set(.034+reach*.098,-swing*.14,-pelvis.x*.13);
    face.rotation.set(.04+.15*reach,-.14+.1*swing,.055+reach*.075+.018*sin(time*1.6));
    body.updateMatrixWorld();
    for(const l of legs){
      const {p,side}=l;
      l.foot.position.copy(p);
      const hip=body.localToWorld(new V(side*.25,0,0));
      const axis=p.clone().sub(hip);
      const length=axis.length();
      axis.normalize();
      const bend=new V(0,0,1).addScaledVector(axis,-axis.z).normalize();
      const knee=hip.clone().lerp(p,.5).addScaledVector(bend,Math.sqrt(Math.max(0,1.21**2-length**2/4)));
      l.thigh(hip,knee);
      l.shin(knee,p);
      const offer=side<0?reach:0;
      const shoulder=l.shoulder.getWorldPosition(new V());
      const direction=new V(side*(.09+.06*offer),-1,side*swing*.37+.52*offer);
      const elbow=shoulder.clone().addScaledVector(direction.normalize(),1.45);
      const hand=elbow.clone().addScaledVector(new V(side*(.022-(portrait ? .65 : .49)*offer),-1+(portrait ? 1.39 : 1.17)*offer,
        side*swing*.33+.11+.89*offer).normalize(),1.53);
      l.armUpper(shoulder,elbow);
      l.armLower(elbow,hand);
      l.hand.position.copy(hand);
      // Angle the wrist inward, with the fingers descending toward the viewer.
      const open=side<0 ? ease((time-offerStart-.55)/1.54) : 0;
      l.hand.rotation.set(-.12-.53*offer,-side*.15*(1-offer),
        mix(.04*side,.43,offer),'ZXY');
      l.digits.forEach(({pivots},i)=>{
        const thumb=i===3;
        const curl=.18+.02*i+.04*side*swing;
        pivots.forEach((pivot,j)=>{
          const angle=mix(curl*(j===0 ? .48 : 1),.025,open);
          pivot.rotation.x=-angle;
          pivot.rotation.z=side*(thumb ? (j===0 ? .012 : -.02) :
            (j===0 ? (i-1)*(-.006-.012*open) : 0));
        });
      });
    }
    placeFlower();
  }
  // Paint the sky and 3D foreground together so the paper grain and
  // capillary edges continue across the horizon. No time-dependent noise.
  const target=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace});
  const washScene=new T.Scene(), washCamera=new T.OrthographicCamera(-1,1,1,-1,0,2);
  // The garden and the terrain share one world-space projection.
  const sky=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:garden}));
  sky.castShadow=false;
  sky.visible=false;
  const paper=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{imageInk:{value:target.texture},pixel:{value:new T.Vector2()}},
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D imageInk;
      uniform vec2 pixel;
      varying vec2 coord;
      float grain(vec2 p){
        vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float pool(vec2 p){
        vec2 cell=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grain(cell),grain(cell+vec2(1,0)),f.x),
                   mix(grain(cell+vec2(0,1)),grain(cell+vec2(1)),f.x),f.y);
      }
      float valueOf(vec3 c){return dot(c,vec3(.25,.64,.11));}
      void main(){
        vec2 p=coord/pixel;
        vec2 slant=vec2(p.x-.48*p.y,p.y+.48*p.x);
        float fibre=grain(floor(gl_FragCoord.xy))-.5;
        float streak=pool(slant/vec2(3.,21.))-.5;
        float tide=pool(slant/vec2(16.,46.))-.5;
        vec2 q=coord+pixel*vec2(streak+.38*fibre,tide-.48*fibre)*1.35;
        vec2 x=vec2(1.12*pixel.x,0.),y=vec2(0.,1.12*pixel.y);
        vec3 c=texture2D(imageInk,q).rgb;
        vec3 a=texture2D(imageInk,q+x).rgb,b=texture2D(imageInk,q-x).rgb;
        vec3 d=texture2D(imageInk,q+y).rgb,e=texture2D(imageInk,q-y).rgb;
        vec3 avg=(a+b+d+e)*.25;
        float line=smoothstep(.045,.29,valueOf(avg)-valueOf(c));
        vec3 paint=mix(c,avg,.34-.28*line);
        vec2 drag=pixel*vec2(1.55,3.25);
        vec3 wet=.5*(texture2D(imageInk,q+drag).rgb+texture2D(imageInk,q-drag).rgb);
        paint=mix(paint,wet,.21*(1.-smoothstep(.035,.23,abs(valueOf(wet-c)))));
        // Preserve deep eye sockets and warm the highlights on the moss.
        float l=valueOf(paint);
        float blue=max(0.,paint.b-paint.r);
        paint=mix(paint,vec3(l),.14);
        paint+=blue*vec3(.10,.08,-.17);
        paint+=vec3(.016,.042,.039)*smoothstep(.01,.22,l)*(1.-l);
        paint*=1.+.12*tide+.085*streak;
        paint=mix(paint,vec3(.009,.013,.018),line*(.27+.24*streak));
        paint+=vec3(.004,.005,.007)+(.012+.045*l)*fibre;
        gl_FragColor=vec4(max(paint,vec3(0.)),1.);
        #include <colorspace_fragment>
      }`
  });
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),paper);
  sheet.frustumCulled=false;
  washScene.add(sheet);
  // The tripod stays fixed. Track the head along the walking centerline,
  // filtering out the lateral sway and vertical displacement of each step.
  const eyeHeight=1.7;
  function headPitch(z,lean){
    const y=2.305+face.position.y*cos(lean)-face.position.z*sin(lean);
    const depth=z+face.position.y*sin(lean)+face.position.z*cos(lean);
    return Math.atan2(y-eyeHeight,camera.position.z-depth);
  }
  function draw(){
    pose();
    camera.rotation.x=headPitch(trackZ,body.rotation.x);
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(washScene,washCamera);
  }
  let accumulator=0;
  function animate(now){
    if(still.matches){
      while(time<offerStart+2.6) simulate();
    } else {
      accumulator+=Math.min(.1,(now-(last??now))/1000);
      while(accumulator>=dt){simulate(); accumulator-=dt;}
      frame=requestAnimationFrame(animate);
    }
    last=now;
    draw();
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    portrait=w<=h;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    const distance=portrait ? Math.max(6.4,2.95*h/w) : 5.55;
    const headX=portrait ? .55 : .65, headY=portrait ? .32 : .22;
    camera.fov=portrait ? 31 : 30;
    camera.position.set(0,eyeHeight,distance);
    camera.setViewOffset(w,h,(.5-headX)*w,(.5-headY)*h,w,h);
    target.setSize(canvas.width,canvas.height);
    paper.uniforms.pixel.value.set(1/w,1/h);

    // Fit the backdrop once to the full tilt range. Map the ground along
    // the same sight lines so it meets the sky without sliding as we tilt.
    const span=distance+30;
    const focal=.5/Math.tan(camera.fov*PI/360);
    const endPitch=headPitch(0,.132);
    const upperRay=endPitch+Math.atan(headY/focal);
    const top=eyeHeight+span*Math.tan(upperRay);
    const bottom=eyeHeight+span*Math.tan(headPitch(start,.034)-Math.atan((1-headY)/focal));
    const width=span*camera.aspect/(focal*cos(endPitch)-headY*sin(endPitch));
    const height=Math.max(top/.63,(eyeHeight-bottom)/.37,width*9/16)*1.015;
    const fullWidth=height*16/9;
    const left=-headX*width-(fullWidth-width)*(portrait ? .38 : .5);
    sky.scale.set(fullWidth,height,1);
    sky.position.set(left+fullWidth*.5,height*.13,-30);
    const uv=terrain.attributes.uv;
    for(let i=0;i<vertices.count;i++){
      const scale=span/Math.max(.1,distance-vertices.getZ(i));
      uv.setXY(i,(vertices.getX(i)*scale-left)/fullWidth,
        .37+(eyeHeight+(vertices.getY(i)-eyeHeight)*scale)/height);
    }
    uv.needsUpdate=true;
    cancelAnimationFrame(frame);
    last=undefined;
    animate(performance.now());
  }
  window.addEventListener('resize',resize,options);
  still.addEventListener('change',resize,options);
  stage.hidden=false;
  root.classList.add('garden-open');
  resize();
})();
