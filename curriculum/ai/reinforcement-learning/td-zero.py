alpha=[.2,.5,1.][choice]
v=[0.,0.,0.]
for episode in range(3):
    for s,t,r in [(0,1,-1),(1,2,5)]:
        target=r if t==2 else r+.9*v[t]
        old=v[s]
        v[s]+=alpha*(target-old)
        print("V",s,"=",round(v[s],3))
        # scene: grid(v,3,s,trail=[s,t]),rf"V({s})={old:.2f}+{alpha}({target:.2f}-{old:.2f})={v[s]:.3f}","更新出发状态","Update the departure state"
