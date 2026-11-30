# X-Stream DevSecOps

Standalone college deployment project containing the X-Stream frontend and backend source. This repository is independent of the original frontend and backend Git repositories.

## Deployment design

- The Vite frontend is built by GitHub Actions, scanned with Trivy, `npm audit`, and Gitleaks, and hosted on Amazon S3 static website hosting in `ap-southeast-2`.
- CloudFormation (`devops/cloudformation/frontend-stack.yaml`) provisions the S3 website bucket, public read bucket policy, GitHub OIDC provider, narrowly scoped GitHub Actions IAM role, CloudWatch Log Group, CloudWatch Dashboard, and CloudWatch deployment failure Alarm.
- GitHub Actions uses OIDC short-lived AWS credentials; no AWS access keys are stored in GitHub.
- After each deployment, GitHub Actions publishes deployment metrics (`XStream/DevSecOps` namespace) and structured deployment events to CloudWatch Logs.
- Pull requests run frontend lint, build, Docker build + Trivy scan, dependency audit, and secret scanning. Pushes to `main` (or manual workflow dispatches) deploy the frontend to AWS.
- The backend source is included for a future container deployment. It is not deployed by this low-cost frontend workflow.

## Local configuration

Keep local-only values in `local-env/`. It is ignored by Git. Never copy AWS credentials, private API tokens, or backend secrets into the frontend's `VITE_*` variables: values prefixed with `VITE_` are visible in the browser bundle.

For local builds, create `local-env/frontend.env` with the public Vite configuration needed by the app, then load those values into the local shell before running `npm run build` in `frontend/`. For Actions builds, place only the required public frontend configuration in repository/environment variables or build-time secrets and map it into the build step. Do not commit the local file.

## AWS setup

1. Configure a valid AWS CLI profile locally (`aws sts get-caller-identity --profile xstream`).
2. Deploy the infrastructure stack from `devops/cloudformation/frontend-stack.yaml` with `GitHubOwner` and `GitHubRepository`.
3. Save the stack outputs as GitHub repository **Variables**:
   - `AWS_DEPLOY_ROLE_ARN` = `GitHubDeployRoleArn`
   - `AWS_REGION` = `ap-southeast-2`
   - `S3_BUCKET_NAME` = `BucketName`
   - `CLOUDWATCH_LOG_GROUP` = `LogGroupName`
   - `WEBSITE_URL` = `WebsiteUrl`
   - (Optional) `CLOUDFRONT_DISTRIBUTION_ID` if CloudFront is enabled later after AWS account verification.
4. Push to `main` or run the workflow manually. The deployed site URL is the `WebsiteUrl` stack output, and observability is in CloudWatch under `DashboardUrl`.

## Cost and cleanup

This architecture avoids always-on EC2, EKS, NAT gateways, and load balancers, staying within Free Tier / pennies-per-month allowances for a static student demo (7-day CloudWatch log retention, 1 dashboard, 1 alarm, S3 static website). Monitor the AWS Billing console and set a budget alert. Delete the CloudFormation stack after the college demo to remove its resources (empty the S3 bucket first if it contains deployed files).

## Optional container demo

Docker/EKS are intentionally not in the default AWS deployment path. Build and scan a container locally or in CI for the assignment walkthrough. An AWS EKS cluster has an hourly control-plane charge plus worker/network costs, so create one only for a short scheduled demo and delete it afterward.
