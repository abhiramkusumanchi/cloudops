#!/usr/bin/env bash
set -euo pipefail
minikube start
docker build -t cloudops:dev .
minikube image load cloudops:dev
helm upgrade --install cloudops helm/cloudops -n cloudops --create-namespace --set image.repository=cloudops --set image.tag=dev --wait
kubectl -n cloudops rollout status deployment/cloudops
kubectl -n cloudops port-forward svc/cloudops 8080:8080
