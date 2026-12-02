gamma=[.2,.6,1.][choice]
estimate=0.
returns=[]
for n,episode in enumerate([[-1,4],[-1,-1,6],[-1,2],[-1,-1,8]],1):
    g=sum(gamma**i*r for i,r in enumerate(episode))
    returns.append(g)
    estimate+=(g-estimate)/n
    print("return",round(g,3),"mean",round(estimate,3))
    # scene: bars(list(range(1,n+1)),returns,n-1),rf"G_{n}={g:.3f},\quad V_{n}={estimate:.3f}","结算一次回合","Finish an episode"
