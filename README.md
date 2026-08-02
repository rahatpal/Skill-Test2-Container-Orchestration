# Kubernetes Microservices Deployment

This submission deploys four Node.js microservices to a local Minikube cluster. Each workload has resource controls, environment configuration, health probes, stable labels and a matching ClusterIP Service. The gateway demonstrates service discovery by calling the other services through Kubernetes DNS.

## Clone the Application Source

The Node.js microservices were adapted from the provided source repository:

https://github.com/mohanDevOps-arch/Microservices-Task

Clone the original application for source retrieval and verification:

```powershell
git clone https://github.com/mohanDevOps-arch/Microservices-Task.git application-source
```

The final service source files and Dockerfiles used for this Kubernetes deployment are included under `images/`. This keeps the submitted project reproducible while retaining a clear reference to the original application.

## Architecture

| Component | Container image | Port | API |
|---|---|---:|---|
| User Service | `user-service:1.0` | 3000 | `/users` |
| Product Service | `product-service:1.0` | 3001 | `/products` |
| Order Service | `order-service:1.0` | 3002 | `/orders` |
| Gateway Service | `gateway-service:1.0` | 3003 | `/api/users`, `/api/products`, `/api/orders` |

All Kubernetes Services use `ClusterIP`. The gateway reaches the upstream applications at `user-service:3000`, `product-service:3001`, and `order-service:3002`.

## Prerequisites

- Docker Desktop
- Minikube
- kubectl
- PowerShell

Verify the tools:

```powershell
docker --version
minikube version
kubectl version --client
```

## Start Minikube and build the images

Start Minikube:

```powershell
minikube start --driver=docker --cpus=4 --memory=4096
```

The complete image build contexts are included under `images/`. Each image uses `node:20-alpine`, installs production dependencies and starts `node app.js`. From the submission folder, build directly into Minikube:

```powershell
minikube image build -t user-service:1.0 images/user-service
minikube image build -t product-service:1.0 images/product-service
minikube image build -t order-service:1.0 images/order-service
minikube image build -t gateway-service:1.0 images/gateway-service
minikube image ls
```

The Deployments use `imagePullPolicy: Never`, so no external registry is required.

## Deploy

Run these commands from the `skill test 2 container orchestration` folder:

```powershell
kubectl apply -f services/
kubectl apply -f deployments/
kubectl rollout status deployment/user-service --timeout=120s
kubectl rollout status deployment/product-service --timeout=120s
kubectl rollout status deployment/order-service --timeout=120s
kubectl rollout status deployment/gateway-service --timeout=120s
kubectl get pods -o wide
kubectl get services
kubectl get endpoints
```

## Test service communication

Forward the gateway to the workstation:

```powershell
kubectl port-forward service/gateway-service 3003:3003
```

In a second terminal:

```powershell
curl.exe http://localhost:3003/health
curl.exe http://localhost:3003/api/users
curl.exe http://localhost:3003/api/products
curl.exe http://localhost:3003/api/orders
curl.exe -X POST http://localhost:3003/api/orders -H "Content-Type: application/json" -d '{\"userId\":1,\"productId\":1}'
curl.exe http://localhost:3003/api/orders
```

The successful gateway responses verify Kubernetes DNS and inter-service HTTP communication. Direct service-name tests can also be run inside the cluster:

```powershell
kubectl run curl-user --rm -i --restart=Never --image=curlimages/curl --command -- curl -s http://user-service:3000/health
kubectl run curl-product --rm -i --restart=Never --image=curlimages/curl --command -- curl -s http://product-service:3001/health
kubectl run curl-order --rm -i --restart=Never --image=curlimages/curl --command -- curl -s http://order-service:3002/health
```

## Optional ingress

Enable the Minikube NGINX controller and apply the bonus manifest:

```powershell
minikube addons enable ingress
kubectl wait --namespace ingress-nginx --for=condition=Ready pod --selector=app.kubernetes.io/component=controller --timeout=180s
kubectl apply -f ingress/
kubectl get ingress
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 18080:80
```

Keep the port-forward running and test from another PowerShell terminal:

```powershell
curl.exe -H "Host: microservices.local" "http://localhost:18080/api/users"
curl.exe -H "Host: microservices.local" "http://localhost:18080/api/products"
curl.exe -H "Host: microservices.local" "http://localhost:18080/api/orders"
```

The ingress rewrites the external `/api/*` paths to the direct paths expected by the three backend services. `/` routes to the gateway.

## Troubleshooting

- **`ErrImageNeverPull`**: confirm the image exists with `minikube image ls`, then rebuild it using `minikube image build`.
- **Probe failures**: run `kubectl describe pod <pod-name>` and `kubectl logs <pod-name>`; each probe must receive HTTP 200 from `/health` on the correct port.
- **Gateway returns HTTP 500**: run `kubectl get endpoints`, confirm all four Services have endpoints, and test the Service DNS names from a temporary curl pod.
- **Ingress returns 404**: confirm the ingress controller is ready, `ingressClassName` is `nginx`, and the request contains `Host: microservices.local`.
- **Port 3003 is busy**: use `kubectl port-forward service/gateway-service 8080:3003` and test `localhost:8080`.

## Validation evidence

### Running pods

![Running Kubernetes pods](screenshots/pods.png)

### Logs and service communication

![Service communication evidence](screenshots/logs.png)

### Gateway service test

![Successful gateway test](screenshots/service-test.png)

### Bonus ingress test

![Successful ingress routes](screenshots/ingress.png)

## Cleanup

```powershell
kubectl delete -f ingress/ --ignore-not-found
kubectl delete -f deployments/
kubectl delete -f services/
minikube stop
```
