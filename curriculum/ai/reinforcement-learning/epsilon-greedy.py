from random import Random
rng=Random(5)
eps=[.1,.5,1.][choice]
q=[0.,0.,0.]
counts=[0]*3
for t in range(12):
    explore=rng.random()<eps
    a=rng.randrange(3) if explore else q.index(max(q))
    reward=int(rng.random()<[.28,.52,.72][a])
    counts[a]+=1
    q[a]+=(reward-q[a])/counts[a]
    print("ABC"[a],"reward",reward,"mean",round(q[a],3))
    # scene: bars(list("ABC"),q,a),rf"\varepsilon={eps},\quad R={reward},\quad Q_{{{a+1}}}={q[a]:.3f}",("探索" if explore else "利用当前估值"),("Explore" if explore else "Exploit the estimate")
