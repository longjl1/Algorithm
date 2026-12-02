from copy import deepcopy
s,a,r,t,done=[(1,0,0,2,False),(2,1,3,0,True),(2,0,-1,1,False)][choice]
w=[.6,1.1]
v=[[.4,.2],[-.1,.7]]
target_w,target_v=w[:],deepcopy(v)
def forward(x,w,v):
    h=[max(0,x*j) for j in w]
    return h,[sum(a*b for a,b in zip(h,row)) for row in v]
h,q=forward(s,w,v)
y=r if done else r+.9*max(forward(t,target_w,target_v)[1])
delta=q[a]-y
for phase in range(3):
    if phase==1:
        back=[delta*b*int(hj>0) for b,hj in zip(v[a],h)]
        v[a]=[b-.1*delta*hj for b,hj in zip(v[a],h)]
        w=[b-.1*g*s for b,g in zip(w,back)]
    if phase==2:
        target_w,target_v=w[:],deepcopy(v)
    online=forward(s,w,v)[1]
    frozen=forward(s,target_w,target_v)[1]
    print("fitted target",round(y,3),"online",round(online[a],3),"target net",round(frozen[a],3))
    # scene: bars(["Q(A)","Q(B)","target(A)","target(B)"],online+frozen,a),rf"y={y:.3f},\quad Q_\theta(s,a)={online[a]:.3f},\quad Q_{{\theta^-}}(s,a)={frozen[a]:.3f}",["计算冻结目标","更新在线网络","同步目标网络"][phase],["Compute frozen target","Update online network","Synchronize networks"][phase]
