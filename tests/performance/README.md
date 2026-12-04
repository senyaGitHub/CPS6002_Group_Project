# JMeter performance tests

Create a .jmx test plan for GET /api/equipment and GET /api/dashboard.

Suggested experiments:
- Baseline: 1 virtual user, 60 seconds.
- Typical load: 10 virtual users, 60 seconds.
- Increased load: 25 virtual users, 60 seconds.

Record average response time, 90th percentile, throughput and error percentage. State the test environment and do not claim these results represent production capacity.
