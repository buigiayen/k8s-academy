# Example only: Student enrollment
Hypothetical scenario, not a confirmed requirement.

Actor: authorized staff at a driving training center.
Goal: create an enrollment associated with a valid student and course.
Scope: create enrollment, validate data, enforce center access, view API result.
Non-goal: payments, licensing integrations, bulk import.
Questions: Which course statuses permit enrollment? Can a student enroll twice? What fields are required? Which roles may enroll? Confirm before implementation.

Illustrative acceptance criteria:
- Given staff authorized for the selected center and valid approved data, when submitting the form, then create one enrollment and return the agreed identifier.
- Given staff from a different center, when enrolling a student outside their authorized scope, then deny the request without disclosing private data.
- Given invalid or duplicate data under the confirmed duplicate rule, when submitting, then return a structured error and preserve existing data.
- Given a failed save, when the request returns an error, then no partial enrollment remains.

Verify exact persistence and API behavior against confirmed application rules.
