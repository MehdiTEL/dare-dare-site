/* Bouton « métal liquide » en noir et blanc : tout élément .btn--metal.
   Sans WebGL, le bouton reste noir avec un filet blanc (voir le CSS de la page). */
(function(){
'use strict';
var FS='precision highp float;uniform vec2 r;uniform float t,h,d;'+
'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);'+
'vec4 a=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);'+
'return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}'+
'void main(){vec2 p=gl_FragCoord.xy/d,s=r/d;'+
'float b=min(min(p.x,s.x-p.x),min(p.y,s.y-p.y));'+          /* distance au bord : le métal se bombe */
'float e=exp(-b*.16);vec2 q=p/78.;'+
'float w=n2(q*1.3+vec2(t*.22,-t*.13));w+=.5*n2(q*2.7-vec2(t*.17,t*.2));'+
'float v=(q.x+q.y*.8)*.8+w*.85-t*.3+e*.1*h;'+
'float f=fract(v);'+
'float m=smoothstep(0.,.1,f)*(1.-smoothstep(.34,.62,f));'+   /* bande claire, attaque nette et fuite douce */
'm+=.55*smoothstep(.7,.78,f)*(1.-smoothstep(.8,.97,f));'+
'float sombre=.3+.36*m,clair=.7+.16*m;'+
'gl_FragColor=vec4(vec3(clamp(mix(sombre,clair,h),0.,1.)),1.);}';
var calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
function poser(btn){
 var c=document.createElement('canvas'),gl;c.setAttribute('aria-hidden','true');
 try{gl=c.getContext('webgl',{antialias:false,powerPreference:'low-power'})}catch(e){}
 if(!gl)return;
 function sh(ty,s){var o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o}
 var P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);
 if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;
 gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
 var u=function(k){return gl.getUniformLocation(P,k)},ur=u('r'),ut=u('t'),uh=u('h'),ud=u('d');
 var temps=3,vit=.35,cible=.35,h=0,hc=0,avant=0,vu=false,id=0,dpr=1;
 function taille(){dpr=Math.min(devicePixelRatio||1,innerWidth<768?1:1.5);c.width=Math.max(1,Math.round(btn.offsetWidth*dpr));c.height=Math.max(1,Math.round(btn.offsetHeight*dpr));gl.viewport(0,0,c.width,c.height);trace()}
 function trace(){gl.uniform2f(ur,c.width,c.height);gl.uniform1f(ut,temps);gl.uniform1f(uh,h);gl.uniform1f(ud,dpr);gl.drawArrays(gl.TRIANGLES,0,3)}
 function pas(n){id=0;if(n-avant<30){id=requestAnimationFrame(pas);return}var dt=Math.min(.05,(n-avant)/1000||0);avant=n;vit+=(cible-vit)*.08;h+=(hc-h)*.16;temps+=dt*vit;trace();if(vu)id=requestAnimationFrame(pas)}
 function etat(on){hc=on?1:0;cible=on?.6:.35;if(calme){h=hc;trace()}}
 btn.insertBefore(c,btn.firstChild);btn.classList.add('metal-pret');taille();
 btn.addEventListener('pointerenter',function(e){if(e.pointerType!=='touch')etat(true)});
 btn.addEventListener('pointerleave',function(){etat(false)});
 btn.addEventListener('focus',function(){if(btn.matches(':focus-visible'))etat(true)});
 btn.addEventListener('blur',function(){etat(false)});
 btn.addEventListener('pointerdown',function(){vit=2});
 if(window.ResizeObserver)new ResizeObserver(taille).observe(btn);
 if(calme)return;
 new IntersectionObserver(function(e){vu=e[0].isIntersecting;if(vu&&!id){avant=performance.now();id=requestAnimationFrame(pas)}}).observe(btn);
}
function lancer(){document.querySelectorAll('.btn--metal').forEach(poser)}
function repos(){'requestIdleCallback' in window?requestIdleCallback(lancer,{timeout:2500}):setTimeout(lancer,400)}
if(document.readyState==='complete')repos();else addEventListener('load',repos);
})();
