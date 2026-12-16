import moderngl as gl,numpy as np,cv2,sys,time,subprocess as sp,glob
ctx=gl.create_standalone_context()
P=ctx.program(vertex_shader="""#version 430
void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}""",fragment_shader=open('moon.frag',encoding='utf-8-sig').read())
terrain={}
for view in [8,3,7]:
 land=ctx.texture((6144,1792),4,cv2.imread('limestone%d.png'%view,-1).tobytes())
 land.build_mipmaps()
 land.repeat_x=land.repeat_y=False
 terrain[view]=land
bank=ctx.texture((4096,480),4,cv2.imread('shore.png',-1).tobytes())
bank.build_mipmaps()
bank.repeat_x=bank.repeat_y=False
bank.use(2)
P['shore']=2
noise=ctx.texture((512,512),2,np.random.default_rng(3).bytes(512*512*2))
noise.build_mipmaps()
noise.use(1)
P['noiseTex']=1
vao=ctx.vertex_array(P,[])
full='render' in sys.argv
W,H=(2560,1088) if full else (2560,1088)
fb=ctx.simple_framebuffer((W,H))
fb.use()
P['size']=(W,H)
import boat
B=ctx.program(vertex_shader=open('hull.vert').read(),fragment_shader=open('lantern.frag').read())
model=ctx.vertex_array(B,[(ctx.buffer(boat.mesh().tobytes()),'4f','v')])
targets=[]
for k,name in enumerate(['ship','mirrorShip']):
 tex=ctx.texture((1024,512),4,dtype='f2')
 tex.repeat_x=tex.repeat_y=False
 targets.append((tex,ctx.framebuffer([tex],ctx.depth_renderbuffer(tex.size))))
 P[name]=3+k

score=np.load('score.npy')
cuts=[0,15.98,26.25,37.15,50.55,62.23,79.98,93,104.23,114.24,124.23,135.43,149.05,163.7,187.056]
order=[0,1,2,3,4,6,7,8,9,10,11,1,6,11]
shots=[
 (1.13,-.02,1.58,82,-.135,-.31,.072),
 (.69,-.16,1.82,69,.17,.35,.053),
 (.65,.015,3.5,34,-.19,-.91,-.052),
 (.84,.13,1.62,71,-.19,.45,.059),
 (.69,.027,1.2,68,-.21,-.32,.048),
 (.86,-.073,2.12,57,.17,.59,.024),
 (.72,.081,1.55,79,-.21,-.34,.034),
 (1.06,-.042,1.36,102,-.14,.16,.079),
 (.76,-.093,2.22,53,.14,-.86,.029),
 (.71,.045,3.42,36,-.12,-.82,-.081),
 (1.16,.036,1.5,160,-.16,.18,.103),

 (.99,-.012,1.27,68,.019,-.24,.053),
]
def shot(t,i=None):
 if i is None:i=np.searchsorted(cuts,t,side='right')-1
 u=t-.5*(cuts[i]+cuts[i+1])
 k=i; i=order[k]
 if k==13:u=t-166
 terrain[[8,3,3,7,8,3,8,8,3,7,3,8][i]].use(0)
 z,p,h,d,b,yaw,a=shots[i]
 z*=1+(.004 if i in (3,7,10,13) else -.004)*u
 d+=.36*np.sin(yaw)*u
 p+=.00136*u
 if k==13:
  v=np.clip((t-164)/22,0,1)
  v=v*v*(3-2*v)
  z+=.12*v
  d+=22*v
  a+=.00125*u
  p-=.038*v
 sun=[.182,.161,.12,.18,.148,.153,.193,.145,.12,.20,.17,.148,.148,.174][k]+.00026*u
 energy,bass,high=score[:,min(len(score[0])-1,int(t*20))]
 night=np.interp(t,[0,16,37,55,79,110,135,150,187],[.51,.62,.74,.53,.73,.84,.77,.79,.95])
 edge=min(t-cuts[k] if k else 10,cuts[k+1]-t if k<13 else 10)
 w=np.clip((edge-.05)/1.48,0,1)
 params=dict(unveil=w*w*(3-2*w),t=t,zoom=z,pan=p,tilt=a,height=h,dist=d,bx=(p+b*z)*d+.316*u,cam=.12*u,night=night*night*(3-2*night),sunY=sun,fade=min(1,t/3,(187.056-t)/7.2),energy=energy,bass=bass,high=high)
 params['solarX']=(.183 if i in (0,4,6,7,11) else (-.18 if i in (1,2,5,8,10) else 1.95))+.00018*u
 params['tower']=float(i in (0,4,6,7,11))
 params['yaw']=yaw
 ctx.enable(gl.DEPTH_TEST)
 for k,(tex,target) in enumerate(targets):
  target.use()
  target.clear()
  for key,val in dict(yaw=yaw,t=t,h=params["height"]*(1-2*k),d=d,x=params["bx"],night=params["night"]).items():B[key]=float(val)
  model.render()
  tex.build_mipmaps()
  tex.use(3+k)
 ctx.disable(gl.DEPTH_TEST)
 fb.use()
 for k,v in params.items():
  if k in P:P[k]=float(v)
 vao.render(vertices=3)
 return fb.read(components=3,alignment=1)
def frame(t):
 for i,duration in enumerate([0,1.8,1.25,1.75,2.4,2,2.1,1.5,1.4,1.75,1.9,2.35,2.6,2.2]):
  if not i:continue
  r=(t-cuts[i])/duration+.5
  if 0<r<1:
   r=r*r*(3-2*r)
   a=np.frombuffer(shot(t,i-1),np.uint8)
   b=np.frombuffer(shot(t,i),np.uint8)
   return cv2.addWeighted(a,1-r,b,r,0).tobytes()
 return shot(t)
start=time.time()
if full:
 cmd='ffmpeg -n -loglevel error -f rawvideo -pix_fmt rgb24 -s 2560x1088 -r 24 -i - -i'.split()+[(sys.argv[2] if len(sys.argv)>2 else 'music.m4a')]+' -map 0:v -map 1:a -vf vflip,scale=1920:816:flags=lanczos,format=yuv420p -c:v h264_nvenc -preset p6 -cq 15 -b:v 0 -c:a copy -movflags +faststart clean.mp4'.split()
 proc=sp.Popen(cmd,stdin=sp.PIPE)
 for j in range(4489):
  proc.stdin.write(frame(j/24))
  if j%240==0:print(j,time.time()-start,flush=True)
 proc.stdin.close()
 sys.exit(proc.wait())
else:
 def sample(t):return np.frombuffer(frame(t),np.uint8).reshape(H,W,3)[::-1,:,::-1]



 a=[cv2.resize(sample(t),(384,163),interpolation=cv2.INTER_AREA) for t in (9,20,30,42,55,70,84,99,110,120,128,142,152,172)]
 cv2.imwrite(sys.argv[1]+'.jpg',np.vstack([np.hstack(a[j:j+2]) for j in range(0,14,2)]))
