# CLAUDE.md

Instructions for Claude Code when working on this project.

## Golden Rule

**Follow existing patterns exactly.** When adding new features or making changes, replicate what already exists rather than inventing new approaches. Study the codebase first.

## Project Structure

```
docs/              → Project documentation (TechDocs)
kubernetes/        → Helm chart for Kubernetes deployment
  templates/       → Kubernetes resource templates
  values.yaml      → Default Helm values
  sit.yaml         → SIT environment overrides
  prod.yaml        → Production environment overrides
catalog-info.yaml  → Backstage service catalog registration
.gitlab-ci.yml     → CI/CD pipeline configuration
```

## Versioning

This project uses **CalVer** (Calendar Versioning): `YYYY.MM.PATCH`

Examples: `2025.01.0`, `2025.01.1`, `2025.06.0`

The version is set by the CI/CD pipeline automatically. Do not manually set versions.

## Kubernetes & Helm

### Environment Configuration

| File          | Purpose                              |
| ------------- | ------------------------------------ |
| `values.yaml` | Default values for all environments  |
| `sit.yaml`    | SIT-specific overrides               |
| `prod.yaml`   | Production-specific overrides        |

### Adding Configuration

1. Add default values to `values.yaml`
2. Override per-environment in `sit.yaml` or `prod.yaml` as needed

## CI/CD Pipeline

The pipeline uses a shared template from `software-engineering/catalyst/pipeline-templates`.

### Environments

| Environment | Namespace | Cluster |
| ----------- | --------- | ------- |
| SIT         | `sit`     | vibe    |
| Production  | `prod`    | vibe    |

### Do NOT Edit Pipeline

The `.gitlab-ci.yml` extends a shared template. Do not:
- Add custom pipeline stages or jobs
- Add deployment steps or database migrations
- Store secrets in plain text

If changes are needed, consult the platform team.

## Backstage Catalog

This project uses `catalog-info.yaml` to register with Backstage, the internal developer portal.

### Keep catalog-info.yaml Up to Date

- **Links**: Update documentation, runbooks, and dashboard URLs when they change
- **Ownership**: Keep team and owner information current
- **Dependencies**: Reflect actual dependencies on other systems
- **Lifecycle**: Update when moving between `experimental`, `production`, or `deprecated`

### Entity Relationships

**CRITICAL: Only modify entity references when using Backstage MCP.**

Do NOT add, remove, or modify any entity references unless:
1. You are using Backstage MCP
2. You know the exact entity reference (e.g., `component:default/auth-service`)
3. You have verified that entity actually exists in Backstage

Entity relationships are defined in `spec.dependsOn`, `spec.providesApis`, `spec.consumesApis`, and similar fields. Never guess or invent entity references.

### Setting Up Backstage MCP

To enable Backstage entity lookups in Claude Code, add the MCP server:

```bash
claude mcp add --transport http backstage https://backstage.rain.network/api/mcp-actions/v1 -H "Authorization: Bearer oxWry7CD+uVZZAorJ1iyzXPah/10UmAi"
```

Restart Claude Code to load the new MCP server.

Once configured, you can search for and verify entity references before adding them to `catalog-info.yaml`.

### For API Projects

API projects should define API entities in `catalog-info.yaml`:

```yaml
---
apiVersion: backstage.io/v1alpha1
kind: API
metadata:
  name: mopai-api-sit
  title: mopai SIT API
spec:
  type: openapi
  lifecycle: experimental
  owner: user:default/llewellyn.ormerod_rain.co.za
  definition:
    $text: https://mopai-sit.vibe.rain.co.za/openapi.json
```

Link the component to API entities using `spec.providesApis`.

## Documentation

All project documentation belongs in the `docs/` folder for TechDocs:

```
docs/
├── index.md           # Main documentation page
├── architecture.md    # System architecture
├── runbooks/          # Operational runbooks
│   ├── deployment.md
│   └── troubleshooting.md
└── decisions/         # ADRs (Architecture Decision Records)
    └── 001-example-decision.md
```

## Observability

Logs are available in Kibana. Use the link in Backstage to view logs filtered by pod name.

Service health is monitored via Gatus:
- SIT: `https://gatus.vibe.rain.co.za/endpoints/ingress_mopai-sit-vibe-rain-co-za`
- PROD: `https://gatus.vibe.rain.co.za/endpoints/ingress_mopai-vibe-rain-co-za`

## Do NOT

- Edit `.gitlab-ci.yml` — the CI config uses a shared template and must not be modified
- Store secrets in code or config files — use GitLab CI/CD variables or Kubernetes secrets
- Invent entity references — only add Backstage relationships when verified via MCP
- Skip documentation — keep `docs/` and `catalog-info.yaml` up to date
