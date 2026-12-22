const svg = document.getElementById("drawingSvg");
const canvas = document.getElementById("drawCanvas");
const portraitImage = document.getElementById("portraitImage");
const ctx = canvas.getContext("2d");
const paper = document.getElementById("paper");
const titleEl = document.getElementById("currentTitle");
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");
const progressPercent = document.getElementById("progressPercent");
const manualControls = document.getElementById("manualControls");
const modeHint = document.getElementById("modeHint");

const drawings = {
  dog: {title:"Happy Dog", paths:[
    "M220 255 C190 225 195 155 245 130 C280 112 330 120 355 150 C385 180 380 235 350 260 C320 290 250 290 220 255",
    "M225 160 C185 125 165 160 185 215 C195 242 215 240 228 220",
    "M350 155 C390 120 415 155 395 210 C385 235 365 235 352 215",
    "M240 205 Q260 190 275 207 M320 207 Q335 190 350 205",
    "M285 230 Q300 215 315 230 Q300 248 285 230",
    "M300 246 Q295 265 280 263 M300 246 Q310 265 325 260",
    "M245 275 Q230 310 245 330 M345 275 Q360 310 345 330",
    "M255 330 Q240 342 225 334 M335 330 Q350 342 365 334",
    "M220 185 Q210 195 218 205 M380 185 Q390 195 382 205"
  ]},
  flower: {title:"Sunny Flower", paths:[
    "M300 220 C255 205 245 160 275 145 C300 132 315 165 300 220",
    "M300 220 C270 180 285 135 315 135 C345 138 340 180 300 220",
    "M300 220 C315 175 355 160 370 185 C385 212 345 230 300 220",
    "M300 220 C345 225 365 260 340 280 C315 298 295 260 300 220",
    "M300 220 C300 265 270 295 245 275 C220 255 255 220 300 220",
    "M300 220 C260 240 225 220 235 190 C245 160 280 180 300 220",
    "M300 220 C280 185 290 160 310 160 C335 165 330 195 300 220",
    "M300 220 L300 365",
    "M300 300 Q245 270 225 310 Q255 345 300 320",
    "M300 330 Q345 285 375 310 Q360 350 300 350",
    "M285 365 Q300 355 315 365"
  ]},
  house: {title:"Little House", paths:[
    "M175 225 L300 120 L425 225",
    "M205 210 L205 350 L395 350 L395 210",
    "M270 350 L270 270 Q300 245 330 270 L330 350",
    "M235 245 L270 245 L270 280 L235 280 Z",
    "M335 245 L370 245 L370 280 L335 280 Z",
    "M250 245 L250 280 M235 262 L270 262 M352 245 L352 280 M335 262 L370 262",
    "M350 160 L350 105 L380 105 L380 185",
    "M175 350 L425 350",
    "M185 365 Q300 375 415 365"
  ]}
};
const portraitDrawing = {title:"Virat Kohli", image:true};
let current="dog", mode="auto", animations=[], raf=null, startedAt=0, elapsed=0, totalDuration=9000, isDrawing=false, lastPoint=null, strokes=[], activeStroke=null;

function clearAnimation(){if(raf) cancelAnimationFrame(raf);raf=null;svg.innerHTML="";animations=[];elapsed=0;portraitImage.style.display="none";portraitImage.style.clipPath="inset(100% 0 0 0)";portraitImage.style.opacity="1";updateProgress(0);}
function buildDrawing(){
  clearAnimation();
  const data=current==="virat"?portraitDrawing:drawings[current]; titleEl.textContent=data.title;
  if(data.image){portraitImage.style.display="block";portraitImage.style.opacity=mode==="manual"?".28":"1";svg.style.display="none";totalDuration=15000;if(mode==="manual")showManual();else showAuto();return;}
  data.paths.forEach((d,i)=>{
    const p=document.createElementNS("http://www.w3.org/2000/svg","path");
    p.setAttribute("d",d);p.setAttribute("fill","none");p.setAttribute("stroke","#55514b");
    p.setAttribute("stroke-width",i===0?3.2:2.5);p.setAttribute("stroke-linecap","round");p.setAttribute("stroke-linejoin","round");
    p.style.filter="url(#pencilTexture)";
    svg.appendChild(p);
    const length=p.getTotalLength();
    p.style.strokeDasharray=length;p.style.strokeDashoffset=length;
    animations.push({path:p,length,duration:Math.max(450,length*3.2),delay:i*330});
  });
  totalDuration=animations.reduce((m,a)=>Math.max(m,a.delay+a.duration),0);
  if(mode==="manual") showManual(); else showAuto();
}
function updateProgress(value){const pct=Math.max(0,Math.min(100,value));progressBar.style.width=pct+"%";progressPercent.textContent=Math.round(pct)+"%";progressLabel.textContent=pct>=100?"Drawing complete!":pct>0?"Pencil is drawing…":"Ready to draw";}
function tick(now){
  if(!startedAt) startedAt=now-elapsed;
  elapsed=now-startedAt;let done=0;
  if(current==="virat"){
    const pct=Math.max(0,Math.min(100,elapsed/totalDuration*100));
    portraitImage.style.clipPath=`inset(0 0 ${100-pct}% 0)`;
    updateProgress(pct);
    if(pct>=100){raf=null;playBtn.disabled=false;pauseBtn.disabled=true;playBtn.textContent="▶ Play again";return;}
    raf=requestAnimationFrame(tick);return;
  }
  animations.forEach(a=>{const t=Math.max(0,Math.min(1,(elapsed-a.delay)/a.duration));a.path.style.strokeDashoffset=a.length*(1-t);if(t===1)done++;});
  updateProgress(elapsed/totalDuration*100);
  if(done===animations.length){raf=null;playBtn.disabled=false;pauseBtn.disabled=true;playBtn.textContent="▶ Play again";return;}
  raf=requestAnimationFrame(tick);
}
function play(){if(mode!=="auto")return;if(raf)return;if(elapsed>=totalDuration){elapsed=0;animations.forEach(a=>a.path.style.strokeDashoffset=a.length);}startedAt=0;playBtn.disabled=true;pauseBtn.disabled=false;raf=requestAnimationFrame(tick);}
function pause(){if(raf){cancelAnimationFrame(raf);raf=null;playBtn.disabled=false;pauseBtn.disabled=true;}}
function showAuto(){canvas.style.display="none";svg.style.display=current==="virat"?"none":"block";portraitImage.style.display=current==="virat"?"block":"none";portraitImage.style.opacity="1";manualControls.classList.remove("show");playBtn.disabled=false;pauseBtn.disabled=true;playBtn.textContent="▶ Play drawing";modeHint.textContent="Watch the pencil draw the picture stroke by stroke.";progressLabel.textContent="Ready to draw";}
function showManual(){pause();svg.style.display="none";portraitImage.style.display=current==="virat"?"block":"none";portraitImage.style.opacity=current==="virat"?".28":"1";canvas.style.display="block";manualControls.classList.add("show");playBtn.disabled=true;pauseBtn.disabled=true;modeHint.textContent="Draw directly on the notebook with your finger or mouse.";updateProgress(0);}
function setMode(next){mode=next;document.getElementById("autoMode").classList.toggle("selected",mode==="auto");document.getElementById("manualMode").classList.toggle("selected",mode==="manual");if(mode==="auto")showAuto();else showManual();}
function coords(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*canvas.width,y:(e.clientY-r.top)/r.height*canvas.height};}
function drawLine(a,b){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
canvas.addEventListener("pointerdown",e=>{if(mode!=="manual")return;canvas.setPointerCapture(e.pointerId);isDrawing=true;lastPoint=coords(e);activeStroke=[{...lastPoint}];strokes.push(activeStroke);ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#4b4842";ctx.lineWidth=Number(document.getElementById("brushSize").value);ctx.beginPath();ctx.arc(lastPoint.x,lastPoint.y,ctx.lineWidth/2,0,Math.PI*2);ctx.fillStyle=ctx.strokeStyle;ctx.fill();});
canvas.addEventListener("pointermove",e=>{if(!isDrawing)return;const p=coords(e);ctx.lineWidth=Number(document.getElementById("brushSize").value);drawLine(lastPoint,p);activeStroke.push({...p});lastPoint=p;});
function endStroke(){isDrawing=false;lastPoint=null;activeStroke=null;}
canvas.addEventListener("pointerup",endStroke);canvas.addEventListener("pointercancel",endStroke);
function redrawCanvas(){ctx.clearRect(0,0,canvas.width,canvas.height);const width=Number(document.getElementById("brushSize").value);ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#4b4842";strokes.forEach(s=>{if(s.length===1){ctx.beginPath();ctx.arc(s[0].x,s[0].y,width/2,0,Math.PI*2);ctx.fillStyle=ctx.strokeStyle;ctx.fill();}else for(let i=1;i<s.length;i++)drawLine(s[i-1],s[i]);});}
document.getElementById("undoBtn").onclick=()=>{strokes.pop();redrawCanvas();};
document.getElementById("clearBtn").onclick=()=>{strokes=[];redrawCanvas();};
document.getElementById("brushSize").oninput=e=>document.getElementById("brushValue").textContent=e.target.value+" px";
document.getElementById("autoMode").onclick=()=>setMode("auto");
document.getElementById("manualMode").onclick=()=>setMode("manual");
playBtn.onclick=play;pauseBtn.onclick=pause;
restartBtn.onclick=()=>{if(mode==="auto"){pause();buildDrawing();}else{strokes=[];redrawCanvas();}};
document.getElementById("speedSelect").onchange=e=>{const factor=Number(e.target.value);animations.forEach(a=>a.duration=Math.max(150,a.duration/factor));totalDuration=animations.reduce((m,a)=>Math.max(m,a.delay+a.duration),0);};
document.querySelectorAll(".drawing-choice").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".drawing-choice").forEach(b=>b.classList.remove("active"));btn.classList.add("active");current=btn.dataset.drawing;strokes=[];redrawCanvas();buildDrawing();}));
document.getElementById("downloadBtn").onclick=()=>{
  const out=document.createElement("canvas");out.width=900;out.height=645;const c=out.getContext("2d");
  c.fillStyle="#fffefa";c.fillRect(0,0,out.width,out.height);
  for(let y=48;y<645;y+=48){c.strokeStyle="#dce8f2";c.lineWidth=1;c.beginPath();c.moveTo(0,y);c.lineTo(900,y);c.stroke();}
  c.strokeStyle="#e9a8a0";c.beginPath();c.moveTo(70,0);c.lineTo(70,645);c.stroke();
  if(mode==="manual"){if(current==="virat")c.drawImage(portraitImage,0,0,900,645);c.drawImage(canvas,0,0,900,645);}else if(current==="virat"){
    c.drawImage(portraitImage,0,0,900,645);save(out);return;
  }else{
    const clone=svg.cloneNode(true);clone.setAttribute("width","900");clone.setAttribute("height","645");
    clone.querySelectorAll("path").forEach(p=>{p.style.strokeDasharray="none";p.style.strokeDashoffset="0";});
    const data=new XMLSerializer().serializeToString(clone);const img=new Image();const blob=new Blob([data],{type:"image/svg+xml;charset=utf-8"});const url=URL.createObjectURL(blob);
    img.onload=()=>{c.drawImage(img,0,0,900,645);URL.revokeObjectURL(url);save(out);};img.src=url;return;
  }save(out);
};
function save(c){const a=document.createElement("a");a.download=drawings[current].title.toLowerCase().replaceAll(" ","-")+".png";a.href=c.toDataURL("image/png");a.click();}
buildDrawing();
