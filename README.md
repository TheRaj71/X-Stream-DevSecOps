# X-Stream DevSecOps

Standalone college deployment project containing the X-Stream frontend and backend source. This repository is independent of the original frontend and backend Git repositories.

## Deployment design

- The Vite frontend is built by GitHub Actions and hosted in a private S3 bucket behind CloudFront.
- CloudFormation provisions the bucket, CloudFront distribution, and a narrowly scoped GitHub Actions role.
- GitHub Actions uses OIDC short-lived AWS credentials; do not store AWS access keys in GitHub.
- Pull requests run frontend lint, build, dependency audit, and secret scanning. Pushes to `main` deploy the frontend.
- The backend source is included for a future container deployment. It is not deployed by this low-cost frontend workflow.

## Local configuration

Keep local-only values in `local-env/`. It is ignored by Git. Never copy AWS credentials, private API tokens, or backend secrets into the frontend's `VITE_*` variables: values prefixed with `VITE_` are visible in the browser bundle.

For local builds, create `local-env/frontend.env` with the public Vite configuration needed by the app, then load those values into the local shell before running `npm run build` in `frontend/`. For Actions builds, place only the required public frontend configuration in repository/environment variables or build-time secrets and map it into the build step. Do not commit the local file.

## One-time AWS setup

1. Configure a valid AWS CLI profile locally and select a region supported by CloudFront and CloudFormation. Use a dedicated student/demo AWS account if possible.
2. Confirm the account with `aws sts get-caller-identity`.
3. Create the infrastructure stack from `devops/cloudformation/frontend-stack.yaml`, passing the GitHub owner and this repository name. The template creates an OIDC provider, an S3 bucket, CloudFront distribution, and a GitHub deployment role. It assumes the account does not already have the GitHub token OIDC provider; reuse or adapt the provider if it already exists.
4. Save the stack outputs as GitHub repository **Variables**:
   - `AWS_DEPLOY_ROLE_ARN` = `GitHubDeployRoleArn`
   - `AWS_REGION` = stack region
   - `S3_BUCKET_NAME` = `BucketName`
   - `CLOUDFRONT_DISTRIBUTION_ID` = `DistributionId`
5. Push to `main` or run the workflow manually. The deployed site URL is the `WebsiteUrl` stack output.

The first CloudFormation deployment needs local AWS permissions to create CloudFormation, IAM OIDC providers and roles, S3 buckets, and CloudFront resources. Review the change set before executing it.

## Cost and cleanup

This architecture avoids always-on EC2, EKS, NAT gateways, and load balancers. S3 requests/storage and CloudFront data transfer still have service pricing; monitor the AWS Billing console and configure a budget alert before deploying. Delete the CloudFormation stack after the college demo to remove its resources. Empty the S3 bucket first if it contains deployed files.

## Optional container demo

Docker/EKS are intentionally not in the default AWS deployment path. Build and scan a container locally or in CI for the assignment walkthrough. An AWS EKS cluster has an hourly control-plane charge plus worker/network costs, so create one only for a short scheduled demo and delete it afterward.
