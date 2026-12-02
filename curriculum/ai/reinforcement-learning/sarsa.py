q=[[0.,0.],[1.,5.]]
for s,a,r,t,next_a in [(0,0,0,1,choice),(1,choice,2,2,0)]:
    target=r if t==2 else r+.9*q[t][next_a]
    old=q[s][a]
    q[s][a]+=.5*(target-old)
    print("target",round(target,3),"Q",round(q[s][a],3))
    # scene: grid(q[0]+q[1],2,2*s+a),rf"y={target:.2f},\quad Q({s},{a})={old:.2f}+0.5({target:.2f}-{old:.2f})={q[s][a]:.2f}","沿实际动作更新","Update from the chosen action"
