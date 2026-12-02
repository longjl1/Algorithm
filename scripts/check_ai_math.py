"""Numerical invariants for the browser's precomputed teaching examples."""
from math import isclose

def check(slug, variants):
    outputs = {tuple(frame['out'] for frame in trace) for trace in variants}
    assert len(outputs) > 1, f'{slug}: choices must change a calculation'
    if slug in ('self-attention', 'causal-attention'):
        for option, trace in enumerate(variants):
            for f in trace:
                scene = f['scene']
                grid = scene['items'][0] if scene['kind'] == 'panels' else scene
                for i in range(3):
                    row = grid['values'][3*i:3*i+3]
                    assert min(row) >= 0 and isclose(sum(row), 1)
                    if slug == 'causal-attention' and option == 0:
                        assert all(w == 0 for w in row[i+1:])
    if slug in ('sarsa', 'q-learning'):
        expected = [0.9, 4.5] if slug == 'sarsa' else [4.5, 4.5]
        for trace, target in zip(variants, expected):
            assert isclose(trace[0]['scene']['values'][0], 0.5 * target)
            assert trace[-1]['out'].startswith('target 2 ')
    if slug == 'dqn':
        assert variants[1][0]['out'].startswith('fitted target 3 ')
        for trace in variants:
            initial, updated, copied = [f['scene']['values'] for f in trace]
            assert initial[2:] == updated[2:]
            assert updated[:2] == copied[:2] == copied[2:]
    if slug in ('value-iteration', 'policy-iteration'):
        for trace in variants:
            last = trace[-1]['scene']
            assert all(last['values'][s] == 0 and last['arrows'][s] == -1 for s in (2,5))
        assert variants[0][-1]['scene']['arrows'][1] != variants[-1][-1]['scene']['arrows'][1]
    if slug == 'xor':
        for option, trace in enumerate(variants):
            a,b = divmod(option,2)
            assert abs(float(trace[-1]['out'].split()[-1])-(a^b)) < 0.15
