def solve(n, m, b, l, r, c):
    # dp[cost] = list of (reach, min_intervals) pairs
    # reach: rightmost point covered, min_intervals: minimum intervals to achieve this reach
    dp = {0: [(0, 0)]}

    for L, R, cost in sorted(zip(l, r, c)):
        new_states = {}
        for curr_cost in list(dp):
            if curr_cost + cost > b:
                continue

            for reach, cnt in dp[curr_cost]:
                # Only add interval if it covers the current gap (reach >= L)
                if reach >= L:
                    nc = curr_cost + cost
                    nr = max(reach, R)
                    nn = cnt + 1

                    if nc not in new_states:
                        new_states[nc] = []
                    new_states[nc].append((nr, nn))

        # Merge new states into dp
        for nc, states in new_states.items():
            if nc not in dp:
                dp[nc] = []
            dp[nc].extend(states)

        # Prune dominated states: keep only Pareto optimal (max reach for min intervals)
        for curr_cost in dp:
            dp[curr_cost] = sorted(dp[curr_cost], reverse=True)
            pruned = []
            best_cnt = float('inf')
            for rch, ct in dp[curr_cost]:
                if ct < best_cnt:
                    pruned.append((rch, ct))
                    best_cnt = ct
            dp[curr_cost] = pruned

    if b not in dp:
        return -1

    ans = float('inf')
    for reach, cnt in dp[b]:
        if reach >= m:
            ans = min(ans, cnt)

    return ans if ans != float('inf') else -1

if __name__ == "__main__":
    n = int(input())
    m = int(input())
    b = int(input())
    l = [int(input()) for _ in range(n)]
    r = [int(input()) for _ in range(n)]
    c = [int(input()) for _ in range(n)]
    print(solve(n, m, b, l, r, c))