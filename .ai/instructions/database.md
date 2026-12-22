# Database instructions

Use parameterized SQL/EF. Verify sargability, actual query plans where possible, FK/index selectivity, pagination and concurrency. Review migration SQL, backfill, compatibility and rollback; avoid applying to production or changing data outside scope. Use disposable database for tests.
