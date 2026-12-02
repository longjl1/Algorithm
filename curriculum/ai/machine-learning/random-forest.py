from random import Random
rng = Random(19)
data = [(0,0,0),(0,2,0),(1,1,0),(2,0,1),(1,2,1),(2,2,1)]
q = [(0,0),(2,2),(0,2)][choice]
votes = []
for tree in range(5):
    rows = rng.choices(data,k=len(data))
    axis = rng.randrange(2)
    splits = []
    for cut in (0.5,1.5):
        branches = [[p[2] for p in rows if (p[axis]<=cut)==side] for side in (True,False)]
        if all(branches):
            cost = sum(2*sum(v)*(1-sum(v)/len(v)) for v in branches)
            splits.append((cost,cut,branches))
    if splits:
        _,cut,branches = min(splits)
    else:
        cut,branches = 0.5,[[p[2] for p in rows]]*2
    leaves = [int(sum(v)>len(v)/2) for v in branches]
    side = int(q[axis]>cut)
    votes.append(leaves[side])
    print("A:", votes.count(0), "B:", sum(votes))
    # scene: panels(graph([(50,20,"xy"[axis]+" ≤ "+str(cut),2),(25,78,"AB"[leaves[0]],0),(75,78,"AB"[leaves[1]],5)],[(0,1,"≤",side==0),(0,2,">",side==1)]),bars(["A","B"],[votes.count(0),sum(votes)])),rf"N_A={votes.count(0)},\quad N_B={sum(votes)},\quad\hat y=\mathrm{{{'B' if sum(votes)>len(votes)/2 else 'A'}}}","加入一棵树的票","Add a tree's vote"
