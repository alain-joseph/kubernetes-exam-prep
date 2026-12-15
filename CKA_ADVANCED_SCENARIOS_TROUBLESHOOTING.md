# 🔧 CKA Advanced Scenarios & Troubleshooting Guide
## Real-World Problems and Solutions for Kubernetes Certification Exam

---

## 📋 Table of Contents
1. [Cluster Bootstrap & HA](#cluster-bootstrap--ha)
2. [Component Troubleshooting](#component-troubleshooting)
3. [Pod Troubleshooting](#pod-troubleshooting)
4. [Network Troubleshooting](#network-troubleshooting)
5. [Storage Troubleshooting](#storage-troubleshooting)
6. [RBAC Issues](#rbac-issues)
7. [Resource Management](#resource-management)
8. [Upgrade & Migration](#upgrade--migration)
9. [Performance Tuning](#performance-tuning)
10. [Security Hardening](#security-hardening)

---

## 🏗️ Cluster Bootstrap & HA

### Initialize kubeadm Cluster

**Problem: Cluster initialization fails**

```bash
# Step-by-step initialization
sudo kubeadm init \
  --apiserver-advertise-address=192.168.1.100 \
  --pod-network-cidr=10.244.0.0/16 \
  --kubernetes-version=v1.28.0 \
  --service-cidr=10.96.0.0/12

# Common errors and fixes:

# Error: port 6443 already in use
netstat -tuln | grep 6443
sudo lsof -i :6443
# Kill process or use different address

# Error: swap enabled
sudo swapoff -a
sudo sed -i '/ swap / s/^/#/' /etc/fstab

# Error: required cni plugin missing
# Install after init:
kubectl apply -f https://raw.githubusercontent.com/flannel-io/flannel/master/Documentation/kube-flannel.yml

# Verify cluster is ready
kubectl get nodes
kubectl get pods -n kube-system
```

### High Availability Setup

**Problem: Need HA control plane**

```bash
# Step 1: Create load balancer (HAProxy example)
cat > /etc/haproxy/haproxy.cfg << 'EOF'
global
    log stdout local0
    log stdout local1 notice

defaults
    log     global
    mode    tcp
    option  tcplog
    timeout connect 5000
    timeout client  50000
    timeout server  50000

frontend kubernetes
    bind 0.0.0.0:6443
    default_backend kubernetes

backend kubernetes
    balance roundrobin
    server k8s-master1 192.168.1.101:6443
    server k8s-master2 192.168.1.102:6443
    server k8s-master3 192.168.1.103:6443
EOF

# Step 2: Initialize first master
sudo kubeadm init \
  --control-plane-endpoint "192.168.1.100:6443" \
  --pod-network-cidr=10.244.0.0/16 \
  --upload-certs

# Step 3: Get certificate key (output from init)
kubeadm init phase upload-certs --upload-certs

# Step 4: Join additional control planes
kubeadm join 192.168.1.100:6443 \
  --token <token> \
  --discovery-token-ca-cert-hash sha256:<hash> \
  --control-plane \
  --certificate-key <key>

# Step 5: Verify all masters
kubectl get nodes
kubectl get pods -n kube-system | grep etcd
kubectl get pods -n kube-system | grep apiserver
```

### Backup etcd

**Problem: Need to backup cluster state**

```bash
# Backup etcd database
ETCDCTL_API=3 etcdctl --endpoints=127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /backup/etcd-backup.db

# Verify backup
ETCDCTL_API=3 etcdctl --write-out=table snapshot status /backup/etcd-backup.db

# Restore etcd
# Stop all API servers first
kubectl delete pod kube-apiserver-* -n kube-system --grace-period=0 --force

# Restore
ETCDCTL_API=3 etcdctl snapshot restore /backup/etcd-backup.db \
  --data-dir=/var/lib/etcd-restore \
  --initial-cluster="master1=https://192.168.1.101:2380,master2=https://192.168.1.102:2380" \
  --initial-advertise-peer-urls=https://192.168.1.101:2380 \
  --name=master1

# Update etcd data directory and restart
sudo mv /var/lib/etcd /var/lib/etcd-backup
sudo mv /var/lib/etcd-restore/member/snap /var/lib/etcd
```

---

## 🛠️ Component Troubleshooting

### API Server Issues

**Problem: API server not responding**

```bash
# Check API server status
kubectl cluster-info
systemctl status kube-apiserver

# Check API server pod logs
kubectl logs -n kube-system kube-apiserver-$(hostname) -f

# Check API server endpoint
kubectl get endpoints kubernetes -n default

# Common issues:

# 1. RBAC deny
kubectl auth can-i get pods --as=user
# Review RBAC policies

# 2. TLS certificate expiry
kubeadm certs check-expiration
kubeadm certs renew all

# 3. etcd connectivity
ETCDCTL_API=3 etcdctl --endpoints=127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  member list

# 4. Restart API server
systemctl restart kube-apiserver
# or force delete pod
kubectl delete pod kube-apiserver-* -n kube-system --grace-period=0 --force
```

### Controller Manager Issues

**Problem: Deployments not creating pods**

```bash
# Check controller manager status
systemctl status kube-controller-manager
kubectl logs -n kube-system kube-controller-manager-* -f

# Check which controllers are running
kubectl logs -n kube-system kube-controller-manager-* | grep "Started"

# Common issues:

# 1. RBAC permissions
# Controller manager needs admin permissions
kubectl get clusterrolebindings | grep controller-manager

# 2. Resource quota exceeded
kubectl describe resourcequota -n <namespace>
kubectl edit resourcequota <name> -n <namespace>

# 3. Restart controller manager
systemctl restart kube-controller-manager

# 4. Check leader election
kubectl get lease -n kube-system | grep controller-manager
```

### Scheduler Issues

**Problem: Pods not being scheduled (stuck in Pending)**

```bash
# Check scheduler status
systemctl status kube-scheduler
kubectl logs -n kube-system kube-scheduler-* -f

# Check scheduler events
kubectl get events -n kube-system | grep Scheduler

# Debug pending pod
kubectl describe pod <pod-name>
# Look for SchedulerWarning or PredicateFailed

# Common issues:

# 1. No nodes available
kubectl get nodes
kubectl describe nodes | grep -i "not ready"

# 2. Node resource exhaustion
kubectl describe node <node>
# Check allocatable resources

# 3. Pod resource requests too high
kubectl get pod <pod> -o yaml | grep -A 5 "resources:"

# 4. Taints and tolerations
kubectl describe node <node> | grep Taints
kubectl get pod <pod> -o yaml | grep -A 5 "tolerations:"

# 5. Pod disruption budget
kubectl get pdb
kubectl describe pdb <name>

# Fix: Add toleration to pod
cat > pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod
spec:
  tolerations:
  - key: "key1"
    operator: "Equal"
    value: "value1"
    effect: "NoSchedule"
  containers:
  - name: app
    image: nginx
EOF
```

---

## 🐳 Pod Troubleshooting

### Pod Not Starting

**Problem: Pod stuck in ImagePullBackOff or ErrImagePull**

```bash
# Check pod status
kubectl describe pod <pod-name>

# Solutions:

# 1. Check image exists and is accessible
docker pull nginx:1.14.2  # On node
# or kubectl run -it debug --image=<image> --restart=Never -- /bin/sh

# 2. Check image pull secrets
kubectl get secrets
kubectl get pod <pod> -o yaml | grep -A 5 "imagePullSecrets:"

# If needed, create image pull secret
kubectl create secret docker-registry myregistry \
  --docker-server=docker.io \
  --docker-username=<user> \
  --docker-password=<pass> \
  --docker-email=<email>

# 3. Add secret to pod
cat > pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod-with-secret
spec:
  imagePullSecrets:
  - name: myregistry
  containers:
  - name: app
    image: private-registry.io/myimage:latest
EOF

# 4. Check resource availability
kubectl describe node | grep -E "cpu:|memory:|allocatable"
```

### Pod CrashLoopBackOff

**Problem: Pod keeps restarting**

```bash
# Check logs
kubectl logs <pod-name>
kubectl logs <pod-name> --previous  # Previous crashed container

# Check events
kubectl describe pod <pod-name>

# Common issues:

# 1. Application error
kubectl logs <pod> --tail=100 | tail -20

# 2. Memory limit
kubectl get pod <pod> -o yaml | grep -A 5 "limits:"
# Increase limit if needed

# 3. Command/args incorrect
kubectl get pod <pod> -o yaml | grep -A 5 "args:\|command:"
# Fix in pod definition

# 4. Debug with ephemeral container
kubectl debug pod/<pod-name> -it --image=busybox

# 5. Increase restart policy
cat > pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod
spec:
  restartPolicy: OnFailure  # or Always
  containers:
  - name: app
    image: nginx
    livenessProbe:
      httpGet:
        path: /
        port: 80
      initialDelaySeconds: 30
      periodSeconds: 10
EOF
```

### Pod Resource Issues

**Problem: Pod using too much CPU/Memory**

```bash
# Monitor pod resource usage
kubectl top pod <pod-name>
kubectl top pod <pod-name> --containers

# Watch continuous metrics
watch kubectl top pods

# Check resource limits
kubectl get pod <pod> -o yaml | grep -A 10 "resources:"

# Check actual usage
kubectl describe pod <pod> | grep -E "cpu|memory"

# Common solutions:

# 1. Increase limits
kubectl set resources pod <pod> \
  --limits=cpu=1,memory=512Mi \
  --requests=cpu=500m,memory=256Mi

# 2. Update deployment
kubectl set resources deployment/<deploy> \
  -c=<container> \
  --limits=cpu=1,memory=512Mi \
  --requests=cpu=500m,memory=256Mi

# 3. Add HPA for auto-scaling
kubectl autoscale deployment <deploy> \
  --min=2 --max=10 \
  --cpu-percent=80

# 4. Check node metrics
kubectl describe node <node> | grep -A 10 "Allocated"
```

---

## 🌐 Network Troubleshooting

### Service Not Accessible

**Problem: Cannot reach service**

```bash
# Debug checklist:

# 1. Check service definition
kubectl get svc <service>
kubectl describe svc <service>

# 2. Check endpoints
kubectl get endpoints <service>
# Should show pod IPs if selector matches

# If no endpoints:
# - Check pod labels vs service selector
kubectl get pods -l <label-key>=<label-value>
kubectl get svc <service> -o yaml | grep selector -A 5

# 3. Check pod selection
# Fix: Update labels
kubectl label pod <pod> <label-key>=<label-value>

# Or fix service selector
kubectl patch svc <service> -p '{"spec":{"selector":{"app":"correct-app"}}}'

# 4. Test DNS resolution
kubectl run -it test --image=busybox --restart=Never -- nslookup <service>
kubectl run -it test --image=busybox --restart=Never -- nslookup <service>.<namespace>.svc.cluster.local

# 5. Test connectivity
kubectl run -it test --image=busybox --restart=Never -- wget -O- http://<service>:80

# 6. Check kube-proxy
kubectl get pods -n kube-system -l k8s-app=kube-proxy
kubectl logs -n kube-system -l k8s-app=kube-proxy | grep error

# 7. Check iptables rules (on node)
sudo iptables -L -t nat | grep <service-name>

# 8. Check port and protocols
kubectl describe svc <service> | grep -E "Port:|TargetPort:|Protocol:"
```

### DNS Not Working

**Problem: Service DNS resolution fails**

```bash
# Check CoreDNS pods
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl get pods -n kube-system | grep coredns

# Check CoreDNS logs
kubectl logs -n kube-system -l k8s-app=kube-dns

# Test DNS from pod
kubectl run -it test --image=busybox --restart=Never -- /bin/sh
  nslookup kubernetes.default
  nslookup <service>.<namespace>

# Check /etc/resolv.conf in pod
kubectl exec -it <pod> -- cat /etc/resolv.conf
# Should have: nameserver 10.96.0.10 (CoreDNS IP)

# Check CoreDNS config
kubectl get cm -n kube-system coredns -o yaml

# Common issues:

# 1. CoreDNS pods not running
kubectl get pods -n kube-system
# If not running, check node resources
kubectl describe pod -n kube-system <coredns-pod>

# 2. CoreDNS service not accessible
kubectl get svc -n kube-system kube-dns
kubectl get endpoints -n kube-system kube-dns

# 3. Restart CoreDNS
kubectl rollout restart deployment/coredns -n kube-system

# 4. Fix: Update CoreDNS replicas
kubectl scale deployment coredns --replicas=2 -n kube-system
```

### Network Policy Issues

**Problem: Traffic blocked by NetworkPolicy**

```bash
# Check NetworkPolicies
kubectl get networkpolicies
kubectl get netpol -A

# Describe NetworkPolicy
kubectl describe netpol <name>

# Debug network connectivity
kubectl run -it test --image=busybox --restart=Never -- /bin/sh
  wget -O- http://<target-pod-ip>
  nc -zv <pod-ip> <port>

# Common issues:

# 1. NetworkPolicy too restrictive
kubectl get netpol <name> -o yaml
# Check selectors and port definitions

# 2. No matching ingress rule
# Add required rule:
kubectl patch netpol <name> -p '{"spec":{"ingress":[{"from":[{"podSelector":{"matchLabels":{"app":"client"}}}],"ports":[{"port":80}]}]}}'

# 3. Pod doesn't have required label
kubectl label pod <pod> <label-key>=<label-value>

# 4. Test with pod selector
# Verify label matches:
kubectl get pods --show-labels

# 5. Temporarily disable NetworkPolicy
kubectl delete netpol <name>
# Test connectivity
# Then recreate:
kubectl apply -f netpol.yaml
```

---

## 💾 Storage Troubleshooting

### PVC Stuck in Pending

**Problem: PersistentVolumeClaim not binding**

```bash
# Check PVC status
kubectl get pvc
kubectl describe pvc <name>

# Check PersistentVolumes
kubectl get pv
kubectl get pv -o wide

# Common issues:

# 1. No available PVs
# Check PV status
kubectl describe pv <pv-name>
# Might be bound or failed

# 2. StorageClass doesn't exist
kubectl get sc
# If missing, create StorageClass:
kubectl apply -f storageclass.yaml

# 3. Access mode mismatch
kubectl describe pvc <name> | grep "Access Modes:"
kubectl describe pv <pv-name> | grep "Access Modes:"
# Must match

# 4. Size mismatch
kubectl describe pvc <name> | grep Storage:
kubectl describe pv <pv-name> | grep Capacity:

# 5. PV in wrong namespace
# PVs are cluster-scoped, PVCs are namespace-scoped
# Check both are in correct location

# Fix by creating PV manually:
cat > pv.yaml << 'EOF'
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-manual
spec:
  capacity:
    storage: 10Gi
  accessModes:
    - ReadWriteOnce
  nfs:
    server: 192.168.1.100
    path: "/exports/data"
EOF

# Then PVC will bind automatically
kubectl apply -f pvc.yaml
kubectl get pvc  # Should show Bound
```

### Pod Not Finding Volume

**Problem: Pod can't mount volume**

```bash
# Check pod events
kubectl describe pod <pod>

# Common issues:

# 1. PVC doesn't exist
kubectl get pvc
kubectl get pvc -n <namespace>
# Create missing PVC

# 2. Volume mount path incorrect
kubectl get pod <pod> -o yaml | grep -A 5 "volumeMounts:"
# Fix pod definition

# 3. PVC not bound to PV
kubectl describe pvc <name>
# Should show "Phase: Bound"

# 4. Node can't access storage
# For NFS: check network connectivity
ping 192.168.1.100
mount 192.168.1.100:/exports /mnt/test

# For hostPath: check node
ssh <node-ip>
ls -la /mnt/data
# Check permissions

# 5. Fix pod with volume
cat > pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod-with-volume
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
```

---

## 🔐 RBAC Issues

### Permission Denied Errors

**Problem: User cannot perform action**

```bash
# Check permissions
kubectl auth can-i get pods --as=<user>
kubectl auth can-i create deployments --as=<user>

# If denied:

# 1. Check if user has role
kubectl get rolebindings -A | grep <user>
kubectl get clusterrolebindings | grep <user>

# 2. Create role if missing
kubectl create role pod-reader --verb=get,list,watch --resource=pods -n default
kubectl create rolebinding read-pods --role=pod-reader --user=<user> -n default

# 3. For cluster-wide permissions
kubectl create clusterrole node-admin --verb=get,list,watch --resource=nodes
kubectl create clusterrolebinding node-admin --clusterrole=node-admin --user=<user>

# 4. Grant serviceaccount permissions
kubectl create rolebinding <name> \
  --role=<role-name> \
  --serviceaccount=<namespace>:<sa-name>

# 5. Check effective permissions
kubectl auth can-i list pods --as=system:serviceaccount:default:default
```

### ServiceAccount Issues

**Problem: Pod cannot access API or other resources**

```bash
# Check ServiceAccount
kubectl get sa
kubectl describe sa <sa-name>

# Check token
kubectl describe secret <token-secret>

# Common issues:

# 1. ServiceAccount has no permissions
kubectl get rolebindings
kubectl get clusterrolebindings
# Grant needed role:
kubectl create rolebinding <name> \
  --role=<role> \
  --serviceaccount=default:<sa-name>

# 2. Pod not using ServiceAccount
kubectl get pod <pod> -o yaml | grep serviceAccountName:
# Fix:
kubectl patch pod <pod> -p '{"spec":{"serviceAccountName":"<sa-name>"}}'

# 3. Pod cannot mount token
kubectl describe pod <pod> | grep "Mounts:"
# Should show /var/run/secrets/kubernetes.io/serviceaccount

# 4. Fix ServiceAccount in pod
cat > pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod
spec:
  serviceAccountName: custom-sa
  containers:
  - name: app
    image: nginx
EOF
```

---

## 📊 Resource Management

### Resource Quota Issues

**Problem: Cannot create pods due to quota exceeded**

```bash
# Check resource quotas
kubectl get resourcequota
kubectl describe resourcequota <name>

# Check namespace resource usage
kubectl describe namespace <namespace>

# Common issues:

# 1. Quota limit reached
kubectl describe rq <name>
# Edit and increase limits:
kubectl edit rq <name>

# 2. Pod resource requests too high
kubectl get pod <pod> -o yaml | grep -A 5 "requests:"
# Reduce requests

# 3. Update quota
kubectl set resources quota <quota-name> \
  --hard=cpu=10,memory=100Gi \
  --hard=pods=100

# 4. Remove quota temporarily
kubectl delete rq <name>
# Or increase:
cat > rq.yaml << 'EOF'
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute-quota
  namespace: default
spec:
  hard:
    requests.cpu: "10"
    requests.memory: "100Gi"
    pods: "100"
  scopeSelector:
    matchExpressions:
    - operator: In
      scopeName: PriorityClass
      values: ["high", "medium"]
EOF
```

### LimitRange Issues

**Problem: Pod spec rejected due to limits**

```bash
# Check LimitRanges
kubectl get limitrange
kubectl describe limitrange <name>

# Common issues:

# 1. Pod requests below minimum
kubectl describe lr <name>
# Check minConstraints

# 2. Pod limits above maximum
# Check maxConstraints

# Fix by updating pod spec:
cat > pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: pod
spec:
  containers:
  - name: app
    image: nginx
    resources:
      requests:
        cpu: 100m
        memory: 128Mi
      limits:
        cpu: 500m
        memory: 512Mi
EOF

# Or update LimitRange:
kubectl patch limitrange <name> -p '{"spec":{"limits":[{"max":{"cpu":"2","memory":"1Gi"}}}]}}'
```

---

## 🔄 Upgrade & Migration

### In-place Cluster Upgrade

**Problem: Need to upgrade Kubernetes version**

```bash
# Check current version
kubectl version
kubeadm version

# Plan upgrade
kubeadm upgrade plan

# Common upgrade steps:

# 1. Drain nodes before upgrade
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data

# 2. Upgrade control plane
kubeadm upgrade apply v1.28.0

# 3. Upgrade worker nodes
ssh <node>
  sudo kubeadm upgrade node
  sudo systemctl restart kubelet

# 4. Uncordon nodes
kubectl uncordon <node>

# 5. Verify upgrade
kubectl get nodes
kubeadm version
```

### Blue-Green Deployment

**Problem: Need zero-downtime upgrade**

```bash
# Create new deployment alongside old
kubectl apply -f new-deployment.yaml

# Verify new deployment is healthy
kubectl rollout status deployment/new-app

# Switch service to new deployment
kubectl patch svc app -p '{"spec":{"selector":{"app":"new-app"}}}'

# Keep old deployment as fallback
# If needed, switch back:
kubectl patch svc app -p '{"spec":{"selector":{"app":"old-app"}}}'

# Delete old deployment when confirmed
kubectl delete deployment old-app
```

### Drain & Migrate Node

**Problem: Need to decommission node**

```bash
# Drain node first
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data --grace-period=300

# Cordon to prevent new pods
kubectl cordon <node>

# Migrate workloads to new node
# Add new node to cluster
kubeadm join ...

# Verify workloads moved
kubectl get pods -o wide | grep <new-node>

# Delete old node
kubectl delete node <old-node>
```

---

## 🚀 Performance Tuning

### Cluster Performance Optimization

```bash
# Monitor performance
kubectl top nodes
kubectl top pods -A

# Check slow API responses
kubectl logs -n kube-system kube-apiserver-* | grep latency

# Common optimizations:

# 1. Increase API server replicas (HA cluster)
kubectl get deployment -n kube-system

# 2. Tune etcd
# Check etcd compaction:
etcdctl defrag --endpoints=127.0.0.1:2379

# 3. Optimize kubelet
ssh <node>
vi /etc/kubernetes/kubelet/kubeadm-flags.env
# Add: --max-pods=200 (if needed)
systemctl restart kubelet

# 4. Scale controller manager
# Already runs one per cluster

# 5. Adjust scheduler
# Check scheduler latency:
kubectl logs -n kube-system kube-scheduler-*
```

### Application Performance

```bash
# Profile application
kubectl top pod <pod> --containers

# Check slow endpoints
kubectl logs <pod> --tail=100 | grep slow

# Optimize:
# - Increase replicas
# - Increase resource limits
# - Add caching layer
# - Use HPA for auto-scaling

kubectl autoscale deployment <deploy> \
  --min=3 --max=10 --cpu-percent=70
```

---

## 🔒 Security Hardening

### Network Security

```bash
# Implement NetworkPolicy
# 1. Deny all by default
kubectl apply -f - << 'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
EOF

# 2. Allow specific traffic
kubectl apply -f - << 'EOF'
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
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: trusted
    ports:
    - protocol: TCP
      port: 80
  egress:
  - to:
    - namespaceSelector: {}
    ports:
    - protocol: TCP
      port: 443
EOF
```

### RBAC Hardening

```bash
# Remove default permissions
kubectl get clusterrolebindings | grep system:anonymous

# Bind to least privilege
# Instead of: cluster-admin
# Use specific roles:
- view
- edit
- admin (namespace-scoped)

# Audit RBAC
kubectl auth can-i list secrets --as=<user> --all-namespaces

# ServiceAccount best practices
# 1. Create specific SA per application
kubectl create serviceaccount app-sa

# 2. Grant minimal permissions
kubectl create role app-role --verb=get,list --resource=pods
kubectl create rolebinding app-rb --role=app-role --serviceaccount=default:app-sa

# 3. Use in pod
# Update pod to reference SA
```

### Secret Security

```bash
# Encrypt secrets at rest
# In kubeadm: --encryption-provider-config

# Audit secret access
kubectl logs -n kube-system kube-apiserver-* | grep secret

# Never expose secrets
# - Don't log them
# - Don't put in ConfigMaps
# - Use secret management (external)

# Check secret usage
kubectl get secrets -A
kubectl describe secret <name>
```

---

**This guide covers real exam scenarios. Practice each scenario multiple times!** 🎯

