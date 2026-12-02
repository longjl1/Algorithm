from math import exp,tanh
def f(x):
    return [max(0,x),1/(1+exp(-x)),tanh(x)][choice]
curve = [(i/10,f(i/10)) for i in range(-30,31)]
for z in (-2,-1,0,1,2):
    a=f(z)
    slope=[float(z>0),a*(1-a),1-a*a][choice]
    print("activation =", round(a,4), "slope =", round(slope,4))
    # scene: plot([(z,a,5)], [curve], (-3,3,-1.3,3.1)),rf"f({z})={a:.3f},\quad f'({z})\approx {slope:.3f}","移动到下一个输入","Inspect the next input"
