exits={2:4,5:[2,6,12][choice]}
policy=[0,0,-1,0,0,-1]
def target(s,a,v):
    r,c=divmod(s,3)
    dr,dc=[(0,1),(1,0),(0,-1),(-1,0)][a]
    t=3*max(0,min(1,r+dr))+max(0,min(2,c+dc))
    return exits.get(t,-1)+.85*v[t]
v=[0.]*6
for iteration in range(6):
    for k in range(300):
        new=[0 if s in exits else target(s,policy[s],v) for s in range(6)]
        gap=max(abs(a-b) for a,b in zip(v,new))
        v=new
        if gap<1e-9:
            break
    print("evaluated",iteration,round(v[0],3))
    # scene: grid(v,3,0,policy),rf"V^\pi(0)={v[0]:.3f}","评估固定策略","Evaluate the policy"
    old=policy[:]
    for s in (0,1,3,4):
        scores=[target(s,a,v) for a in range(4)]
        policy[s]=scores.index(max(scores))
    print("improved",policy)
    # scene: grid(v,3,0,policy),rf"N_{{\rm changed}}={sum(a!=b for a,b in zip(policy,old))}","改进动作","Improve actions"
    if policy==old:
        break
