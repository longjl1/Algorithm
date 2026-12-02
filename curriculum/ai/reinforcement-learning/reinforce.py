from random import Random
from math import exp
rng=Random(8)
theta=0.
for episode in range(8):
    p=1/(1+exp(-theta))
    a=int(rng.random()<p)
    reward=[-2,1,3][choice] if a else 1
    theta+=.25*reward*(a-p)
    new=1/(1+exp(-theta))
    print("action","AB"[a],"return",reward,"p(B)",round(new,4))
    # scene: bars(["A","B"],[1-new,new],a),rf"G={reward},\quad\theta={theta:.3f},\quad\pi(B)={new:.3f}","采样并更新概率","Sample and update the policy"
