#version 430
uniform sampler2D land;
uniform sampler2D noiseTex,willow; uniform float nearCam;
uniform float t,zoom,pan,tilt,height,cam,dist,bx,night,sunY,fade;
uniform vec2 size;
out vec4 frag;
float n(vec2 p){return textureLod(noiseTex,p/512.,0.).x;}
float f(vec2 p){return .48*n(p)+.25*n(p*2.1)+.14*n(p*4.3)+.08*n(p*8.7)+.05*n(p*17.5);}
float sat(float a){return clamp(a,0.,1.);}
vec3 amber=vec3(1,.42,.105);

uniform sampler2D ship,mirrorShip;
uniform float yaw;
vec3 vessel(vec2 ray,vec3 col,bool reflected){
 float h=reflected?-height:height;
 vec2 xy=ray*dist+vec2(-bx,h);
 vec2 st=(xy-vec2(0,.8))/vec2(10,5)+.5;
 if(any(lessThan(st,vec2(0)))||any(greaterThan(st,vec2(1))))return col;
 float lod=max(0.,log2(102.4*zoom*dist/size.x));
 vec4 v=reflected?textureLod(mirrorShip,st,lod):textureLod(ship,st,lod);
 vec2 l=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*vec2(2.23,-.57);
 float glow=length((ray*(dist+l.y)+vec2(-bx,h))-vec2(l.x,1.328+.032*sin(t*1.52)));
 return col*(1.-v.a)+v.rgb+amber*(.78*exp(-6.*glow)+(.14+.23*night)*exp(-1.7*glow));
}
uniform float unveil;uniform float solarX,energy;uniform float tower;uniform sampler2D shore;uniform float bass;
float fb(vec2 p){
 float g=0.,a=.492;
 for(int i=0;i<7;i++){
  g+=a*n(p);a*=.51;p=mat2(1.68,1.16,-1.16,1.68)*p+17.;
 }
 return g;
}
vec3 viewRiver(vec2 q,bool reflected){
 float dusk=0.14+0.7*exp(-pow(abs(t-52.)/9.,2.));
 vec2 sun=vec2(solarX,sunY);
 float r=distance(q,sun)+.085*(1.-unveil);
 float halo=exp(-r*6.8);
 vec3 warm=mix(vec3(.58,.76,.95),vec3(1.,.61,.35),dusk);
 vec3 zenith=mix(vec3(.149,.316,.448),vec3(.058,.098,.17),night);
 vec3 fogColor=mix(mix(vec3(.695,.753,.763),vec3(.878,.61,.44),dusk*.66),vec3(.236,.337,.437),night);
 fogColor+=warm*halo*(.36+.82*dusk)*(1.-night);
 vec3 sky=mix(fogColor,zenith,1.-exp(-max(.0,q.y)*4.6));
 vec2 cloud=vec2(q.x,1.)/(.095+max(q.y,0.))*2.11+vec2(-.006*t,.001*t);
 float h=fb(cloud);
 float c=fb(cloud*1.78+vec2(h,fb(cloud+3.))*.91);
 float cover=smoothstep(.30,.68,.55*c+.45*h);
 vec3 vapour=mix(zenith,fogColor,.57)+(.54-c)*.81*(1.-.6*night);
 sky+=warm*(.57*halo+1.02*exp(-r*21.))*(1.-night);
 sky=mix(sky,vapour+warm*halo*(1.-night)*(.55+1.04*(.58-c)),cover*.85);
 sky+=warm*(1.-night)*(1.5*exp(-r*103.)+4.7*(1.-smoothstep(.0042,.0052,r)))*(1.-.932*cover);
 vec2 u=vec2(.5+q.x/1.5,max(0.,q.y)/.4375);
 float lod=clamp(log2(4096.*zoom/size.x),0.,2.)+(reflected?.77:0.);
 vec4 raw=textureLod(land,u,lod);
 float z=raw.a<.02?3600.:max(255.,14000.*pow(raw.b/max(.001,raw.a),1.818));
 u+=vec2(cam*.12/1.5,(reflected?-height:height)/.4375)/z;
 u.y=max(0.,u.y);
 vec4 A=textureLod(land,u,lod);
 z=max(255.,14000.*pow(A.b/max(.001,A.a),1.818));
 float alt=max(q.y*z,0.);
 vec2 p=q*vec2(480.,205.);
 float detail=f(p)+.43*f(q*1367.)-.715;
 float shade=max(.0,A.r+.18*detail);
 vec3 rock=vec3(.408,.411,.384)*(.13+shade*1.23);
 vec3 forest=vec3(.009,.023,.022)+vec3(.132,.189,.104)*shade+vec3(.054,.063,.042)*detail;
 vec3 ground=mix(rock,forest,.07+.93*A.g);
 float pockets=smoothstep(.32,.76,fb(q*vec2(9.,12.)+vec2(.011*t,0.)));
 ground*=vec3(.81,.88,.96)*(.71+.48*pockets)*(1.-.66*night);
 ground+=warm*shade*shade*(1.-night)*(.039+.107*dusk)*pockets;
 float low=exp(-alt*.018);
 float haze=fb(q*vec2(9.,39.)+z*.0003-vec2(t*.011,0.));
 float drift=fb(q*vec2(5.8,34.)+vec2(.018*t,16.));
 float mist=exp(-abs(alt-18.-22.*sin(8.*q.x+.016*t))* .029)*smoothstep(.30,.69,drift);
 float air=.49*mist+z*(.000247+.00023*halo)+low*(.052+.48*smoothstep(.29,.78,haze));
 vec3 mountain=mix(ground,fogColor*(.78+.22*low),1.-exp(-air));
 float shaft=f(vec2((q.x-sun.x)/(.34+abs(sun.y-q.y))*6.+t*.007,.9));
 mountain+=warm*(1.-night)*halo*(.16+.53*dusk)*smoothstep(.29,.78,shaft)*smoothstep(430.,2900.,z)*smoothstep(.0,.14,sunY-q.y);
 float radius=.0105*zoom;
 float veil=clamp(1.12-.72*cover,.36,1.);
 sky+=vec3(.73,.86,1.)*veil*(.28*exp(-r*19.)+.26*exp(-r*82.));
 sky=mix(sky,vec3(1.28,1.23,1.14)*(.94+.06*veil),unveil*(1.-smoothstep(radius-.00042,radius+.00042,distance(q,sun))));
 vec3 scene=mix(sky,mountain,A.a);
 float shoreX=q.x+cam/426.;
 float shoreD=420.+29.*sin(shoreX*17.)+9.*sin(95.*shoreX);
 float y=reflected?(-gl_FragCoord.y+size.y*.5)/size.x*zoom-tilt:q.y;
 float waterline=height/shoreD;
 float blend=smoothstep(0.,.032,y-waterline);
 float shoreY=reflected?abs(y-waterline)+(q.y-y)*blend:q.y+waterline;
 vec2 loc=vec2(.591+1.09*shoreX,max(.0002,shoreY*9.3));
 if(loc.y>=0.&&loc.y<1.&&loc.x>0.&&loc.x<1.){
  vec4 shoreline=textureLod(shore,loc,lod);
  vec3 bank=mix(vec3(.029,.052,.046)+shoreline.r*vec3(.21,.19,.145),fogColor,.055+.1*low*haze);
  bank+=vec3(1.,.46,.14)*(shoreline.g*1.6+textureLod(shore,loc,3.).g*1.8)*(.04+1.43*night);
  float w=smoothstep(.095,.23,loc.x)*(1.-smoothstep(.374,.418,loc.x));
  bank=mix(bank,fogColor,.11+.21*haze);
  scene=mix(scene,bank,shoreline.a*w*tower);
 }
 return scene;
}
void main(){
 vec2 uv=(gl_FragCoord.xy-size*.5)/size.x;
 vec2 ray=uv*zoom+vec2(pan,tilt);
 float dep=height/max(.0001,-ray.y);
 vec2 w=dep*vec2(ray.x,1.);
 vec2 q=ray,S=vec2(0.);
 bool wet=ray.y<0.;
 float wake=0.;
 if(wet){
  vec2 wp=w+vec2(cam,0.);
  float pixel=dep*dep*zoom/(size.x*height);
  float choppy=.43+.92*f(wp*.085-t*.025);
  for(int i=0;i<32;i++){
   float j=float(i),k=1.4*exp(.137*j);
   float a=.19+.79*sin(j*13.781)+.48*sin(j*7.13);
   vec2 dir=vec2(sin(a),cos(a));
   S+=dir*sin(k*dot(wp,dir)-sqrt(9.81*k)*t+j*11.)*(.00238+.00052*bass)*choppy*(1.-smoothstep(.6,3.3,k*pixel));
  }
  vec2 delta=w-vec2(bx,dist);
  float along=dot(delta,vec2(cos(yaw),sin(yaw))),side=dot(delta,vec2(-sin(yaw),cos(yaw)));
  float edge=abs(side)-1.+.225*(along+1.);
  wake=exp(-abs(edge)*1.32)*smoothstep(-22.,-4.,along)*(1.-smoothstep(0.,4.,along));
  S.y+=wake*.039*sin(edge*10.-t*1.7);
  S.y+=.009*sin(wp.y*1.06+.18*wp.x-2.3*t+f(wp*.18)*3.)*smoothstep(.019,.08,-ray.y);
  q.y=-ray.y;
  q+=S;
 }
 vec3 C=viewRiver(q,wet);
 if(!wet&&t<100.){
  for(int k=0;k<5;k++){
   float j=float(k);
   vec2 b=q-vec2((t-49.)*.012-.012*j+.006*sin(j*4.3),.114+.009*sin(.32*t+j*.7)+.003*cos(j*14.));
   float x=abs(b.x)/.0033;
   float y=.00145*x*(sin(t*4.1+j*3.1)+.44-.32*x);
   C*=1.-.36*(1.-smoothstep(.00009,.00049,abs(b.y-y)))*(1.-smoothstep(.68,1.,x));
  }
 }
 
 if(dist<140.&&wet&&dep<dist+4.5)C=vessel(vec2(ray.x,-ray.y)+S*clamp(dist/dep-1.,0.,1.3),C,true);
 if(wet){
  float F=pow(1.-sat(-ray.y+S.y*.46),5.);
  C=mix(vec3(.049,.095,.11)*(1.-.65*night),C,.04+.96*F);
  C+=wake*.031;
  if(dist<140.){
   vec2 l=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*vec2(2.23,-.57);
   float dz=dist+l.y;
   float dx=(q.x-(bx+l.x)/dz)*dz;
   float band=exp(-abs(dx)*3.6-abs(ray.y*dz+height+1.32)*.76);
   C+=amber*(.08+.45*night)*band*(.09+1.65*smoothstep(.003,.023,abs(S.y)))*smoothstep(.0,.9,-ray.y*dz-height);
  }
 }
 if(dist<140.&&(!wet||dep>=dist-4.5))C=vessel(ray,C,false);
 C=mix(C,vec3(.34,.415,.475),.14*(1.-unveil));
 C*=1.04-1.07*dot(uv,uv);
 C=C/(.81+C*.48);
 C=pow(max(C,vec3(0)),vec3(1.18,1.14,1.12));
 C+=vec3(.009,.017,.023);
 C+=.022*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+t))-.5);
 frag=vec4(C*fade,1.);
}
