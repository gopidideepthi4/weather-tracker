# Phase 1: Enterprise Weather Intelligence Platform Architecture

## 1. Executive Summary

The Enterprise Weather Intelligence Platform is a cloud-native weather monitoring, analytics, and administration system designed for production deployment on AWS. It uses a React TypeScript frontend, a Node.js Express TypeScript backend, MongoDB for operational data, JWT-based authentication, role-based authorization, containerized delivery, Kubernetes orchestration, Helm packaging, Terraform-managed infrastructure, Jenkins CI/CD, Prometheus and Grafana observability, and centralized ELK logging.

The platform supports user registration, login, profile management, weather search, current weather, seven-day forecast, historical weather retrieval, favorite locations, admin dashboard workflows, activity tracking, API usage analytics, audit logs, responsive UI behavior, and enterprise error handling.

This architecture is intentionally modular so it can evolve from a single backend service into independent microservices without rewriting the frontend, infrastructure, authentication model, observability stack, or delivery pipeline.

## 2. Phase 1 Deliverables

This phase delivers the production architecture contract for the complete platform. Later phases must implement against this contract unless a future approval explicitly changes the design.

Phase 1 includes:

- Architecture diagram: complete logical system layout across frontend, backend, database, observability, logging, CI/CD, and AWS runtime.
- Component explanation: responsibility boundaries for every major application, infrastructure, security, and DevOps component.
- Data flow diagram: authenticated weather request flow from browser to backend, MongoDB, external weather provider, analytics, audit, metrics, and logs.
- Deployment diagram: production deployment topology across GitHub, Jenkins, ECR, Kubernetes, AWS networking, ingress, application workloads, monitoring, and logging.

### 2.1 Enterprise Architecture Diagram

```mermaid
flowchart TB
    User["End User / Admin"] --> Browser["Browser"]
    Browser --> Frontend["React + TypeScript + Material UI SPA"]
    Frontend --> State["Redux Toolkit + Axios API Layer"]
    State --> Ingress["HTTPS Kubernetes Ingress"]

    Ingress --> Backend["Node.js + Express + TypeScript API"]

    Backend --> Auth["JWT + Refresh Token Auth"]
    Backend --> RBAC["Role-Based Access Control"]
    Backend --> Weather["Weather Domain Services"]
    Backend --> UserDomain["User and Profile Services"]
    Backend --> Analytics["API Usage Analytics Services"]
    Backend --> Audit["Audit Logging Services"]

    Weather --> Provider["External Weather Provider Adapter"]
    Weather --> Cache["Weather Snapshot Cache"]

    Auth --> Mongo["MongoDB"]
    RBAC --> Mongo
    UserDomain --> Mongo
    Weather --> Mongo
    Analytics --> Mongo
    Audit --> Mongo
    Cache --> Mongo

    Backend --> MetricsEndpoint["/metrics Endpoint"]
    Backend --> JsonLogs["Structured JSON Logs"]

    Prometheus["Prometheus"] --> MetricsEndpoint
    Grafana["Grafana"] --> Prometheus

    JsonLogs --> Logstash["Logstash"]
    Logstash --> Elasticsearch["Elasticsearch"]
    Elasticsearch --> Kibana["Kibana"]

    GitHub["GitHub"] --> Jenkins["Jenkins CI/CD"]
    Jenkins --> Scanning["Dependency + Container Scanning"]
    Scanning --> ECR["AWS ECR"]
    ECR --> Kubernetes["Kubernetes Runtime"]
    Kubernetes --> Ingress
```

### 2.2 Component Explanation

| Component | Technology | Production Responsibility |
| --- | --- | --- |
| Frontend SPA | React, TypeScript, Material UI | Provides responsive user and admin interfaces, route protection, API calls, error states, and dashboard workflows. |
| Client State Layer | Redux Toolkit, Axios | Manages authenticated session state, cached weather responses, profile state, analytics views, global notifications, and API retry behavior. |
| Backend API | Node.js, Express.js, TypeScript | Exposes REST APIs, validates requests, enforces authentication and authorization, orchestrates domain services, emits metrics, and writes structured logs. |
| Authentication Module | JWT, refresh tokens, password hashing | Registers users, logs users in, rotates refresh tokens, revokes sessions, blocks disabled users, and protects private APIs. |
| RBAC Module | Express middleware | Restricts admin operations, validates user-owned resource access, and prevents horizontal privilege escalation. |
| Weather Module | Provider adapter pattern | Normalizes current weather, seven-day forecast, historical weather, and location search responses while protecting provider credentials. |
| Analytics Module | MongoDB aggregations | Tracks endpoint usage, user activity, weather searches, provider health, response status, and platform usage trends. |
| Audit Module | Structured audit events | Records security-relevant actions such as login, logout, failed auth, admin user changes, profile updates, and token refresh failures. |
| MongoDB | Operational database | Stores users, refresh tokens, favorites, weather history, API usage, user activity, audit logs, and cached weather snapshots. |
| Docker | Containerization | Packages frontend and backend into reproducible production images with isolated runtime dependencies. |
| Docker Compose | Local orchestration | Runs local development and integration stacks including app services, MongoDB, Prometheus, Grafana, and ELK. |
| Jenkins | CI/CD automation | Builds, tests, scans, packages, pushes images, deploys to Kubernetes, verifies release health, and triggers rollback if verification fails. |
| AWS ECR | Container registry | Stores versioned, scanned frontend and backend container images. |
| Kubernetes | Runtime orchestration | Runs application workloads with deployments, services, ingress, config maps, secrets, probes, rolling updates, and autoscaling. |
| Helm | Release packaging | Templates Kubernetes resources and performs controlled environment-specific deployments and rollbacks. |
| Terraform | Infrastructure as Code | Provisions AWS VPC, subnets, EC2, ECR, IAM, security groups, load balancer, and supporting cloud resources. |
| Prometheus | Metrics collection | Scrapes application and infrastructure metrics for reliability, latency, traffic, errors, and saturation signals. |
| Grafana | Metrics visualization | Displays dashboards for platform health, API usage, authentication, Kubernetes, database, and weather-provider performance. |
| Logstash | Log ingestion | Receives structured logs and transforms them into searchable Elasticsearch records. |
| Elasticsearch | Log storage | Stores application, audit, access, and infrastructure logs with index-based retention strategy. |
| Kibana | Log analysis | Provides searchable log views for incident response, audit review, and troubleshooting. |
| Secrets Management | Kubernetes Secrets, AWS IAM, future AWS Secrets Manager integration | Prevents credentials, signing secrets, provider API keys, and database passwords from being stored in source code. |

### 2.3 Data Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    participant User as User/Admin
    participant UI as React Frontend
    participant API as Express API
    participant Auth as Auth/RBAC Middleware
    participant Mongo as MongoDB
    participant Weather as Weather Provider
    participant Metrics as Prometheus
    participant Logs as ELK Pipeline

    User->>UI: Search weather or open dashboard
    UI->>API: HTTPS request with access token
    API->>Auth: Verify JWT, role, and ownership rules
    Auth->>Mongo: Load user/session state when required
    Mongo-->>Auth: Active user and role details
    Auth-->>API: Authorized request context

    API->>Mongo: Check cached weather snapshot and favorites
    alt Cached weather is valid
        Mongo-->>API: Normalized cached weather data
    else Cache miss or stale cache
        API->>Weather: Request current/forecast/history data
        Weather-->>API: Provider weather response
        API->>API: Normalize provider response
        API->>Mongo: Store weather snapshot/history
    end

    API->>Mongo: Store API usage and user activity
    API->>Mongo: Store audit log when action is security relevant
    API->>Metrics: Expose counters, histograms, and health metrics
    API->>Logs: Emit structured access/application/audit logs
    API-->>UI: Standard success/error API response
    UI-->>User: Render dashboard, weather, analytics, or error state
```

### 2.4 Production Deployment Diagram

```mermaid
flowchart TB
    Developer["Developer"] --> GitHub["GitHub Repository"]
    GitHub --> Jenkins["Jenkins Controller/Agent"]

    Jenkins --> Build["Build Frontend and Backend"]
    Build --> Test["Unit, Integration, API Tests"]
    Test --> Scan["Dependency and Container Security Scans"]
    Scan --> ImageBuild["Docker Multi-Stage Builds"]
    ImageBuild --> ECR["AWS ECR Repositories"]

    Jenkins --> Terraform["Terraform Apply"]
    Terraform --> AWS["AWS Account"]

    subgraph AWS["AWS Account"]
        subgraph VPC["Production VPC"]
            subgraph Public["Public Subnets"]
                ALB["Application Load Balancer"]
                BastionOrJenkinsAccess["Restricted Operations Access"]
            end

            subgraph Private["Private Subnets"]
                K8s["Kubernetes Nodes on EC2"]
                FrontendPods["Frontend Pods"]
                BackendPods["Backend Pods"]
                MongoRuntime["MongoDB Runtime"]
                MonitoringPods["Prometheus + Grafana"]
                LoggingPods["Elasticsearch + Logstash + Kibana"]
            end

            ALB --> K8s
            K8s --> FrontendPods
            K8s --> BackendPods
            BackendPods --> MongoRuntime
            BackendPods --> MonitoringPods
            BackendPods --> LoggingPods
        end

        IAM["IAM Roles and Least-Privilege Policies"]
        S3["S3 for Terraform State / Artifacts"]
        ECR
    end

    ECR --> K8s
    Jenkins --> Helm["Helm Upgrade --Atomic"]
    Helm --> K8s
    K8s --> Verify["Post-Deploy Health Verification"]
    Verify --> Rollback["Helm Rollback on Failure"]
```

## 3. Architecture Principles

- Cloud-native by default: every deployable component runs as an immutable container image.
- Infrastructure as Code: AWS infrastructure is provisioned with Terraform and is reproducible across environments.
- Kubernetes-first delivery: application runtime configuration is controlled through Kubernetes manifests and Helm charts.
- Secure by design: no secrets are committed to source control, JWT access is short lived, privileged operations require explicit roles, and production traffic uses HTTPS.
- Observable by default: every service exposes health checks, metrics, structured logs, correlation IDs, and audit events.
- Environment parity: local Docker Compose, Kubernetes, and AWS deployment use the same application boundaries.
- Least privilege: service accounts, IAM roles, security groups, and RBAC policies are scoped to required actions only.
- Failure-aware design: readiness probes, liveness probes, rolling updates, horizontal scaling, alert rules, and rollback stages are part of the delivery model.
- Testable layers: domain logic, REST APIs, authentication, persistence, CI pipeline, infrastructure modules, and Kubernetes releases all have separate validation points.

## 4. Target Users and Roles

### Anonymous Visitor

- Can view the public application shell.
- Can register a new account.
- Can log in with existing credentials.

### Authenticated User

- Can manage their profile.
- Can search weather by city, country, coordinates, or saved favorite.
- Can view current weather, seven-day forecast, and historical weather.
- Can add, update, and remove favorite locations.
- Can view their own activity history.
- Can view their own API usage summary.

### Admin

- Has all authenticated user capabilities.
- Can view user list, user status, and user activity.
- Can view platform-wide API usage analytics.
- Can view audit logs.
- Can disable or re-enable user accounts.
- Can inspect operational health views exposed by the admin dashboard.

## 5. High-Level System Components

### Frontend Web Application

- React.js with TypeScript.
- Material UI component system.
- Redux Toolkit for client state management.
- RTK Query for API access, caching, loading states, and error handling.
- Role-aware routes for user and admin flows.
- Responsive layout for desktop, tablet, and mobile.
- Secure token storage strategy using access token in memory and refresh token through an HTTP-only secure cookie for production.

### Backend API

- Node.js, Express.js, and TypeScript.
- REST API grouped by bounded domains:
  - Authentication
  - Users
  - Profiles
  - Weather
  - Favorites
  - Admin
  - Audit logs
  - Analytics
  - Health and metrics
- JWT authentication with refresh token rotation.
- Role-based authorization middleware.
- Request validation with schema validation.
- Structured JSON logging with correlation IDs.
- Prometheus metrics endpoint.
- Centralized error handling with sanitized client responses.

### Database

- MongoDB as the operational datastore.
- Mongoose models for:
  - User
  - RefreshToken
  - FavoriteLocation
  - WeatherSearchHistory
  - WeatherSnapshot
  - ApiUsageMetric
  - UserActivity
  - AuditLog
- Indexes for high-cardinality lookup paths such as user email, role, favorite owner, weather location, audit actor, created timestamps, and API usage dimensions.
- TTL indexes for expiring refresh tokens and optional short-lived cached weather snapshots.

### External Weather Provider Adapter

The backend owns all communication with weather providers. The frontend never calls external weather APIs directly.

Provider responsibilities:

- Normalize current weather payloads.
- Normalize seven-day forecast payloads.
- Normalize historical weather payloads.
- Enforce server-side provider API key protection.
- Support caching of repeated weather queries.
- Track provider latency, failures, and quota consumption.

The initial implementation will use a provider abstraction so production can use a paid weather API while tests can use deterministic fixtures.

### CI/CD

- Jenkins Pipeline as Code through `Jenkinsfile`.
- Pipeline stages:
  - Checkout
  - Build
  - Test
  - Security Scan
  - Docker Build
  - Docker Push
  - Kubernetes Deploy
  - Verification
  - Rollback
- Images pushed to AWS Elastic Container Registry.
- Kubernetes deployment through Helm upgrade with atomic rollback behavior.
- Trivy or equivalent scanner for container vulnerability scanning.
- npm audit or equivalent dependency scanning.

### Runtime Platform

- AWS VPC with public and private subnets.
- Application workloads run on Kubernetes.
- Public ingress enters through an AWS load balancer.
- Application pods run in private subnets.
- MongoDB is deployed for local and Kubernetes development; production architecture supports managed MongoDB-compatible hosting or a dedicated private MongoDB deployment depending on the phase target.
- Secrets are delivered through Kubernetes Secrets and designed to map to AWS Secrets Manager in production.

### Observability

- Prometheus scrapes backend metrics and Kubernetes metrics.
- Grafana displays system, application, API, and business dashboards.
- Alert rules cover availability, latency, error rate, pod health, CPU, memory, API usage spikes, authentication failures, and weather-provider failures.
- ELK Stack stores structured application logs, audit events, API access logs, and infrastructure logs.

## 6. Deployment Environments

### Local Development

- Docker Compose starts frontend, backend, MongoDB, Prometheus, Grafana, Elasticsearch, Logstash, and Kibana.
- Local `.env` files are used for developer machines but are not committed with real secrets.
- Backend uses hot reload for TypeScript development.
- Frontend uses Vite development server.

### Kubernetes Development

- Kubernetes manifests deploy application components into a namespace such as `weather-dev`.
- ConfigMaps hold non-sensitive runtime configuration.
- Secrets hold JWT secrets, MongoDB credentials, weather provider API keys, and registry credentials where needed.
- Ingress exposes frontend and backend routes.

### Production

- Terraform provisions AWS networking, compute dependencies, ECR repositories, IAM roles, load balancer components, and security groups.
- Jenkins builds and publishes signed or scanned images.
- Helm deploys versioned releases.
- Production secrets are sourced from a secret manager and injected into Kubernetes as runtime secrets.
- TLS is terminated at ingress or load balancer level using managed certificates.
- Prometheus and Grafana collect and display production metrics.
- ELK receives structured logs for incident analysis, security review, and audit retention.

## 7. Logical Architecture

```mermaid
flowchart LR
    Browser["User Browser"] --> Frontend["React TypeScript Frontend"]
    Frontend --> ApiGateway["Kubernetes Ingress / API Route"]
    ApiGateway --> Backend["Node.js Express TypeScript API"]

    Backend --> MongoDB["MongoDB"]
    Backend --> WeatherProvider["External Weather Provider"]
    Backend --> Metrics["Prometheus Metrics Endpoint"]
    Backend --> Logs["Structured JSON Logs"]

    Logs --> Logstash["Logstash"]
    Logstash --> Elasticsearch["Elasticsearch"]
    Elasticsearch --> Kibana["Kibana"]

    Prometheus["Prometheus"] --> Backend
    Prometheus --> KubeMetrics["Kubernetes Metrics"]
    Grafana["Grafana"] --> Prometheus

    Admin["Admin User"] --> Frontend
```

## 8. AWS Cloud Architecture

```mermaid
flowchart TB
    Internet["Internet"] --> ALB["AWS Application Load Balancer"]

    subgraph AWS["AWS Account"]
        subgraph VPC["VPC"]
            subgraph PublicSubnets["Public Subnets"]
                ALB
                NAT["NAT Gateway"]
            end

            subgraph PrivateSubnets["Private Subnets"]
                K8sNodes["Kubernetes Worker Nodes / EC2"]
                AppPods["Frontend and Backend Pods"]
                ObsPods["Prometheus, Grafana, ELK Pods"]
                MongoPods["MongoDB Runtime"]
            end

            K8sNodes --> AppPods
            K8sNodes --> ObsPods
            AppPods --> MongoPods
            AppPods --> NAT
        end

        ECR["Amazon ECR"]
        IAM["IAM Roles and Policies"]
        Secrets["Secrets Manager Integration Target"]
    end

    Jenkins["Jenkins CI/CD"] --> ECR
    Jenkins --> K8sNodes
    AppPods --> ECR
    AppPods --> Secrets
```

## 9. Application Runtime Architecture

```mermaid
flowchart TB
    subgraph Frontend["Frontend Container"]
        UI["Material UI Screens"]
        Router["Protected Routing"]
        Store["Redux Toolkit Store"]
        ApiClient["RTK Query API Client"]
    end

    subgraph Backend["Backend Container"]
        Routes["Express Routes"]
        Auth["JWT Auth Middleware"]
        RBAC["Role-Based Authorization"]
        Validation["Request Validation"]
        Controllers["Controllers"]
        Services["Domain Services"]
        Repos["Repository Layer"]
        Provider["Weather Provider Adapter"]
        Metrics["Metrics Middleware"]
        Logger["Structured Logger"]
    end

    subgraph Data["Data Layer"]
        Mongo["MongoDB Collections"]
    end

    UI --> Router
    Router --> Store
    Store --> ApiClient
    ApiClient --> Routes
    Routes --> Auth
    Auth --> RBAC
    RBAC --> Validation
    Validation --> Controllers
    Controllers --> Services
    Services --> Repos
    Services --> Provider
    Repos --> Mongo
    Routes --> Metrics
    Routes --> Logger
```

## 10. Backend Domain Boundaries

### Authentication Domain

Responsibilities:

- Register users.
- Authenticate credentials.
- Issue access tokens.
- Issue and rotate refresh tokens.
- Revoke refresh tokens on logout.
- Prevent disabled users from receiving valid tokens.
- Record authentication audit events.

Key API groups:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`

### User and Profile Domain

Responsibilities:

- Store profile fields.
- Allow authenticated users to update profile details.
- Allow admins to list and manage users.
- Track profile updates as user activity.

Key API groups:

- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `GET /api/v1/admin/users`
- `PATCH /api/v1/admin/users/:id/status`

### Weather Domain

Responsibilities:

- Search locations and weather.
- Fetch current weather.
- Fetch seven-day forecasts.
- Fetch historical weather.
- Normalize external provider responses.
- Cache weather snapshots when appropriate.
- Track API usage by user, endpoint, location, and provider status.

Key API groups:

- `GET /api/v1/weather/search`
- `GET /api/v1/weather/current`
- `GET /api/v1/weather/forecast`
- `GET /api/v1/weather/history`

### Favorites Domain

Responsibilities:

- Store user favorite locations.
- Prevent duplicate favorites per user and normalized location.
- Support list, create, update, and delete flows.

Key API groups:

- `GET /api/v1/favorites`
- `POST /api/v1/favorites`
- `PATCH /api/v1/favorites/:id`
- `DELETE /api/v1/favorites/:id`

### Analytics Domain

Responsibilities:

- Track API usage.
- Summarize endpoint usage by user, role, location, status, and time bucket.
- Expose user analytics to users.
- Expose aggregate analytics to admins.

Key API groups:

- `GET /api/v1/analytics/me`
- `GET /api/v1/admin/analytics/usage`

### Audit Domain

Responsibilities:

- Persist security-relevant events.
- Record actor, target, action, result, IP address, user agent, correlation ID, and timestamp.
- Expose audit search to admins.

Key API groups:

- `GET /api/v1/admin/audit-logs`

## 11. Data Architecture

### Core Collections

| Collection | Purpose | Primary Access Pattern |
| --- | --- | --- |
| `users` | Authentication, profile, role, status | Email login, profile lookup, admin listing |
| `refresh_tokens` | Refresh token rotation and revocation | Token hash lookup, user token cleanup |
| `favorite_locations` | User favorites | List by owner, unique owner plus location |
| `weather_search_history` | User search trail | Recent searches by user |
| `weather_snapshots` | Cached normalized weather responses | Location plus type plus date |
| `api_usage_metrics` | API usage analytics | Time-bucketed usage summaries |
| `user_activities` | Product activity tracking | Recent activity by user |
| `audit_logs` | Security and admin audit trail | Time, actor, action, result |

### Data Retention

- Refresh tokens expire using TTL indexes.
- Weather snapshots can expire using provider-specific cache TTLs.
- API usage metrics are retained for operational analytics.
- Audit logs are retained according to compliance requirements and exported if long-term archival is required.
- User activity can be retained separately from audit logs because it is product telemetry, not security evidence.

## 12. Authentication and Authorization Architecture

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant MongoDB

    User->>Frontend: Submit login form
    Frontend->>Backend: POST /api/v1/auth/login
    Backend->>MongoDB: Find user by email
    MongoDB-->>Backend: User document with password hash
    Backend->>Backend: Verify password and account status
    Backend->>MongoDB: Store hashed refresh token
    Backend-->>Frontend: Access token plus secure refresh cookie
    Frontend->>Backend: Authenticated API request
    Backend->>Backend: Verify JWT signature and role
    Backend-->>Frontend: Protected resource
```

Access model:

- Access token lifetime: short.
- Refresh token lifetime: longer but revocable and rotated.
- Passwords are hashed with a strong password hashing algorithm.
- Admin-only routes require authenticated user plus `admin` role.
- User-owned resources validate ownership in service or repository layer.
- Audit logs are written for registration, login, logout, token refresh failures, admin actions, user status changes, and sensitive profile updates.

## 13. API Architecture

API base path:

- `/api/v1`

Response model:

```json
{
  "success": true,
  "data": {},
  "meta": {
    "requestId": "generated-correlation-id",
    "timestamp": "2026-06-12T00:00:00.000Z"
  }
}
```

Error response model:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  },
  "meta": {
    "requestId": "generated-correlation-id",
    "timestamp": "2026-06-12T00:00:00.000Z"
  }
}
```

API protections:

- Rate limiting for authentication routes and weather routes.
- Helmet security headers.
- CORS allowlist by environment.
- Request size limits.
- Schema validation for body, query, and params.
- Centralized exception handling.
- Correlation ID propagation.
- Structured access logs.

## 14. Frontend Architecture

Major UI areas:

- Authentication pages:
  - Register
  - Login
- User workspace:
  - Weather search
  - Current weather
  - Seven-day forecast
  - Historical weather
  - Favorites
  - Profile
  - My activity
  - My API usage
- Admin workspace:
  - User management
  - Platform API analytics
  - Audit logs
  - Operational overview

State architecture:

- `authSlice`: session state, authenticated user, role, access token lifecycle.
- `uiSlice`: theme mode, notifications, global loading state.
- `weatherApi`: RTK Query endpoints for weather features.
- `favoritesApi`: RTK Query endpoints for favorites.
- `userApi`: RTK Query endpoints for profile and user activity.
- `adminApi`: RTK Query endpoints for admin-only capabilities.

Security behavior:

- Protected routes require authentication.
- Admin routes require admin role.
- Access token refresh is triggered by a `401` response and retry flow.
- Logout clears client session state and asks backend to revoke refresh token.

## 15. Kubernetes Architecture

```mermaid
flowchart TB
    subgraph Cluster["Kubernetes Cluster"]
        Ingress["Ingress"]

        subgraph AppNamespace["weather-platform namespace"]
            FrontendDeploy["frontend Deployment"]
            FrontendSvc["frontend Service"]
            BackendDeploy["backend Deployment"]
            BackendSvc["backend Service"]
            MongoDeploy["mongodb StatefulSet or Deployment"]
            MongoSvc["mongodb Service"]
            Config["ConfigMaps"]
            Secrets["Secrets"]
            HPA["HorizontalPodAutoscaler"]
        end

        subgraph Observability["observability namespace"]
            Prometheus["Prometheus"]
            Grafana["Grafana"]
            Elasticsearch["Elasticsearch"]
            Logstash["Logstash"]
            Kibana["Kibana"]
        end
    end

    Ingress --> FrontendSvc
    Ingress --> BackendSvc
    FrontendSvc --> FrontendDeploy
    BackendSvc --> BackendDeploy
    BackendDeploy --> MongoSvc
    MongoSvc --> MongoDeploy
    BackendDeploy --> Config
    BackendDeploy --> Secrets
    HPA --> BackendDeploy
    HPA --> FrontendDeploy
    Prometheus --> BackendDeploy
```

Kubernetes standards:

- Separate namespace for application workloads.
- Separate namespace for observability workloads.
- Deployments for stateless frontend and backend.
- StatefulSet or managed service strategy for MongoDB in production.
- ConfigMaps for non-sensitive configuration.
- Secrets for credentials and signing keys.
- Ingress with TLS.
- Resource requests and limits for every container.
- Liveness and readiness probes for frontend and backend.
- HorizontalPodAutoscaler for frontend and backend.
- Rolling updates with max unavailable and max surge settings.

## 16. Helm Architecture

Helm chart strategy:

- One umbrella chart named `weather-platform`.
- Subcharts or templates for:
  - frontend
  - backend
  - mongodb
  - monitoring integration
  - logging integration
- Environment-specific values:
  - `values.yaml`
  - `values-dev.yaml`
  - `values-staging.yaml`
  - `values-prod.yaml`

Helm responsibilities:

- Template image repositories and tags.
- Template resource requests and limits.
- Template environment variables.
- Template ConfigMaps and Secrets references.
- Template ingress hostnames and TLS names.
- Template autoscaling rules.
- Template service ports.

## 17. CI/CD Architecture

```mermaid
flowchart LR
    Dev["Developer Push"] --> GitHub["GitHub Repository"]
    GitHub --> Jenkins["Jenkins Pipeline"]

    Jenkins --> Checkout["Checkout"]
    Checkout --> Build["Build"]
    Build --> Test["Unit and Integration Tests"]
    Test --> Scan["Dependency and Container Scans"]
    Scan --> DockerBuild["Docker Build"]
    DockerBuild --> DockerPush["Push to Amazon ECR"]
    DockerPush --> Deploy["Helm Upgrade to Kubernetes"]
    Deploy --> Verify["Health and Smoke Verification"]
    Verify --> Success["Release Complete"]
    Verify --> Rollback["Helm Rollback"]
```

Release policy:

- Main branch builds produce production-candidate images.
- Feature branches run build, test, and scan stages.
- Deployment requires successful security and test gates.
- Image tags include Git commit SHA and semantic release tags when available.
- Rollback uses previous Helm release revision.
- Verification checks frontend health, backend health, readiness, and a smoke API call.

## 18. Observability Architecture

Metrics:

- HTTP request count by method, route, status.
- HTTP request duration histogram.
- Authentication success and failure count.
- Weather provider request count, latency, and error count.
- MongoDB operation failure count.
- API usage business metrics by user and endpoint.
- Node.js process memory, CPU, event loop lag, and uptime.
- Kubernetes pod restart count, CPU usage, memory usage, and availability.

Dashboards:

- Platform overview.
- API health.
- Weather provider performance.
- Authentication and security.
- Kubernetes workload health.
- MongoDB health.
- Business usage analytics.

Alerts:

- Backend availability below threshold.
- Frontend availability below threshold.
- API error rate spike.
- P95 latency above threshold.
- Weather provider failure spike.
- Authentication failure spike.
- Pod restart loop.
- High CPU or memory pressure.
- MongoDB connection failures.

## 19. Logging Architecture

```mermaid
flowchart LR
    Backend["Backend JSON Logs"] --> Logstash["Logstash Pipeline"]
    Frontend["Frontend Error Events"] --> Backend
    K8s["Kubernetes Container Logs"] --> Logstash
    Logstash --> Elasticsearch["Elasticsearch Indexes"]
    Elasticsearch --> Kibana["Kibana Dashboards"]
```

Log event requirements:

- `timestamp`
- `level`
- `service`
- `environment`
- `requestId`
- `userId`
- `role`
- `method`
- `path`
- `statusCode`
- `durationMs`
- `message`
- `errorCode`
- `stack` only in non-production or secure internal logs

Index strategy:

- `weather-platform-api-*`
- `weather-platform-audit-*`
- `weather-platform-access-*`
- `weather-platform-system-*`

## 20. Security Architecture

Security controls:

- HTTPS for production ingress.
- HTTP security headers through backend middleware.
- Strict CORS allowlist.
- JWT access tokens signed with strong secrets.
- Refresh tokens stored as hashes in MongoDB.
- Password hashing with strong adaptive hashing.
- Role-based authorization middleware.
- Ownership checks for user-owned resources.
- Kubernetes Secrets for runtime credentials.
- Terraform-managed IAM roles with least privilege.
- Security groups that expose only required ports.
- Container images built from slim base images.
- Non-root containers where supported.
- Dependency scanning in CI.
- Container vulnerability scanning in CI.
- No secrets in source code or images.
- Audit logging for sensitive actions.

## 21. Testing Architecture

Testing layers:

- Frontend unit tests for components, slices, hooks, and route guards.
- Backend unit tests for services, validators, auth utilities, and domain logic.
- Backend integration tests for REST APIs and MongoDB persistence.
- API tests for authentication, weather, favorites, profile, admin, analytics, and audit routes.
- Security tests for unauthorized access, role restrictions, invalid tokens, and disabled users.
- Load tests for weather search and authentication endpoints.
- CI tests for Docker image buildability.
- Kubernetes smoke tests after deployment.
- Terraform validation and formatting checks.

## 22. Scalability and Reliability Model

Frontend:

- Stateless containers.
- Horizontally scalable.
- Served through Kubernetes Service and Ingress.
- Can later be served through CDN without changing API boundaries.

Backend:

- Stateless API containers.
- HorizontalPodAutoscaler based on CPU, memory, or request metrics.
- Connection pooling to MongoDB.
- Provider adapter supports retries, timeouts, circuit-breaking behavior, and bounded concurrency.
- Cacheable weather responses reduce external provider load.

Database:

- Indexed query patterns.
- TTL indexes for disposable data.
- Production can move from in-cluster MongoDB to managed MongoDB-compatible hosting without changing application domain models.

Deployment:

- Rolling updates.
- Readiness gates prevent broken pods from receiving traffic.
- Liveness probes restart unhealthy pods.
- Helm rollback restores previous release revision.

## 23. Failure Handling Strategy

- Backend validates input before domain execution.
- Weather provider failures return controlled API errors with request IDs.
- Provider timeouts are bounded.
- Repeated provider failures emit metrics and alerts.
- MongoDB connection failures are logged and surfaced through health checks.
- Frontend displays recoverable error states and retry actions.
- Admin views surface platform-level operational signals.
- Jenkins rollback stage restores last known good Kubernetes release when verification fails.

## 24. Repository Architecture Preview

The final repository will be organized as a monorepo:

```text
weather-intelligence-platform/
  frontend/
  backend/
  infrastructure/
    terraform/
    kubernetes/
    helm/
  monitoring/
    prometheus/
    grafana/
  logging/
    elasticsearch/
    logstash/
    kibana/
  security/
  tests/
  docs/
  docker-compose.yml
  Jenkinsfile
  README.md
```

The exact folder structure will be generated in Phase 2 after approval.

## 25. Delivery Roadmap Mapping

| Phase | Architecture Output |
| --- | --- |
| Phase 1 | Architecture blueprint and diagrams |
| Phase 2 | Folder structure |
| Phase 3 | React TypeScript frontend |
| Phase 4 | Node.js Express TypeScript backend |
| Phase 5 | MongoDB schemas |
| Phase 6 | REST APIs |
| Phase 7 | JWT authentication |
| Phase 8 | Role-based authorization |
| Phase 9 | Dockerfiles |
| Phase 10 | Docker Compose |
| Phase 11 | Jenkins CI/CD pipeline |
| Phase 12 | Kubernetes manifests |
| Phase 13 | Helm charts |
| Phase 14 | Terraform infrastructure |
| Phase 15 | Prometheus and Grafana monitoring |
| Phase 16 | ELK logging |
| Phase 17 | Security implementation |
| Phase 18 | Testing strategy |
| Phase 19 | Deployment documentation |
| Phase 20 | Final Mermaid diagrams |

## 26. Phase 1 Acceptance Criteria

Phase 1 is complete when:

- The target platform architecture is defined.
- Frontend, backend, database, CI/CD, Kubernetes, Helm, Terraform, monitoring, logging, and security boundaries are defined.
- User roles and platform capabilities are mapped to architecture components.
- Core data collections are identified.
- Deployment environments are defined.
- Mermaid diagrams are provided for logical, cloud, runtime, Kubernetes, CI/CD, authentication, and logging architecture.
- Later phases can use this document as the implementation contract.
