## Insertion-Sort



```python
arr = [3,1,2,4,6,5]

for i in range(len(arr)):
    if i>0:
        k = arr[i]
        j = i-1
        if j>=0 and arr[i]<arr[j]:
            arr[j+1]=arr[j]
            j-=1
        arr[j+1]=k

```


```python
print(arr)
```

    [1, 2, 3, 4, 5, 6]


## Merge-Sort


```python
arr2 = [3,1,2,4,6,5]

# Merge
def merge(ar, p, q, r):
    nl = q-p+1
    nr = r-q
    arr1 = []
    arr2 = []
    for i in range(0, nl):
        arr1.append(ar[p + i])

    # Fill arr2 with elements from ar[q+1..r]
    for j in range(0, nr):
        arr2.append(ar[q + 1 + j])
    i = 0
    j = 0
    k = p
    while i<nl and j<nr:
        if arr1[i]<= arr2[j]:
            ar[k] = arr1[i]
            i+=1
        else:
            ar[k] = arr2[j]
            j+=1
        k+=1
    while i<nl:
        ar[k] = arr1[i]
        i+=1
        k+=1
    while j<nr:
        ar[k] = arr2[j]
        j+=1
        k+=1
        
def merge2(a,b,c):
    i=0
    j=0
    for l in range(0,len(a)+len(b)):
        if i < len(a) and (j >= len(b) or a[i] <= b[j]): #if i < len(a) and a[i] <= b[j]:
            c[l]=a[i]
            i+=1
        else:
            c[l]=b[j]
            j+=1

```


```python
def mergeSort(arr:list):
    if len(arr)<=1: 
        return arr
    mid = len(arr) // 2
    left = mergeSort(arr[:mid])
    right = mergeSort(arr[mid:])

    # Merge two halves into a new sorted array
    sorted_arr = [0] * len(arr)
    merge2(left, right, sorted_arr)

    return sorted_arr

```


```python
print (mergeSort(arr2))
```

    [1, 2, 3, 4, 5, 6]


## Note：
假设我们有两个已排序的数组：\
a = [1, 3, 5] \
b = [2, 4]\
我们想用 merge2 函数将它们合并成一个新数组 c。c 的大小为 len(a) + len(b)，即 5。\
假如我们只用: if i < len(a) and a[i] <= b[j]: \
In step 5（错误出现）when i&j = 2:\
i = 2, j = 2（此时 j 超出了 b 的长度）\
比较：a[2] = 5 与 b[2]（此时 b 数组已经没有元素了，b[2] 访问将导致 "index out of range" 错误）





```python

```
