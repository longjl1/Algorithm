from math import exp
w=[-0.7,0.55,0.25,-0.35,0.8,-0.15,0.4,-0.6,0.2]
def sigmoid(z):
    return 1/(1+exp(-z))
def forward(x,y):
    h=sigmoid(w[0]*x+w[1]*y+w[2])
    k=sigmoid(w[3]*x+w[4]*y+w[5])
    return h,k,sigmoid(w[6]*h+w[7]*k+w[8])
for epoch in range(5001):
    if epoch in (0,100,1000,3000,5000):
        x,y=divmod(choice,2)
        h,k,p=forward(x,y)
        print("epoch",epoch,"prediction",round(p,4))
        # scene: graph([(8,30,str(x),0),(8,72,str(y),0),(49,25,f"{h:.2f}",2),(49,75,f"{k:.2f}",2),(91,50,f"{p:.2f}",5)],[(0,2),(0,3),(1,2),(1,3),(2,4),(3,4)]),rf"\hat y({x},{y})={p:.4f},\quad y={x^y}","读取网络激活","Read network activations"
    for x,y in ((0,0),(0,1),(1,0),(1,1)):
        h,k,p=forward(x,y)
        d=(p-(x^y))*p*(1-p)
        a,b=d*w[6]*h*(1-h),d*w[7]*k*(1-k)
        grad=[a*x,a*y,a,b*x,b*y,b,d*h,d*k,d]
        w=[v-0.8*g for v,g in zip(w,grad)]
