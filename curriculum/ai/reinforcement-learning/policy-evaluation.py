p=[.25,.5,.75][choice]
exits={2:4,5:8}
v=[0.]*6
for k in range(7):
    old=v[:]
    for s in (0,1,3,4):
        row,col=divmod(s,3)
        right=3*row+min(2,col+1)
        down=3*min(1,row+1)+col
        v[s]=sum(prob*(exits.get(n,-1)+.85*old[n]) for prob,n in ((p,right),(1-p,down)))
    print("V(start) =",round(v[0],4))
    # scene: grid(v,3,0),rf"\pi(\rightarrow)={p},\quad V_{{{k+1}}}(0)={v[0]:.3f}","按策略加权更新","Average under the policy"
