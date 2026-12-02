x=1.
skip=int(choice==0)
for block in range(2):
    branch=.2*x
    y=branch+skip*x
    print("block",block+1,"output",round(y,4))
    # scene: graph([(10,70,f"x={x:.2f}",0),(48,22,"0.2x",2),(88,70,f"{y:.2f}",5)],[(0,1),(1,2)]+([(0,2,"+x",True)] if skip else [])),rf"y={branch:.3f}+{skip}\cdot{x:.3f}={y:.3f}","通过残差块","Pass through the block"
    x=y
