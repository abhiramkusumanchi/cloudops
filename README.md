# CloudOps — DevSecOps & GitOps lab

A reproducible learning project demonstrating how a small HTTP service moves from source code to a containerized Kubernetes deployment. The application is deliberately minimal to emphasize infrastructure.

## Architecture

```mermaid
flowchart LR
 A[GitHub source] --> B[Actions: test, build, scan]
 B --> C[GHCR images]
 D[Helm manifests in Git] --> E[Argo CD]
 C --> F[Kubernetes pods]
 E --> F
 F --> G[Prometheus]
 G --> H[Grafana and Alertmanager]
```

## Local run

Requires Docker. Run `docker compose up --build` and open http://localhost:8080. Run `node --test app/server.test.js` with Node 22 for application tests.

## Kubernetes

Install Docker, Minikube, kubectl and Helm. Run `bash scripts/local.sh` from the repository root. The script builds and imports a local image, installs the Helm chart, waits for rollout, then forwards port 8080. Stop the foreground port-forward with Ctrl+C.

Enable metrics-server with `minikube addons enable metrics-server` and enable chart autoscaling using `--set autoscaling.enabled=true` on the same Helm upgrade. Inspect `kubectl -n cloudops get hpa,pods`.

## CI and GitOps

The Actions workflow runs tests, container smoke checks, Trivy scanning and Helm validation. On successful main pushes it publishes version and commit-SHA tags to GHCR. Ensure the package is public or configure an image pull secret before using GitOps.

Install Argo CD using its official installation guide, then apply `kubectl apply -f gitops/application.yaml`. Do not manage the same release simultaneously via manual Helm and Argo CD. For a fresh GitOps demo, use a separate cluster or uninstall the local Helm release first. Update the image tag in values.yaml to a published commit SHA to deploy new versions reproducibly; image publication alone does not trigger a GitOps release.

## Observability

Install kube-prometheus-stack with Helm into namespace monitoring using monitoring/values.yaml, then apply monitoring/service-monitor.yaml. Query `rate(cloudops_requests_total[5m])` in Prometheus or Grafana. Inspect the CloudOpsTargetDown rule in Prometheus. Notification receivers are not configured; configure them explicitly if needed. Dashboard and metrics endpoints are for local lab use.

## Security and reliability

Non-root runtime, read-only filesystem, dropped capabilities, disabled token mounting, seccomp, health probes, resource requests/limits, disruption budget and optional HPA. Trivy gates image publication on fixable high/critical findings.

## Rollback

For manual Helm deployments use `helm -n cloudops history cloudops` then `helm -n cloudops rollback cloudops REVISION`. For GitOps, revert the desired image tag commit.

## Validation and scope

AI-assisted learning project. Configurations are provided for local and GitOps deployment; verify workflow status and perform cluster smoke tests before claiming deployment success. No paid AWS resources are provisioned. This is a single-service reference lab, not a production platform.

## Cleanup

`helm uninstall cloudops -n cloudops` for manual installs, or delete the Argo CD Application and its managed resources for GitOps installs. Delete the local Minikube cluster only if it is dedicated to this lab.
