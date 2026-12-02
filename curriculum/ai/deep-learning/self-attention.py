from math import exp,sqrt
tokens=["rain","on","glass"]
v=[[1,0],[0,1],[1,1]]
matrix=[]
for q in v:
    scores=[sum(a*b for a,b in zip(q,k))/sqrt(2) for k in v]
    weights=[exp(s-max(scores)) for s in scores]
    matrix.append([w/sum(weights) for w in weights])
row=matrix[choice]
mix=[0.,0.]
for j,p in enumerate(row):
    mix=[a+p*b for a,b in zip(mix,v[j])]
    print(tokens[j],"weight",round(p,4),"partial",[round(x,3) for x in mix])
    # scene: panels(grid(sum(matrix,[]),3,3*choice+j,trail=list(range(3*choice,3*choice+3))),bars(tokens,row,j)),rf"a_{{{choice+1},{j+1}}}={p:.3f},\quad z_{{\le {j+1}}}=({mix[0]:.2f},{mix[1]:.2f})","读取 "+tokens[j],"Read "+tokens[j]
