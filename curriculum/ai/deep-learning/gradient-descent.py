from random import Random
rng=Random(17)
ys=[-1,1,3]
eta=[.15,.35,.65][choice]
batch=stochastic=-2
def loss(w):
    return sum((w-y)**2 for y in ys)/6
curve=[(i/10,loss(i/10)) for i in range(-23,34)]
for step in range(8):
    print("batch",round(batch,3),"SGD",round(stochastic,3))
    # scene: plot([(batch,loss(batch),0,"B"),(stochastic,loss(stochastic),5,"S")],[curve],(-2.5,3.5,0,8)),rf"w_B={batch:.3f},\quad w_S={stochastic:.3f}","比较两次更新","Compare the iterates"
    batch-=eta*sum(batch-y for y in ys)/len(ys)
    stochastic-=eta*(stochastic-rng.choice(ys))
