gamma=[0,.5,.95][choice]
rewards=[-1,-1,8]
value=0.
for t,r in enumerate(rewards):
    value+=gamma**t*r
    print("partial return =",round(value,4))
    # scene: grid([0,-1,-1,8],4,t+1,trail=list(range(t+2))),rf"G_{{0:{t+1}}}=\sum_{{i=0}}^{{{t}}}{gamma}^i r_{{i+1}}={value:.3f}","走到下一格","Visit the next state"
