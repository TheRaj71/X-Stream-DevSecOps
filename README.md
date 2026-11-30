# X-Stream DevSecOps

Standalone DevSecOps deployment repository for the **X-Stream** React/Vite application, kept completely independent from the original frontend and backend Git repositories.

---

## Architecture Overview

```text
Developer Push (main)
        │
        ▼
┌──────────────────────────────────────────────────────────────────────┐
│ GitHub Actions (.github/workflows/deploy-frontend.yml)               │
│  1. npm ci + ESLint report + Vite build (VITE_* vars & secrets)      │
│  2. Docker multi-stage build (frontend/Dockerfile -> nginx:alpine)   │
│  3. Trivy image CVE scan (HIGH/CRITICAL) + npm audit + Gitleaks      │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ (if all security gates pass)
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│ AWS Sydney (ap-southeast-2) — Provisioned via CloudFormation         │
│                                                                      │
│  • S3 Static Website Bucket ◄── API Gateway HTTP API (HTTPS)         │
│  • CloudWatch Dashboard, Log Group (/deployments), Failure Alarm     │
│  • EC2 Free-Tier Host: Docker Nginx + Exporter + Prometheus + Grafana│
│  • Amazon ECR + EKS Cluster (x-stream-devsecops-demo)                │
└──────────────────────────────────────────────────────────────────────┘
```

---

## DevSecOps Stack & File Map

| Capability | Technology | Key Files |
|---|---|---|
| **CI/CD Automation** | GitHub Actions | [.github/workflows/deploy-frontend.yml](.github/workflows/deploy-frontend.yml) |
| **Alternative CI/CD** | Jenkins | [devops/jenkins/Jenkinsfile](devops/jenkins/Jenkinsfile) |
| **Containerization** | Docker (multi-stage, non-root) | [frontend/Dockerfile](frontend/Dockerfile), [frontend/nginx.conf](frontend/nginx.conf), [frontend/.dockerignore](frontend/.dockerignore) |
| **DevSecOps Security Gates** | Trivy, `npm audit`, Gitleaks | Configured inside [deploy-frontend.yml](.github/workflows/deploy-frontend.yml) |
| **IaC — Core App & CloudWatch** | AWS CloudFormation | [devops/cloudformation/frontend-stack.yaml](devops/cloudformation/frontend-stack.yaml) |
| **IaC — Prometheus & Grafana** | AWS CloudFormation + EC2 Docker | [devops/cloudformation/monitoring-ec2-stack.yaml](devops/cloudformation/monitoring-ec2-stack.yaml) |
| **IaC — Kubernetes / ECR** | AWS CloudFormation + EKS | [devops/cloudformation/eks-stack.yaml](devops/cloudformation/eks-stack.yaml) |
| **Kubernetes Manifests** | EKS / `eksctl` / HPA | [devops/eks/cluster.yaml](devops/eks/cluster.yaml), [devops/eks/deployment.yaml](devops/eks/deployment.yaml) |
| **Local Observability Stack** | Prometheus + Grafana + Exporter | [devops/monitoring/docker-compose.yml](devops/monitoring/docker-compose.yml), [devops/monitoring/prometheus.yml](devops/monitoring/prometheus.yml) |

Every YAML, Dockerfile, Nginx, and Jenkinsfile resource includes inline comments explaining each directive.

---

## Environment & Secrets Hygiene

- **Gitignored local config:** Place local Vite or deployment variables inside `local-env/` (e.g., `local-env/frontend.env`). `local-env/*` is ignored by `.gitignore`.
- **Browser bundle rule:** Any `VITE_*` variable is compiled into browser JavaScript by Vite. Never put AWS credentials, IAM keys, or backend database secrets in `VITE_*` variables.
- **CI/CD authentication:** GitHub Actions injects `VITE_*` config from repository Variables/Secrets and authenticates to AWS via OIDC (`vars.AWS_AUTH_MODE == 'oidc'`) or the least-privilege `X-Stream-DevSecOps-ci-deploy` IAM user stored in GitHub Encrypted Secrets.

---

## Deployment & Local Demo Commands

### 1. Core Hosting, HTTPS Proxy & CloudWatch Stack
```powershell
aws cloudformation deploy --profile xstream --region ap-southeast-2 `
  --stack-name X-Stream-DevSecOps `
  --template-file devops/cloudformation/frontend-stack.yaml `
  --parameter-overrides GitHubOwner=TheRaj71 GitHubRepository=X-Stream-DevSecOps `
  --capabilities CAPABILITY_NAMED_IAM
```

### 2. Online Prometheus & Grafana Stack (Free-Tier EC2)
```powershell
aws cloudformation deploy --profile xstream --region ap-southeast-2 `
  --stack-name X-Stream-DevSecOps-monitoring `
  --template-file devops/cloudformation/monitoring-ec2-stack.yaml `
  --capabilities CAPABILITY_NAMED_IAM
```
Local equivalent via Docker Compose:
```powershell
docker compose -f devops/monitoring/docker-compose.yml up --build
```
- Frontend container: `http://localhost:8080`
- Prometheus UI: `http://localhost:9090`
- Grafana dashboard: `http://localhost:3000`

### 3. AWS EKS & ECR Demo Stack
```powershell
aws cloudformation deploy --profile xstream --region ap-southeast-2 `
  --stack-name X-Stream-DevSecOps-eks `
  --template-file devops/cloudformation/eks-stack.yaml `
  --capabilities CAPABILITY_NAMED_IAM
```

---

## Cost Management & Cleanup

- **Always-on low-cost tier:** S3 static hosting + API Gateway HTTP API + CloudWatch (7-day log retention, 1 dashboard, 1 alarm) + `t3.micro` EC2 monitoring host fit within AWS Free Tier / minimal monthly allowances.
- **EKS cost warning:** An active AWS EKS control plane incurs **~$0.10/hour (~$73/month)** plus worker node compute. Delete the EKS stack immediately after your demo:
```powershell
aws cloudformation delete-stack --profile xstream --region ap-southeast-2 --stack-name X-Stream-DevSecOps-eks
```
