# TaskFlow Manual AWS EKS Implementation

TaskFlow is a full-stack project and task management application deployed manually on AWS. This stage deliberately uses Docker, AWS Console configuration, Kubernetes, Helm, GitHub Actions and Argo CD.

## 1. Project overview

TaskFlow provides registration and login, JWT authentication, project CRUD, task CRUD, task assignment, status management, search and filtering, and dashboard statistics. PostgreSQL stores all persistent data.

### Objectives

- Learn every AWS infrastructure component by creating it manually.
- Separate application CI from Kubernetes deployment.
- Run an immutable, tagged application on Amazon EKS.
- Store application secrets in AWS Secrets Manager and sync them into Kubernetes.
- Use Argo CD to reconcile the GitOps repository with the EKS cluster.
- Document validation, troubleshooting, rollback and cleanup.

## 2. Features

- Secure registration and login with bcrypt and JWT.
- Per-user projects and tasks.
- Project CRUD and task CRUD.
- `todo`, `in_progress`, and `done` statuses.
- Task search and status/project filters.
- Dashboard totals.
- Container health checks and Kubernetes probes.
- Horizontal Pod Autoscaling.
- Persistent PostgreSQL storage.

## 3. Technology stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express, JWT, bcrypt, Zod |
| Database | PostgreSQL 16 |
| Containers | Docker, Docker Compose |
| Registry | Docker Hub |
| CI | GitHub Actions |
| Kubernetes | Amazon EKS, Kustomize |
| GitOps/CD | Argo CD |
| AWS | VPC, RDS, Secrets Manager, IAM, ALB, EKS |

## 4. Architecture

```mermaid
flowchart LR
  User[Browser] --> ALB[Internet-facing AWS ALB]
  ALB -->|/| FE[TaskFlow Frontend Service]
  ALB -->|/api| BE[TaskFlow Backend Service]
  FE --> BE
  BE --> RDS[(Private RDS PostgreSQL)]
  ESO[External Secrets Operator] --> SM[AWS Secrets Manager]
  ESO --> KS[Kubernetes Secret]
  KS --> BE
  GH[GitHub Actions] --> DH[Docker Hub]
  GH -->|Update image tags| GOPS[taskflow-gitops]
  ARGO[Argo CD] --> GOPS
  ARGO --> EKS[Amazon EKS]
```

## 5. Repository structure

Application repository:

```text
taskflow-application/
  frontend/
  backend/
  docker-compose.yml
  .env.example
  .github/workflows/
  kubernetes/base/
  kubernetes/overlays/development/
  README.md
```

GitOps repository:

```text
taskflow-gitops/
  base/
  overlays/development/
  argocd/app-project.yaml
  argocd/application.yaml
```

## 6. Prerequisites

Install Docker Desktop, Node.js 20, Git, kubectl, Helm 3, AWS CLI v2, and an AWS account. Optional: install the Argo CD CLI.

Verify tools in PowerShell:

```powershell
docker --version
node --version
npm --version
git --version
aws --version
kubectl version --client
helm version
```

## 7. Local installation

Working directory:

```powershell
cd C:\Users\user\Desktop\MANUAL_KUBERNETE_DEPLOY\taskflow-application
Copy-Item .env.example .env
docker compose up --build
```

Open `http://localhost:3000`. Backend health is at `http://localhost:4000/health`; backend API is at `http://localhost:4000/api`.

For frontend development outside Docker Compose, start the backend on port `4000`, then run `npm run dev` from `frontend/` and open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:4000` by default; set `API_PROXY_TARGET` if the backend runs at a different address.

Stop containers:

```powershell
docker compose down
docker compose down -v
```

The second command also deletes the local PostgreSQL volume.

## 8. Docker setup

Frontend is a multi-stage Node/Vite build followed by NGINX. Backend uses Node Alpine and runs as the `node` user. PostgreSQL uses a named volume.

Commands run locally:

```powershell
cd C:\Users\user\Desktop\MANUAL_KUBERNETE_DEPLOY\taskflow-application
docker compose build
docker compose up -d
docker compose ps
docker compose logs -f backend
curl.exe http://localhost:4000/health
```

## 9. GitHub repositories

Working directory: parent directory.

```powershell
cd C:\Users\user\Desktop\MANUAL_KUBERNETE_DEPLOY

git init taskflow-application
cd taskflow-application
git branch -M main
git remote add origin https://github.com/YOUR_USER/taskflow-application.git
git add .
git commit -m "Initial TaskFlow application"
git push -u origin main
```

Create `taskflow-gitops` on GitHub, then:

```powershell
cd C:\Users\user\Desktop\MANUAL_KUBERNETE_DEPLOY\taskflow-gitops
git init
git branch -M main
git remote add origin https://github.com/YOUR_USER/taskflow-gitops.git
git add .
git commit -m "Initial TaskFlow GitOps manifests"
git push -u origin main
```

In GitHub, open **taskflow-application > Settings > Secrets and variables > Actions** and add `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, and `GITOPS_PAT`.

The PAT is used only by GitHub Actions to update the separate GitOps repository. Give it repository access and write contents permission. Do not add PAT values to source YAML.

## 10. Docker Hub

Create a Docker Hub account and an access token under **Account Settings > Security > Personal access tokens**. Run:

```powershell
docker login
docker build -t YOUR_DOCKERHUB_USERNAME/taskflow-backend:TEST ./taskflow-application/backend
docker build -t YOUR_DOCKERHUB_USERNAME/taskflow-frontend:TEST ./taskflow-application/frontend
docker push YOUR_DOCKERHUB_USERNAME/taskflow-backend:TEST
docker push YOUR_DOCKERHUB_USERNAME/taskflow-frontend:TEST
docker pull YOUR_DOCKERHUB_USERNAME/taskflow-backend:TEST
```

Production workflows use the full Git commit SHA, making image tags immutable. Replace `DOCKERHUB_USERNAME` placeholders in Kustomize after choosing a username.

## 11. AWS account preparation

Create or sign in to an AWS account. Enable MFA for the root account and do not use the root account for everyday operations. Create an IAM user or IAM Identity Center administrative user for learning.

For cost control, open **Billing and Cost Management > Budgets > Create budget**. Create a monthly cost budget and an email alert, for example 5 USD warning and 10 USD actual threshold.

Install AWS CLI v2 and configure:

```powershell
aws configure
aws sts get-caller-identity
```

`aws configure` stores the region and API credentials/profile locally. `aws sts get-caller-identity` verifies that AWS recognizes the credentials and shows account, user ARN and account ID.

## 12. VPC and networking manual setup

Console path: **VPC > Create VPC**.

Create a VPC:

- Resource map: VPC and more or VPC only.
- Name: `taskflow-vpc`.
- IPv4 CIDR: `10.0.0.0/16`.
- Tenancy: Default.
- DNS hostnames and DNS resolution: Enable.

Create subnets under **VPC > Subnets > Create subnet** in two AZs:

| Name | AZ | CIDR | Type |
|---|---|---|---|
| taskflow-public-a | us-east-1a | 10.0.0.0/24 | Public |
| taskflow-public-b | us-east-1b | 10.0.1.0/24 | Public |
| taskflow-private-a | us-east-1a | 10.0.10.0/24 | Private |
| taskflow-private-b | us-east-1b | 10.0.11.0/24 | Private |

Create an Internet Gateway under **VPC > Internet gateways**. Name it `taskflow-igw`, create it, then Attach to `taskflow-vpc`.

Create the public route table under **VPC > Route tables**:

- Name: `taskflow-public-rtb`.
- VPC: `taskflow-vpc`.
- Route: destination `0.0.0.0/0`, target Internet Gateway `taskflow-igw`.
- Subnet associations: both public subnets.
- Enable auto-assign public IPv4 on both public subnets.

Create Elastic IP under **VPC > Elastic IPs > Allocate**. Create NAT Gateway under **VPC > NAT gateways**:

- Name: `taskflow-nat-a`.
- Subnet: `taskflow-public-a`.
- Connectivity: Public.
- Elastic IP: allocated address.

Create private route table `taskflow-private-a-rtb` for private-a and `taskflow-private-b-rtb` for private-b, or a shared table for both. Each private table has `0.0.0.0/0` to NAT gateway and associated private subnet(s).

The public subnets host the internet-facing ALB. EKS worker nodes should run in private subnets. RDS should run only in private subnets.

Tag public subnets for ALB discovery:

- `kubernetes.io/role/elb = 1`
- `kubernetes.io/cluster/taskflow-eks = shared`

Tag private subnets:

- `kubernetes.io/role/internal-elb = 1`
- `kubernetes.io/cluster/taskflow-eks = shared`

Add security groups:

| Name | Inbound | Purpose |
|---|---|---|
| taskflow-alb-sg | HTTP 80 from 0.0.0.0/0 | Public ALB |
| taskflow-node-sg | TCP 30000-32767 from ALB SG; pod traffic | EKS nodes |
| taskflow-rds-sg | TCP 5432 from taskflow-node-sg | PostgreSQL |

Attach only the required security groups to each resource.

## 13. EKS cluster manual creation

Open **EKS > Add cluster > Create**.

- Name: `taskflow-eks`.
- Kubernetes version: latest supported standard version confirmed by the EKS console.
- Cluster IAM role: create role `taskflow-eks-cluster-role` with `AmazonEKSClusterPolicy`.
- VPC: `taskflow-vpc`.
- Subnets: select both private subnets; public subnets may be selected for endpoint connectivity but worker nodes remain private.
- Security group: default or `taskflow-node-sg`.
- Cluster endpoint: Public and private, or private for stricter networking. Public/Private is beginner-friendly.
- Secrets encryption: enable with an AWS KMS key if required by policy.
- Logging: enable API, audit, authenticator, controller manager and scheduler.
- EKS access: enable EKS API and config-map access. Add your IAM principal as cluster admin.

Create a managed node group under **Clusters > taskflow-eks > Compute > Add node group**:

- Name: `taskflow-node-group`.
- Node IAM role: create role with `AmazonEKSWorkerNodePolicy`, `AmazonEC2ContainerRegistryReadOnly`, and `AmazonEKS_CNI_Policy`.
- Subnets: private-a and private-b.
- AMI: Amazon Linux 2023.
- Capacity type: On-Demand for predictable learning.
- Instance type: `t3.medium`.
- Desired/minimum/maximum: 2/2/4.
- Disk: at least 20 GiB.
- SSH access: none unless a key pair is explicitly required.

Wait until node status is Active.

## 14. EKS add-ons

Open **EKS > taskflow-eks > Add-ons > Get more add-ons** and install:

- Amazon VPC CNI.
- CoreDNS.
- kube-proxy.
- Amazon EBS CSI Driver if persistent EBS volumes are required (not needed for RDS, but useful for future workloads).

For EBS CSI, create an IAM role for the `ebs-csi-controller-sa` service account and attach `AmazonEBSCSIDriverPolicy`. Associate the cluster OIDC provider first.

Verify compatibility: choose add-on versions suggested by the EKS console for the selected Kubernetes version. Updating K8s later requires reviewing add-on compatibility first.

## 15. kubectl setup

Run locally:

```powershell
aws eks update-kubeconfig --region us-east-1 --name taskflow-eks
kubectl config current-context
kubectl get nodes
kubectl get pods -A
kubectl cluster-info
```

If authentication fails, verify `aws sts get-caller-identity`, cluster IAM access entries, and whether the IAM principal was granted cluster admin. If nodes are NotReady, inspect private route tables, NAT Gateway and node IAM role.

## 16. RDS PostgreSQL manual creation

Open **RDS > Subnet groups > Create DB subnet group**:

- Name: `taskflow-db-subnet-group`.
- VPC: `taskflow-vpc`.
- Subnets: private-a and private-b.

Open **RDS > Databases > Create database**:

- Creation method: Standard.
- Engine: PostgreSQL.
- Engine version: PostgreSQL 16 or the latest available.
- Template: Free tier or Dev/Test for learning.
- DB identifier: `taskflow-postgres`.
- Master username: `taskflowadmin`.
- Master password: generate and save in a password manager.
- Instance class: `db.t3.micro` or the lowest offered class.
- Storage: 20 GiB gp3, disable storage autoscaling during initial learning or enable with a cap.
- Encryption: Enable.
- VPC: `taskflow-vpc`.
- Subnet group: `taskflow-db-subnet-group`.
- Public access: No.
- Security group: `taskflow-rds-sg`.
- Initial database name: `taskflow`.
- Backups: enable, retain 7 days.
- Port: 5432.

The RDS endpoint appears under **RDS > Databases > taskflow-postgres > Connectivity & security**.

Verify connectivity from the backend pod or a temporary debug pod with PostgreSQL tools:

```powershell
kubectl run pg-test --rm -it --restart=Never --namespace taskflow --image=postgres:16-alpine -- sh
```

Inside the pod:

```sh
psql "postgresql://taskflowadmin:PASSWORD@RDS_ENDPOINT:5432/taskflow"
\dt
\q
```

Do not write the password into shell history or source files. Use AWS Secrets Manager for cluster use.

## 17. AWS Secrets Manager

Open **Secrets Manager > Store a new secret**.

Create `taskflow/database` as a JSON secret:

```json
{
  "DATABASE_URL": "postgresql://taskflowadmin:PASSWORD@RDS_ENDPOINT:5432/taskflow"
}
```

Create `taskflow/application` as a JSON secret:

```json
{
  "JWT_SECRET": "long-random-value-generated-by-a-password-manager"
}
```

Use encryption key `aws/secretsmanager`. Grant retrieval only to the dedicated External Secrets IAM role.

Build `DATABASE_URL` with URL-encoded characters if the password contains reserved URL characters.

## 18. IAM for External Secrets

Open **IAM > Identity providers > Add provider** and confirm the EKS OIDC provider exists. The issuer URL is under **EKS > taskflow-eks > Configuration > Overview**.

Create policy `TaskFlowExternalSecretsPolicy`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["secretsmanager:GetSecretValue", "secretsmanager:DescribeSecret"],
      "Resource": [
        "REPLACE_WITH_TASKFLOW_DATABASE_SECRET_ARN",
        "REPLACE_WITH_TASKFLOW_APPLICATION_SECRET_ARN"
      ]
    }
  ]
}
```

Create IAM role `taskflow-external-secrets-role` with a trust relationship for the EKS OIDC provider and subject `system:serviceaccount:taskflow:taskflow-secrets`. Attach the policy. Replace the service account role ARN in `serviceaccount.yaml` and the region in `external-secret.yaml`.

## 19. External Secrets Operator installation

Run locally:

```powershell
helm repo add external-secrets https://charts.external-secrets.io
helm repo update
kubectl create namespace external-secrets
helm upgrade --install external-secrets external-secrets/external-secrets `
  --namespace external-secrets
kubectl get pods -n external-secrets
```

Apply manifests after replacing placeholders:

```powershell
kubectl apply -k taskflow-gitops/overlays/development
kubectl get secretstore,externalsecret -n taskflow
kubectl describe externalsecret taskflow-secrets -n taskflow
kubectl get secret taskflow-secrets -n taskflow
```

The SecretStore uses the pod identity from the service account to call Secrets Manager. ExternalSecret reads JSON properties and creates a normal Kubernetes Secret. Pods reference `DATABASE_URL` and `JWT_SECRET` from that Secret.

## 20. AWS Load Balancer Controller

Open **IAM > Identity providers** and confirm the EKS OIDC provider.

Download the controller policy from the official AWS documentation, save it as `iam_policy.json`, then run AWS CLI to create it:

```powershell
aws iam create-policy `
  --policy-name AWSLoadBalancerControllerIAMPolicy `
  --policy-document file://iam_policy.json
```

Create the controller IAM role with:

```powershell
eksctl create iamserviceaccount `
  --cluster=taskflow-eks `
  --namespace=kube-system `
  --name=aws-load-balancer-controller `
  --attach-policy-arn=arn:aws:iam::<ACCOUNT_ID>:policy/AWSLoadBalancerControllerIAMPolicy `
  --approve
```

`eksctl` is optional but is used here to simplify OIDC role creation. You may create the role and trust policy manually instead.

Install through Helm:

```powershell
helm repo add eks https://aws.github.io/eks-charts
helm repo update
helm upgrade --install aws-load-balancer-controller eks/aws-load-balancer-controller `
  -n kube-system `
  --set clusterName=taskflow-eks `
  --set serviceAccount.create=false `
  --set serviceAccount.name=aws-load-balancer-controller
kubectl get deployment -n kube-system aws-load-balancer-controller
kubectl get pods -n kube-system
```

The Ingress uses `internet-facing` scheme and `ip` target type. Public subnet discovery uses the public subnet tags. `/api` routes to the ClusterIP backend; `/` routes to the frontend.

For HTTPS, request or import a certificate in ACM, add `alb.ingress.kubernetes.io/certificate-arn`, add HTTPS port 443, and update DNS to the ALB.

## 21. Argo CD installation

Run locally:

```powershell
helm repo add argo https://argoproj.github.io/argo-helm
helm repo update
kubectl create namespace argocd
helm upgrade --install argocd argo/argo-cd --namespace argocd
kubectl get pods -n argocd
kubectl get svc -n argocd
```

Port-forward to the UI:

```powershell
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

Open `https://localhost:8080`.

Retrieve the initial admin password:

```powershell
kubectl -n argocd get secret argocd-initial-admin-secret `
  -o jsonpath="{.data.password}" | %{[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($_))}
```

Immediately change or remove the initial password. For temporary testing only, port-forward. Do not expose the insecure Argo CD server directly to the internet. Production should use ALB and TLS or VPN.

Configure repository credentials in **Argo CD UI > Settings > Repositories > Connect repo** using HTTPS and a dedicated GitHub read token or deploy key. Do not put credentials in YAML.

Install the project and application:

```powershell
kubectl apply -f taskflow-gitops/argocd/app-project.yaml
kubectl apply -f taskflow-gitops/argocd/application.yaml
```

Replace `REPLACE_WITH_TASKFLOW_GITOPS_REPOSITORY_URL` in `application.yaml` first.

## 22. Kubernetes manifest explanation

- `namespace.yaml`: creates the TaskFlow namespace.
- `frontend-deployment.yaml`: runs frontend pods with a non-root NGINX container, probes and resources.
- `frontend-service.yaml`: provides stable frontend ClusterIP/NodePort access.
- `backend-deployment.yaml`: runs API pods and reads both secret values.
- `backend-service.yaml`: provides stable internal DNS `taskflow-backend:4000`.
- `configmap.yaml`: non-secret runtime configuration.
- `serviceaccount.yaml`: IRSA identity for External Secrets.
- `external-secret.yaml`: defines AWS SecretStore and Secret-to-Kubernetes sync.
- `frontend-hpa.yaml` / `backend-hpa.yaml`: CPU-based pod scaling.
- `ingress.yaml`: creates the internet-facing ALB.
- `kustomization.yaml`: combines resources and controls immutable image references.

Validate Kustomize locally:

```powershell
kubectl kustomize taskflow-gitops/overlays/development
kubectl apply -k taskflow-gitops/overlays/development --dry-run=server
```

## 23. GitHub Actions

`application-ci.yml` runs frontend install, lint, test and build, plus backend install, lint, test and syntax validation for pushes and pull requests.

`build-and-push.yml` runs on `main`, builds both Docker images with the commit SHA tag, scans each image with Trivy for CRITICAL/HIGH vulnerabilities, pushes to Docker Hub, checks out the GitOps repository, updates image tags, commits and pushes.

GitHub Actions never runs `kubectl` for deployment. Argo CD observes and reconciles the GitOps repository.

## 24. Argo CD GitOps

Verify:

```powershell
argocd app list
argocd app get taskflow
argocd app sync taskflow
kubectl get application -n argocd
```

Automatic sync continuously reconciles Git with the cluster. `prune: true` deletes resources removed from Git. `selfHeal: true` restores drift. Manual sync requires an operator to execute sync. Keep prune enabled only after reviewing resource deletions.

## 25. Deployment and validation

Run locally:

```powershell
kubectl get nodes
kubectl get pods -n taskflow
kubectl get deployments -n taskflow
kubectl get services -n taskflow
kubectl get ingress -n taskflow
kubectl describe pods -n taskflow
kubectl get hpa -n taskflow
```

Logs:

```powershell
kubectl logs -n taskflow deployment/taskflow-backend --tail=100
kubectl logs -n taskflow deployment/taskflow-frontend --tail=100
kubectl logs -n external-secrets deployment/external-secrets
```

Get ALB hostname:

```powershell
kubectl get ingress taskflow -n taskflow -o jsonpath="{.status.loadBalancer.ingress[0].hostname}"
```

Test:

```powershell
curl.exe http://ALB_HOSTNAME/health
curl.exe http://ALB_HOSTNAME/api/health
```

Open `http://ALB_HOSTNAME`, register a user, log in, create a project and task, change task status, and filter tasks.

Verify persistence:

```powershell
kubectl delete pod -n taskflow -l app=taskflow-backend
kubectl get pods -n taskflow -w
```

Task data remains because PostgreSQL is RDS, outside pod storage.

## 26. Application testing

Backend:

```powershell
cd C:\Users\user\Desktop\MANUAL_KUBERNETE_DEPLOY\taskflow-application\backend
npm install
npm test
npm run lint
node --check src/server.js
```

Frontend:

```powershell
cd C:\Users\user\Desktop\MANUAL_KUBERNETE_DEPLOY\taskflow-application\frontend
npm install
npm test
npm run lint
npm run build
```

## 27. Updating application images

1. Commit and push application source to `main`.
2. GitHub Actions builds immutable SHA-tagged images.
3. Trivy scans complete.
4. GitHub Actions pushes the GitOps image tags.
5. Argo CD detects the Git change and synchronizes.

Observe rollout:

```powershell
kubectl rollout status deployment/taskflow-backend -n taskflow
kubectl rollout status deployment/taskflow-frontend -n taskflow
kubectl get pods -n taskflow
```

## 28. Rolling back

Use Git revert for immutable GitOps rollback:

```powershell
cd C:\Users\user\Desktop\MANUAL_KUBERNETE_DEPLOY\taskflow-gitops
git revert HEAD
git push origin main
argocd app sync taskflow
kubectl rollout status deployment/taskflow-backend -n taskflow
```

Manual Kubernetes rollout rollback is useful for emergency recovery but Git remains the desired source:

```powershell
kubectl rollout undo deployment/taskflow-backend -n taskflow
kubectl rollout undo deployment/taskflow-frontend -n taskflow
kubectl rollout history deployment/taskflow-backend -n taskflow
```

## 29. Monitoring and troubleshooting

Useful commands:

```powershell
kubectl get events -n taskflow --sort-by=.lastTimestamp
kubectl describe ingress taskflow -n taskflow
kubectl describe externalsecret taskflow-secrets -n taskflow
kubectl get pods -A
kubectl top nodes
kubectl top pods -n taskflow
aws rds describe-db-instances --db-instance-identifier taskflow-postgres
```

Common problems:

- `ImagePullBackOff`: verify Docker Hub image/tag and Docker Hub credentials.
- `CreateContainerConfigError`: verify Kubernetes Secret and ExternalSecret status.
- `CrashLoopBackOff`: inspect backend logs and `DATABASE_URL`.
- Ingress no address: verify AWS Load Balancer Controller, subnet tags and IAM role.
- 403/401: confirm JWT secret and login flow.
- Pod cannot reach RDS: verify private route, RDS SG and node SG.

## 30. Security considerations

- Never commit credentials or `.env`.
- Rotate Docker Hub tokens, GitHub PAT and JWT secrets.
- Restrict RDS to private subnets and backend node security group.
- Use one least-privilege IAM role per workload.
- Use separate AWS IAM and Kubernetes identities.
- Enable MFA and billing alerts.
- Store RDS password in Secrets Manager.
- Use TLS/ACM for production.
- Restrict Argo CD UI and use SSO or RBAC where available.
- Keep container users non-root.
- Patch base images and Kubernetes add-ons.

## 31. AWS cost considerations

Main cost sources:

- EKS control plane.
- EC2 worker nodes.
- NAT Gateway and Elastic IP.
- ALB capacity and traffic.
- RDS instance and storage.
- CloudWatch logging and Secrets Manager API calls.

Stop or delete unused resources after practice. NAT Gateway and ALB continue charging even if workloads are idle.

## 32. Complete cleanup

Delete Argo CD application first:

```powershell
kubectl delete application taskflow -n argocd
kubectl delete appproject taskflow -n argocd
kubectl delete -k taskflow-gitops/overlays/development
helm uninstall argocd -n argocd
helm uninstall external-secrets -n external-secrets
helm uninstall aws-load-balancer-controller -n kube-system
kubectl delete namespace argocd external-secrets taskflow
```

Delete in AWS Console:

1. EKS node group and cluster.
2. RDS database after final snapshot decision.
3. RDS subnet group.
4. NAT gateways.
5. Elastic IP.
6. Internet gateway after detaching.
7. VPC, subnets and route tables.
8. Security groups.
9. Secrets Manager secrets.
10. IAM policies and roles.
11. OIDC providers if no longer used.
12. ALB and target groups if controller did not remove them.
13. EBS volumes not in use.

Verify locally and in AWS:

```powershell
kubectl get nodes
aws eks list-clusters
aws rds describe-db-instances
aws elbv2 describe-load-balancers
aws ec2 describe-nat-gateways --filter Name=state-values,Name=pending,Name=available
```

Stop and delete Docker resources locally:

```powershell
docker compose down -v
docker system prune
```

## 33. Implementation phases completed

### Phase 1: Architecture

Created application and GitOps repository structures. Next: run local application tests.

### Phase 2: Frontend

Created React pages, context, API service and NGINX configuration.

### Phase 3: Backend

Created Express routes, JWT/bcrypt authentication, Zod validation, PostgreSQL migration and CRUD endpoints.

### Phase 4: Containers

Created Dockerfiles and Docker Compose. Validation: `docker compose up --build`.

### Phase 5: CI and registries

Created GitHub Actions workflows and Docker Hub instructions.

### Phase 6-10: AWS and platform

Documented manual VPC, EKS, RDS, IAM, Secrets Manager, add-ons and controllers.

### Phase 11-13: Kubernetes and GitOps

Created base and development Kustomize manifests, Argo CD project/application and GitOps repository.

### Phase 14-16: Deployment

Validated through the commands in this README. The next stage, after manual success, is an explicit future Terraform implementation.
