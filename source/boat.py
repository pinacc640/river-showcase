import numpy as np
from math import sin,cos,pi
V=np.array
def mesh():
 data=[]
 def quad(a,b,c,d,m):
  for v in [a,b,c,a,c,d]:data.append((*v,m))
 def sheet(fn,us,vs,m):
  for u,U in zip(us,us[1:]):
   for v,w in zip(vs,vs[1:]):quad(fn(u,v),fn(U,v),fn(U,w),fn(u,w),m)
 def pipe(a,b,r,m=0,k=7):
  a,b=V(a),V(b)
  f=b-a
  u=np.cross(f,[0,1,0] if abs(f[1])<.9*np.linalg.norm(f) else [1,0,0])
  u=u/np.linalg.norm(u)
  v=np.cross(f,u)/np.linalg.norm(f)
  sheet(lambda h,t:a+h*f+r*(cos(t)*u+sin(t)*v),[0,1],np.linspace(0,2*pi,k+1),m)
 X=np.linspace(-4,4,65)
 def hull(x,h,d):
  return V([x,-.39+.94*h+(.62-.42*h)*(x/4)**2+.065*(x/4)**8,d*(.63+.42*h)*(1-.94*abs(x/4)**2.75)])
 for d in [-1,1]:
  for j in range(10):
   sheet(lambda x,h:hull(x,h,d),X,[j*.1,(j+1)*.1],j%3)
  for x,y in zip(X,X[1:]):
   for h,r in [(1,.044),(.86,.021),(.51,.015)]: pipe(hull(x,h,d),hull(y,h,d),r,3)
 for x in [-4,4]:quad(hull(x,0,-1),hull(x,0,1),hull(x,1,1),hull(x,1,-1),0)
 for j in range(12):
  sheet(lambda x,w:hull(x,.85,w),X,[-1+j/6,-1+(j+.99)/6],j%3)
 def arch(x,t,r=1):
  return V([x,.51+r*1.25*sin(t),r*(.92-.028*x*x)*cos(t)])
 T=np.linspace(0,pi,49)
 for a,b in [(-2.23,-1.29),(-1.25,.07),(.12,1.05)]:
  sheet(arch,np.linspace(a,b,10),T,4)
  for x in np.linspace(a,b,5):
   for t,w in zip(T,T[1:]):pipe(arch(x,t,1.009),arch(x,w,1.009),.015,0,5)
 for d in [-1,1]:
  pipe((-2.28,.58,d*.82),(1.15,.58,d*.96),.04,3)
  for x in [-1.26,.09]:pipe((x,.56,d*.84),(x,1.22,d*.7),.034)
 for x in [-1.99,-.14]:
  sheet(lambda a,b:(x,a,b),[.51,1.27],[-.53,.53],5)
  for b in np.arange(-.52,.54,.12):pipe((x,.51,b),(x,1.28,b),.018)
  for a in [.57,.87,1.21]:pipe((x,a,-.55),(x,a,.55),.027)
 pipe((1.63,.48,-.57),(1.63,2.32,-.57),.038)
 pipe((1.45,2.25,-.57),(2.44,2.25,-.57),.031)
 pipe((1.63,1.93,-.57),(1.97,2.25,-.57),.019)
 pipe((2.23,1.16,-.57),(2.23,2.25,-.57),.011)
 for y in [1.51,1.95]:pipe((2.23,y-.03,-.57),(2.23,y+.03,-.57),.084,0,16)
 sheet(lambda a,b:(2.23+.134*cos(a)*cos(b),1.73+.24*sin(a),-.57+.134*cos(a)*sin(b)),np.linspace(-1.18,1.18,19),np.linspace(0,2*pi,25),6)
 for i in range(9):
  pipe((2.23,1.44,-.57),(2.23+.026*cos(i*4),1.16+.04*sin(i),-.57+.03*sin(i*4)),.009,7)
 for x in [2.7,-2.95]:
  for d in [-1,1]:
   pipe((x,.62,d*.57),(x,.97,d*.57),.047)
   for y in np.arange(.8,.92,.035):pipe((x,y,d*.57),(x,y+.028,d*.57),.067,3)
 pipe((-3.9,1.,-.3),(-.83,.55,-1.13),.041,3)
 for i in range(12):
  t=np.linspace(0,2*pi,30)
  for a,b in zip(t,t[1:]):
   def ring(q):return (2.8+(.14+.015*i)*cos(q),.59+.017*i+.025*cos(q),.02+.29*sin(q))
   pipe(ring(a),ring(b),.016,3,4)
 return np.array(data,'f')
