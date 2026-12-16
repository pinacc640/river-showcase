import {gl,program,fullVS,full,binary,mesh,draw,bind,texture,noise,target,to,uniforms,run,failure,clamp} from './common.js';
import {shaders as S} from './shaders.js';
async function start(){
 if(!gl)throw Error('需要支持 WebGL 2 的浏览器');gl.getExtension('EXT_color_buffer_float');
 const frag=S.river.replace('dot(uv,uv)','dot(uv*vec2(1.,min(1.,size.x/size.y)),uv*vec2(1.,min(1.,size.x/size.y)))').replaceAll('textureLod(land,u,lod)','textureLod(land,u,lod).bgra').replaceAll('textureLod(shore,loc,lod)','textureLod(shore,loc,lod).bgra').replaceAll('textureLod(shore,loc,3.)','textureLod(shore,loc,3.).bgra');
 const scene=program(fullVS,frag),boat=program(S.boatVS,S.boatFS),model=mesh(boat,await binary('web/boat.bin.gz'),[['v',4]]);
 const [land8,land3,land7,shore]=await Promise.all(['limestone8.png','limestone3.png','limestone7.png','shore.png'].map(n=>texture('source/'+n,{repeat:false}))),n=noise(),ships=[target(1024,512),target(1024,512)];let selected=0;
 const presets=[{name:'暮色船灯',camera:{yaw:0,pitch:0,radius:1.05,target:[0,0,1.6]}},{name:'近看乌篷',camera:{yaw:0,pitch:0,radius:.56,target:[0,0,1.9]}},{name:'月夜江面',camera:{yaw:0,pitch:0,radius:1.1,target:[0,0,1.5]}},{name:'群山远眺',camera:{yaw:0,pitch:0,radius:.86,target:[0,0,2.1]}}];
 await run({camera:presets[0].camera,presets,radius:[.35,1.7],pitch:[-.18,.18],bounds:[[-24,24],[-20,20],[.6,5]],speed:.8,label:'分层景观',onPreset:i=>selected=i},({time,camera,width,height})=>{
  camera.yaw=clamp(camera.yaw,-.48,.48);const night=selected===2?.88:.54,dist=selected===1?29:72,t=time+52,pan=camera.yaw+camera.target[0]*.008,h=camera.target[2],yaw=-.32;
  gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);
  for(let i=0;i<2;i++){to(ships[i],[0,0,0,0]);uniforms(boat,{yaw,t,h:h*(1-2*i),d:dist,x:-dist*.12,night});draw(model);}
  to(null);gl.disable(gl.DEPTH_TEST);for(const [tex,i]of [[selected===3?land7:selected===2?land3:land8,0],[n,1],[shore,2],[ships[0].color,3],[ships[1].color,4]])bind(tex,i);
  uniforms(scene,{land:0,noiseTex:1,shore:2,ship:3,mirrorShip:4,size:[width,height],t,zoom:camera.radius,pan,tilt:camera.pitch+.06,height:h,dist,bx:-dist*.12,cam:camera.target[1],night,sunY:.18,fade:1,unveil:1,solarX:.183,energy:.2,bass:.1,tower:1,yaw});full();gl.drawArrays(gl.TRIANGLES,0,3);
 });
}start().catch(failure);
