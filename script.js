document.documentElement.classList.add("js");
let THREE;

const canvas = document.querySelector("#hero-canvas");
const heroVisual = document.querySelector(".hero-visual");
let renderer, scene, camera, setup, animationId;
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function roundedBox(w, h, d, r, material) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
}

function makeScreenTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 640;
  const ctx = c.getContext("2d");
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, "#101d31"); bg.addColorStop(1, "#17263a");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 640);

  ctx.fillStyle = "#202f43"; ctx.fillRect(0, 0, 1024, 44);
  ["#ff6b66","#f6c65b","#65c987"].forEach((col,i)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(24+i*23,22,6,0,Math.PI*2);ctx.fill();});
  ctx.fillStyle = "#91a5bd"; ctx.font = "16px Arial"; ctx.fillText("bivekstha.com.np  /  workspace", 100, 28);
  ctx.fillStyle = "#142237"; ctx.fillRect(0, 44, 190, 596);
  const files = ["⌄  PORTFOLIO","   index.html","   style.css","   script.js","⌄  PROJECTS","   bagsbymeer","   mwor-f1","   cpp-oop"];
  files.forEach((f,i)=>{ctx.fillStyle=i===0||i===4?"#a8bad0":"#758ba6";ctx.font="17px Arial";ctx.fillText(f,22,91+i*38);});
  ctx.fillStyle = "#26384f"; ctx.fillRect(190,44,834,42);
  ctx.fillStyle = "#b9c9dc"; ctx.font = "16px Arial"; ctx.fillText("✦  bivek.config.js", 220, 72);
  const code = [
    ["01","const"," ", "bivek", " = {", "#d9a7ff"],
    ["02","  degree",": ","'BCA (Hons) Data Science @ CU'","#a7d7c6"],
    ["03","  stack",": ","['Python', 'C++', 'SQL', 'JS']","#a7d7c6"],
    ["04","  live",": ","'BagsByMeer & bivekstha.com.np'","#a7d7c6"],
    ["05","};","","","#d9a7ff"],
    ["","","","",""],
    ["07","function"," ","buildWithPurpose() {","#d9a7ff"],
    ["08","  return"," ","ideas.map(shipToCloudflare);","#83c9ff"],
    ["09","}","","","#d9a7ff"],
    ["","","","",""],
    ["11","// clean code, data & organic UI","","","#7189a6"]
  ];
  let y=145;
  code.forEach(row=>{
    ctx.fillStyle="#60758e";ctx.font="15px monospace";ctx.fillText(row[0],218,y);
    ctx.fillStyle=row[5]||"#dce7f4";ctx.font="20px monospace";
    ctx.fillText(row.slice(1,5).join(""),270,y); y+=42;
  });
  ctx.fillStyle="#1c3048";ctx.fillRect(770,112,224,450);
  ctx.fillStyle="#a9bdd3";ctx.font="15px Arial";ctx.fillText("LIVE OVERVIEW",790,145);
  ctx.fillStyle="#5c7898";ctx.font="13px Arial";ctx.fillText("COMMIT & LAB ACTIVITY",790,178);
  const heights=[70,110,88,145,118,174,135,198];
  heights.forEach((h,i)=>{ctx.fillStyle=i===7?"#81c9bd":"#42658b";ctx.fillRect(792+i*22,430-h,12,h);});
  ctx.strokeStyle="#5d83a8";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(790,442);ctx.lineTo(972,442);ctx.stroke();
  ctx.fillStyle="#a9bdd3";ctx.font="14px Arial";ctx.fillText("Projects",790,490);ctx.fillText("05+",942,490);
  ctx.fillText("SQL / OOP",790,523);ctx.fillText("100%",930,523);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function initThree() {
  if (!canvas || !window.WebGLRenderingContext) return;
  try {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 2.1, 10.8);
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(heroVisual.clientWidth, heroVisual.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene.add(new THREE.HemisphereLight(0xbfd7ff, 0x151c29, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 3.4);
    key.position.set(-4, 7, 6); key.castShadow = true; scene.add(key);
    const blue = new THREE.PointLight(0x4f9cff, 42, 13);
    blue.position.set(4, 2.8, -2); scene.add(blue);
    const warm = new THREE.PointLight(0xffb77a, 18, 10);
    warm.position.set(-4, 1, 2); scene.add(warm);

    setup = new THREE.Group();
    scene.add(setup);

    const darkMetal = new THREE.MeshStandardMaterial({color:0x202a39,metalness:.82,roughness:.28});
    const black = new THREE.MeshStandardMaterial({color:0x090e17,metalness:.42,roughness:.3});
    const edge = new THREE.MeshStandardMaterial({color:0x53657b,metalness:.85,roughness:.22});
    const deskMat = new THREE.MeshStandardMaterial({color:0x292d35,metalness:.18,roughness:.72});
    const glowMat = new THREE.MeshBasicMaterial({color:0x5eafff});
    const screenMat = new THREE.MeshBasicMaterial({map:makeScreenTexture()});

    const desk = roundedBox(8.4,.22,4.2,.1,deskMat); desk.position.set(0,-1.75,-.15); desk.receiveShadow=true; setup.add(desk);
    [-3.45,3.45].forEach(x=>{const leg=roundedBox(.16,1.25,.16,.04,edge);leg.position.set(x,-2.42,-.15);setup.add(leg);});

    const monitor = roundedBox(4.85,2.85,.2,.08,black);
    monitor.position.set(-.55,.42,-.55); monitor.castShadow=true; setup.add(monitor);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.58,2.58),screenMat);
    screen.position.set(-.55,.45,-.435); setup.add(screen);
    const chin = roundedBox(4.82,.16,.22,.02,darkMetal); chin.position.set(-.55,-1.02,-.54); setup.add(chin);
    const logo = new THREE.Mesh(new THREE.CircleGeometry(.035,24),new THREE.MeshBasicMaterial({color:0x91a6bf}));
    logo.position.set(-.55,-1.02,-.415); setup.add(logo);

    const neck=roundedBox(.24,.72,.22,.04,edge);neck.position.set(-.55,-1.42,-.55);setup.add(neck);
    const base=roundedBox(1.35,.1,.72,.08,darkMetal);base.position.set(-.55,-1.64,-.42);setup.add(base);

    const tower=roundedBox(1.35,3.15,1.65,.08,black);tower.position.set(3.15,-.05,-.05);tower.castShadow=true;setup.add(tower);
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.12,2.78),new THREE.MeshPhysicalMaterial({color:0x14253a,metalness:.35,roughness:.16,transparent:true,opacity:.82,clearcoat:1}));
    glass.position.set(3.15,.02,.79);setup.add(glass);
    [0.72,0,-.72].forEach((y,i)=>{
      const fan=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,10,64),new THREE.MeshBasicMaterial({color:[0x67b8ff,0x9c85ff,0x66e0cf][i]}));
      fan.position.set(3.15,y,.83);setup.add(fan);
      const hub=new THREE.Mesh(new THREE.CircleGeometry(.12,32),new THREE.MeshBasicMaterial({color:0x293e5a}));
      hub.position.set(3.15,y,.84);setup.add(hub);
    });
    const towerStrip=roundedBox(.025,2.65,.02,.01,glowMat);towerStrip.position.set(3.78,.02,.86);setup.add(towerStrip);

    // Compact 60% mechanical keyboard (inspired by Redragon K530 Pro)
    const keyboardBase=roundedBox(2.95,.13,1.08,.08,black);keyboardBase.position.set(-.55,-1.58,1.05);setup.add(keyboardBase);
    const keyMat=new THREE.MeshStandardMaterial({color:0x71839a,metalness:.25,roughness:.42});
    for(let row=0;row<4;row++){
      for(let col=0;col<12;col++){
        const key=roundedBox(.18,.075,.17,.025,keyMat);
        key.position.set(-1.82+col*.23,-1.48, .68+row*.22);
        setup.add(key);
      }
    }
    const space=roundedBox(.98,.075,.16,.025,edge);space.position.set(-.55,-1.48,1.55);setup.add(space);

    const mouse=new THREE.Mesh(new THREE.SphereGeometry(.29,32,24),new THREE.MeshStandardMaterial({color:0x202a38,metalness:.3,roughness:.28}));
    mouse.scale.set(.82,.42,1.2);mouse.position.set(1.75,-1.48,1.05);setup.add(mouse);
    const mouseLine=new THREE.Mesh(new THREE.TorusGeometry(.12,.012,8,40),glowMat);
    mouseLine.position.set(1.75,-1.31,1.02);mouseLine.rotation.x=Math.PI/2;setup.add(mouseLine);

    const lampStem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.95,16),edge);lampStem.position.set(-3.25,-1.18,-.25);setup.add(lampStem);
    const lampArm=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.8,16),edge);lampArm.position.set(-3.05,-.68,-.25);lampArm.rotation.z=-.7;setup.add(lampArm);
    const lampHead=new THREE.Mesh(new THREE.ConeGeometry(.34,.48,32,1,true),new THREE.MeshStandardMaterial({color:0x9fb2c8,metalness:.65,roughness:.3,side:THREE.DoubleSide}));
    lampHead.position.set(-2.78,-.43,-.25);lampHead.rotation.z=-Math.PI/2.7;setup.add(lampHead);
    const lampLight=new THREE.PointLight(0xffd6a1,13,4);lampLight.position.set(-2.7,-.2,.2);setup.add(lampLight);

    const count=260, positions=new Float32Array(count*3);
    for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*11;positions[i*3+1]=(Math.random()-.5)*6;positions[i*3+2]=(Math.random()-.5)*5-1;}
    const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute("position",new THREE.BufferAttribute(positions,3));
    const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x9fcaff,size:.018,transparent:true,opacity:.55}));
    scene.add(dust);

    heroVisual.addEventListener("pointermove",e=>{
      const r=heroVisual.getBoundingClientRect();
      pointer.tx=((e.clientX-r.left)/r.width-.5)*.55;
      pointer.ty=((e.clientY-r.top)/r.height-.5)*.35;
    });
    heroVisual.addEventListener("pointerleave",()=>{pointer.tx=0;pointer.ty=0;});

    const clock=new THREE.Clock();
    const render=()=>{
      animationId=requestAnimationFrame(render);
      if(document.hidden||heroVisual.getBoundingClientRect().bottom<0)return;
      const t=clock.getElapsedTime();
      pointer.x+=(pointer.tx-pointer.x)*.035; pointer.y+=(pointer.ty-pointer.y)*.035;
      setup.rotation.y=(reduceMotion?0:Math.sin(t*.22)*.035)+pointer.x;
      setup.rotation.x=pointer.y*.35;
      setup.position.y=reduceMotion?0:Math.sin(t*.65)*.035;
      dust.rotation.y=reduceMotion?0:t*.012;
      renderer.render(scene,camera);
    };
    render();

    const resize=()=>{
      const w=heroVisual.clientWidth,h=heroVisual.clientHeight;
      camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
    };
    new ResizeObserver(resize).observe(heroVisual);
  } catch(error) {
    console.warn("3D workspace could not start.",error);
    canvas.style.display="none";
  }
}

// Scroll progress, sticky nav shadow & ambient cursor glow
const progress=document.querySelector("#progress");
const cursorGlow=document.querySelector("#cursorGlow");
const navWrap=document.querySelector("#navWrap");
window.addEventListener("scroll",()=>{
  const max=document.documentElement.scrollHeight-window.innerHeight;
  if(progress) progress.style.width=`${max>0?window.scrollY/max*100:0}%`;
  if(navWrap) navWrap.classList.toggle("scrolled",window.scrollY>24);
},{passive:true});

window.addEventListener("pointermove",e=>{
  if(cursorGlow && !reduceMotion){
    cursorGlow.style.left=`${e.clientX}px`;
    cursorGlow.style.top=`${e.clientY}px`;
  }
},{passive:true});

// Smooth Typing Effect in Hero Tagline
const typingRole=document.querySelector("#typingRole");
if(typingRole&&!reduceMotion){
  const roles=["Web Developer","Data Science Student","Creative Builder","3D & UI Enthusiast"];
  let rIdx=0,cIdx=roles[0].length,deleting=true;
  const runTyping=()=>{
    const word=roles[rIdx];
    if(deleting){
      cIdx--;
      typingRole.textContent=word.slice(0,cIdx);
      if(cIdx<=0){deleting=false;rIdx=(rIdx+1)%roles.length;setTimeout(runTyping,320);return;}
      setTimeout(runTyping,42);
    }else{
      cIdx++;
      typingRole.textContent=word.slice(0,cIdx);
      if(cIdx>=word.length){deleting=true;setTimeout(runTyping,1900);return;}
      setTimeout(runTyping,78);
    }
  };
  setTimeout(runTyping,1800);
}

// Live Dual Clock in Hero (Nepali Time first, then Indian Time)
const liveClock=document.querySelector("#liveClock");
function updateClock(){
  if(!liveClock) return;
  const now=new Date();
  const npt=now.toLocaleTimeString([],{timeZone:"Asia/Kathmandu",hour:"2-digit",minute:"2-digit"});
  const ist=now.toLocaleTimeString([],{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"});
  liveClock.textContent=`NPT ${npt} · IST ${ist}`;
}
updateClock();
setInterval(updateClock,30000);

// Theme Toggle (Light / Dark)
const themeToggle=document.querySelector("#themeToggle");
if(themeToggle){
  themeToggle.addEventListener("click",()=>{
    document.body.classList.toggle("dark-theme");
    localStorage.setItem("bs-theme",document.body.classList.contains("dark-theme")?"dark":"light");
  });
  if(localStorage.getItem("bs-theme")==="dark") document.body.classList.add("dark-theme");
}

// GSAP Animations
if(window.gsap&&window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  gsap.to(".hero-copy > *",{opacity:1,y:0,duration:.85,stagger:.1,ease:"power3.out",delay:.1});
  gsap.utils.toArray(".reveal").forEach(el=>{
    gsap.to(el,{opacity:1,y:0,duration:.8,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%",once:true}});
  });
  gsap.to(".skill-orb",{rotate:5,duration:5,repeat:-1,yoyo:true,ease:"sine.inOut"});
}else{
  document.querySelectorAll(".reveal").forEach(el=>{el.style.opacity=1;el.style.transform="none";});
}

// Specialization active state
document.querySelectorAll(".spec-card").forEach(card=>{
  card.addEventListener("click",()=>{
    document.querySelectorAll(".spec-card").forEach(c=>c.classList.remove("active"));
    card.classList.add("active");
  });
});

// Support .webp, .jpg, .jpeg, and .png fallbacks for project screenshots
const IMG_EXTS=[".webp",".jpg",".jpeg",".png"];
function attachImageExtFallback(img){
  if(!img) return;
  img.addEventListener("error",()=>{
    const src=img.getAttribute("src")||"";
    const match=src.match(/\.(webp|jpe?g|png)$/i);
    if(!match) return;
    const base=src.slice(0,-match[0].length);
    const tried=Number(img.dataset.extTried||0);
    const nextExt=IMG_EXTS[tried];
    if(!nextExt) return;
    img.dataset.extTried=String(tried+1);
    if(nextExt.toLowerCase()===match[0].toLowerCase()){
      img.dispatchEvent(new Event("error"));
      return;
    }
    img.src=`${base}${nextExt}`;
  });
}
document.querySelectorAll(".stage-ss-preview img, .shots img, .stack img, .about-photo").forEach(attachImageExtFallback);

// Auto pop-up live website preview (or screenshot fallback) after 0.95s hover dwell
document.querySelectorAll(".project-3d-stage").forEach(stage=>{
  const preview=stage.querySelector(".stage-ss-preview");
  if(!preview) return;
  const liveUrl=stage.dataset.live;
  let hoverTimer=null;
  const mountLivePreview=()=>{
    if(!liveUrl||preview.querySelector(".stage-live-frame")) return;
    const frame=document.createElement("iframe");
    frame.className="stage-live-frame";
    frame.src=liveUrl;
    frame.loading="lazy";
    frame.title="Live website preview";
    frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-forms allow-popups");
    preview.appendChild(frame);
    const openLink=document.createElement("a");
    openLink.className="stage-live-open";
    openLink.href=liveUrl;
    openLink.target="_blank";
    openLink.rel="noopener";
    openLink.textContent="Open live site ↗";
    openLink.addEventListener("pointerdown",e=>e.stopPropagation());
    preview.appendChild(openLink);
    if(stage.dataset.audio==="true"){
      let muted=true;
      const muteBtn=document.createElement("button");
      muteBtn.type="button";
      muteBtn.className="stage-mute-btn";
      muteBtn.setAttribute("aria-label","Toggle sound");
      const syncMute=()=>{
        muteBtn.textContent=muted?"🔇 Unmute":"🔊 Mute";
        frame.allow=muted?"":"autoplay";
      };
      syncMute();
      muteBtn.addEventListener("pointerdown",e=>e.stopPropagation());
      muteBtn.addEventListener("click",e=>{
        e.stopPropagation();
        muted=!muted;
        syncMute();
        frame.src=muted?`${liveUrl}?muted=1`:liveUrl;
      });
      preview.appendChild(muteBtn);
    }
  };
  const startDwell=()=>{
    clearTimeout(hoverTimer);
    stage.classList.add("is-dwelling");
    hoverTimer=setTimeout(()=>{
      stage.classList.remove("is-dwelling");
      mountLivePreview();
      stage.classList.add("show-ss");
    },950);
  };
  const cancelDwell=()=>{
    clearTimeout(hoverTimer);
    stage.classList.remove("is-dwelling","show-ss");
  };
  stage.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")startDwell();});
  stage.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch")cancelDwell();});
  stage.addEventListener("pointerdown",e=>{
    if(e.pointerType==="touch"){
      startDwell();
    }else if(!stage.classList.contains("show-ss")){
      cancelDwell();
    }
  });
  stage.addEventListener("pointerup",e=>{
    if(e.pointerType==="touch"&&!stage.classList.contains("show-ss")){
      cancelDwell();
    }
  });
  stage.addEventListener("pointercancel",e=>{
    if(e.pointerType==="touch") cancelDwell();
  });
  document.addEventListener("pointerdown",e=>{
    if(stage.classList.contains("show-ss")&&!stage.contains(e.target)){
      cancelDwell();
    }
  });
});

// Project Category Filtering
const filterBtns=document.querySelectorAll(".filter-btn");
const projectCards=document.querySelectorAll("#projectGrid .pcard");
filterBtns.forEach(btn=>{
  btn.addEventListener("click",()=>{
    filterBtns.forEach(b=>{
      b.classList.remove("active");
      b.setAttribute("aria-selected","false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected","true");
    const cat=btn.dataset.filter;
    projectCards.forEach(card=>{
      const match=cat==="all"||card.dataset.category===cat;
      card.classList.toggle("hidden-card",!match);
    });
    if(window.ScrollTrigger) ScrollTrigger.refresh();
  });
});

// Interactive Project Card Tilt
document.querySelectorAll("[data-tilt]").forEach(card=>{
  card.addEventListener("pointermove",e=>{
    if(reduceMotion)return;
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(900px) rotateX(${-y*3}deg) rotateY(${x*3}deg)`;
  });
  card.addEventListener("pointerleave",()=>{card.style.transform="";});
});

// Modal Controller (Project Case Studies, Gallery Lightbox & Interactive CV)
const modalBackdrop=document.querySelector("#modalBackdrop");
const modalBody=document.querySelector("#modalBody");
const modalClose=document.querySelector("#modalClose");

function openModal(html){
  cleanupModal3D();
  modalBody.innerHTML=html;
  modalBackdrop.hidden=false;
  document.body.style.overflow="hidden";
}
function cleanupModal3D(){
  modalBody.querySelectorAll(".project-3d-stage").forEach(el=>window.unmountProject3D?.(el));
}
function closeModal(){
  cleanupModal3D();
  modalBackdrop.hidden=true;
  document.body.style.overflow="";
}
modalClose.addEventListener("click",closeModal);
modalBackdrop.addEventListener("click",e=>{if(e.target===modalBackdrop)closeModal();});
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modalBackdrop.hidden)closeModal();});

document.querySelectorAll(".details").forEach(b=>b.addEventListener("click",()=>{
  const card=b.closest(".pcard");
  const sceneKey=card.dataset.scene;
  const title=card.querySelector("h3")?.textContent||"";
  const year=card.dataset.year||"";
  const badge=card.querySelector(".stage-badge")?.textContent||"";
  const desc=card.querySelector(".pcard-desc")?.textContent||"";
  const tags=card.querySelector(".tag-row")?.innerHTML||"";
  const cover=card.dataset.cover||"";
  const links=[...card.querySelectorAll(".pcard-actions a")].map(a=>a.outerHTML).join("");

  openModal(`
    <div class="project-3d-stage modal-stage" data-scene="${sceneKey}" role="img" aria-label="Interactive 3D emblem for ${title}">
      <span class="stage-badge">${badge}</span>
      <span class="stage-hint">Drag to rotate 360°</span>
      <div class="stage-fallback"><strong>${title.slice(0,2).toUpperCase()}</strong><span>${title}</span></div>
    </div>
    <span class="modal-tag">${badge}${year?` · ${year}`:""}</span>
    <h3 id="modalTitle">${title}</h3>
    <p>${desc}</p>
    <div class="tag-row" style="margin-bottom:20px">${tags}</div>
    ${cover?`<div class="modal-shot-wrap" id="modalShotWrap" hidden><img src="${cover}" alt="${title} screenshot" loading="lazy" /></div>`:""}
    <div class="modal-actions">
      ${links}
      ${cover?`<button type="button" class="button button-ghost" id="toggleModalShot">View screenshot ↗</button>`:""}
    </div>
  `);

  const modalStage=modalBody.querySelector(".modal-stage");
  if(modalStage) window.mountProject3D?.(modalStage);

  const toggleBtn=modalBody.querySelector("#toggleModalShot");
  const shotWrap=modalBody.querySelector("#modalShotWrap");
  if(toggleBtn&&shotWrap){
    toggleBtn.addEventListener("click",()=>{
      shotWrap.hidden=!shotWrap.hidden;
      toggleBtn.textContent=shotWrap.hidden?"View screenshot ↗":"Hide screenshot";
    });
  }
}));
const shots=[...document.querySelectorAll(".shots img")];let cur=-1,sx=0;
function show(i){cur=(i+shots.length)%shots.length;openModal(`<img class="big" src="${shots[cur].getAttribute("src")}" alt="${shots[cur].alt}"><p><button class="button button-ghost" data-step="-1">Previous</button> <button class="button button-ghost" data-step="1">Next</button></p>`);}
shots.forEach((m,i)=>{m.onclick=()=>show(i);m.onkeydown=e=>{if(e.key==="Enter")show(i);};});
const step=d=>{if(!modalBackdrop.hidden&&modalBody.querySelector(".big"))show(cur+d);};
modalBody.addEventListener("click",e=>{if(e.target.dataset.step)step(+e.target.dataset.step);});
addEventListener("keydown",e=>{if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1);});
modalBody.addEventListener("touchstart",e=>sx=e.touches[0].clientX,{passive:true});
modalBody.addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)step(d<0?1:-1);});

// Interactive CV Modal & Print button
function showCvModal(){
  openModal(`
    <span class="modal-tag">CURRICULUM VITAE · 2026</span>
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:14px">
      <img src="assets/images/profile/cv-photo.jpg" alt="Bivek Shrestha" style="width:68px;height:82px;object-fit:cover;object-position:top center;border-radius:8px;border:1px solid var(--border);background:#fff;flex-shrink:0" />
      <div>
        <h3 id="modalTitle" style="margin:0 0 4px">Bivek Shrestha</h3>
        <p style="margin:0"><strong>BCA (Hons) Data Science Undergraduate</strong> · Chandigarh University (2025 – Present)<br>
        Email: bivekshrestha437@gmail.com · Web: bivekstha.com.np</p>
      </div>
    </div>
    <ul class="modal-list">
      <li><strong>Social Internship (June 23 – July 3, 2026):</strong> Cerebral Palsy and Neurological Disorder Welfare Society.</li>
      <li><strong>BagsByMeer E-Commerce (2026):</strong> Built and deployed a live storefront for handmade bags in Nepal (@bagsbymeer) with Cloudflare hosting.</li>
      <li><strong>C++ OOP &amp; UML Suite (2026):</strong> Engineered an object-oriented C++ mini-project featuring dynamic binding, virtual inheritance, and operator overloading with UML class diagrams.</li>
      <li><strong>Database Systems (DBMS):</strong> Hands-on SQL labs across MySQL, PostgreSQL, and SQL Server (DDL, DML, DCL, TCL, joins, views, subqueries, indexing).</li>
      <li><strong>Achievements &amp; Activities:</strong> Recognized for competitive Football, Basketball, and Folk Dance &amp; Music Festival performances.</li>
    </ul>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      <button class="button button-dark" type="button" onclick="window.print()">Print / Save as PDF <span>⎙</span></button>
      <a class="button button-ghost" href="mailto:bivekshrestha437@gmail.com">Request Full Transcript <span>↗</span></a>
    </div>
  `);
}
document.querySelector("#openResumeModal")?.addEventListener("click",showCvModal);
document.querySelector("#openResumeModalHero")?.addEventListener("click",showCvModal);
document.querySelector("#downloadCvBtn")?.addEventListener("click",()=>window.print());
document.querySelector("#printCvBtn")?.addEventListener("click",()=>window.print());

// Mobile CV "See more" dropdown toggle
const cvExpandBtn=document.querySelector("#cvExpandBtn");
const cvCollapsible=document.querySelector("#cvCollapsible");
if(cvExpandBtn&&cvCollapsible){
  cvExpandBtn.addEventListener("click",()=>{
    const open=cvCollapsible.classList.toggle("is-open");
    cvExpandBtn.setAttribute("aria-expanded",String(open));
    cvExpandBtn.innerHTML=open?`Show less <span>▴</span>`:`See more <span>▾</span>`;
  });
}

// Copy email button
const copyEmailBtn=document.querySelector("#copyEmailBtn");
if(copyEmailBtn){
  copyEmailBtn.addEventListener("click",async()=>{
    const email=copyEmailBtn.dataset.email;
    try{
      await navigator.clipboard.writeText(email);
      copyEmailBtn.textContent="Copied ✓";
      setTimeout(()=>{copyEmailBtn.textContent="Copy email";},2200);
    }catch{
      copyEmailBtn.textContent=email;
    }
  });
}

// Working AJAX Contact Form (FormSubmit.co -> direct email delivery to bivekshrestha437@gmail.com)
const contactForm=document.querySelector("#contactForm");
const formStatus=document.querySelector("#formStatus");
const formFallback=document.querySelector("#formFallback");
const formSubmitBtn=document.querySelector("#formSubmitBtn");
const RECIPIENT_EMAIL="bivekshrestha437@gmail.com";

if(contactForm){
  const DRAFT_KEY="bs-contact-draft-v1";
  const saveDraft=()=>{
    try{
      const fd=new FormData(contactForm);
      localStorage.setItem(DRAFT_KEY,JSON.stringify({
        name:String(fd.get("name")||""),
        email:String(fd.get("email")||""),
        topic:String(fd.get("topic")||"Internship Opportunity"),
        message:String(fd.get("message")||"")
      }));
    }catch{}
  };
  const restoreDraft=()=>{
    try{
      const raw=localStorage.getItem(DRAFT_KEY);
      if(!raw) return;
      const d=JSON.parse(raw);
      if(d.name) contactForm.elements.name.value=d.name;
      if(d.email) contactForm.elements.email.value=d.email;
      if(d.topic) contactForm.elements.topic.value=d.topic;
      if(d.message) contactForm.elements.message.value=d.message;
    }catch{}
  };
  const clearDraft=()=>{try{localStorage.removeItem(DRAFT_KEY);}catch{}};
  restoreDraft();
  contactForm.addEventListener("input",saveDraft);
  contactForm.addEventListener("change",saveDraft);

  const setStatus=(msg,state)=>{
    formStatus.textContent=msg;
    formStatus.className=`form-status${state?` is-${state}`:""}`;
  };
  const setLoading=loading=>{
    if(!formSubmitBtn) return;
    formSubmitBtn.disabled=loading;
    formSubmitBtn.innerHTML=loading
      ? `<span class="btn-spinner" aria-hidden="true"></span><span class="btn-label">Sending…</span>`
      : `<span class="btn-label">Send message</span><span class="btn-arrow" aria-hidden="true">↗</span>`;
  };
  const showFallback=({name,email,topic,message})=>{
    if(!formFallback) return;
    const subject=encodeURIComponent(`[Portfolio] ${topic} from ${name}`);
    const bodyText=`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`;
    const mailtoHref=`mailto:${RECIPIENT_EMAIL}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
    const gmailHref=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(RECIPIENT_EMAIL)}&su=${subject}&body=${encodeURIComponent(bodyText)}`;
    formFallback.innerHTML=`<a href="${gmailHref}" target="_blank" rel="noopener">Open in Gmail ↗</a><a href="${mailtoHref}">Open mail app ↗</a><button type="button" id="copyDraftBtn">Copy message</button>`;
    formFallback.hidden=false;
    formFallback.querySelector("#copyDraftBtn")?.addEventListener("click",async e=>{
      try{
        await navigator.clipboard.writeText(bodyText);
        e.currentTarget.textContent="Copied ✓";
      }catch{
        e.currentTarget.textContent="Select & copy above";
      }
    });
  };

  contactForm.addEventListener("submit",async e=>{
    e.preventDefault();
    if(formFallback) formFallback.hidden=true;

    const data=new FormData(contactForm);
    // Honeypot spam check
    if(data.get("botcheck")) return;

    const name=String(data.get("name")||"").trim();
    const email=String(data.get("email")||"").trim();
    const topic=String(data.get("topic")||"General Hello").trim();
    const message=String(data.get("message")||"").trim();
    const accessKey=String(data.get("access_key")||"").trim();

    if(!name||!email||!message){
      setStatus("Please fill in your name, email address, and message.","error");
      return;
    }

    if(!accessKey||accessKey==="YOUR_WEB3FORMS_ACCESS_KEY"){
      setStatus("Add your Web3Forms access key in index.html (#web3formsKey) to enable direct sending. You can use a quick fallback below:","error");
      showFallback({name,email,topic,message});
      return;
    }

    setLoading(true);
    setStatus("Sending message via Web3Forms…","sending");

    try{
      const res=await fetch("https://api.web3forms.com/submit",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Accept":"application/json"
        },
        body:JSON.stringify({
          access_key:accessKey,
          name,
          email,
          topic,
          message,
          from_name:"Bivek Portfolio",
          subject:`[Portfolio] ${topic} from ${name}`
        })
      });

      const result=await res.json().catch(()=>({}));

      if(res.ok&&result.success===true){
        setStatus("Message sent successfully! Thanks for reaching out—Bivek will reply soon.","success");
        clearDraft();
        contactForm.reset();
      }else{
        setStatus(result.message||"Error sending message. Please try again or use Gmail/mail app below.","error");
        showFallback({name,email,topic,message});
      }
    }catch{
      setStatus("Network error—could not reach Web3Forms. Use Gmail or your mail app below instead:","error");
      showFallback({name,email,topic,message});
    }finally{
      setLoading(false);
    }
  });
}

// Desktop nav sliding active pill & scroll-spy
const navLinks=document.querySelector("#navLinks");
const navIndicator=document.querySelector("#navIndicator");
const desktopLinks=[...document.querySelectorAll(".nav-links a[data-section]")];
const mobileMenu=document.querySelector("#mobileMenu");
const mobileLinks=[...document.querySelectorAll("#mobileMenu a[href^='#']")];
const menuToggle=document.querySelector("#menuToggle");

function moveIndicator(link){
  if(!navIndicator||!navLinks||!link||window.innerWidth<=980){
    if(navIndicator) navIndicator.style.opacity="0";
    return;
  }
  const lr=link.getBoundingClientRect();
  const pr=navLinks.getBoundingClientRect();
  navIndicator.style.width=`${lr.width}px`;
  navIndicator.style.transform=`translateX(${lr.left-pr.left}px)`;
  navIndicator.style.opacity="1";
}

function setActiveSection(id){
  desktopLinks.forEach(a=>{
    const active=a.dataset.section===id;
    a.classList.toggle("active",active);
    if(active) moveIndicator(a);
  });
  mobileLinks.forEach(a=>{
    a.classList.toggle("active",a.getAttribute("href")===`#${id}`);
  });
}

if(desktopLinks.length){
  const sectionIds=desktopLinks.map(a=>a.dataset.section);
  const sections=sectionIds.map(id=>document.getElementById(id)).filter(Boolean);
  const spy=new IntersectionObserver(entries=>{
    const visible=entries
      .filter(e=>e.isIntersecting)
      .sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
    if(visible[0]) setActiveSection(visible[0].target.id);
  },{rootMargin:"-28% 0px -55% 0px",threshold:[0,.15,.4,.7]});
  sections.forEach(s=>spy.observe(s));

  desktopLinks.forEach(a=>{
    a.addEventListener("mouseenter",()=>moveIndicator(a));
    a.addEventListener("click",()=>setActiveSection(a.dataset.section));
  });
  navLinks?.addEventListener("mouseleave",()=>{
    const current=navLinks.querySelector("a.active");
    if(current) moveIndicator(current);
    else if(navIndicator) navIndicator.style.opacity="0";
  });
  window.addEventListener("resize",()=>{
    const current=navLinks?.querySelector("a.active");
    if(current) moveIndicator(current);
  });
}

// Animated mobile drawer menu
function setMobileOpen(open){
  if(!mobileMenu||!menuToggle) return;
  mobileMenu.hidden=!open;
  menuToggle.classList.toggle("open",open);
  menuToggle.setAttribute("aria-expanded",String(open));
}
menuToggle?.addEventListener("click",e=>{
  e.stopPropagation();
  setMobileOpen(mobileMenu.hidden);
});
mobileLinks.forEach(link=>link.addEventListener("click",()=>setMobileOpen(false)));
document.addEventListener("click",e=>{
  if(mobileMenu&&!mobileMenu.hidden&&!e.target.closest("#navWrap")) setMobileOpen(false);
});
window.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&mobileMenu&&!mobileMenu.hidden) setMobileOpen(false);
});
window.addEventListener("resize",()=>{
  if(window.innerWidth>980) setMobileOpen(false);
});
window.addEventListener("beforeunload",()=>cancelAnimationFrame(animationId));
