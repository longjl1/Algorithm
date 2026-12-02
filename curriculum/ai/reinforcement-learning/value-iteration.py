reward = [2,6,12][choice]
exits = {2:4, 5:reward}
def move(s,a):
    r,c = divmod(s,3)
    dr,dc = [(0,1),(1,0),(0,-1),(-1,0)][a]
    return max(0,min(1,r+dr))*3 + max(0,min(2,c+dc))
v = [0.0]*6
for sweep in range(5):
    old = v[:]
    policy = [-1]*6
    for s in range(6):
        if s in exits:
            continue
        targets = [exits.get(t,-1)+0.85*old[t] for t in [move(s,a) for a in range(4)]]
        v[s] = max(targets)
        policy[s] = targets.index(v[s])
    print("V(start) =", round(v[0],3))
    # scene: grid(v,3,0,policy),rf"V_{{{sweep+1}}}(s_0)={v[0]:.3f},\quad R_5={reward}","传播出口价值","Propagate exit values"
