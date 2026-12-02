from math import sqrt,log
from random import Random
rng=Random(13)
c=[0,.7,2][choice]
n=[1,1,1]
q=[float(rng.random()<p) for p in (.25,.5,.8)]
for t in range(4,14):
    scores=[v+c*sqrt(log(t)/m) for v,m in zip(q,n)]
    a=scores.index(max(scores))
    r=int(rng.random()<[.25,.5,.8][a])
    n[a]+=1
    q[a]+=(r-q[a])/n[a]
    print("ABC"[a],"score",round(scores[a],3),"reward",r)
    # scene: bars(list("ABC"),scores,a),rf"c={c},\quad U_{{{a+1}}}={scores[a]:.3f},\quad R={r}","选择最大置信上界","Pick the largest upper bound"
