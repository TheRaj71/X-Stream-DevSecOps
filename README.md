# X-Stream DevSecOps

[![AWS Region](https://img.shields.io/badge/AWS-ap--southeast--2%20Sydney-FF9900?style=flat-square&logo=amazonaws&logoColor=white)](devops/cloudformation/frontend-stack.yaml)
[![IaC](https://img.shields.io/badge/IaC-CloudFormation-8C4FFF?style=flat-square&logo=amazonaws&logoColor=white)](devops/cloudformation/frontend-stack.yaml)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions%20%7C%20Jenkins-2088FF?style=flat-square&logo=githubactions&logoColor=white)](.github/workflows/deploy-frontend.yml)
[![Containers](https://img.shields.io/badge/Docker-Multi--Stage%20Non--Root-2496ED?style=flat-square&logo=docker&logoColor=white)](frontend/Dockerfile)
[![Security](https://img.shields.io/badge/DevSecOps-Trivy%20%7C%20Gitleaks%20%7C%20npm%20audit-00B140?style=flat-square)](#devsecops-security-controls)
[![Observability](https://img.shields.io/badge/Observability-CloudWatch%20%7C%20Prometheus%20%7C%20Grafana-E6522C?style=flat-square&logo=prometheus&logoColor=white)](devops/monitoring/docker-compose.yml)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Amazon%20EKS%201.31-326CE5?style=flat-square&logo=kubernetes&logoColor=white)](devops/cloudformation/eks-stack.yaml)

Automated, cost-engineered **DevSecOps delivery platform** for the X-Stream React/Vite application on AWS (`ap-southeast-2`), built as a standalone repository independent of the original application repositories.

The engineering focus is **automation, shift-left security gates, Infrastructure as Code (IaC), container hardening, multi-layer observability, and FinOps-aware AWS architecture**.

---

## 1. End-to-End DevSecOps Architecture

Every push to `main` passes automated build, container, dependency, and secret-scanning gates before deploying to modular AWS CloudFormation stacks.

```mermaid
flowchart TB
    subgraph SRC["Source and Local Isolation"]
        DEV["Developer Push to main"]
        GIT["GitHub Repo: X-Stream-DevSecOps"]
        LOCAL["Gitignored local-env and docs-local"]
        DEV --> GIT
        DEV -. "never committed" .-> LOCAL
    end

    subgraph CI["CI/CD and DevSecOps Security Gates"]
        GHA["GitHub Actions / Jenkinsfile"]
        BUILD["npm ci + ESLint + Vite Build"]
        DOCKER["Docker Multi-Stage Build"]
        TRIVY["Gate 1: Trivy Image CVE Scan"]
        AUDIT["Gate 2: npm audit High/Critical"]
        GITLEAKS["Gate 3: Gitleaks Secret Scan"]
        GHA --> BUILD --> DOCKER --> TRIVY --> AUDIT --> GITLEAKS
    end

    subgraph AWS["AWS Sydney (ap-southeast-2) via CloudFormation"]
        subgraph STACK1["Stack 1: frontend-stack.yaml"]
            APIGW["API Gateway HTTP API (HTTPS)"]
            S3["S3 Static Website Bucket"]
            CW["CloudWatch Dashboard, Logs, Alarm"]
            IAM["IAM OIDC Role + Scoped CI User"]
            APIGW --> S3
        end

        subgraph STACK2["Stack 2: monitoring-ec2-stack.yaml"]
            EC2["EC2 t3.micro Host"]
            NGX["Nginx Container :8080"]
            EXP["Nginx Exporter :9113"]
            PROM["Prometheus :9090"]
            GRAF["Grafana :3000"]
            EC2 --> NGX --> EXP --> PROM --> GRAF
        end

        subgraph STACK3["Stack 3: eks-stack.yaml"]
            ECR["Amazon ECR (ScanOnPush)"]
            EKS["EKS 1.31 Control Plane"]
            NODE["Spot NodeGroup t3.small"]
            PODS["xstream-frontend Pods + HPA + NodePort 30080"]
            ECR --> EKS --> NODE --> PODS
        end
    end

    GIT --> GHA
    GITLEAKS -- "all gates pass" --> S3
    GITLEAKS -- "all gates pass" --> ECR
    GHA -- "metrics and JSON logs" --> CW
    S3 -. "assets synced on boot" .-> EC2
```

---

## 2. CI/CD Pipeline & Fail-Fast Security Gates

The pipeline in [`.github/workflows/deploy-frontend.yml`](.github/workflows/deploy-frontend.yml) (and mirrored in [`devops/jenkins/Jenkinsfile`](devops/jenkins/Jenkinsfile)) separates **verification** from **deployment**. Production AWS credentials are never exposed to pull requests, and no artifact reaches S3 or ECR unless all security scanners pass.

```mermaid
sequenceDiagram
    autonumber
    participant Dev as Developer
    participant GHA as GitHub Actions Verify
    participant Sec as Security Gates
    participant Deploy as GitHub Actions Deploy
    participant AWS as AWS S3 and ECR
    participant CW as AWS CloudWatch

    Dev->>GHA: Push commit to main
    GHA->>GHA: npm ci + non-blocking ESLint
    GHA->>GHA: Vite build with VITE_* vars and Secrets
    GHA->>GHA: Build non-root Nginx Docker image
    GHA->>Sec: Run Trivy (HIGH/CRITICAL OS and lib CVEs)
    GHA->>Sec: Run npm audit (--omit=dev --audit-level=high)
    GHA->>Sec: Run Gitleaks secret detection

    alt All Security Gates Pass
        Sec-->>Deploy: Upload frontend-dist artifact
        Deploy->>AWS: Authenticate via OIDC or scoped CI IAM user
        Deploy->>AWS: aws s3 sync dist/ --delete
        Deploy->>AWS: Push hardened Nginx image to Amazon ECR
        Deploy->>CW: PutMetricData (DeploymentSuccess = 1)
        Deploy->>CW: PutLogEvents (SHA, actor, run_id, URL)
    else Any Security Gate Fails
        Sec-->>Dev: Fail pipeline and block deployment
        Deploy->>CW: DeploymentFailure = 1 triggers Alarm
    end
```

---

## 3. Two-Layer Observability Architecture

This project separates **control-plane / CI/CD observability** (AWS CloudWatch) from **real-time container runtime observability** (Prometheus + Grafana).

```mermaid
flowchart LR
    subgraph PUSH["Push Telemetry: AWS CloudWatch"]
        CI_JOB["GitHub Actions Deploy Job"]
        S3_SVC["Amazon S3 Bucket Metrics"]
        CW_MET["CloudWatch Namespace: XStream/DevSecOps"]
        CW_LOG["Log Group: /x-stream-devsecops/.../deployments"]
        CW_DASH["Dashboard: X-Stream-DevSecOps-observability"]
        CW_ALM["Alarm: deploy-failure >= 1"]
        CI_JOB -- "PutMetricData" --> CW_MET --> CW_DASH
        CI_JOB -- "PutLogEvents" --> CW_LOG --> CW_DASH
        S3_SVC -- "BucketSizeBytes and NumberOfObjects" --> CW_DASH
        CW_MET --> CW_ALM
    end

    subgraph PULL["Pull Telemetry: Prometheus and Grafana"]
        NGINX_APP["Nginx :8080/nginx_status (RFC1918 only)"]
        EXPORTER["nginx-prometheus-exporter :9113/metrics"]
        PROM_SRV["Prometheus :9090 (15s scrape)"]
        GRAF_UI["Grafana :3000 (Auto-Provisioned Dashboard)"]
        NGINX_APP --> EXPORTER --> PROM_SRV --> GRAF_UI
    end
```

### Metrics Tracked

| Layer | Metrics / Signals | Purpose |
|---|---|---|
| **CloudWatch Metrics** | `DeploymentSuccess`, `DeploymentFailure`, `HighCriticalVulnerabilities`, `BucketSizeBytes`, `NumberOfObjects` | Track release reliability, security posture, and storage growth |
| **CloudWatch Logs** | Structured JSON events (`event`, `status`, `sha`, `actor`, `run_id`, `bucket`, `website_url`) | Immutable 7-day deployment audit trail |
| **CloudWatch Alarm** | `X-Stream-DevSecOps-deploy-failure` (`Sum >= 1` over `300s`) | Immediate alert on failed production rollouts |
| **Prometheus + Grafana** | `nginx_up`, `nginx_connections_active`, `rate(nginx_http_requests_total[1m])`, connection states | Live container traffic, uptime, and saturation monitoring |

---

## 4. Container Hardening & EKS Runtime Topology

[`frontend/Dockerfile`](frontend/Dockerfile) uses a two-stage build so Node.js, npm, and source files never ship in the production runtime image.

```mermaid
flowchart LR
    subgraph S1["Stage 1: Build (node:24-alpine)"]
        PKG["Copy package*.json + npm ci"]
        SRC_COPY["Copy source + npm run build"]
        DIST["Static Output: /app/dist"]
        PKG --> SRC_COPY --> DIST
    end

    subgraph S2["Stage 2: Hardened Runtime (nginx:stable-alpine)"]
        PATCH["apk upgrade --no-cache"]
        PERM["chown nginx:nginx cache, logs, conf.d + /tmp/nginx.pid"]
        CONF["Copy nginx.conf (:8080, /health, /nginx_status)"]
        NONROOT["USER nginx (UID 101 Non-Root)"]
        PATCH --> PERM --> CONF --> NONROOT
    end

    subgraph EKS["AWS EKS Runtime (xstream-frontend Namespace)"]
        DEP["Deployment (2 Replicas, runAsNonRoot: true)"]
        PROBES["Liveness and Readiness Probes on /health"]
        SVC["NodePort Service (:80 -> :30080)"]
        HPA["HorizontalPodAutoscaler (1 to 3 Pods @ 75% CPU)"]
        DEP --- PROBES
        DEP --> SVC
        HPA -. "scales" .-> DEP
    end

    DIST -- "copy static dist" --> PATCH
    NONROOT -- "ECR ScanOnPush" --> DEP
```

---

## 5. DevSecOps Security Controls

| Control Area | Implementation | Location |
|---|---|---|
| **Container Vulnerability Gate** | Trivy (`aquasecurity/trivy-action` pinned to commit SHA) fails CI on fixable `HIGH`/`CRITICAL` OS or library CVEs | [`.github/workflows/deploy-frontend.yml`](.github/workflows/deploy-frontend.yml) |
| **Dependency Supply Chain Gate** | `npm audit --omit=dev --audit-level=high` + `@grpc/grpc-js` lockfile override | [`frontend/package.json`](frontend/package.json) |
| **Secret Detection Gate** | `gitleaks/gitleaks-action@v2` blocks any commit containing keys or tokens | [`.github/workflows/deploy-frontend.yml`](.github/workflows/deploy-frontend.yml) |
| **Least-Privilege AWS IAM** | Shared `DeployFrontendAssetsPolicy` scoped strictly to `SiteBucket`, `DeployLogGroup`, `XStream/DevSecOps` metrics, and `x-stream-devsecops-frontend` ECR repo | [`devops/cloudformation/frontend-stack.yaml`](devops/cloudformation/frontend-stack.yaml) |
| **Identity Federation Ready** | GitHub OIDC provider (`sts.amazonaws.com`) + `GitHubDeployRole` (`AWS_AUTH_MODE=oidc`) with scoped CI user fallback | [`devops/cloudformation/frontend-stack.yaml`](devops/cloudformation/frontend-stack.yaml) |
| **Container & Endpoint Hardening** | Non-root `USER nginx` (UID 101), `apk upgrade`, `.dockerignore` excluding `.env`/`node_modules`/`.git`, `/nginx_status` restricted to RFC1918 subnets | [`frontend/Dockerfile`](frontend/Dockerfile), [`frontend/nginx.conf`](frontend/nginx.conf) |
| **Local Secret Isolation** | `local-env/*` and `docs-local/` excluded from Git; `VITE_*` variables contain only public frontend configuration | [`.gitignore`](.gitignore) |

---

## 6. Repository Structure

Every DevOps manifest, workflow, Dockerfile, Nginx config, and Jenkinsfile includes **line-by-line inline comments**.

```text
X-Stream-DevSecOps/
├── .github/workflows/
│   └── deploy-frontend.yml              # GitHub Actions CI/CD + Trivy/npm audit/Gitleaks + S3/ECR/CloudWatch deploy
├── devops/
│   ├── cloudformation/
│   │   ├── frontend-stack.yaml          # Core IaC: S3 website, API Gateway HTTPS, CloudWatch, IAM OIDC & CI user
│   │   ├── monitoring-ec2-stack.yaml    # Monitoring IaC: Free-tier t3.micro EC2 running Nginx, Prometheus, Grafana
│   │   └── eks-stack.yaml               # Kubernetes IaC: ECR (ScanOnPush), EKS 1.31 cluster, Spot NodeGroup
│   ├── eks/
│   │   ├── cluster.yaml                 # eksctl cluster spec for ap-southeast-2
│   │   └── deployment.yaml              # Namespace, Deployment (non-root + probes), NodePort Service, HPA
│   ├── jenkins/
│   │   └── Jenkinsfile                  # Declarative Jenkins pipeline mirroring GitHub Actions DevSecOps stages
│   └── monitoring/
│       ├── docker-compose.yml           # Local 4-container stack (frontend, nginx-exporter, prometheus, grafana)
│       ├── prometheus.yml               # 15s scrape jobs for Prometheus self-metrics and Nginx exporter
│       └── grafana/
│           ├── dashboards/
│           │   └── xstream-overview.json
│           └── provisioning/
│               ├── dashboards/dashboards.yml
│               └── datasources/prometheus.yml
├── frontend/
│   ├── Dockerfile                       # Multi-stage Node 24 -> hardened non-root Nginx Alpine image
│   ├── .dockerignore                    # Excludes node_modules, dist, .env, logs, and .git from build context
│   └── nginx.conf                       # SPA routing, /health probe, and RFC1918-restricted /nginx_status
├── backend/                             # FastAPI backend source retained for future container expansion
├── local-env/                           # Gitignored local environment configs
└── README.md
```

---

## 7. FinOps & Architecture Decisions

| Decision | Engineering Rationale |
|---|---|
| **S3 + API Gateway HTTP API (HTTPS)** | Provides managed TLS (`https://*.execute-api.ap-southeast-2.amazonaws.com`) required by Appwrite Cloud CORS without CloudFront account-verification blocks or always-on load balancer fees. |
| **Modular 3-Stack CloudFormation** | Isolates low-cost static hosting (`X-Stream-DevSecOps`), Free-Tier monitoring (`X-Stream-DevSecOps-monitoring`), and paid EKS (`X-Stream-DevSecOps-eks`) so expensive resources can be torn down independently. |
| **NodePort (`30080`) on EKS** | Avoids provisioning an extra paid AWS ELB/ALB during short Kubernetes demos and guarantees clean CloudFormation stack deletion without orphaned load balancers. |
| **7-Day CloudWatch Log Retention** | Prevents unbounded log storage charges while preserving recent CI/CD audit events within CloudWatch Free Tier limits. |

---

## 8. Operations Runbook (Deploy, Test & Clean Up)

### Deploy Stack 1 — Core Hosting, HTTPS Proxy & CloudWatch
```powershell
aws cloudformation deploy --profile xstream --region ap-southeast-2 `
  --stack-name X-Stream-DevSecOps `
  --template-file devops/cloudformation/frontend-stack.yaml `
  --parameter-overrides GitHubOwner=TheRaj71 GitHubRepository=X-Stream-DevSecOps `
  --capabilities CAPABILITY_NAMED_IAM
```

### Deploy Stack 2 — Online Prometheus & Grafana (Free-Tier EC2)
```powershell
aws cloudformation deploy --profile xstream --region ap-southeast-2 `
  --stack-name X-Stream-DevSecOps-monitoring `
  --template-file devops/cloudformation/monitoring-ec2-stack.yaml `
  --capabilities CAPABILITY_NAMED_IAM
```
Or run the identical observability stack locally with Docker Compose:
```powershell
docker compose -f devops/monitoring/docker-compose.yml up --build
```
- Frontend Container: `http://localhost:8080`
- Prometheus UI: `http://localhost:9090`
- Grafana Dashboard: `http://localhost:3000`

### Deploy Stack 3 — Amazon ECR & EKS Demo Cluster
> **Cost Notice:** EKS control planes incur `~$0.10/hour` (`~$73/month`) plus EC2 worker charges. Deploy only for active demonstrations and delete immediately afterward.

```powershell
aws cloudformation deploy --profile xstream --region ap-southeast-2 `
  --stack-name X-Stream-DevSecOps-eks `
  --template-file devops/cloudformation/eks-stack.yaml `
  --capabilities CAPABILITY_NAMED_IAM

aws eks update-kubeconfig --name x-stream-devsecops-demo --region ap-southeast-2 --profile xstream
kubectl apply -f devops/eks/deployment.yaml
kubectl get pods,svc,hpa -n xstream-frontend
```

### Teardown (Zero Ongoing AWS Cost)
Empty versioned S3 objects and ECR images before deleting the CloudFormation stacks:
```powershell
aws s3 rm "s3://x-stream-devsecops-857229543889-ap-southeast-2-site" --recursive --region ap-southeast-2 --profile xstream
aws cloudformation delete-stack --profile xstream --region ap-southeast-2 --stack-name X-Stream-DevSecOps-eks
aws cloudformation delete-stack --profile xstream --region ap-southeast-2 --stack-name X-Stream-DevSecOps-monitoring
aws cloudformation delete-stack --profile xstream --region ap-southeast-2 --stack-name X-Stream-DevSecOps
```
