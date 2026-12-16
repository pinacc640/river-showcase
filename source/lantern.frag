#version 430
in vec3 p;
flat in float mat;
out vec4 color;
uniform float t,night;
void main(){
 if(p.y*.84-.125+.032*sin(1.52*t)+.009*p.x*sin(t)+.024*p.z*cos(t*.8)<0.)discard; vec3 N=normalize(cross(dFdx(p),dFdy(p)));
 float light=abs(dot(N,normalize(vec3(-.24,1.,.35))));
 vec3 lamp=vec3(1.,.39,.072);
 float r=distance(p,vec3(2.23,1.73,-.57));
 float shine=.44/(.45+r*r*r);
 float grain=.82+.12*sin(p.y*191.+3.*sin(p.z*38.+p.x*6.))+.06*cos(p.y*322.+p.x*7.);
 vec3 c=vec3(.118,.085,.063)*(.75+.18*mat)*grain;
 if(mat==4.){
 float a=atan(p.y-.51,p.z);
 c=vec3(.28,.186,.097)*(.81+.09*cos(a*149.)+.1*sin(p.x*198.));
 }
 c*=vec3(.49,.62,.76)*(.49+light*1.5)*(1.-.53*night)+lamp*shine*(4.+6.*night);
 c+=vec3(.22,.24,.23)*pow(light,13.)*(1.-night*.76);
 c+=lamp*night*.16*exp(-1.52*r); if(mat==5.)c=lamp*(.26+.03*sin(t*3.+p.y*3.));
 if(mat==6.)c=vec3(4.,2.6,1.18)*(.89+.11*sin(p.y*103.))*(1.+.06*sin(t*3.));
 if(mat==7.)c=vec3(.47,.064,.02);
 color=vec4(c*.67+vec3(.048,.067,.075),1.);
}
