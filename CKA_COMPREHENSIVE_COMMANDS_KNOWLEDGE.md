# 🎯 CKA Comprehensive Command & Knowledge Reference
## Complete Commands and Essential Knowledge for the Kubernetes Certified Administrator Exam

---

## 📋 Table of Contents
1. [Cluster & kubeadm Commands](#cluster--kubeadm-commands)
2. [Node Management](#node-management)
3. [Pod Operations](#pod-operations)
4. [Deployment & Scaling](#deployment--scaling)
5. [RBAC Commands](#rbac-commands)
6. [Networking & Services](#networking--services)
7. [Storage & Volumes](#storage--volumes)
8. [ConfigMaps & Secrets](#configmaps--secrets)
9. [Troubleshooting Commands](#troubleshooting-commands)
10. [Monitoring & Logging](#monitoring--logging)
11. [Advanced kubectl Techniques](#advanced-kubectl-techniques)
12. [Linux System Commands](#linux-system-commands)
13. [Helm Commands](#helm-commands)
14. [Essential Knowledge](#essential-knowledge)

---

## ⚙️ Cluster & kubeadm Commands

### Initialize Master Node
```bash
# Initialize cluster with specific pod network CIDR
kubeadm init --pod-network-cidr=10.244.0.0/16

# Initialize with apiserver advertise address
kubeadm init --apiserver-advertise-address=192.168.1.100 --pod-network-cidr=10.244.0.0/16

# Initialize with specific Kubernetes version
kubeadm init --kubernetes-version=v1.28.0 --pod-network-cidr=10.244.0.0/16

# Generate token for joining nodes
kubeadm token generate
kubeadm token create <token> --ttl 24h

# Get cluster info for join command
kubeadm token list
kubeadm discovery-token-ca-cert-hash sha256:<hash>

# Full join command for worker nodes
kubeadm join 192.168.1.100:6443 --token abc123.defghi123456 --discovery-token-ca-cert-hash sha256:...
```

### Cluster Configuration
```bash
# Set up kubeconfig
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

# Check kubeadm config
kubeadm config view

# Reset cluster (caution: destructive)
sudo kubeadm reset

# Join control plane (HA setup)
kubeadm join 192.168.1.100:6443 --token abc123.defghi --discovery-token-ca-cert-hash sha256:... --control-plane --certificate-key <key>

# Upgrade cluster
kubeadm upgrade plan
kubeadm upgrade apply v1.28.0
```

### High Availability (HA) Cluster
```bash
# Initialize first control plane
kubeadm init --control-plane-endpoint "LOAD_BALANCER_IP:6443" --pod-network-cidr=10.244.0.0/16

# Get certificate key for additional control planes
kubeadm init phase upload-certs --upload-certs

# Join additional control planes
kubeadm join LOAD_BALANCER_IP:6443 --token abc123... --discovery-token-ca-cert-hash sha256:... --control-plane --certificate-key <key>

# Verify control plane nodes
kubectl get nodes
kubectl get pods -n kube-system | grep -E "kube-apiserver|kube-controller|kube-scheduler"
```

---

## 🔧 Node Management

### Node Operations
```bash
# List nodes with detailed info
kubectl get nodes -o wide
kubectl get nodes -o json
kubectl get nodes -o yaml

# Describe node details
kubectl describe node <node-name>

# Get node labels
kubectl get nodes --show-labels

# Drain node (remove pods before maintenance)
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data

# Cordon node (prevent new pods)
kubectl cordon <node-name>

# Uncordon node (allow new pods)
kubectl uncordon <node-name>

# Delete node
kubectl delete node <node-name>

# Taint nodes
kubectl taint nodes <node-name> key=value:NoSchedule
kubectl taint nodes <node-name> key=value:NoExecute
kubectl taint nodes <node-name> key=value:PreferNoSchedule

# Remove taints
kubectl taint nodes <node-name> key:NoSchedule-
kubectl taint nodes <node-name> key-

# Label nodes
kubectl label nodes <node-name> disktype=ssd
kubectl label nodes <node-name> disktype=ssd --overwrite

# Remove labels
kubectl label nodes <node-name> disktype-
```

### Node Resource Info
```bash
# Check node capacity
kubectl get nodes -o json | jq '.items[] | {name: .metadata.name, capacity: .status.capacity}'

# Check allocatable resources
kubectl describe nodes | grep -A 5 "Allocated resources"

# Check node metrics
kubectl top nodes
kubectl top nodes --containers

# Check specific node usage
kubectl describe node <node-name> | grep -E "cpu:|memory:"
```

---

## 🐳 Pod Operations

### Pod Creation & Inspection
```bash
# Create pod from command (imperative)
kubectl run nginx-pod --image=nginx --restart=Never

# Create pod with specific port
kubectl run web --image=nginx --port=8080

# Create pod and open shell
kubectl run -it busybox --image=busybox --restart=Never -- /bin/sh

# Get pods
kubectl get pods
kubectl get pods -o wide
kubectl get pods -o json
kubectl get pods --all-namespaces (-A)

# Describe pod
kubectl describe pod <pod-name>
kubectl describe pod <pod-name> -n <namespace>

# View pod YAML
kubectl get pod <pod-name> -o yaml
kubectl get pod <pod-name> -o yaml > pod.yaml
```

### Pod Logs & Debugging
```bash
# View logs
kubectl logs <pod-name>
kubectl logs <pod-name> -n <namespace>

# View logs with timestamps
kubectl logs <pod-name> --timestamps=true

# View previous pod logs (crashed pod)
kubectl logs <pod-name> --previous

# Stream logs (follow)
kubectl logs -f <pod-name>

# View logs from last N lines
kubectl logs <pod-name> --tail=50

# View logs since time
kubectl logs <pod-name> --since=1h
kubectl logs <pod-name> --since=10m

# View logs for multiple containers
kubectl logs <pod-name> -c <container-name>

# Execute command in pod
kubectl exec <pod-name> -- command
kubectl exec -it <pod-name> -- /bin/bash
kubectl exec <pod-name> -c <container> -- command

# Copy files
kubectl cp <namespace>/<pod-name>:/path/to/file ./local-path
kubectl cp ./local-file <namespace>/<pod-name>:/path/to/file
```

### Pod Management
```bash
# Delete pod
kubectl delete pod <pod-name>
kubectl delete pod <pod-name> -n <namespace>

# Force delete pod
kubectl delete pod <pod-name> --grace-period=0 --force

# Edit pod (opens in editor)
kubectl edit pod <pod-name>

# Apply pod YAML
kubectl apply -f pod.yaml

# Replace pod YAML
kubectl replace -f pod.yaml

# Annotate pod
kubectl annotate pods <pod-name> key=value
kubectl annotate pods <pod-name> key=value --overwrite

# Label pod
kubectl label pods <pod-name> app=myapp
kubectl label pods <pod-name> app=myapp --overwrite

# Port forward
kubectl port-forward <pod-name> 8080:80
kubectl port-forward <pod-name> 8080:80 &  # background
```

---

## 📦 Deployment & Scaling

### Deployment Creation
```bash
# Create deployment (imperative)
kubectl create deployment nginx --image=nginx

# Create deployment with replicas
kubectl create deployment web --image=nginx --replicas=3

# Create deployment from YAML
kubectl apply -f deployment.yaml

# Common deployment YAML
cat > deployment.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx
  labels:
    app: nginx
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
      - name: nginx
        image: nginx:1.14.2
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "64Mi"
            cpu: "250m"
          limits:
            memory: "128Mi"
            cpu: "500m"
EOF
```

### Scaling Operations
```bash
# Scale deployment
kubectl scale deployment <deploy-name> --replicas=5

# Scale with YAML
kubectl scale deployment <deploy-name> --replicas=5 -f deployment.yaml

# Autoscale (HPA - Horizontal Pod Autoscaler)
kubectl autoscale deployment <deploy-name> --min=2 --max=10 --cpu-percent=80

# Get HPA status
kubectl get hpa
kubectl describe hpa <hpa-name>
```

### Rolling Updates & Rollbacks
```bash
# Update image
kubectl set image deployment/<deploy-name> <container>=<new-image>
kubectl set image deployment/nginx nginx=nginx:1.15 --record

# Rollout status
kubectl rollout status deployment/<deploy-name>
kubectl rollout status deployment/<deploy-name> -w  # watch

# Rollout history
kubectl rollout history deployment/<deploy-name>
kubectl rollout history deployment/<deploy-name> --revision=2

# Rollback to previous version
kubectl rollout undo deployment/<deploy-name>

# Rollback to specific revision
kubectl rollout undo deployment/<deploy-name> --to-revision=2

# Restart deployment
kubectl rollout restart deployment/<deploy-name>

# Update deployment
kubectl set env deployment/<deploy-name> KEY=value
kubectl set resources deployment/<deploy-name> -c=<container> --limits=cpu=1,memory=512Mi
```

### Deployment Info
```bash
# Get deployments
kubectl get deployments
kubectl get deploy -o wide
kubectl get deploy -A

# Describe deployment
kubectl describe deployment <deploy-name>

# Get replica sets
kubectl get rs
kubectl describe rs <rs-name>

# Get pods for deployment
kubectl get pods -l app=<label>
kubectl get pods -l app=<label> -o wide
```

---

## 🔐 RBAC Commands

### Roles and ClusterRoles
```bash
# Create role (imperative)
kubectl create role <role-name> --verb=get,list,watch --resource=pods

# Create role with API groups
kubectl create role <role-name> --verb=create,update --resource=deployments.apps

# View roles
kubectl get roles
kubectl get roles -n <namespace>

# Describe role
kubectl describe role <role-name>

# Edit role
kubectl edit role <role-name>

# Create ClusterRole
kubectl create clusterrole <name> --verb=get,list --resource=nodes

# Get ClusterRoles
kubectl get clusterroles
kubectl get clusterroles | grep system
```

### Bindings
```bash
# Create RoleBinding (user to role)
kubectl create rolebinding <binding-name> --clusterrole=<role> --user=<user> -n <namespace>
kubectl create rolebinding <binding-name> --role=<role> --user=<user> -n <namespace>

# Create ClusterRoleBinding
kubectl create clusterrolebinding <binding-name> --clusterrole=<role> --user=<user>

# Create RoleBinding for ServiceAccount
kubectl create rolebinding <binding-name> --role=<role> --serviceaccount=<namespace>:<sa-name>

# Get bindings
kubectl get rolebindings
kubectl get clusterrolebindings

# Describe binding
kubectl describe rolebinding <binding-name>

# View all role bindings
kubectl get role,rolebinding -n <namespace>
kubectl get clusterrole,clusterrolebinding
```

### ServiceAccounts
```bash
# Create service account
kubectl create serviceaccount <sa-name>
kubectl create serviceaccount <sa-name> -n <namespace>

# View service accounts
kubectl get serviceaccounts
kubectl get sa -A

# Describe service account
kubectl describe sa <sa-name>

# View service account token
kubectl describe secret $(kubectl get secret -n <namespace> -o name | grep <sa-name>)

# Get token for service account
TOKEN=$(kubectl describe secret $(kubectl get secret -n <namespace> -o name | grep <sa-name>) | grep "token:" | awk '{print $2}')
```

### RBAC Verification
```bash
# Check permissions
kubectl auth can-i get pods --as=<user>
kubectl auth can-i list deployments --as=<user>
kubectl auth can-i create pods --as=<user> -n <namespace>

# Check if user can perform action
kubectl auth can-i update statefulsets --as=<user>
kubectl auth can-i use pods/log --as=<user>

# Reconcile RBAC
kubectl auth reconcile -f rbac.yaml
kubectl auth reconcile -f rbac.yaml --dry-run
```

---

## 🌐 Networking & Services

### Service Creation
```bash
# Create service (ClusterIP - default)
kubectl expose deployment <deploy-name> --name=<service-name>
kubectl expose deployment <deploy-name> --name=<service-name> --port=8080 --target-port=8080

# Create NodePort service
kubectl expose deployment <deploy-name> --type=NodePort --name=<service-name>

# Create LoadBalancer service
kubectl expose deployment <deploy-name> --type=LoadBalancer --name=<service-name>

# Create service from YAML
kubectl apply -f service.yaml

# Service YAML example
cat > service.yaml << 'EOF'
apiVersion: v1
kind: Service
metadata:
  name: web-service
spec:
  type: LoadBalancer
  selector:
    app: nginx
  ports:
  - name: http
    port: 80
    targetPort: 8080
    protocol: TCP
  - name: https
    port: 443
    targetPort: 8443
    protocol: TCP
EOF
```

### Service Info
```bash
# Get services
kubectl get svc
kubectl get services -A
kubectl get svc -o wide

# Describe service
kubectl describe svc <service-name>

# Get endpoints
kubectl get endpoints
kubectl get ep <service-name>

# View service details
kubectl get svc <service-name> -o yaml
```

### DNS & Service Discovery
```bash
# Service DNS name in cluster: <service-name>.<namespace>.svc.cluster.local

# Test DNS from pod
kubectl run -it busybox --image=busybox --restart=Never -- nslookup <service-name>

# Test service connectivity
kubectl run -it test --image=busybox --restart=Never -- wget -O- http://<service-name>:80

# Get CoreDNS pods
kubectl get pods -n kube-system -l k8s-app=kube-dns

# View CoreDNS logs
kubectl logs -n kube-system -l k8s-app=kube-dns
```

### Network Policies
```bash
# Create network policy
kubectl apply -f network-policy.yaml

# Network policy example
cat > network-policy.yaml << 'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
spec:
  podSelector: {}
  policyTypes:
  - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-web
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes:
  - Ingress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: trusted
    ports:
    - protocol: TCP
      port: 80
EOF

# Get network policies
kubectl get networkpolicies
kubectl get netpol -A

# Describe network policy
kubectl describe netpol <name>
```

### Ingress
```bash
# Create ingress
kubectl apply -f ingress.yaml

# Ingress YAML example
cat > ingress.yaml << 'EOF'
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-ingress
spec:
  ingressClassName: nginx
  rules:
  - host: example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web-service
            port:
              number: 80
  - host: api.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: api-service
            port:
              number: 8080
EOF

# Get ingresses
kubectl get ingress
kubectl get ing -A

# Describe ingress
kubectl describe ing <name>

# Check ingress controller
kubectl get pods -n ingress-nginx
kubectl logs -n ingress-nginx <controller-pod>
```

---

## 💾 Storage & Volumes

### PersistentVolume (PV) Operations
```bash
# Create PersistentVolume
kubectl apply -f pv.yaml

# PV YAML example
cat > pv.yaml << 'EOF'
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-nfs
spec:
  capacity:
    storage: 10Gi
  accessModes:
    - ReadWriteOnce
  nfs:
    server: 192.168.1.100
    path: "/exports/data"
---
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-hostpath
spec:
  capacity:
    storage: 5Gi
  accessModes:
    - ReadWriteOnce
  hostPath:
    path: "/mnt/data"
EOF

# Get PersistentVolumes
kubectl get pv
kubectl get pv -o wide

# Describe PV
kubectl describe pv <name>
```

### PersistentVolumeClaim (PVC) Operations
```bash
# Create PVC
kubectl apply -f pvc.yaml

# PVC YAML example
cat > pvc.yaml << 'EOF'
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data-claim
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi
  storageClassName: standard
EOF

# Get PVCs
kubectl get pvc
kubectl get pvc -n <namespace>

# Describe PVC
kubectl describe pvc <name>

# Check PVC binding
kubectl get pvc,pv
```

### Storage Classes
```bash
# Create storage class
kubectl apply -f storage-class.yaml

# Storage class YAML example
cat > storage-class.yaml << 'EOF'
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: kubernetes.io/gce-pd
parameters:
  type: pd-ssd
  replication-type: regional-pd
reclaimPolicy: Delete
allowVolumeExpansion: true
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
provisioner: kubernetes.io/gce-pd
reclaimPolicy: Retain
EOF

# Get storage classes
kubectl get storageclass
kubectl get sc

# Describe storage class
kubectl describe sc <name>

# Set default storage class
kubectl patch storageclass <name> -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
```

### Volume Usage
```bash
# Pod with volume
cat > pod-with-volume.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod-with-pvc
spec:
  containers:
  - name: app
    image: nginx
    volumeMounts:
    - name: data
      mountPath: /data
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data-claim
EOF

# Check volume status
kubectl get pvc
kubectl get pv

# Delete PVC
kubectl delete pvc <name>
```

---

## 🔑 ConfigMaps & Secrets

### ConfigMap Operations
```bash
# Create ConfigMap from file
kubectl create configmap <name> --from-file=<path>
kubectl create configmap app-config --from-file=config/

# Create ConfigMap from literal
kubectl create configmap <name> --from-literal=key1=value1 --from-literal=key2=value2

# Create ConfigMap from env file
kubectl create configmap <name> --from-env-file=.env

# Apply ConfigMap YAML
kubectl apply -f configmap.yaml

# ConfigMap YAML example
cat > configmap.yaml << 'EOF'
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  DATABASE_URL: "postgresql://db:5432/app"
  LOG_LEVEL: "info"
  config.properties: |
    server.port=8080
    server.name=myapp
EOF

# Get ConfigMaps
kubectl get configmaps
kubectl get cm -A

# Describe ConfigMap
kubectl describe cm <name>

# View ConfigMap data
kubectl get cm <name> -o yaml
```

### Secret Operations
```bash
# Create Secret (generic)
kubectl create secret generic <name> --from-literal=key=value
kubectl create secret generic db-secret --from-literal=username=admin --from-literal=password=secret123

# Create Secret from file
kubectl create secret generic <name> --from-file=<path>

# Create Docker registry Secret
kubectl create secret docker-registry <name> \
  --docker-server=docker.io \
  --docker-username=<username> \
  --docker-password=<password> \
  --docker-email=<email>

# Create TLS Secret
kubectl create secret tls tls-secret \
  --cert=<path-to-cert> \
  --key=<path-to-key>

# Apply Secret YAML
kubectl apply -f secret.yaml

# Secret YAML example
cat > secret.yaml << 'EOF'
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
data:
  username: YWRtaW4=  # base64 encoded
  password: c2VjcmV0MTIz  # base64 encoded
---
apiVersion: v1
kind: Secret
metadata:
  name: tls-secret
type: kubernetes.io/tls
data:
  tls.crt: ...  # base64 encoded cert
  tls.key: ...  # base64 encoded key
EOF

# Get Secrets
kubectl get secrets
kubectl get secret -A

# Describe Secret
kubectl describe secret <name>

# View Secret data
kubectl get secret <name> -o yaml

# Decode Secret
kubectl get secret <name> -o jsonpath='{.data.password}' | base64 --decode

# Encode value for Secret
echo -n "myvalue" | base64
```

### Using ConfigMaps and Secrets in Pods
```bash
# Pod using ConfigMap as environment variable
cat > pod-with-cm.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod-with-cm
spec:
  containers:
  - name: app
    image: nginx
    env:
    - name: DB_URL
      valueFrom:
        configMapKeyRef:
          name: app-config
          key: DATABASE_URL
    envFrom:
    - configMapRef:
        name: app-config
    volumeMounts:
    - name: config
      mountPath: /etc/config
  volumes:
  - name: config
    configMap:
      name: app-config
EOF

# Pod using Secret as environment variable
cat > pod-with-secret.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod-with-secret
spec:
  containers:
  - name: app
    image: nginx
    env:
    - name: USERNAME
      valueFrom:
        secretKeyRef:
          name: db-secret
          key: username
    volumeMounts:
    - name: secret-data
      mountPath: /etc/secret
  volumes:
  - name: secret-data
    secret:
      secretName: db-secret
EOF
```

---

## 🔧 Troubleshooting Commands

### Cluster Troubleshooting
```bash
# Check cluster status
kubectl cluster-info

# Check cluster health
kubectl get cs  # or kubectl get componentstatuses
kubectl get nodes

# Check master components
kubectl get pods -n kube-system
kubectl get pods -n kube-system -o wide

# Check API server logs
journalctl -u kubelet -f
journalctl -u kube-apiserver -f
journalctl -u kube-controller-manager -f
journalctl -u kube-scheduler -f

# View kube-system pod logs
kubectl logs -n kube-system <pod-name>
kubectl logs -n kube-system kube-apiserver-<node-name>

# Check events
kubectl get events
kubectl get events -n <namespace>
kubectl get events --sort-by='.lastTimestamp'

# Describe namespace
kubectl describe namespace <namespace>

# Check resource quota
kubectl get resourcequota -A
kubectl describe resourcequota <name> -n <namespace>

# Check network plugin
kubectl get pods -n kube-system -l k8s-app=flannel
kubectl get pods -n kube-system -l k8s-app=weave
kubectl get pods -n kube-system -l k8s-app=calico-node
```

### Node Troubleshooting
```bash
# Check node status
kubectl get nodes
kubectl describe node <node-name>

# Check node conditions
kubectl get nodes -o json | jq '.items[].status.conditions'

# Check node resource usage
kubectl describe node <node-name> | grep -E "cpu:|memory:|ephemeral"

# Check kubelet status
ssh <node> sudo systemctl status kubelet
ssh <node> sudo journalctl -u kubelet -n 50

# Check node disk
kubectl describe node <node-name> | grep "PIDPressure\|MemoryPressure\|DiskPressure"

# SSH into node and check system
ssh <node-ip>
  df -h
  free -m
  top
  ps aux | grep kubelet
  netstat -tuln | grep -E "10250|10251|10252"
```

### Pod Troubleshooting
```bash
# Get pod status
kubectl get pods -o wide
kubectl describe pod <pod-name>

# Check pod events
kubectl describe pod <pod-name> | grep -A 10 "Events"

# View pod logs
kubectl logs <pod-name>
kubectl logs <pod-name> --previous  # crashed pod
kubectl logs <pod-name> -c <container>  # specific container

# Debug pod with ephemeral container
kubectl debug pod/<pod-name> -it --image=busybox

# Check pod readiness
kubectl get pods -o jsonpath='{.items[*].status.conditions[?(@.type=="Ready")]}'

# Check pod resource requests/limits
kubectl get pods -o json | jq '.items[] | {name: .metadata.name, requests: .spec.containers[].resources.requests, limits: .spec.containers[].resources.limits}'

# Check pod IP and node
kubectl get pods -o wide
kubectl describe pod <pod-name> | grep -E "Node:|IP:"

# Test pod connectivity
kubectl run -it test --image=busybox --restart=Never -- wget -O- http://<pod-ip>
```

### Deployment Troubleshooting
```bash
# Check deployment status
kubectl get deployments
kubectl describe deployment <deploy-name>

# Check replica sets
kubectl get rs -l app=<label>
kubectl describe rs <rs-name>

# Check deployment conditions
kubectl get deploy <name> -o jsonpath='{.status.conditions}'

# Check rollout status
kubectl rollout status deployment/<deploy-name>

# View rollout history
kubectl rollout history deployment/<deploy-name>

# Check events
kubectl describe deployment <deploy-name> | grep -A 20 "Events"

# Scale to 0 and back
kubectl scale deployment <deploy-name> --replicas=0
kubectl scale deployment <deploy-name> --replicas=3

# Check pod creation issues
kubectl logs -n <namespace> deployment/<deploy-name>
```

### Service Troubleshooting
```bash
# Check service status
kubectl get svc
kubectl describe svc <service-name>

# Check endpoints
kubectl get endpoints <service-name>
kubectl describe endpoints <service-name>

# Check DNS resolution
kubectl run -it test --image=busybox --restart=Never -- nslookup <service-name>

# Test service connectivity
kubectl run -it test --image=busybox --restart=Never -- wget -O- http://<service-name>:80

# Port forward for debugging
kubectl port-forward svc/<service-name> 8080:80

# Check service selector
kubectl get svc <service-name> -o jsonpath='{.spec.selector}'

# Check if pods match selector
kubectl get pods -l <selector-key>=<selector-value>

# Service networking debugging
kubectl run -it debug --image=nicolaka/netcat --restart=Never -- sh
  nc -zv <service-name> 80
  nslookup <service-name>
```

---

## 📊 Monitoring & Logging

### Metrics
```bash
# Install metrics-server
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# Get node metrics
kubectl top nodes
kubectl top nodes --containers

# Get pod metrics
kubectl top pods
kubectl top pods -A
kubectl top pods -n <namespace>

# Get specific pod metrics
kubectl top pod <pod-name> --containers

# Watch metrics
watch kubectl top nodes
watch kubectl top pods
```

### Logging
```bash
# View pod logs
kubectl logs <pod-name>

# View logs with timestamps
kubectl logs <pod-name> --timestamps=true

# View previous logs (crashed container)
kubectl logs <pod-name> --previous

# Stream logs (follow)
kubectl logs -f <pod-name>

# View logs from multiple pods
kubectl logs -f -l app=web --all-containers=true

# View logs from specific container
kubectl logs <pod-name> -c <container>

# View logs since time
kubectl logs <pod-name> --since=1h
kubectl logs <pod-name> --since-time=2024-01-01T00:00:00Z

# View logs with tail
kubectl logs <pod-name> --tail=100

# Check container status
kubectl get pods <pod-name> -o jsonpath='{.status.containerStatuses}'

# Check container restart count
kubectl get pods -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.containerStatuses[0].restartCount}{"\n"}{end}'
```

### Events
```bash
# Get all events
kubectl get events
kubectl get events -n <namespace>
kubectl get events -A

# Sort events by time
kubectl get events --sort-by='.lastTimestamp'

# Watch events
kubectl get events -w
kubectl get events -n <namespace> -w

# Check specific resource events
kubectl describe <resource-type> <resource-name>

# Get events for failed pods
kubectl get events --field-selector type=Warning
kubectl get events --field-selector involvedObject.name=<pod-name>
```

---


## 🔍 Advanced kubectl Techniques

### JSONPath Queries
```bash
# Get pod names
kubectl get pods -o jsonpath='{.items[*].metadata.name}'

# Get pod IPs
kubectl get pods -o jsonpath='{.items[*].status.podIP}'

# Get custom columns
kubectl get pods -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.phase}{"\n"}{end}'

# Get nodes with capacity
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.capacity.memory}{"\n"}{end}'

# Get deployment replicas
kubectl get deploy -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.replicas}{"\n"}{end}'

# Get service endpoints
kubectl get svc -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.clusterIP}{"\n"}{end}'

# Get pod resource requests
kubectl get pods -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.containers[0].resources.requests.cpu}{"\n"}{end}'

# Get labels
kubectl get pods -o jsonpath='{.items[*].metadata.labels}'

# Filter by field selector
kubectl get pods --field-selector=status.phase=Running
kubectl get pods --field-selector=metadata.namespace=default
```

### Output Formatting
```bash
# JSON output
kubectl get pods -o json
kubectl get pod <name> -o json | jq '.'

# YAML output
kubectl get pods -o yaml

# Custom columns
kubectl get pods -o=custom-columns=NAME:.metadata.name,STATUS:.status.phase,IP:.status.podIP

# Wide output
kubectl get pods -o wide
kubectl get nodes -o wide

# Edit/patch directly in YAML
kubectl get pod <name> -o yaml | kubectl apply -f -

# Format as table with headers
kubectl get pods -o table
```

### Selection & Filtering
```bash
# Filter by label
kubectl get pods -l app=nginx
kubectl get pods -l app=nginx,tier=backend

# Filter by field
kubectl get pods --field-selector=status.phase=Running

# Filter by namespace
kubectl get pods -n <namespace>
kubectl get pods --all-namespaces (-A)

# Exclude items
kubectl get pods -l app!=nginx

# Select multiple labels
kubectl get pods -l "app in (web,api)"
kubectl get pods -l "tier notin (backend)"

# Combine label and field selectors
kubectl get pods -l app=web --field-selector=status.phase=Running

# Get resources not in namespace
kubectl get pod --field-selector=metadata.namespace!=default
```

### Patching & Updating
```bash
# Strategic merge patch
kubectl patch pod <name> -p '{"spec":{"containers":[{"name":"<container>","image":"<new-image>"}]}}'

# JSON patch
kubectl patch -f <file> --type json -p '[{"op":"replace","path":"/spec/replicas","value":5}]'

# Merge patch
kubectl patch deployment <name> -p '{"spec":{"replicas":3}}'

# Update field
kubectl patch pod <name> -p '{"spec":{"activeDeadlineSeconds":300}}'

# Update multiple fields
kubectl patch svc <name> -p '{"spec":{"type":"NodePort","ports":[{"port":80,"nodePort":30080}]}}'
```

### Dry Run & Test
```bash
# Dry run to see what would be created
kubectl run nginx --image=nginx --dry-run=client -o yaml

# Dry run server-side validation
kubectl apply -f pod.yaml --dry-run=server

# Test apply without changing
kubectl apply -f deployment.yaml --dry-run=client

# Validate YAML
kubectl apply -f pod.yaml --validate=true

# Check what changes would be made
kubectl apply -f deployment.yaml --dry-run=client -o diff
```

---

## 🖥️ Linux System Commands

### Essential Linux Commands for CKA
```bash
# File and Directory Operations
ls -la                          # List files with details
cd /path                        # Change directory
pwd                             # Print working directory
mkdir -p /path/to/dir           # Create directory recursively
cp -r source dest               # Copy recursively
mv source dest                  # Move/rename
rm -rf /path                    # Remove recursively
find / -name "filename"         # Find files
locate filename                 # Locate file
grep -r "pattern" /path         # Recursive grep
cat file                        # View file content
less file                       # Paginated view
head -n 20 file                 # First 20 lines
tail -f file                    # Follow last lines

# User and Permission Management
sudo command                    # Run as root
su - user                       # Switch user
chmod 755 file                  # Change permissions (rwxr-xr-x)
chown user:group file           # Change owner
whoami                          # Current user
id                              # User info
passwd                          # Change password
adduser username                # Add user
deluser username                # Delete user
groupadd groupname              # Add group
usermod -aG groupname user      # Add user to group
visudo                          # Edit sudoers

# Process Management
ps aux                          # List all processes
ps aux | grep process           # Find specific process
top -b -n 1                     # Batch top output
htop                            # Interactive process viewer
kill <PID>                      # Kill process by PID
killall process                 # Kill all processes by name
bg                              # Background job
fg                              # Foreground job
jobs                            # List jobs
&                               # Run in background
Ctrl+Z                          # Suspend process
nohup command &                 # Immune to hangup

# System Information
uname -a                        # System information
uname -r                        # Kernel version
lsb_release -a                  # Ubuntu version
cat /etc/os-release             # OS release info
uptime                          # System uptime
free -m                         # Memory usage in MB
df -h                           # Disk space usage
du -sh /path                    # Directory size
lscpu                           # CPU information
lsmem                           # Memory layout
systemctl status service        # Service status
systemctl start service         # Start service
systemctl enable service        # Enable on boot

# Network Commands
ifconfig                        # Network interfaces
ip addr                         # IP address (modern)
ip route                        # Routing table
netstat -tuln                   # Listen ports
ss -tuln                        # Socket statistics (modern)
ping host                       # Test connectivity
traceroute host                 # Trace route
nslookup domain                 # DNS lookup
dig domain                      # Detailed DNS lookup
wget url                        # Download file
curl -I url                     # Check HTTP headers
curl -v url                     # Verbose HTTP request
ssh user@host                   # SSH login
scp file user@host:/path        # Secure copy
nc -zv host port                # Check port connectivity
telnet host port                # Telnet connection

# System Logs
journalctl -u service -f        # Follow service logs
journalctl -u service -n 50     # Last 50 lines
journalctl --since "1 hour ago" # Logs from last hour
journalctl -p err               # Only errors
tail -f /var/log/syslog         # Follow system log
tail -f /var/log/auth.log       # Follow auth log
dmesg | tail -20                # Kernel messages

# File Editing
vi file                         # Vi editor
nano file                       # Nano editor
sed -i 's/old/new/g' file       # Replace text
awk '{print $1}' file           # Print first column
sort file                       # Sort lines
uniq file                       # Remove duplicates
wc -l file                      # Count lines

# Package Management
apt update                      # Update package list
apt install package             # Install package
apt remove package              # Remove package
apt upgrade                     # Upgrade packages
yum install package             # CentOS/RHEL install
yum update                      # CentOS/RHEL update
dpkg -l                         # List installed packages
yum list installed              # List yum packages
which command                   # Find command path
```

### Docker Commands
```bash
# Docker basics
docker version                  # Docker version
docker info                     # Docker info
docker ps                       # Running containers
docker ps -a                    # All containers
docker images                   # List images
docker pull image               # Pull image
docker push image               # Push image
docker run image                # Run container
docker run -d image             # Run detached
docker run -it image /bin/bash  # Interactive shell
docker stop container           # Stop container
docker start container          # Start container
docker restart container        # Restart container
docker rm container             # Remove container
docker rmi image                # Remove image
docker logs container           # View logs
docker exec -it container cmd   # Execute command
docker inspect container        # Inspect container
docker network ls               # List networks
docker volume ls                # List volumes

# Docker system commands
docker system prune              # Clean up system
docker system df                 # Disk usage
docker stats                    # Container stats
docker top container            # Running processes
```

---

## 🎯 Helm Commands

### Helm Basics
```bash
# Helm version and configuration
helm version                    # Helm version
helm env                        # Helm environment

# Repository Management
helm repo add <name> <url>      # Add repo
helm repo list                  # List repositories
helm repo update                # Update repos
helm repo remove <name>         # Remove repository
helm search repo <chart>        # Search charts
helm search hub <chart>         # Search hub

# Chart Operations
helm pull <repo>/<chart>        # Download chart
helm inspect values <chart>     # View default values
helm template <name> <chart>    # Template chart

# Release Management
helm install <name> <chart>     # Install release
helm install <name> <chart> -f values.yaml  # Install with values
helm install <name> <chart> --set key=value # Install with set
helm install <name> <chart> -n <namespace>  # Install in namespace
helm list                       # List releases
helm list -A                    # List all releases
helm list -n <namespace>        # List releases in namespace
helm status <name>              # Status of release
helm get values <name>          # Get release values
helm get manifest <name>        # Get generated YAML
helm history <name>             # Release history

# Release Updates & Rollback
helm upgrade <name> <chart>     # Upgrade release
helm upgrade <name> <chart> -f values.yaml  # Upgrade with values
helm rollback <name>            # Rollback to previous
helm rollback <name> <revision> # Rollback to specific revision
helm uninstall <name>           # Uninstall release

# Helm Testing
helm lint <chart>               # Lint chart
helm test <name>                # Test release
helm dry-run install <name> <chart>  # Dry run
```

---

## 📚 Essential Knowledge

### Kubernetes Architecture
```
Master Node Components:
├── kube-apiserver           - API server for cluster
├── etcd                     - Data store
├── kube-controller-manager  - Controller processes
├── kube-scheduler           - Pod scheduling
└── cloud-controller-manager - Cloud integration

Worker Node Components:
├── kubelet                  - Node agent
├── kube-proxy               - Network proxy
├── Container Runtime        - Docker, containerd, etc.
└── Pods                     - Container units

Add-ons:
├── DNS (CoreDNS)
├── Dashboard
├── Logging
├── Monitoring (Prometheus)
└── Network Plugin (CNI)
```

### RBAC Concepts
```
Role/ClusterRole + RoleBinding/ClusterRoleBinding = Permissions

Role Types:
- Namespaced: Role + RoleBinding
- Cluster-wide: ClusterRole + ClusterRoleBinding

Common Verbs:
get, list, watch, create, update, patch, delete, deletecollection

API Groups:
- "" (core)
- "apps" (Deployments, StatefulSets, etc.)
- "batch" (Jobs, CronJobs)
- "storage.k8s.io" (StorageClasses)
- "rbac.authorization.k8s.io" (RBAC)
```

### Pod Lifecycle
```
1. Pending     - Pod accepted but container not running
2. Running     - Pod running on node
3. Succeeded   - Containers exited successfully
4. Failed      - Containers exited with failure
5. Unknown     - Pod status unknown

Init Containers: Run before app containers
Restart Policy: Always, OnFailure, Never

Termination Grace Period: 30s default
```

### Service Types
```
1. ClusterIP (default)
   - Internal only
   - Accessible from within cluster
   
2. NodePort
   - Maps port on nodes
   - Accessible from outside (NodeIP:NodePort)
   - Range: 30000-32767
   
3. LoadBalancer
   - Creates cloud load balancer
   - External IP from cloud provider
   
4. ExternalName
   - Maps to CNAME record
   - Used for external services
```

### Storage Concepts
```
Volume Lifecycle:
1. Provision - Create storage
2. Attach - Connect to node
3. Mount - Make available to pod
4. Use - Pod reads/writes
5. Unmount - Disconnect from pod
6. Detach - Remove from node
7. Reclaim - Delete or retain

Access Modes:
- ReadWriteOnce (RWO) - Single node read/write
- ReadOnlyMany (ROX) - Multiple nodes read
- ReadWriteMany (RWX) - Multiple nodes read/write

Reclaim Policies:
- Delete - Delete volume when PVC deleted
- Retain - Keep volume after PVC deleted
- Recycle - Deprecated
```

### Network Policies
```
Default: No restrictions
NetworkPolicy: Allow/deny traffic

Selectors:
- podSelector: Select pods by label
- namespaceSelector: Select namespaces by label

Directions:
- Ingress: Incoming traffic
- Egress: Outgoing traffic

Ports:
- TCP/UDP protocols
- Port numbers
- Named ports
```

### ConfigMap vs Secret
```
ConfigMap:
- Non-sensitive configuration
- Up to 1MB per ConfigMap
- Mutable
- Use for config files, env vars

Secret:
- Sensitive data (passwords, tokens, etc.)
- Up to 1MB per Secret
- Base64 encoded (not encrypted by default)
- Use for credentials, certificates

Types of Secrets:
- Opaque: Default, arbitrary data
- ServiceAccountToken: Service account token
- DockerCfg: Serialized Docker config
- DockerConfigJson: Docker config JSON
- BasicAuth: Base64 encoded username:password
- SSHAuth: SSH authentication data
- TLS: TLS certificate and key
- Bootstrap: Bootstrap token data
```

### Deployment Strategy
```
Rolling Update (default):
- Gradually replace old pods with new
- Maintains availability
- Slower but safer

Blue-Green:
- Run two environments
- Switch traffic when ready

Canary:
- Route small percentage to new version
- Monitor and gradually increase

Key Deployment Fields:
replicas: Number of pods
strategy: Update strategy
selector: Pod selector
template: Pod template
progressDeadlineSeconds: Timeout for rollout
revisionHistoryLimit: Number of old RS to keep
```

### Troubleshooting Checklist
```
Pod Not Running:
1. Check pod events (kubectl describe pod)
2. Check pod logs (kubectl logs)
3. Check node status (kubectl describe node)
4. Check resource requests/limits
5. Check image availability
6. Check security policies
7. Check storage (PVC status)
8. Check RBAC permissions

Service Not Accessible:
1. Check service endpoints (kubectl get ep)
2. Check pod selection (labels match)
3. Check ports and protocols
4. Check NetworkPolicies
5. Check DNS resolution
6. Test DNS from pod
7. Check kube-proxy status
8. Check CoreDNS pods

Cluster Issues:
1. Check master nodes status
2. Check etcd health
3. Check kube-apiserver logs
4. Check kube-controller-manager logs
5. Check kube-scheduler logs
6. Check node status
7. Check kubelet logs
8. Check network connectivity
```

---

## 🎓 Exam Tips

### Time Management (2 hours)
```
- Read all questions first (5 min)
- Plan approach (5 min)
- Do easy tasks first (15 min)
- Do medium tasks (40 min)
- Do hard tasks (30 min)
- Review and buffer (25 min)

Task Priority (by weight):
1. Troubleshooting (30%) - Start here
2. Cluster Architecture (25%)
3. Services & Networking (20%)
4. Workloads (15%)
5. Storage (10%)
```

### Speed Tips
```
Aliases to set up:
alias k=kubectl
alias kgp='kubectl get pods'
alias kgn='kubectl get nodes'
alias kgs='kubectl get svc'
alias kgd='kubectl get deploy'
alias kdp='kubectl describe pod'
alias kcp='kubectl create pod'
alias kedit='kubectl edit'
alias kexec='kubectl exec -it'
alias klogs='kubectl logs'
alias kapply='kubectl apply -f'
alias kdel='kubectl delete'

Auto-completion:
source <(kubectl completion bash)
complete -o default -F __start_kubectl k

Don't forget:
export KUBECONFIG=/etc/kubernetes/admin.conf
export EDITOR=nano (or vi)
```

### Common Mistakes
```
1. Typos in YAML - Validate with --dry-run
2. Wrong namespace - Always specify or use current
3. Forgot to save - Always test with --dry-run first
4. Wrong port/protocol - Check service definition
5. Network policies blocking - Verify before applying
6. Resource limits too low - Check events
7. Wrong image - Verify with kubectl describe
8. Selector mismatch - Check labels
9. PVC not bound - Check storage class
10. RBAC permission denied - Check permissions
```

### Commands to Memorize
```
# Most used in exam
kubectl apply -f file.yaml
kubectl get <resource> -A
kubectl describe <resource> <name>
kubectl logs <pod-name>
kubectl exec -it <pod> -- /bin/bash
kubectl rollout status deploy/<name>
kubectl rollout undo deploy/<name>
kubectl scale deploy/<name> --replicas=3
kubectl port-forward <resource> <local>:<remote>
kubectl get events --sort-by='.lastTimestamp'
```

---

## 🔗 Important Exam Resources

Allowed during exam:
- https://kubernetes.io/docs/
- https://helm.sh/docs/
- https://gateway-api.sigs.k8s.io/

Get familiar with:
- kubectl reference
- API reference
- Troubleshooting guides
- Cheatsheets

---

**Good luck with your CKA exam! You've got all the knowledge you need! 🚀**

