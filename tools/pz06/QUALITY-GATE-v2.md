# Quality Gate v2 - PZ06 Paegle

Scenario: AppointmentService.GetAvailableHoursAsync, 20 clients and 70 synthetic appointments, 20 concurrent requests, 3 runs, Release, isolated MySQL 8.0.46.
Accepted: 92bf770 (package 1.0.0). Checked: 39afa09 (package 1.0.1).
NFR-05: correct results and worst run p95 <= 2000 ms.
Regression: worst run p95 must not exceed baseline max p95 + max(20% of baseline max, baseline max-min).
Run gate.ps1 against the saved CSV protocols in results/.
Observed NFR-05 PASS; regression FAIL. Investigate first concurrent-run delay and repeat under identical conditions before deciding on release.
Do not use production or shared databases. Credentials are environment variables only.
