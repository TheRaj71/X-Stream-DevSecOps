# X-Stream DevSecOps

Standalone college deployment project containing the X-Stream frontend and backend source, kept independent of the original frontend and backend Git repositories.

## Implemented DevSecOps Stack

- **CI/CD Pipelines:**
  - **GitHub Actions** ([deploy-frontend.yml](.github/workflows/deploy-frontend.yml)): automated lint report, Vite build, Docker image build, Trivy vulnerability scan, `npm audit` dependency gate, Gitleaks secret scan, AWS S3 deployment, and CloudWatch telemetry.
  - **Jenkins** ([Jenkinsfile](devops/jenkins/Jenkinsfile)): declarative pipeline mirroring the same DevSecOps stages for Jenkins demos.
- **Infrastructure as Code (CloudFormation):** [frontend-stack.yaml](devops/cloudformation/frontend-stack.yaml) provisions the S3 static website bucket, public read bucket policy, API Gateway v2 HTTPS proxy (for HTTPS origin compatibility with Appwrite), least-privilege CI IAM user/OIDC role, CloudWatch Log Group, CloudWatch Dashboard, and CloudWatch Alarm in `ap-southeast-2`.
- **Containers & Kubernetes / EKS:**
  - **Docker:** multi-stage non-root Nginx runtime image ([Dockerfile](frontend/Dockerfile), [nginx.conf](frontend/nginx.conf)).
  - **EKS / Kubernetes:** short-lived demo cluster config ([cluster.yaml](devops/eks/cluster.yaml)) and Kubernetes Deployment/Service/HPA manifests ([deployment.yaml](devops/eks/deployment.yaml)).
- **Observability:**
  - **AWS CloudWatch:** live deployment dashboard (`X-Stream-DevSecOps-observability`), structured deployment logs (`/x-stream-devsecops/X-Stream-DevSecOps/deployments`), and failure alarm (`X-Stream-DevSecOps-deploy-failure`).
  - **Prometheus & Grafana (Local Docker Compose):** [docker-compose.yml](devops/monitoring/docker-compose.yml) runs the frontend Nginx container, `nginx-prometheus-exporter`, Prometheus, and pre-provisioned Grafana dashboards (`http://localhost:3000`).

## Local configuration

Keep local-only values in `local-env/frontend.env`. `local-env/` is ignored by Git. Never commit `.env` files or place AWS/private keys into `VITE_*` variables (which are bundled into browser JavaScript).

## AWS setup

1. Configure an AWS CLI profile (`aws sts get-caller-identity --profile xstream`).
2. Deploy `devops/cloudformation/frontend-stack.yaml` with `GitHubOwner` and `GitHubRepository`.
3. Configure the stack outputs as GitHub repository **Variables** (`AWS_REGION`, `S3_BUCKET_NAME`, `CLOUDWATCH_LOG_GROUP`, `WEBSITE_URL`) and **Secrets** (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `VITE_API_KEY`, `VITE_FIREBASE_API_KEY`) plus `VITE_*` variables.
4. Push to `main` or dispatch the workflow manually. Use `WebsiteHttpsUrl` for HTTPS access (required by Appwrite Auth).

## Local Prometheus & Grafana demo

```powershell
docker compose -f devops/monitoring/docker-compose.yml up --build
```

- Frontend container: `http://localhost:8080`
- Prometheus: `http://localhost:9090`
- Grafana dashboard: `http://localhost:3000`

## Cost and cleanup

The live AWS stack uses S3 static hosting, API Gateway HTTP API, and CloudWatch within low-cost/Free Tier limits (7-day log retention, 1 dashboard, 1 alarm) and avoids always-on EC2, EKS, or NAT Gateways. Only create the EKS cluster (`eksctl create cluster -f devops/eks/cluster.yaml`) for a short live presentation and delete it immediately afterward (`eksctl delete cluster -f devops/eks/cluster.yaml`).
