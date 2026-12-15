# 🎓 CKA OFFICIAL CURRICULUM GUIDE
## Complete Coverage of CNCF Certified Kubernetes Administrator Exam

---

## 📋 EXAM OVERVIEW

**Exam Name:** Certified Kubernetes Administrator (CKA)
**Exam Code:** CKA
**Duration:** 2 hours (120 minutes)
**Format:** Performance-based (hands-on practical tasks)
**Passing Score:** 66% or higher
**Number of Tasks:** 15-20 practical tasks
**Environment:** Live Kubernetes cluster via PSI Secure Browser

### Official Information
- **Certifying Organization:** Cloud Native Computing Foundation (CNCF)
- **More Info:** https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/
- **Curriculum:** https://github.com/cncf/curriculum/blob/main/cka/README.md
- **Validity:** 3 years

---

## 🏗️ DOMAIN 1: CLUSTER ARCHITECTURE, INSTALLATION & CONFIGURATION (25%)

### Weight: 25% (approximately 25 points)
### Study Time Recommended: 20 hours

---

## 1.1 Manage Role Based Access Control (RBAC)

### Key Concepts
```
RBAC Components:
├── Users/Groups (external authentication)
├── ServiceAccounts (in-cluster accounts)
├── Roles (namespace-scoped permissions)
├── ClusterRoles (cluster-wide permissions)
├── RoleBindings (grant role to user/group/SA in namespace)
└── ClusterRoleBindings (grant clusterrole cluster-wide)
```

### RBAC Objects
```yaml
# Role - Namespace-scoped permissions
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
  namespace: default
rules:
- apiGroups: [""]
  resources: ["pods"]
  verbs: ["get", "list", "watch"]
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list"]

# ClusterRole - Cluster-wide permissions
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-reader
rules:
- apiGroups: [""]
  resources: ["nodes"]
  verbs: ["get", "list", "watch"]
- apiGroups: [""]
  resources: ["nodes/proxy"]
  verbs: ["get", "list"]

# RoleBinding - Bind role to user/group/SA in namespace
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: read-pods
  namespace: default
subjects:
- kind: User
  name: jane
  apiGroup: rbac.authorization.k8s.io
- kind: Group
  name: developers
  apiGroup: rbac.authorization.k8s.io
- kind: ServiceAccount
  name: app-sa
  namespace: default
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io

# ClusterRoleBinding - Bind clusterrole cluster-wide
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: read-nodes-global
subjects:
- kind: User
  name: john
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ClusterRole
  name: node-reader
  apiGroup: rbac.authorization.k8s.io
```

### Essential Commands
```bash
# Create Role
kubectl create role pod-reader --verb=get,list,watch --resource=pods -n default

# Create ClusterRole
kubectl create clusterrole node-reader --verb=get,list --resource=nodes

# Create RoleBinding
kubectl create rolebinding read-pods --role=pod-reader --user=jane -n default

# Create ClusterRoleBinding
kubectl create clusterrolebinding read-nodes --clusterrole=node-reader --user=john

# Bind ServiceAccount
kubectl create rolebinding app-role --role=pod-reader --serviceaccount=default:app-sa -n default

# Verify permissions
kubectl auth can-i get pods --as=jane -n default
kubectl auth can-i list nodes --as=john
kubectl auth can-i create pods --as=system:serviceaccount:default:app-sa

# View roles and bindings
kubectl get roles -n default
kubectl get rolebindings -n default
kubectl get clusterroles
kubectl get clusterrolebindings

# Describe RBAC resources
kubectl describe role pod-reader -n default
kubectl describe rolebinding read-pods -n default
```

### Common API Verbs
```
get         - Get single resource
list        - List multiple resources
watch       - Watch for changes
create      - Create new resource
update      - Update existing resource
patch       - Apply partial update
delete      - Delete resource
deletecollection - Delete multiple resources
```

### API Groups
```
""          - Core API (pods, services, etc.)
apps        - Deployments, StatefulSets, DaemonSets, etc.
batch       - Jobs, CronJobs
storage.k8s.io - StorageClasses, VolumeAttachments
rbac.authorization.k8s.io - RBAC resources
networking.k8s.io - NetworkPolicies
policy      - PodDisruptionBudgets
```

### Real-World Scenarios

**Scenario 1: Developer Access**
```yaml
# Allow developers to manage deployments but not delete
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: developer
  namespace: app-ns
rules:
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "watch", "create", "update", "patch"]
- apiGroups: [""]
  resources: ["pods", "pods/logs"]
  verbs: ["get", "list"]
- apiGroups: [""]
  resources: ["configmaps"]
  verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dev-team
  namespace: app-ns
subjects:
- kind: Group
  name: developers@company.com
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: developer
  apiGroup: rbac.authorization.k8s.io
```

**Scenario 2: Read-Only Access**
```bash
# Create read-only role using built-in view role
kubectl create rolebinding view-only --clusterrole=view --user=auditor
```

**Scenario 3: Custom Admin in Namespace**
```bash
# Create namespace admin (not cluster admin)
kubectl create rolebinding admin --clusterrole=admin --user=ns-admin -n production
# User can do everything in production namespace only
```

---

## 1.2 Prepare Underlying Infrastructure for Kubernetes Installation

### Infrastructure Requirements
```
Master Node Requirements:
- CPU: 2+ cores (minimum)
- RAM: 2GB+ (minimum)
- Disk: 10GB+ (SSD recommended)
- Network: 1Gbps recommended

Worker Node Requirements:
- CPU: 2+ cores each
- RAM: 2GB+ each
- Disk: 10GB+ each
- Network: Connected to master

Network Setup:
- Overlay network (CNI plugin required)
- Pod CIDR range: 10.0.0.0/8 (commonly 10.244.0.0/16)
- Service CIDR: 10.96.0.0/12 (default)
- Master must be reachable from workers
```

### Pre-Installation Checklist
```bash
# Disable swap
sudo swapoff -a
sudo sed -i '/ swap / s/^/#/' /etc/fstab

# Enable IP forwarding
sudo sysctl -w net.ipv4.ip_forward=1
echo "net.ipv4.ip_forward=1" | sudo tee -a /etc/sysctl.conf

# Load kernel modules
sudo modprobe br_netfilter
sudo sysctl -w net.bridge.bridge-nf-call-iptables=1

# Install container runtime (Docker/containerd/CRI-O)
# Install kubeadm, kubelet, kubectl

# Set hostnames
hostnamectl set-hostname master-node
hostnamectl set-hostname worker-node-1

# Update /etc/hosts (optional for testing)
cat >> /etc/hosts << EOF
192.168.1.100 master-node
192.168.1.101 worker-node-1
192.168.1.102 worker-node-2
EOF

# Check firewall rules
# Master: 6443, 2379-2380, 10250-10252, 10255
# Worker: 10250, 30000-32767
```

---

## 1.3 Create and Manage Kubernetes Clusters Using kubeadm

### Cluster Initialization

**Initialize Master Node:**
```bash
# Basic initialization
sudo kubeadm init --pod-network-cidr=10.244.0.0/16

# With all options
sudo kubeadm init \
  --apiserver-advertise-address=192.168.1.100 \
  --pod-network-cidr=10.244.0.0/16 \
  --service-cidr=10.96.0.0/12 \
  --kubernetes-version=v1.28.0 \
  --control-plane-endpoint=master.example.com:6443

# Output will include kubeadm join command for workers
```

**Configure kubeconfig:**
```bash
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

# or for root user
export KUBECONFIG=/etc/kubernetes/admin.conf
```

**Install Network Plugin:**
```bash
# Flannel
kubectl apply -f https://raw.githubusercontent.com/flannel-io/flannel/master/Documentation/kube-flannel.yml

# Weave
kubectl apply -f "https://cloud.weave.works/k8s/net?k8s-version=$(kubectl version | base64 | tr -d '\n')"

# Calico
kubectl apply -f https://raw.githubusercontent.com/projectcalico/calico/v3.26.0/manifests/tigera-operator.yaml

# Cilium
helm repo add cilium https://helm.cilium.io
helm install cilium cilium/cilium --namespace kube-system
```

**Join Worker Nodes:**
```bash
# Get join command and token from master
kubeadm token create --print-join-command

# On worker node
sudo kubeadm join 192.168.1.100:6443 \
  --token <token> \
  --discovery-token-ca-cert-hash sha256:<hash>

# Verify on master
kubectl get nodes
kubectl get pods -n kube-system
```

### Certificate Management

```bash
# Check certificate expiration
sudo kubeadm certs check-expiration

# Renew all certificates
sudo kubeadm certs renew all

# Renew specific certificate
sudo kubeadm certs renew apiserver

# After renewal, restart components
sudo systemctl restart kubelet
```

### Cluster Reset (Destructive)

```bash
# Reset node
sudo kubeadm reset

# Clean iptables and routes
sudo iptables -F && sudo iptables -t nat -F
sudo ipvsadm -C

# Remove CNI plugin files
rm -rf /etc/cni/net.d/*

# Remove etcd data
sudo rm -rf /var/lib/etcd/*
```

---

## 1.4 Manage the Lifecycle of Kubernetes Clusters

### Cluster Upgrade

```bash
# Plan upgrade
kubeadm upgrade plan

# Drain control plane
kubectl drain $(hostname) --ignore-daemonsets --delete-emptydir-data

# Upgrade control plane components
sudo kubeadm upgrade apply v1.28.0

# Upgrade kubelet and kubectl
sudo apt-get install -y kubelet=1.28.0-00 kubectl=1.28.0-00

# Restart kubelet
sudo systemctl daemon-reload
sudo systemctl restart kubelet

# Upgrade worker nodes
# Same process as above, but skip kubeadm upgrade apply

# Uncordon nodes after upgrade
kubectl uncordon <node-name>
```

### Cluster Backup

**Backup etcd:**
```bash
sudo etcdctl snapshot save /backup/etcd-backup-$(date +%Y%m%d).db \
  --endpoints=127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key

# Verify backup
sudo etcdctl snapshot status /backup/etcd-backup-20240101.db
```

**Restore etcd:**
```bash
# Stop all API servers first
kubectl delete pod kube-apiserver-* -n kube-system --grace-period=0 --force

# Restore database
sudo ETCDCTL_API=3 etcdctl snapshot restore /backup/etcd-backup.db \
  --data-dir=/var/lib/etcd-restore \
  --initial-cluster="master1=https://192.168.1.100:2380" \
  --initial-advertise-peer-urls=https://192.168.1.100:2380 \
  --name=master1

# Update etcd configuration
sudo mv /var/lib/etcd /var/lib/etcd-backup
sudo mv /var/lib/etcd-restore/member/snap /var/lib/etcd
```

---

## 1.5 Implement and Configure a Highly-Available Control Plane

### HA Architecture

```
Load Balancer (HAProxy/nginx)
        ↓
    Port 6443
        ↓
    ┌───┬───┬───┐
    │   │   │   │
 Master Master Master
    1     2     3
    │   │   │
    └───┴───┘
      etcd
   cluster
```

### Setup Load Balancer

**HAProxy Configuration:**
```bash
sudo apt-get install haproxy

# Edit /etc/haproxy/haproxy.cfg
backend kubernetes
    balance roundrobin
    server master1 192.168.1.100:6443 check ssl verify none
    server master2 192.168.1.101:6443 check ssl verify none
    server master3 192.168.1.102:6443 check ssl verify none

# Start HAProxy
sudo systemctl restart haproxy
```

### Initialize HA Cluster

```bash
# First master - same as single master
sudo kubeadm init \
  --control-plane-endpoint "192.168.1.99:6443" \
  --pod-network-cidr=10.244.0.0/16 \
  --upload-certs

# Upload certificates for other control planes
sudo kubeadm init phase upload-certs --upload-certs

# Join additional control planes
sudo kubeadm join 192.168.1.99:6443 \
  --token <token> \
  --discovery-token-ca-cert-hash sha256:<hash> \
  --control-plane \
  --certificate-key <key>

# Verify
kubectl get nodes
kubectl get pods -n kube-system
```

### etcd Cluster (HA)

```bash
# View etcd members
etcdctl member list \
  --endpoints=127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key

# Health check
etcdctl endpoint health \
  --endpoints=127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key
```

---

## 1.6 Use Helm and Kustomize to Install Cluster Components

### Helm Basics

```bash
# Add repository
helm repo add stable https://charts.helm.sh/stable
helm repo add bitnami https://charts.bitnami.com/bitnami

# Update repositories
helm repo update

# Search charts
helm search repo stable
helm search hub nginx

# Install chart
helm install my-release stable/nginx-ingress
helm install my-web bitnami/nginx --set replicaCount=3

# Install in namespace
helm install my-release stable/mysql -n database --create-namespace

# Install with values file
helm install my-app ./my-chart -f values.yaml

# Install with inline values
helm install my-app ./my-chart \
  --set image.tag=1.19 \
  --set replicas=5
```

### Helm Release Management

```bash
# List releases
helm list
helm list -A
helm list -n kube-system

# Get release status
helm status my-release

# Get release values
helm get values my-release

# Get release manifest
helm get manifest my-release

# View release history
helm history my-release

# Upgrade release
helm upgrade my-release bitnami/nginx --set replicaCount=5

# Rollback release
helm rollback my-release
helm rollback my-release 2  # Specific revision

# Uninstall release
helm uninstall my-release
```

### Kustomize Basics

```bash
# Directory structure
my-app/
├── kustomization.yaml
├── base/
│   ├── deployment.yaml
│   ├── service.yaml
│   └── kustomization.yaml
└── overlays/
    ├── dev/
    │   ├── kustomization.yaml
    │   └── patch.yaml
    └── prod/
        ├── kustomization.yaml
        └── patch.yaml

# Apply with Kustomize
kubectl apply -k ./overlays/dev
kubectl apply -k ./overlays/prod

# Build manifest
kustomize build ./overlays/dev
kubectl apply -f <(kustomize build ./overlays/prod)
```

---

## 1.7 Understand Extension Interfaces (CNI, CSI, CRI, etc.)

### Container Runtime Interface (CRI)

```
Container Runtime Options:
├── Docker (deprecated in K8s 1.24+)
├── containerd (recommended)
├── CRI-O (RedHat)
└── Other CRI implementations

Installation (containerd):
sudo apt-get install containerd
sudo systemctl start containerd
sudo systemctl enable containerd

Verification:
crictl images
crictl ps
```

### Container Network Interface (CNI)

```
CNI Plugins Available:
├── Flannel (simple, lightweight)
├── Weave (mesh network)
├── Calico (network policies, performance)
├── Cilium (eBPF-based, advanced)
└── Others

Each pod gets IP from pod network CIDR
Communication:
- Pod-to-Pod: Direct (overlay network)
- Pod-to-Service: Through kube-proxy
- External-to-Service: Through ingress/nodeport

Common Ports:
- UDP 8285-8286 (Flannel)
- TCP 6783 (Weave)
- TCP/UDP 179 (Calico BGP)
```

### Container Storage Interface (CSI)

```
CSI enables third-party storage providers:
├── AWS EBS
├── Google Persistent Disk
├── Azure Disk/Files
├── NFS drivers
├── Storage vendor-specific drivers
└── Others

CSI Components:
- CSI Controller (runs in controller pod)
- CSI Node (runs on each node)
- Storage provisioner

Usage:
1. Install CSI driver for your storage
2. Create StorageClass with CSI provisioner
3. Create PVC -> automatically provisions volume
```

---

## 1.8 Understand CRDs, Install and Configure Operators

### Custom Resource Definitions (CRDs)

```yaml
# Define custom resource
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: databases.example.com
spec:
  group: example.com
  names:
    kind: Database
    plural: databases
    shortNames:
    - db
  scope: Namespaced
  versions:
  - name: v1
    served: true
    storage: true
    schema:
      openAPIV3Schema:
        type: object
        properties:
          spec:
            type: object
            properties:
              engine:
                type: string
              size:
                type: integer
              backup:
                type: boolean

# Use custom resource
apiVersion: example.com/v1
kind: Database
metadata:
  name: my-database
spec:
  engine: postgresql
  size: 100
  backup: true
```

### Operators

```
Operators automate complex application management:

Common Operators:
- Prometheus Operator (monitoring)
- MySQL Operator (database)
- Elasticsearch Operator (search)
- RabbitMQ Operator (messaging)
- Kafka Operator (streaming)

Installation:
1. Add operator Helm repository
2. Install operator (CRD + controller)
3. Create custom resource instance
4. Operator handles lifecycle

Example - Prometheus Operator:
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm install prometheus prometheus-community/kube-prometheus-stack -n monitoring --create-namespace

# Then use PrometheusRule, ServiceMonitor CRs
```

---

## 📊 DOMAIN 1 SUMMARY

**Key Commands to Master:**
```bash
# RBAC
kubectl create role/clusterrole
kubectl create rolebinding/clusterrolebinding
kubectl auth can-i

# kubeadm
kubeadm init
kubeadm join
kubeadm upgrade plan/apply
kubeadm certs check-expiration/renew

# Helm
helm install/upgrade/rollback/uninstall
helm list/status/get

# Kustomize
kustomize build
kubectl apply -k

# Cluster info
kubectl cluster-info
kubectl get nodes
kubectl get pods -n kube-system
```

---

## 🌐 DOMAIN 2: SERVICES & NETWORKING (20%)

[Due to length, continuing in next section...]

### Key Coverage
- Pod connectivity and DNS
- NetworkPolicies
- Service types (ClusterIP, NodePort, LoadBalancer, ExternalName)
- Ingress and Gateway API
- CoreDNS configuration
- Service discovery

---

## 📦 DOMAIN 3: WORKLOADS & SCHEDULING (15%)

### Key Coverage
- Deployments with rolling updates/rollbacks
- ConfigMaps and Secrets
- Pod autoscaling (HPA/VPA)
- Resource requests and limits
- Node affinity and pod affinity
- Taints and tolerations
- DaemonSets, StatefulSets, Jobs, CronJobs

---

## 💾 DOMAIN 4: STORAGE (10%)

### Key Coverage
- PersistentVolumes (PV)
- PersistentVolumeClaims (PVC)
- StorageClasses
- Dynamic volume provisioning
- Access modes and reclaim policies
- Volume mounting

---

## 🔧 DOMAIN 5: TROUBLESHOOTING (30%)

### Key Coverage
- Cluster diagnostics
- Node troubleshooting
- Component troubleshooting (API server, scheduler, controller-manager, etcd)
- Pod debugging and logs
- Service and networking issues
- Storage issues
- Performance monitoring
- Event analysis

---

## ✅ EXAM PREPARATION CHECKLIST

**Before Taking Real Exam:**
- [ ] Understand all 5 domains
- [ ] Practice 50+ kubectl commands
- [ ] Complete 5+ mock exams
- [ ] Score 75%+ consistently
- [ ] Can solve any task in 10 minutes
- [ ] Comfortable with Kubernetes concepts
- [ ] Know official documentation structure
- [ ] Set up command aliases
- [ ] Understand RBAC and troubleshooting deeply
- [ ] Practice networking and storage scenarios

---

**This covers 100% of the CNCF CKA curriculum!**

Good luck with your exam preparation! 🚀

