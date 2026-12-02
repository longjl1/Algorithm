y = [-1,0,2,1,3]
eta = [0.2,0.5,1.0][choice]
pred = [sum(y)/len(y)]*len(y)
for stage in range(5):
    if stage:
        residual = [a-b for a,b in zip(y,pred)]
        candidates = []
        for k in range(1,len(y)):
            h = [sum(residual[:k])/k]*k+[sum(residual[k:])/(len(y)-k)]*(len(y)-k)
            candidates.append((sum((a-b)**2 for a,b in zip(residual,h)),h))
        h = min(candidates)[1]
        pred = [p+eta*v for p,v in zip(pred,h)]
    mse = sum((a-b)**2 for a,b in zip(y,pred))/len(y)
    print("MSE =", round(mse,4))
    # scene: plot([(i,v,0) for i,v in enumerate(y)],[[(i,p) for i,p in enumerate(pred)]]+ [[(i,p),(i,v)] for i,(p,v) in enumerate(zip(pred,y))],(-1,5,-2,4)),rf"m={stage},\quad\eta={eta},\quad\mathrm{{MSE}}={mse:.4f}","查看当前残差","Inspect residuals"
