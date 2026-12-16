#version 430
in vec4 v;
out vec3 p;
flat out float mat;
uniform float yaw,t,h,d,x;
void main(){
 p=v.xyz;mat=v.w;
 vec3 q=p;q.y=q.y*.84-.125;
 q.y+=.032*sin(1.52*t)+.009*q.x*sin(t)+.024*q.z*cos(t*.8);
 q.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*q.xz;
 float z=d+q.z;
 vec2 s=vec2(q.x*d-x*q.z,q.y*d+h*q.z);
 gl_Position=vec4((s-vec2(0,.8)*z)/vec2(5.,2.5),q.z*.17*z,z);
}
