# Security instructions

Never print secrets or sensitive records. Validate untrusted input; parameterize queries; verify authn/authz per object and tenant, CSRF/CORS as relevant, file limits, path handling, SSRF and redacted logging. Do not disable security checks to pass tests.
