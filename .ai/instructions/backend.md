# Backend instructions

Follow current .NET layering; domain must not depend on infrastructure where that is already the pattern. Use async IO and cancellation, DI lifetimes, DTO validation, policy/object authorization and consistent ProblemDetails or existing error contract. Avoid N+1 queries, unbounded lists, sync-over-async and leaking EF entities. Apply CQRS/Dapper only when architecture warrants. Use existing logging and tests.
