// Water ripples and a mosaic opening for SkillLoop
(function(){
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var s=document.createElement("style");
s.textContent=".fx{position:fixed;pointer-events:none;z-index:9999;border-radius:50%;border:1.5px solid #6fe8ff;box-shadow:0 0 18px #6fe8ff55,inset 0 0 18px #8b7cff55;transform:translate(-50%,-50%);animation:fxr 1s cubic-bezier(.2,.7,.3,1) both}@keyframes fxr{from{width:0;height:0;opacity:.9}to{width:var(--d);height:var(--d);opacity:0}}"
+".fxm{position:fixed;inset:0;z-index:9998;pointer-events:none;display:grid;grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(8,1fr)}.fxm i{background:#0b0d12;animation:fxm .6s ease-in forwards}@keyframes fxm{40%{background:#12404a}to{opacity:0;transform:scale(.3);border-radius:50%}}"
+".fxw{position:fixed;inset:-20%;z-index:9997;pointer-events:none;mix-blend-mode:screen;opacity:.16;background:radial-gradient(30% 25% at 30% 40%,#2bd4ff,transparent),radial-gradient(28% 30% at 70% 65%,#8b7cff,transparent);animation:fxw 14s ease-in-out infinite alternate}@keyframes fxw{to{transform:translate(8%,-6%) rotate(8deg)}}"
+".tile,.course{transition:transform .5s cubic-bezier(.2,.9,.25,1),box-shadow .5s}.tile:hover,.course:hover{transform:translateY(-4px);box-shadow:0 18px 40px -20px #2bd4ff88}";
document.head.appendChild(s);
function add(c,n){var e=document.createElement("div");e.className=c;e.setAttribute("aria-hidden","true");if(n)e.innerHTML=Array(n+1).join("<i></i>");document.body.appendChild(e);return e}
var m=add("fxm",80);
[].forEach.call(m.children,function(t,i){t.style.animationDelay=((i%10+Math.floor(i/10))*45)+"ms"});
setTimeout(function(){m.remove()},1600);
add("fxw");
function ring(x,y,d,w){var r=add("fx");r.style.left=x+"px";r.style.top=y+"px";r.style.setProperty("--d",d+"px");r.style.animationDelay=(w||0)+"ms";setTimeout(function(){r.remove()},1100+(w||0))}
addEventListener("pointerdown",function(e){ring(e.clientX,e.clientY,160);ring(e.clientX,e.clientY,260,120)});
var last=0;addEventListener("pointermove",function(e){var n=Date.now();if(e.pointerType==="mouse"&&n-last>220){last=n;ring(e.clientX,e.clientY,60)}});
})();
