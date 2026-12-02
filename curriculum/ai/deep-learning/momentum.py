w,v=3.,0.
beta=[0,.5,.9][choice]
curve=[(i/10,(i/10)**2/2) for i in range(-35,36)]
for t in range(10):
    print("w =", round(w,4), "v =", round(v,4))
    # scene: plot([(w,w*w/2,5,"w")],[curve],(-3.5,3.5,0,6.3)),rf"\beta={beta},\quad v={v:.3f},\quad w={w:.3f}","沿损失曲线移动","Move along the loss curve"
    v=beta*v+w
    w-=.3*v
