"""
Interval Covering Problem with Exact Budget Constraint

Problem: Cover line segment [0, m] with n intervals to minimize the number of intervals,
given that the total cost must be exactly b.

Approach: Dynamic Programming
- dp[cost] maintains states: list of (reach, min_intervals)
  where reach = rightmost point covered, min_intervals = minimum intervals to achieve this reach
- For each cost value, we keep only Pareto-optimal states
  (states where no other state dominates it)
"""

import sys
input = sys.stdin.readline

def solve(n, m, b, l, r, c):
    """
    Find minimum intervals to cover [0, m] with total cost exactly b.
    
    Args:
        n: number of intervals
        m: right boundary to cover
        b: exact budget constraint
        l: list of left endpoints
        r: list of right endpoints
        c: list of costs
    
    Returns:
        Minimum number of intervals, or -1 if impossible
    """
    # dp[cost] = list of (reach, intervals) pairs
    # reach: rightmost covered point, intervals: number of intervals used
    dp = {0: [(0, 0)]}

    # Sort intervals by left endpoint for greedy exploration
    intervals = sorted(zip(l, r, c))

    for left, right, cost in intervals:
        new_states = {}
        
        for curr_cost in list(dp):
            # Skip if adding this interval exceeds budget
            if curr_cost + cost > b:
                continue

            # Try adding this interval to each existing state
            for reach, cnt in dp[curr_cost]:
                # Only add if interval covers the current gap
                if reach >= left:
                    new_cost = curr_cost + cost
                    new_reach = max(reach, right)
                    new_cnt = cnt + 1

                    if new_cost not in new_states:
                        new_states[new_cost] = []
                    new_states[new_cost].append((new_reach, new_cnt))

        # Merge new states into dp
        for new_cost, states in new_states.items():
            if new_cost not in dp:
                dp[new_cost] = []
            dp[new_cost].extend(states)

        # Prune dominated states to reduce memory usage
        for cost_val in dp:
            # Sort by reach (descending), then by intervals (ascending)
            dp[cost_val] = sorted(dp[cost_val], reverse=True)
            
            pruned = []
            best_intervals = float('inf')
            
            # Keep state if it has fewer intervals than previously seen
            for rch, cnt in dp[cost_val]:
                if cnt < best_intervals:
                    pruned.append((rch, cnt))
                    best_intervals = cnt
            
            dp[cost_val] = pruned

    # Check if exact budget is achievable
    if b not in dp:
        return -1

    # Find minimum intervals that fully cover [0, m]
    ans = float('inf')
    for reach, cnt in dp[b]:
        if reach >= m:
            ans = min(ans, cnt)

    return ans if ans != float('inf') else -1


if __name__ == "__main__":
    try:
        # Read input
        n = int(input())
        m = int(input())
        b = int(input())
        
        l = [int(input()) for _ in range(n)]
        r = [int(input()) for _ in range(n)]
        c = [int(input()) for _ in range(n)]
        
        # Solve and print result
        result = solve(n, m, b, l, r, c)
        print(result)
    except:
        pass
