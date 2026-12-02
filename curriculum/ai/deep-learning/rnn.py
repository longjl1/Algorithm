from math import tanh
tokens=["AAB","ABA","BAA"][choice]
h=0.
history=[h]
for i,token in enumerate(tokens):
    x=1 if token=="A" else -1
    old=h
    h=tanh(.6*h+x)
    history.append(h)
    print(token,"hidden =",round(h,4))
    # scene: graph([(8+j*28,50,f"{v:.2f}",5 if j==i+1 else 2) for j,v in enumerate(history)],[(j,j+1,tokens[j],j==i) for j in range(i+1)]),rf"h_{{{i+1}}}=\tanh(0.6\cdot {old:.2f}+({x}))={h:.3f}","读入符号 "+token,"Read token "+token
