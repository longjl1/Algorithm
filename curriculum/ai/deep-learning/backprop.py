x,w,y = choice+1,0.8,1
z=w*x
error=z-y
loss=error**2/2
for j,value in enumerate([loss,error,error*x]):
    print(["L","dL/dz","dL/dw"][j],"=",round(value,4))
    # scene: graph([(8,25,"x="+str(x),0),(8,75,"w=.8",0),(43,50,f"z={z:.1f}",2),(84,50,f"L={loss:.2f}",5)],[(0,2),(1,2,"x",j==2),(2,3,"z−y",j==1)]),rf"L={loss:.3f},\quad \frac{{\partial L}}{{\partial w}}=({z:.2f}-1){x}={error*x:.3f}",["计算损失","回传到预测","回传到权重"][j],["Compute loss","Backpropagate to prediction","Backpropagate to weight"][j]
