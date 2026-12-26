"""把 WebXR generic-hand (MIT) 低模雕刻成高模：细分 -> 指尖解析曲面投影 -> 甲沟/甲皱/关节纹/肌腱 -> 带蒙皮导出。
用法: python tools/bake_hand.py  输出 src/assets/hand.bin (单位 mm)"""
import json, struct, sys, os
import numpy as np, scipy.sparse as sp
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
b = open(os.path.join(ROOT, 'tools/hand_base.glb'), 'rb').read()
n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20+n]); B = b[20+n+8:]
def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]
    dt = {5126:'<f4', 5121:'u1', 5123:'<u2'}[a['componentType']]; k = {'VEC3':3,'VEC2':2,'VEC4':4,'SCALAR':1,'MAT4':16}[a['type']]
    o = bv.get('byteOffset',0)+a.get('byteOffset',0); st = bv.get('byteStride')
    if st and st != np.dtype(dt).itemsize*k:
        return np.stack([np.frombuffer(B, dt, k, o+st*r) for r in range(a['count'])])
    return np.frombuffer(B, dt, a['count']*k, o).reshape(-1,k)
V0, F0, Ji, Wi = acc(0).astype(float)*1000, acc(5).reshape(-1,3).astype(int), acc(3), acc(4).astype(float)
key = np.round(V0, 2); u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
V = V0[first]; F = inv[F0]; W = np.zeros((len(V), 25))
for k in range(4): np.add.at(W, (np.arange(len(V)), Ji[first,k]), Wi[first,k])
W /= W.sum(1, keepdims=True)
F = F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
jpos = np.array([J['nodes'][i]['translation'] for i in range(25)])*1000
jrot = np.array([J['nodes'][i]['rotation'] for i in range(25)])
def qmat(q):
    x,y,z,w = q/np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
# 去掉手腕封口面
wristY = V[:,1].max(); cap = (V[F][:,:,1] > wristY-6).all(1)
fn = np.cross(V[F[:,1]]-V[F[:,0]], V[F[:,2]]-V[F[:,0]]); fn /= np.linalg.norm(fn,axis=1,keepdims=True)
F = F[~(cap & (fn[:,1]>0.8))]
print('base', V.shape, F.shape, 'components y', V[:,1].min(), V[:,1].max())

def edges(F):
    e = np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1)
    ue, ei = np.unique(e, axis=0, return_inverse=True); return ue, ei.ravel().reshape(3,-1).T   # 每面三条边号 (01,12,20)
def loop(F, nv):
    ue, fe = edges(F); ne = len(ue)
    cnt = np.bincount(fe.ravel(), minlength=ne)
    opp = sp.lil_matrix((ne, nv)); r=[];c=[];d=[]
    for k,(a,bb,o) in enumerate([(0,1,2),(1,2,0),(2,0,1)]): r.append(fe[:,k]); c.append(F[:,o]); d.append(np.where(cnt[fe[:,k]]==2, 1/8, 0))
    ew = np.where(cnt==2, 3/8, .5)
    for k in (0,1): r.append(np.arange(ne)); c.append(ue[:,k]); d.append(ew)
    E = sp.csr_matrix((np.concatenate(d),(np.concatenate(r),np.concatenate(c))),shape=(ne,nv))
    A = sp.csr_matrix((np.ones(2*ne),(np.r_[ue[:,0],ue[:,1]],np.r_[ue[:,1],ue[:,0]])),shape=(nv,nv))
    deg = np.maximum(np.asarray(A.sum(1)).ravel(),1); beta = np.where(deg==3, 3/16, 3/(8*deg))
    bE = ue[cnt==1]; isB = np.zeros(nv,bool); isB[bE.ravel()] = True
    P = sp.diags(1-deg*beta) + sp.diags(beta)@A
    Ab = sp.csr_matrix((np.ones(2*len(bE)),(np.r_[bE[:,0],bE[:,1]],np.r_[bE[:,1],bE[:,0]])),shape=(nv,nv))
    Pb = .75*sp.identity(nv)+.125*Ab
    P = sp.diags((~isB).astype(float))@P + sp.diags(isB.astype(float))@Pb
    m = fe+nv
    F2 = np.concatenate([np.c_[F[:,0],m[:,0],m[:,2]],np.c_[F[:,1],m[:,1],m[:,0]],np.c_[F[:,2],m[:,2],m[:,1]],m])
    return sp.vstack([P,E]).tocsr(), F2
S1,F1 = loop(F,len(V)); S2,F2 = loop(F1,S1.shape[0]); S = S2@S1; nv0=len(V)
C = V.copy()
for _ in range(3): C += .75*(V-(S@C)[:nv0])
V, W, F = S@C, S@W, F2
W = np.maximum(W,0); W /= W.sum(1,keepdims=True)

def normals(V,F):
    n = np.cross(V[F[:,1]]-V[F[:,0]], V[F[:,2]]-V[F[:,0]]); o=np.zeros_like(V)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
def adj(F,nv):
    ue,_=edges(F); A=sp.csr_matrix((np.ones(2*len(ue)),(np.r_[ue[:,0],ue[:,1]],np.r_[ue[:,1],ue[:,0]])),shape=(nv,nv))
    return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def taubin(V,F,it,mask=1.):
    A=adj(F,len(V)); mask=np.broadcast_to(np.asarray(mask,float),(len(V),))[:,None]
    for _ in range(it):
        V=V+.5*mask*(A@V-V); V=V-.52*mask*(A@V-V)
    return V
V = taubin(V,F,6)

ss = lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---------- 指尖坐标系与解析形状 ----------
FN=['thumb','index','middle','ring','pinky']; DJ=[3,8,13,18,23]
tips=[]
for name,dj in zip(FN,DJ):
    o=jpos[dj]; s=jpos[dj+1]-o; s/=np.linalg.norm(s)
    y=qmat(jrot[dj])[:,1]; y=y-s*(y@s); y/=np.linalg.norm(y); x=np.cross(y,s)  # x 侧向 y 指背 s 指尖
    R=np.stack([x,y,s],1)  # 列为轴
    w=W[:,dj]+W[:,dj+1]; L=(V-o)@R; sel=w>.5; q=L[sel]
    mid=q[(q[:,2]>np.percentile(q[:,2],20))&(q[:,2]<np.percentile(q[:,2],60))]
    cx=(mid[:,0].min()+mid[:,0].max())/2; a=(mid[:,0].max()-mid[:,0].min())/2; yt=mid[:,1].max(); yb=mid[:,1].min(); se=q[:,2].max()
    print(name,'cx %.1f a %.2f top %.2f bot %.2f s %.1f..%.1f'%(cx,a,yt,yb,q[:,2].min(),se), 'dorsal', np.round(y,2))
    tips.append(dict(name=name,j=dj,o=o+x*cx+y*(yt+yb)/2,R=R,a=a,h=(yt-yb)/2,se=se))
if '--info' in sys.argv: sys.exit()

for T in tips:
    a=T['a']; th=T['name']=='thumb'
    # 理想化指尖：略收窄、饱满
    T['a']=a=np.clip(a*.97, 6.0 if T['name']!='pinky' else 5.4, 9.9 if th else 7.3); T['h']=np.clip(T['h'],a*.80,a*.92)
    T['se']+=1.2; se=T['se']; 
    T['W']=a*(1.74 if th else 1.66); T['L']=a*(1.72 if th else 1.95)      # 甲宽、甲床长
    T['Rc']=a*(1.02 if th else .94)                                      # 横向弧半径
    T['sc']=se-T['L']-a*.16                                              # 甲根位置
    T['tilt']=np.radians(9)
    T['kl']=1/(a*9)                                                      # 纵向曲率
def axes(T,s):
    k=ss(-2,T['se'],s); a=T['a']*(1+.05*np.exp(-((s-T['se']*.55)/6)**2)-.10*k); return a, T['h']*(1-.05*k), T['h']*(1.02+.10*np.exp(-((s-T['se']*.6)/6)**2)-.06*k)
def implicit(T,p):
    x,y,s=p.T; a,ht,hb=axes(T,s); s1=T['se']-T['a']*1.15; q=np.maximum(0,s-s1)/(T['se']-s1); n=2.25
    # 背侧收尖更早：y>0 时指尖下压
    yy=y+ T['h']*.22*q**2
    h=np.where(yy>0,ht,hb)
    return (np.abs(x/a)**n+np.abs(yy/h)**n+q**n+1e-9)**(1/n)-1
def project(T,p,it=10):
    for _ in range(it):
        f=implicit(T,p); g=np.stack([(implicit(T,p+d)-f)/1e-3 for d in np.eye(3)*1e-3],1)
        p=p-(f/np.maximum((g*g).sum(1),1e-9))[:,None]*g
    return p
def nailY0(T): # 甲根处指背高度
    p=project(T,np.array([[0,T['h'],T['sc']]])); return p[0,1]
for T in tips: T['y0']=nailY0(T)-.25
def nail_coord(T,p):  # 指尖局部 -> 甲坐标 (x, 高 h, 沿甲 l)
    c,s_=np.cos(T['tilt']),np.sin(T['tilt']); dy=p[:,1]-T['y0']; ds=p[:,2]-T['sc']
    l=ds*c-dy*s_; h=ds*s_+dy*c; return p[:,0],h,l
def nail_inv(T,x,h,l):
    c,s_=np.cos(T['tilt']),np.sin(T['tilt']); return np.stack([x,T['y0']+h*c-l*s_,T['sc']+l*c+h*s_],1)
def plate(T,x,l):
    R=T['Rc']; xx=np.clip(np.abs(x),0,R*.985); return np.sqrt(R*R-xx*xx)-R - T['kl']*np.maximum(l,0)**2*.5
def outline_d(T,x,l): # 甲板可见轮廓的近似有符号距离（内负外正），近端圆弧、侧边直、远端开放
    hw=T['W']/2; r=hw*.92; cy=r*.80
    ex=np.abs(x)/hw; ey=(cy-l)/cy
    side=np.abs(x)-hw
    rad=np.sqrt(ex**2+np.maximum(ey,0)**2); g=np.sqrt((ex/hw)**2+(np.maximum(ey,0)/cy)**2)/np.maximum(rad,1e-6)
    prox=(rad-1)/np.maximum(g,1e-6)
    return np.where(l<cy,prox,side)

# ---------- 自适应细分 ----------
def locals_(V):
    out=[]
    for T in tips: out.append((V-T['o'])@T['R'])
    return out
own=lambda W,T: ss(.35,.8,W[:,T['j']]+W[:,T['j']+1])
knuck=[(7,6.0,.36),(12,6.4,.36),(17,6.0,.36),(22,5.2,.34),(8,4.,.36),(13,4.,.36),(18,4.,.36),(23,3.6,.34),(3,6.,.38)]
JX=[qmat(q) for q in jrot]
def target(V,W):
    t=np.full(len(V),1.7)
    dor=JX[11][:,1]; 
    for j,r,sz in knuck:
        d=np.linalg.norm(V-(jpos[j]+JX[j][:,1]*r),axis=1); t=np.minimum(t,sz+1.2*ss(r*1.0,r*2.2,d))
    for T,L in zip(tips,locals_(V)):
        w=own(W,T); x,h,l=nail_coord(T,L); d=outline_d(T,x,l); top=(h>-T['h']*1.0)
        near=np.where(top&(l<T['L']+1),.17+.45*ss(.7,3.2,np.abs(d-.2)),.75)
        t=np.where(w>.3,np.minimum(t,near),t)
    return t
def refine(V,W,F):
    ue,fe=edges(F); m=(V[ue[:,0]]+V[ue[:,1]])/2; mw=(W[ue[:,0]]+W[ue[:,1]])/2
    ln=np.linalg.norm(V[ue[:,0]]-V[ue[:,1]],axis=1); mark=ln>target(m,mw)*1.35
    # 最长边传播，避免狭长三角
    for _ in range(6):
        L=ln[fe]; lg=np.argmax(L,1); anym=mark[fe].any(1); new=fe[np.arange(len(F)),lg][anym]; k=mark.sum(); mark[new]=True
        if mark.sum()==k: break
    if not mark.any(): return V,W,F,0
    N=normals(V,F); a,b_=ue[mark,0],ue[mark,1]; p=m[mark]
    pa=p-((p-V[a])*N[a]).sum(1,keepdims=True)*N[a]; pb=p-((p-V[b_])*N[b_]).sum(1,keepdims=True)*N[b_]
    p=p*.35+.65*(pa+pb)/2
    idx=np.full(len(ue),-1); idx[mark]=len(V)+np.arange(mark.sum())
    M=idx[fe]; cnt=(M>=0).sum(1); out=[F[cnt==0]]
    f=F[cnt==3]; q=M[cnt==3]; out+= [np.c_[f[:,0],q[:,0],q[:,2]],np.c_[f[:,1],q[:,1],q[:,0]],np.c_[f[:,2],q[:,2],q[:,1]],q]
    for k in range(3):
        k1,k2=(k+1)%3,(k+2)%3
        s=(cnt==1)&(M[:,k]>=0); f=F[s]; q=M[s,k]; out+=[np.c_[f[:,k],q,f[:,k2]],np.c_[q,f[:,k1],f[:,k2]]]
        s=(cnt==2)&(M[:,k]<0); f=F[s]; q1=M[s,k1]; q2=M[s,k2]   # 边 k1:(k1,k2) 与 k2:(k2,k) 被切
        out+=[np.c_[f[:,k2],q2,q1],np.c_[f[:,k],f[:,k1],q1],np.c_[f[:,k],q1,q2]]
    return np.r_[V,p],np.r_[W,mw[mark]],np.concatenate(out),mark.sum()
def shape_tips(V,W):
    V=V.copy()
    for T in tips:
        L=(V-T['o'])@T['R']; w=own(W,T)*ss(-T['se']*.12,T['se']*.45,L[:,2]); s=w>0
        p=project(T,L[s]); L[s]+= (p-L[s])*w[s][:,None]; V[s]=T['o']+L[s]@T['R'].T
    return V
V=shape_tips(V,W)
for i in range(9):
    V,W,F,k=refine(V,W,F); V=taubin(V,F,1); V=shape_tips(V,W); print('refine',i,len(V),k,flush=True)
    if k<50: break
V=taubin(V,F,3); V=shape_tips(V,W)

# ---------- 雕刻 ----------
rng=np.random.default_rng(5)
def noise(p,f,seed=0,oct=3):
    r=np.random.default_rng(seed); o=np.zeros(len(p)); a=1.
    for _ in range(oct):
        for _ in range(5):
            d=r.normal(size=3); d/=np.linalg.norm(d); o+=a*np.sin(p@d*f*r.uniform(.7,1.4)+r.uniform(0,6.28))/5
        f*=2.03; a*=.5
    return o
N=normals(V,F); blush=np.zeros(len(V)); cav=np.zeros(len(V)); bed=np.zeros(len(V)); H=np.zeros(len(V))
# 指关节横纹：以关节为原点沿骨方向 s
for j,r,sz in knuck:
    R=JX[j]; p=(V-jpos[j])@R; x,y,s=p[:,0],p[:,1],-p[:,2]; big=j in (7,12,17,22,3); parent=W[:,j]+W[:,j-1]
    dorsal=ss(0,.75,N@R[:,1])*ss(.5,.9,parent); half=r*1.15
    fall=np.exp(-(s/(r*.62))**2)*np.exp(-(x/half)**4)
    wob=noise(V,.42,j)*.55
    lines=[-3.4,-1.9,-.5,.9,2.5] if big else [-1.1,.5]
    g=np.zeros(len(V))
    for k,c in enumerate(lines):
        bend=(.085 if c>0 else -.085)*(abs(c)/3)*x*x/ (r*.75)
        dd=(s-c*r/6.2-bend-wob*(.7+.3*np.sin(k*2.1))); wd=.40 if k%2 else .52
        g+=np.exp(-(dd/wd)**2)*(1 if k%2==0 else .6)
    g=np.minimum(g,1.15); amp=(.26 if big else .13)
    H-=amp*g*fall*dorsal; H+=(.42 if big else .10)*np.exp(-(s/(r*.8))**2)*np.exp(-(x/(half*.8))**2)*dorsal*ss(.3,1,dorsal)
    cav=np.maximum(cav,.8*g*fall*dorsal); blush+= (.55 if big else .28)*np.exp(-(s/(r*.95))**2)*dorsal
# 掌指关节 + 伸肌腱
dors=ss(.2,.8,N@JX[11][:,1])
for j in (6,11,16,21):
    p=V-jpos[j]; R=JX[j]; q=p@R; d2=(q[:,0]/6.5)**2+(q[:,2]/7.5)**2
    H+=1.0*np.exp(-d2)*dors; blush+=.5*np.exp(-d2*.8)*dors
    a0=jpos[j]; a1=jpos[0]*.72+jpos[j-1]*.28; ax=a1-a0; Ln=np.linalg.norm(ax); ax/=Ln; t=p@ax; side=np.cross(ax,JX[11][:,1]); sd=p@side
    H+=.42*np.exp(-(sd/2.6)**2)*ss(3,14,t)*(1-ss(Ln*.55,Ln*.95,t))*dors
    H-=.22*np.exp(-((sd-8.5)/4.5)**2)*ss(4,14,t)*(1-ss(Ln*.4,Ln*.8,t))*dors
V=V+N*H[:,None]
# 甲沟、甲皱襞、甲床
sm=np.zeros(len(V))
for T in tips:
    L=(V-T['o'])@T['R']; w=own(W,T)*ss(T['se']*.1,T['se']*.3,L[:,2]); x,h,l=nail_coord(T,L); sc=T['a']/7
    up=ss(-T['h']*.95,-T['h']*.45,h)
    s=(w>.01)&(up>0)&(np.abs(x)<T['W']/2+5*sc); x,h,l,ww,upp=x[s],h[s],l[s],w[s],up[s]
    d=outline_d(T,x,l); yn=plate(T,x,l); LL=T['L']
    inside=yn-.55*sc
    # 皱襞：外缘鼓起再过渡回手指
    prox=ss(LL*.45,0,l)
    lip=(.34+.12*prox)*sc
    m=(1-ss(.25*sc,3.8*sc,d))*ss(-3.0*sc,-.4*sc,h-yn); r0=.75*sc
    crest=yn+lip*np.sqrt(np.clip(1-((np.minimum(d,r0)-r0)/r0)**2,0,1))
    out=h*(1-m)+np.maximum(crest,h*.0+crest)*m
    e=ss(-.14*sc,.16*sc,d); nh=inside*(1-e)+out*e
    # 远端：甲下皮后皮肤落到甲板下
    dist=ss(LL-1.6*sc,LL+.4*sc,l)
    under=yn-.65*sc-np.maximum(l-LL+.5*sc,0)*.62
    nh=nh*(1-dist)+np.minimum(h,under)*dist
    dh=(nh-h)*upp*ss(.02,.5,ww)
    L2=nail_inv(T,x,h+dh,l); ids=np.where(s)[0]; V[ids]=T['o']+L2@T['R'].T
    rim=np.exp(-((d/sc-.7)/1.1)**2)*upp*(1-dist)
    blush[ids]+=.38*rim*ww; sm[ids]=np.maximum(sm[ids],ss(.45*sc,1.1*sc,d)*(1-ss(4*sc,7*sc,d))*ww); cav[ids]=np.maximum(cav[ids],np.exp(-((d/sc-.02)/.16)**2)*upp*(1-dist)); bed[ids]=np.maximum(bed[ids],(1-e)*upp*ww*(1-ss(LL,LL+.6,l)))
    tip=ss(T['se']*.55,T['se'],L[:,2])*own(W,T); blush+=.42*tip*(1-ss(.0,.8,N@T['R'][:,1])*.5)
V=taubin(V,F,1,1)
A_=adj(F,len(V))
for T in tips:
    L=(V-T['o'])@T['R']; x,h,l=nail_coord(T,L); sc=T['a']/7; d=outline_d(T,x,l); w=own(W,T)*ss(T['se']*.15,T['se']*.4,L[:,2]); sm=np.maximum(sm,w*ss(.4*sc,1.*sc,d)*ss(-T['h']*2.2,-T['h']*1.2,h))
for _ in range(48): V=V+.55*sm[:,None]*(A_@V-V)
blush=np.clip(blush+.12*noise(V,.09,77),0,1)
cx=(V-V.mean(0)); 
# ---------- 导出 ----------
A=adj(F,len(V)); 
for _ in range(2): blush=.5*blush+.5*(A@blush)
order=np.argsort(-W,1)[:,:4]; w4=np.take_along_axis(W,order,1); w4/=w4.sum(1,keepdims=True); w8=np.round(w4*255).astype(int); w8[:,0]+=255-w8.sum(1)
mn,mx=V.min(0),V.max(0); q=np.round((V-mn)/(mx-mn)*65535).astype('<u2')
col=np.stack([blush,cav,bed],1); col=np.round(np.clip(col,0,1)*255).astype('u1')
nails=[]
for T in tips:
    c,s_=np.cos(T['tilt']),np.sin(T['tilt']); x,y,s=T['R'].T; ny=y*c+s*s_; nz=s*c-y*s_
    org=T['o']+y*T['y0']+s*T['sc']
    nails.append(dict(name=T['name'],joint=T['j'],origin=org.round(4).tolist(),x=x.round(6).tolist(),y=ny.round(6).tolist(),z=nz.round(6).tolist(),W=round(T['W'],4),L=round(T['L'],4),Rc=round(T['Rc'],4),kl=round(T['kl'],6),a=round(T['a'],4)))
head=dict(nv=len(V),nf=len(F),min=mn.tolist(),max=mx.tolist(),nails=nails,joints=[dict(name=J['nodes'][i]['name'],p=jpos[i].round(4).tolist(),q=jrot[i].round(6).tolist()) for i in range(25)])
hb=json.dumps(head).encode(); hb+=b' '*((4-len(hb)%4)%4)
buf=struct.pack('<I',len(hb))+hb+F.astype('<u4').tobytes()+q.tobytes()+(b'\0'*((4-(len(V)*6)%4)%4))+col.tobytes()+(b'\0'*((4-(len(V)*3)%4)%4))+order.astype('u1').tobytes()+w8.astype('u1').tobytes()
open(os.path.join(ROOT,'src/assets/hand.bin'),'wb').write(buf); print('verts',len(V),'faces',len(F),'MB',len(buf)/1e6)
