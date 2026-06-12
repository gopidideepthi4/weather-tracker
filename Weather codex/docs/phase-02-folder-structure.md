# Phase 2: Complete Project Folder Structure

## 1. Purpose

This phase creates the production-grade monorepo structure for the Enterprise Weather Intelligence Platform. The repository is organized by ownership boundary, runtime concern, and deployment lifecycle so frontend, backend, cloud infrastructure, Kubernetes deployment, Helm packaging, monitoring, logging, security, CI/CD, and test assets can evolve independently without becoming tangled.

No application code is implemented in this phase. The structure below is the approved layout that future phases will fill with production-ready source code, configuration, manifests, infrastructure modules, dashboards, security policies, and documentation.

## 2. Root-Level Structure

```text
Weather codex/
  frontend/
  backend/
  infrastructure/
  monitoring/
  logging/
  security/
  ci/
  tests/
  scripts/
  docs/
```

| Path | Responsibility |
| --- | --- |
| `frontend/` | React, TypeScript, Material UI, Redux Toolkit, Axios web application. |
| `backend/` | Node.js, Express.js, TypeScript REST API and domain services. |
| `infrastructure/` | Docker, Kubernetes, Helm, and Terraform assets used to deploy the platform. |
| `monitoring/` | Prometheus, Grafana, alert rules, scrape targets, and dashboard definitions. |
| `logging/` | Elasticsearch, Logstash, and Kibana configuration. |
| `security/` | TLS assets, security policies, vulnerability scanning configuration, and secrets management guidance. |
| `ci/` | Jenkins and GitHub integration files. |
| `tests/` | Cross-service API, load, contract, and end-to-end tests. |
| `scripts/` | Operational scripts for local development, deployment, and security automation. |
| `docs/` | Architecture, deployment, runbook, diagram, and phase documentation. |

## 3. Frontend Structure

```text
frontend/
  public/
    assets/
      images/
      icons/
    config/
  src/
    app/
    assets/
      images/
      icons/
    components/
      common/
      layout/
      forms/
      charts/
      weather/
      admin/
    features/
      auth/
        pages/
        components/
        services/
        store/
      dashboard/
        pages/
        components/
      weather/
        pages/
        components/
        services/
        store/
      favorites/
        pages/
        components/
      profile/
        pages/
        components/
      analytics/
        pages/
        components/
      admin/
        pages/
        components/
        services/
    hooks/
    routes/
    services/
      api/
    store/
    theme/
    types/
    utils/
    constants/
    config/
    environments/
  tests/
    unit/
    integration/
    e2e/
```

| Path | Responsibility |
| --- | --- |
| `frontend/public/assets/images/` | Public runtime image assets served by the web container. |
| `frontend/public/assets/icons/` | Public icon assets that do not need bundler imports. |
| `frontend/public/config/` | Runtime configuration files for environment-specific browser settings. |
| `frontend/src/app/` | App bootstrap, root providers, application shell, and composition entry points. |
| `frontend/src/assets/images/` | Imported image assets processed by the frontend bundler. |
| `frontend/src/assets/icons/` | Imported icon assets processed by the frontend bundler. |
| `frontend/src/components/common/` | Shared reusable UI primitives such as loading states, dialogs, empty states, and error displays. |
| `frontend/src/components/layout/` | App layout, navigation, sidebars, headers, and responsive shell components. |
| `frontend/src/components/forms/` | Reusable form inputs, validation messages, and form wrappers. |
| `frontend/src/components/charts/` | Reusable chart components for weather and analytics dashboards. |
| `frontend/src/components/weather/` | Shared weather presentation components used across forecast, current weather, and history views. |
| `frontend/src/components/admin/` | Shared admin dashboard widgets and tables. |
| `frontend/src/features/auth/` | Authentication pages, auth-specific components, auth API calls, and auth state. |
| `frontend/src/features/dashboard/` | User dashboard screens and dashboard summary components. |
| `frontend/src/features/weather/` | Weather search, current conditions, forecast, history, weather services, and weather state. |
| `frontend/src/features/favorites/` | Favorite location pages and components. |
| `frontend/src/features/profile/` | Profile management pages and components. |
| `frontend/src/features/analytics/` | User-facing API usage and weather analytics views. |
| `frontend/src/features/admin/` | Admin pages, admin components, and admin-only API services. |
| `frontend/src/hooks/` | Typed React hooks for auth, API errors, responsive behavior, and app-level utilities. |
| `frontend/src/routes/` | Public, protected, and role-protected route definitions. |
| `frontend/src/services/api/` | Axios client configuration, interceptors, refresh-token retry behavior, and API contracts. |
| `frontend/src/store/` | Redux Toolkit store setup and shared slices. |
| `frontend/src/theme/` | Material UI theme tokens, typography, palette, and component overrides. |
| `frontend/src/types/` | Shared TypeScript interfaces and frontend domain types. |
| `frontend/src/utils/` | Pure frontend utilities such as date formatting, unit conversion, and error mapping. |
| `frontend/src/constants/` | UI constants, route constants, role constants, and weather display constants. |
| `frontend/src/config/` | Build-time frontend configuration helpers. |
| `frontend/src/environments/` | Environment-specific frontend settings for local, staging, and production builds. |
| `frontend/tests/unit/` | Component, hook, reducer, and utility unit tests. |
| `frontend/tests/integration/` | Integrated frontend tests for auth, routing, API state, and dashboards. |
| `frontend/tests/e2e/` | Browser-level frontend tests that validate user workflows. |

## 4. Backend Structure

```text
backend/
  src/
    config/
    constants/
    controllers/
    services/
    routes/
    middleware/
    models/
    repositories/
    validators/
    dto/
    types/
    utils/
    providers/
      weather/
    jobs/
    metrics/
    logging/
    security/
    audit/
    analytics/
  tests/
    unit/
    integration/
    api/
    fixtures/
  scripts/
```

| Path | Responsibility |
| --- | --- |
| `backend/src/config/` | Environment parsing, database configuration, app configuration, CORS policy, and security configuration. |
| `backend/src/constants/` | Shared backend constants such as roles, token types, audit actions, error codes, and metric names. |
| `backend/src/controllers/` | Express HTTP controllers that translate requests into service calls and return standardized responses. |
| `backend/src/services/` | Business logic for auth, users, profiles, weather, favorites, analytics, audit logs, and admin workflows. |
| `backend/src/routes/` | Versioned REST route definitions and route composition. |
| `backend/src/middleware/` | Authentication, authorization, validation, rate limiting, logging, metrics, request IDs, and error handling. |
| `backend/src/models/` | Mongoose schemas and model definitions. |
| `backend/src/repositories/` | Data access layer wrapping MongoDB queries and aggregation pipelines. |
| `backend/src/validators/` | Request body, query, and params validation schemas. |
| `backend/src/dto/` | Data transfer objects for stable API request and response contracts. |
| `backend/src/types/` | Shared TypeScript types, Express request extensions, and domain interfaces. |
| `backend/src/utils/` | Pure backend utilities such as hashing, token helpers, date helpers, pagination, and response builders. |
| `backend/src/providers/weather/` | External weather provider adapter, provider interfaces, normalization logic, retry logic, and timeout handling. |
| `backend/src/jobs/` | Scheduled or background jobs for cleanup, analytics rollups, and maintenance tasks. |
| `backend/src/metrics/` | Prometheus metric definitions, registry setup, and instrumentation helpers. |
| `backend/src/logging/` | Structured logger configuration and log serialization rules. |
| `backend/src/security/` | Security helpers for headers, token policy, password policy, and request hardening. |
| `backend/src/audit/` | Audit event builders and audit persistence helpers. |
| `backend/src/analytics/` | API usage and user activity aggregation logic. |
| `backend/tests/unit/` | Unit tests for services, utilities, validators, middleware, and adapters. |
| `backend/tests/integration/` | Integration tests that validate MongoDB persistence and service behavior. |
| `backend/tests/api/` | REST API tests for auth, weather, favorites, users, admin, analytics, and audit routes. |
| `backend/tests/fixtures/` | Deterministic test fixtures for users, weather responses, tokens, and audit events. |
| `backend/scripts/` | Backend-specific maintenance and developer scripts. |

## 5. Infrastructure Structure

```text
infrastructure/
  docker/
    frontend/
    backend/
    mongodb/
    observability/
    logging/
  kubernetes/
    base/
      frontend/
      backend/
      mongodb/
      ingress/
      configmaps/
      secrets/
      hpa/
      rbac/
      network-policies/
    overlays/
      dev/
      staging/
      prod/
  helm/
    weather-platform/
      templates/
        frontend/
        backend/
        mongodb/
        ingress/
        configmaps/
        secrets/
        hpa/
        rbac/
        monitoring/
        logging/
      environments/
  terraform/
    backend/
    environments/
      dev/
      staging/
      prod/
    modules/
      vpc/
      subnets/
      security-groups/
      ec2/
      ecr/
      iam/
      alb/
      s3/
      observability/
```

| Path | Responsibility |
| --- | --- |
| `infrastructure/docker/frontend/` | Frontend Dockerfile and production web server container configuration. |
| `infrastructure/docker/backend/` | Backend Dockerfile, runtime image configuration, and container hardening assets. |
| `infrastructure/docker/mongodb/` | Local and non-production MongoDB container configuration. |
| `infrastructure/docker/observability/` | Container configuration for Prometheus, Grafana, and related local observability services. |
| `infrastructure/docker/logging/` | Container configuration for Elasticsearch, Logstash, and Kibana. |
| `infrastructure/kubernetes/base/` | Base Kubernetes manifests shared across environments. |
| `infrastructure/kubernetes/base/frontend/` | Frontend deployment and service manifests. |
| `infrastructure/kubernetes/base/backend/` | Backend deployment and service manifests. |
| `infrastructure/kubernetes/base/mongodb/` | MongoDB Kubernetes manifests for development and controlled non-production use. |
| `infrastructure/kubernetes/base/ingress/` | Ingress and TLS routing manifests. |
| `infrastructure/kubernetes/base/configmaps/` | Non-sensitive application and platform configuration. |
| `infrastructure/kubernetes/base/secrets/` | Secret manifest templates and secret references. |
| `infrastructure/kubernetes/base/hpa/` | Horizontal Pod Autoscaler manifests. |
| `infrastructure/kubernetes/base/rbac/` | Kubernetes service accounts, roles, and role bindings. |
| `infrastructure/kubernetes/base/network-policies/` | Network isolation policies for app, database, monitoring, and logging traffic. |
| `infrastructure/kubernetes/overlays/dev/` | Development environment Kubernetes patches. |
| `infrastructure/kubernetes/overlays/staging/` | Staging environment Kubernetes patches. |
| `infrastructure/kubernetes/overlays/prod/` | Production environment Kubernetes patches. |
| `infrastructure/helm/weather-platform/templates/` | Helm templates for all deployable Kubernetes resources. |
| `infrastructure/helm/weather-platform/environments/` | Helm values files for local, dev, staging, and production releases. |
| `infrastructure/terraform/backend/` | Terraform remote state backend configuration such as S3 and locking strategy. |
| `infrastructure/terraform/environments/` | Environment entry points for AWS infrastructure provisioning. |
| `infrastructure/terraform/modules/` | Reusable Terraform modules for AWS infrastructure components. |

## 6. Kubernetes Structure

The Kubernetes structure separates base resources from environment overlays. This supports repeatable deployment while still allowing different replica counts, resource limits, hostnames, certificates, secrets, and autoscaling behavior per environment.

```text
infrastructure/kubernetes/base/
  frontend/
  backend/
  mongodb/
  ingress/
  configmaps/
  secrets/
  hpa/
  rbac/
  network-policies/

infrastructure/kubernetes/overlays/
  dev/
  staging/
  prod/
```

Production rules for later phases:

- Frontend and backend run as stateless deployments.
- MongoDB uses environment-appropriate deployment strategy.
- Ingress terminates HTTPS.
- Secrets are never committed with real values.
- Every workload receives resource requests and limits.
- Every app deployment receives liveness and readiness probes.
- Backend and frontend deployments receive autoscaling configuration.
- Network policies restrict pod-to-pod traffic.

## 7. Terraform Structure

```text
infrastructure/terraform/
  backend/
  environments/
    dev/
    staging/
    prod/
  modules/
    vpc/
    subnets/
    security-groups/
    ec2/
    ecr/
    iam/
    alb/
    s3/
    observability/
```

| Module | Responsibility |
| --- | --- |
| `vpc/` | AWS VPC, routing boundaries, CIDR configuration, and network foundation. |
| `subnets/` | Public and private subnet creation across availability zones. |
| `security-groups/` | Least-privilege network access rules for load balancer, compute, and platform services. |
| `ec2/` | EC2 instances or node hosts for the Kubernetes runtime target defined in later phases. |
| `ecr/` | AWS ECR repositories for frontend and backend container images. |
| `iam/` | IAM roles, policies, instance profiles, and least-privilege CI/CD access. |
| `alb/` | Application Load Balancer and listener configuration. |
| `s3/` | S3 buckets for Terraform state, artifacts, logs, or static deployment assets as needed. |
| `observability/` | Cloud-side observability support resources for logs, metrics, and alert integrations. |

## 8. Monitoring Structure

```text
monitoring/
  prometheus/
    rules/
    targets/
  grafana/
    dashboards/
    datasources/
  alertmanager/
```

| Path | Responsibility |
| --- | --- |
| `monitoring/prometheus/rules/` | Alerting rules for API health, latency, errors, auth failures, pod restarts, and provider failures. |
| `monitoring/prometheus/targets/` | Scrape target configuration for app and infrastructure metrics. |
| `monitoring/grafana/dashboards/` | JSON dashboard definitions for platform, API, Kubernetes, MongoDB, security, and business metrics. |
| `monitoring/grafana/datasources/` | Grafana data source provisioning. |
| `monitoring/alertmanager/` | Alert routing and notification configuration. |

## 9. Logging Structure

```text
logging/
  elasticsearch/
  logstash/
    pipeline/
    config/
  kibana/
    dashboards/
    config/
```

| Path | Responsibility |
| --- | --- |
| `logging/elasticsearch/` | Elasticsearch index, retention, and local runtime configuration. |
| `logging/logstash/pipeline/` | Logstash pipeline definitions for parsing structured app, access, audit, and system logs. |
| `logging/logstash/config/` | Logstash runtime configuration. |
| `logging/kibana/dashboards/` | Kibana dashboards and saved objects for search and analysis. |
| `logging/kibana/config/` | Kibana runtime and provisioning configuration. |

## 10. Security Structure

```text
security/
  certs/
  policies/
  scanning/
    trivy/
    dependencies/
  secrets-management/
```

| Path | Responsibility |
| --- | --- |
| `security/certs/` | Local development certificates and certificate management documentation. Production certificates are issued by managed AWS or cluster-integrated certificate tooling. |
| `security/policies/` | Security policies for RBAC, container hardening, network controls, password policy, and operational access. |
| `security/scanning/trivy/` | Container scanning configuration and allow/deny policy. |
| `security/scanning/dependencies/` | Dependency scanning configuration for frontend and backend package ecosystems. |
| `security/secrets-management/` | Secret naming, rotation, injection, and AWS/Kubernetes integration strategy. |

## 11. CI/CD Structure

```text
ci/
  jenkins/
    scripts/
  github/
```

| Path | Responsibility |
| --- | --- |
| `ci/jenkins/scripts/` | Jenkins helper scripts for build, test, scan, Docker push, Kubernetes deploy, verification, and rollback. |
| `ci/github/` | GitHub webhook and repository integration guidance used by the Jenkins pipeline phase. |

## 12. Cross-Service Test Structure

```text
tests/
  api/
  load/
    k6/
  contract/
  e2e/
```

| Path | Responsibility |
| --- | --- |
| `tests/api/` | Cross-service API test suites against running environments. |
| `tests/load/k6/` | k6 load tests for auth, weather search, forecast, analytics, and admin endpoints. |
| `tests/contract/` | API contract tests that protect frontend-backend compatibility. |
| `tests/e2e/` | End-to-end tests that validate production-like user journeys. |

## 13. Operations Script Structure

```text
scripts/
  dev/
  deploy/
  security/
```

| Path | Responsibility |
| --- | --- |
| `scripts/dev/` | Local developer automation for setup, local services, seed data, and cleanup. |
| `scripts/deploy/` | Deployment automation helpers for Kubernetes, Helm, and Terraform workflows. |
| `scripts/security/` | Security automation such as scan wrappers, certificate checks, and secret audits. |

## 14. Documentation Structure

```text
docs/
  diagrams/
  runbooks/
  architecture/
  deployment/
  phase-01-architecture.md
  phase-02-folder-structure.md
```

| Path | Responsibility |
| --- | --- |
| `docs/diagrams/` | Mermaid diagrams and exported architecture visuals. |
| `docs/runbooks/` | Incident response, rollback, troubleshooting, and operational procedures. |
| `docs/architecture/` | Long-form architecture decisions, component guides, and design notes. |
| `docs/deployment/` | Environment setup and production deployment guides. |
| `docs/phase-01-architecture.md` | Phase 1 architecture blueprint. |
| `docs/phase-02-folder-structure.md` | Phase 2 folder structure contract. |

## 15. Phase 2 Acceptance Criteria

Phase 2 is complete when:

- Frontend structure exists.
- Backend structure exists.
- Infrastructure structure exists.
- Kubernetes base and environment overlay structure exists.
- Helm chart structure exists.
- Terraform backend, environment, and module structure exists.
- Monitoring structure exists.
- Logging structure exists.
- Security structure exists.
- CI/CD structure exists.
- Cross-service test structure exists.
- Operational script structure exists.
- Documentation structure exists.
- Every created structure has a defined ownership boundary and production responsibility.

