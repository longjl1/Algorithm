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
### Example of Merging Two Sorted Arrays

Assume we have two sorted arrays:
- `a = [1, 3, 5]`
- `b = [2, 4]`

We want to merge them into a new array `c` using the `merge2` function. The size of `c` will be `len(a) + len(b)`, which is 5.

#### Incorrect Condition:

If we use the condition:
```python
if i < len(a) and a[i] <= b[j]:
```

Issue Demonstration:
In step 5 (error occurs) when i = 2 and j = 2:

- `i = 2, j = 2 (at this point, j has gone beyond the length of b)`
- `Comparison: a[2] = 5 vs b[2] (at this point, the array b has no more elements, so accessing b[2] will lead to an "index out of range" error)`





```python

```
