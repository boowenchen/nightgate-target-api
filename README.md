# nightgate-target-api

Managed Node.js / TypeScript orders & billing microservice used as the live overnight repair target for [NightGate](https://github.com/boowenchen/nightgate).

- Connected to SonarQube Cloud project `boowenchen_nightgate-target-api` (default `Sonar way` Quality Gate).
- Includes intentional code smells, bugs, a deterministic timer-race flaky test, and protected auth / high-complexity escalation scenarios so NightGate's overnight crew can demonstrate both automated Quality-Gate-verified fixes and honest human escalations.
