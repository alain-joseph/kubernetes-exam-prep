# 🎯 CKA Proctored Exam Simulator
## Performance-Based Tasks (2 Hours, Real Kubernetes Environment)

---

## ⏱️ EXAM OVERVIEW

**Format:** Performance-based hands-on tasks
**Duration:** 2 hours (120 minutes)
**Passing Score:** 66% (66/100 points)
**Environment:** Live Kubernetes cluster via CLI
**Number of Tasks:** 15-20 tasks
**Task Weights:** Proportional to domain weights

### Domain Distribution
- Troubleshooting: 30% (9 points) → 4-5 tasks
- Cluster Architecture: 25% (7.5 points) → 3-4 tasks
- Services & Networking: 20% (6 points) → 3 tasks
- Workloads & Scheduling: 15% (4.5 points) → 2-3 tasks
- Storage: 10% (3 points) → 1-2 tasks

---

## 📋 EXAM SIMULATOR SETUP

### Prerequisites
You need a running Kubernetes cluster. Use one of:

```bash
# Option 1: Minikube (easiest for practice)
minikube start --cpus=4 --memory=4096

# Option 2: Kind (Kubernetes in Docker)
kind create cluster --name cka-exam

# Option 3: kubeadm on VMs (most realistic)
# Follow kubeadm setup instructions

# Option 4: Cloud trial (AWS EKS, GCP GKE)
# Limited free tier available
```

### Verify Cluster
```bash
kubectl cluster-info
kubectl get nodes
kubectl get pods -A
```

---

## 🚀 PRACTICE EXAM #1 (120 minutes)

### Setup Before Starting
```bash
# Start timer NOW
# Create namespace for exam
kubectl create namespace cka-exam
kubectl config set-context --current --namespace=cka-exam

# Set aliases (allowed in real exam)
alias k=kubectl
alias kgp='kubectl get pods'
alias kgn='kubectl get nodes'
alias kgs='kubectl get svc'
alias kgd='kubectl get deploy'
alias kdp='kubectl describe pod'
alias kedit='kubectl edit'
alias klogs='kubectl logs'
alias kapply='kubectl apply -f'
alias kdel='kubectl delete'

# Optional: Enable bash completion
source <(kubectl completion bash)
complete -o default -F __start_kubectl k
```

---

## 📝 EXAM QUESTIONS - PRACTICE SET 1

### TASK 1: Cluster Architecture - Manage RBAC (8 points, 10 min)
**Context:** Cluster admin
**Objective:** Create RBAC policies

```
You need to:

1. Create a namespace called 'developers'
2. Create a ServiceAccount named 'app-dev' in developers namespace
3. Create a Role named 'app-role' that allows:
   - get, list, watch pods
   - get, list deployments
   - get services
4. Create a RoleBinding to bind app-role to app-dev ServiceAccount
5. Verify the app-dev user can get pods but cannot delete pods
6. Verify the app-dev user can get deployments

GRADING CRITERIA:
✓ Namespace created
✓ ServiceAccount created
✓ Role has correct permissions
✓ RoleBinding created correctly
✓ Permissions verified with kubectl auth can-i
✓ User cannot perform unauthorized actions
```

**Solution:**
```bash
# Create namespace
kubectl create namespace developers

# Create ServiceAccount
kubectl create serviceaccount app-dev -n developers

# Create Role
kubectl create role app-role -n developers \
  --verb=get,list,watch \
  --resource=pods \
  --verb=get,list \
  --resource=deployments \
  --verb=get \
  --resource=services

# Create RoleBinding
kubectl create rolebinding app-rb -n developers \
  --role=app-role \
  --serviceaccount=developers:app-dev

# Verify permissions
kubectl auth can-i get pods --as=system:serviceaccount:developers:app-dev -n developers
# Should return: yes

kubectl auth can-i delete pods --as=system:serviceaccount:developers:app-dev -n developers
# Should return: no

kubectl auth can-i list deployments --as=system:serviceaccount:developers:app-dev -n developers
# Should return: yes
```

---

### TASK 2: Workloads & Scheduling - Deployment Rollout (7 points, 10 min)
**Context:** Application deployment
**Objective:** Manage deployment updates

```
You need to:

1. Create a deployment named 'web-app' with:
   - 3 replicas
   - Image: nginx:1.14.2
   - Container port: 80
   - Resource requests: cpu=100m, memory=128Mi
   - Resource limits: cpu=200m, memory=256Mi

2. Verify all pods are running
3. Update the image to nginx:1.19
4. Watch the rollout progress
5. Check rollout history
6. Rollback to previous version
7. Verify rollback completed

GRADING CRITERIA:
✓ Deployment created with correct specs
✓ 3 pods running initially
✓ Image updated successfully
✓ Rollout completed
✓ Rollback executed
✓ Original version restored
```

**Solution:**
```bash
# Create deployment
kubectl create deployment web-app --image=nginx:1.14.2 --replicas=3
kubectl set resources deployment web-app \
  --requests=cpu=100m,memory=128Mi \
  --limits=cpu=200m,memory=256Mi
kubectl set serviceaccount deployment web-app default

# Expose port
kubectl patch deployment web-app -p '{"spec":{"template":{"spec":{"containers":[{"name":"nginx","ports":[{"containerPort":80}]}]}}}}'

# Wait for deployment
kubectl rollout status deployment/web-app

# Check pods
kubectl get pods

# Update image
kubectl set image deployment/web-app nginx=nginx:1.19

# Watch rollout
kubectl rollout status deployment/web-app -w

# Check history
kubectl rollout history deployment/web-app

# Rollback
kubectl rollout undo deployment/web-app

# Verify
kubectl rollout status deployment/web-app
kubectl get deployment web-app -o yaml | grep image:
```

---

### TASK 3: Troubleshooting - Pod Debugging (8 points, 12 min)
**Context:** Failing application
**Objective:** Diagnose and fix pod issues

```
You need to:

1. Create a pod with intentional errors (you create it):
   - Pod name: broken-app
   - Image: nginx:wrong-tag (doesn't exist)
   
2. Wait for ImagePullBackOff error

3. Identify the issue using:
   - kubectl describe pod
   - kubectl get events
   - kubectl logs

4. Fix the pod by:
   - Updating to valid image: nginx:1.19
   - Verify pod starts successfully

5. Create a pod that exits immediately:
   - Pod name: exit-app
   - Use image: busybox
   - Command: sleep 2 (exits after 2 seconds)

6. View previous logs of crashed pod
7. Add init container to exit-app that runs successfully

GRADING CRITERIA:
✓ Can identify ImagePullBackOff
✓ Correctly diagnoses issues
✓ Fixes broken pod
✓ Pod runs successfully
✓ Previous logs retrieved
✓ Init container added
```

**Solution:**
```bash
# Create broken pod
kubectl run broken-app --image=nginx:wrong-tag --restart=Never

# Wait and describe
kubectl describe pod broken-app

# View events
kubectl get events | grep broken-app

# Fix pod
kubectl delete pod broken-app
kubectl run broken-app --image=nginx:1.19 --restart=Never

# Check it's running
kubectl get pod broken-app

# Create exit pod
kubectl run exit-app --image=busybox --restart=Never -- sleep 2

# Wait for crash
sleep 3

# View previous logs
kubectl logs exit-app --previous

# Create pod with init container
cat > pod-with-init.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: exit-app
spec:
  restartPolicy: Never
  initContainers:
  - name: init
    image: busybox
    command: ['sh', '-c', 'echo "Init complete"']
  containers:
  - name: app
    image: busybox
    command: ['sleep', '2']
EOF

kubectl delete pod exit-app
kubectl apply -f pod-with-init.yaml
kubectl get pod exit-app
```

---

### TASK 4: Services & Networking - Service Configuration (7 points, 12 min)
**Context:** Expose application
**Objective:** Create and configure services

```
You need to:

1. Create a deployment named 'api-server':
   - 2 replicas
   - Image: nginx:1.19
   - Container port: 8080

2. Create a ClusterIP service:
   - Name: api-service
   - Port: 80
   - Target port: 8080
   - Selector matches deployment

3. Verify service endpoints are populated
4. Test DNS resolution inside cluster
5. Create a NodePort service:
   - Name: api-nodeport
   - Type: NodePort
   - Port: 80
   - Target port: 8080
   - Should use same selector

6. Verify both services work
7. Create a NetworkPolicy that:
   - Denies all ingress by default
   - Allows traffic to api-service on port 80 from pods with label access=api

GRADING CRITERIA:
✓ Deployment created
✓ ClusterIP service works
✓ Endpoints populated
✓ DNS resolution works
✓ NodePort service created
✓ Both services accessible
✓ NetworkPolicy restricts traffic correctly
```

**Solution:**
```bash
# Create deployment
kubectl create deployment api-server --image=nginx:1.19 --replicas=2
kubectl patch deployment api-server -p '{"spec":{"template":{"spec":{"containers":[{"name":"nginx","ports":[{"containerPort":8080}]}]}}}}'

# Create ClusterIP service
kubectl expose deployment api-server --name=api-service --port=80 --target-port=8080 --type=ClusterIP

# Verify endpoints
kubectl get endpoints api-service

# Test DNS from pod
kubectl run -it test-dns --image=busybox --restart=Never -- nslookup api-service

# Create NodePort service
kubectl expose deployment api-server --name=api-nodeport --port=80 --target-port=8080 --type=NodePort

# Check services
kubectl get svc

# Create NetworkPolicy
cat > network-policy.yaml << 'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-policy
spec:
  podSelector:
    matchLabels:
      app: api-server
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          access: api
    ports:
    - protocol: TCP
      port: 8080
EOF

kubectl apply -f network-policy.yaml
```

---

### TASK 5: Storage - PersistentVolume & PVC (6 points, 10 min)
**Context:** Data persistence
**Objective:** Configure storage

```
You need to:

1. Create a PersistentVolume (PV):
   - Name: data-pv
   - Capacity: 5Gi
   - Access mode: ReadWriteOnce
   - Type: hostPath (/data)

2. Create a PersistentVolumeClaim:
   - Name: data-claim
   - Size: 3Gi
   - Access mode: ReadWriteOnce

3. Verify PVC binds to PV

4. Create a pod that uses the PVC:
   - Name: data-pod
   - Image: busybox
   - Mount at: /mnt/data
   - Command: sleep 1000

5. Write data to the mounted volume
6. Delete pod
7. Create new pod with same PVC
8. Verify data persists

GRADING CRITERIA:
✓ PV created correctly
✓ PVC created and binds to PV
✓ Pod mounts volume
✓ Data written and persisted
✓ Data accessible in new pod
```

**Solution:**
```bash
# Create PersistentVolume
cat > pv.yaml << 'EOF'
apiVersion: v1
kind: PersistentVolume
metadata:
  name: data-pv
spec:
  capacity:
    storage: 5Gi
  accessModes:
    - ReadWriteOnce
  hostPath:
    path: "/data"
EOF

kubectl apply -f pv.yaml

# Create PersistentVolumeClaim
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
      storage: 3Gi
EOF

kubectl apply -f pvc.yaml

# Verify binding
kubectl get pvc
kubectl get pv

# Create pod with PVC
cat > pod-pvc.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: data-pod
spec:
  containers:
  - name: app
    image: busybox
    command: ["sleep", "1000"]
    volumeMounts:
    - name: data
      mountPath: /mnt/data
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data-claim
EOF

kubectl apply -f pod-pvc.yaml

# Write data
kubectl exec data-pod -- sh -c 'echo "test data" > /mnt/data/test.txt'

# Verify
kubectl exec data-pod -- cat /mnt/data/test.txt

# Delete pod
kubectl delete pod data-pod

# Create new pod
kubectl apply -f pod-pvc.yaml

# Verify data persists
kubectl exec data-pod -- cat /mnt/data/test.txt
# Should show: test data
```

---

### TASK 6: Troubleshooting - Cluster Component Issues (8 points, 15 min)
**Context:** Cluster health
**Objective:** Diagnose master components

```
You need to:

1. Check cluster status:
   - Use kubectl cluster-info
   - Use kubectl get componentstatuses (if available)
   - Use kubectl get nodes

2. Verify master components:
   - kube-apiserver
   - etcd
   - kube-controller-manager
   - kube-scheduler
   - Check their status/logs

3. If using Minikube/Kind:
   - Check pod status in kube-system
   - View component logs
   - Verify all core components running

4. Create a deployment and verify:
   - Deployment created successfully
   - Pods scheduled
   - Pods running
   - No scheduling errors

5. Check resource usage:
   - Node resource allocation
   - Pod resource usage

GRADING CRITERIA:
✓ Cluster health verified
✓ All components healthy
✓ Can identify any unhealthy components
✓ Logs can be retrieved and analyzed
✓ Deployment can be created and scheduled
```

**Solution:**
```bash
# Check cluster status
kubectl cluster-info

# Check component status
kubectl get cs

# Check nodes
kubectl get nodes -o wide
kubectl describe node

# Check kube-system pods
kubectl get pods -n kube-system
kubectl get pods -n kube-system -o wide

# Check specific component
kubectl logs -n kube-system kube-apiserver-$(hostname)
kubectl logs -n kube-system kube-controller-manager-$(hostname)
kubectl logs -n kube-system kube-scheduler-$(hostname)
kubectl logs -n kube-system etcd-$(hostname)

# Or for Minikube/Kind (control plane pods)
kubectl get pods -n kube-system | grep -E "apiserver|etcd|controller|scheduler"

# Create test deployment
kubectl create deployment health-test --image=nginx --replicas=1

# Check scheduling
kubectl get pods
kubectl describe pod $(kubectl get pods -o name)

# Check node resources
kubectl describe node | grep -A 5 "Allocated resources"

# Check if deployment ready
kubectl rollout status deployment/health-test
```

---

### TASK 7: ConfigMaps & Secrets - Configuration Management (6 points, 10 min)
**Context:** Application configuration
**Objective:** Manage configuration data

```
You need to:

1. Create a ConfigMap named 'app-config':
   - DATABASE_URL: "postgresql://localhost:5432/app"
   - LOG_LEVEL: "info"
   - Add a file: app.properties with server.port=8080

2. Create a Secret named 'db-secret':
   - username: admin
   - password: secret123

3. Create a pod that uses the ConfigMap:
   - Name: app-with-config
   - Image: busybox
   - Inject ConfigMap as environment variables
   - Mount ConfigMap as volume at /etc/config

4. Create a pod that uses the Secret:
   - Name: app-with-secret
   - Image: busybox
   - Inject Secret as environment variables
   - Mount Secret as volume at /etc/secrets

5. Verify environment variables are set
6. Verify files are mounted

GRADING CRITERIA:
✓ ConfigMap created with all data
✓ Secret created with encoded data
✓ Pod environment variables set
✓ Pod volumes mounted
✓ ConfigMap data accessible as files
✓ Secret data accessible as files
```

**Solution:**
```bash
# Create ConfigMap
kubectl create configmap app-config \
  --from-literal=DATABASE_URL="postgresql://localhost:5432/app" \
  --from-literal=LOG_LEVEL="info"

# Add file to ConfigMap
echo "server.port=8080" > app.properties
kubectl create configmap app-config \
  --from-file=app.properties --dry-run=client -o yaml | kubectl apply -f -

# Create Secret
kubectl create secret generic db-secret \
  --from-literal=username=admin \
  --from-literal=password=secret123

# Pod with ConfigMap
cat > pod-cm.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: app-with-config
spec:
  containers:
  - name: app
    image: busybox
    command: ["sleep", "1000"]
    env:
    - name: DATABASE_URL
      valueFrom:
        configMapKeyRef:
          name: app-config
          key: DATABASE_URL
    - name: LOG_LEVEL
      valueFrom:
        configMapKeyRef:
          name: app-config
          key: LOG_LEVEL
    volumeMounts:
    - name: config
      mountPath: /etc/config
  volumes:
  - name: config
    configMap:
      name: app-config
EOF

kubectl apply -f pod-cm.yaml

# Pod with Secret
cat > pod-secret.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: app-with-secret
spec:
  containers:
  - name: app
    image: busybox
    command: ["sleep", "1000"]
    env:
    - name: DB_USER
      valueFrom:
        secretKeyRef:
          name: db-secret
          key: username
    - name: DB_PASS
      valueFrom:
        secretKeyRef:
          name: db-secret
          key: password
    volumeMounts:
    - name: secrets
      mountPath: /etc/secrets
  volumes:
  - name: secrets
    secret:
      secretName: db-secret
EOF

kubectl apply -f pod-secret.yaml

# Verify ConfigMap
kubectl exec app-with-config -- sh -c 'echo $DATABASE_URL'
kubectl exec app-with-config -- cat /etc/config/app.properties

# Verify Secret
kubectl exec app-with-secret -- sh -c 'echo $DB_USER'
kubectl exec app-with-secret -- sh -c 'echo $DB_PASS'
```

---

### TASK 8: Cluster Architecture - Node Maintenance (7 points, 10 min)
**Context:** Node operations
**Objective:** Manage node lifecycle

```
You need to:

1. Add labels to nodes:
   - Label a node: disktype=ssd
   - Label a node: disktype=hdd

2. Create pod with nodeSelector:
   - Pod name: ssd-pod
   - Image: busybox
   - Only schedule on disktype=ssd node

3. Add taint to a node:
   - Taint: gpu=true:NoSchedule

4. Create pod with toleration:
   - Pod name: gpu-pod
   - Image: busybox
   - Can tolerate gpu=true:NoSchedule

5. Drain a node (move pods):
   - kubectl drain <node>
   
6. Uncordon the node:
   - kubectl uncordon <node>

7. Verify pods rescheduled correctly

GRADING CRITERIA:
✓ Labels applied correctly
✓ NodeSelector pod scheduled on correct node
✓ Taint added
✓ Toleration pod scheduled on tainted node
✓ Node draining works
✓ Pods moved to other nodes
✓ Node uncordoned
```

**Solution:**
```bash
# Get node names
kubectl get nodes

# Label nodes (assume 2 nodes)
kubectl label nodes <node1> disktype=ssd
kubectl label nodes <node2> disktype=hdd

# Verify labels
kubectl get nodes --show-labels

# Create pod with nodeSelector
cat > ssd-pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: ssd-pod
spec:
  nodeSelector:
    disktype: ssd
  containers:
  - name: app
    image: busybox
    command: ["sleep", "1000"]
EOF

kubectl apply -f ssd-pod.yaml

# Verify scheduling
kubectl get pod ssd-pod -o wide

# Add taint
kubectl taint nodes <node1> gpu=true:NoSchedule

# Create pod with toleration
cat > gpu-pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: gpu-pod
spec:
  tolerations:
  - key: gpu
    operator: Equal
    value: "true"
    effect: NoSchedule
  containers:
  - name: app
    image: busybox
    command: ["sleep", "1000"]
EOF

kubectl apply -f gpu-pod.yaml

# Drain node
kubectl drain <node2> --ignore-daemonsets --delete-emptydir-data

# Check pods moved
kubectl get pods -o wide

# Uncordon node
kubectl uncordon <node2>

# Verify
kubectl get nodes
```

---

### TASK 9: Services - Multi-port Service (6 points, 10 min)
**Context:** Complex service configuration
**Objective:** Handle multiple ports

```
You need to:

1. Create deployment named 'multi-service':
   - 2 replicas
   - Image: nginx:1.19
   - Container ports: 8080, 8443

2. Create service with multiple ports:
   - Name: multi-svc
   - Port 1: http=8080 -> targetPort=8080
   - Port 2: https=8443 -> targetPort=8443

3. Verify both ports are accessible
4. Create NodePort service with multiple ports
5. Test connectivity to both ports

GRADING CRITERIA:
✓ Deployment created with multiple ports
✓ Service created with named ports
✓ Both ports mappings correct
✓ Endpoints show for both ports
✓ Connectivity works on both ports
```

**Solution:**
```bash
# Create deployment
kubectl create deployment multi-service --image=nginx:1.19 --replicas=2

# Update ports
cat > multi-deploy.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: multi-service
spec:
  replicas: 2
  selector:
    matchLabels:
      app: multi-service
  template:
    metadata:
      labels:
        app: multi-service
    spec:
      containers:
      - name: nginx
        image: nginx:1.19
        ports:
        - name: http
          containerPort: 8080
        - name: https
          containerPort: 8443
EOF

kubectl replace -f multi-deploy.yaml

# Create service with multiple ports
cat > multi-svc.yaml << 'EOF'
apiVersion: v1
kind: Service
metadata:
  name: multi-svc
spec:
  type: ClusterIP
  selector:
    app: multi-service
  ports:
  - name: http
    port: 80
    targetPort: 8080
  - name: https
    port: 443
    targetPort: 8443
EOF

kubectl apply -f multi-svc.yaml

# Verify
kubectl get svc multi-svc
kubectl get endpoints multi-svc

# Create NodePort service
cat > multi-svc-np.yaml << 'EOF'
apiVersion: v1
kind: Service
metadata:
  name: multi-svc-np
spec:
  type: NodePort
  selector:
    app: multi-service
  ports:
  - name: http
    port: 80
    targetPort: 8080
    nodePort: 30080
  - name: https
    port: 443
    targetPort: 8443
    nodePort: 30443
EOF

kubectl apply -f multi-svc-np.yaml

# Check NodePorts
kubectl get svc multi-svc-np
```

---

## ⏰ TIME MANAGEMENT (120 minutes total)

```
5 min  - Read all 15-20 tasks
5 min  - Plan approach (order by weight)
50 min - Complete tasks (following weights):
        - Troubleshooting (30%)
        - Cluster Architecture (25%)
        - Services & Networking (20%)
        - Workloads (15%)
        - Storage (10%)
30 min - Review and fix errors
30 min - Buffer/emergency
```

---

## ✅ EXAM CHECKLIST

Before starting:
- [ ] Cluster ready
- [ ] kubectl configured
- [ ] Aliases set up
- [ ] Timer started
- [ ] All 15-20 tasks visible
- [ ] Notebook ready for notes

During exam:
- [ ] Read task carefully
- [ ] Understand requirements
- [ ] Check grading criteria
- [ ] Test before moving on
- [ ] Skip stuck tasks

After each task:
- [ ] Verify requirements met
- [ ] Check no errors
- [ ] Note points earned

---

## 🎯 SCORING RUBRIC

Each task graded on:
- **Correctness** (60%) - Does it work?
- **Completeness** (25%) - All requirements met?
- **Efficiency** (10%) - Unnecessary steps?
- **Documentation** (5%) - Clear and testable?

---


### TASK 10: Troubleshooting - Network Policy Issues (7 points, 12 min)
**Context:** Network connectivity
**Objective:** Debug NetworkPolicy

```
You need to:

1. Create two deployments:
   - frontend: image=nginx (label: tier=frontend)
   - backend: image=nginx (label: tier=backend)
   Each with 1 replica

2. Create a service for backend:
   - Name: backend-svc
   - Port: 80

3. Create NetworkPolicy to deny all ingress

4. Test: frontend cannot reach backend
   - Test should fail

5. Update NetworkPolicy to allow frontend->backend

6. Test: frontend CAN reach backend
   - Test should succeed

GRADING CRITERIA:
✓ Both deployments created
✓ Initial NetworkPolicy blocks traffic
✓ Test confirms blocked
✓ NetworkPolicy updated with correct rules
✓ Test confirms allowed
```

**Solution:**
```bash
# Create deployments
kubectl create deployment frontend --image=nginx --replicas=1
kubectl label deployment frontend tier=frontend --overwrite

kubectl create deployment backend --image=nginx --replicas=1
kubectl label deployment backend tier=backend --overwrite

# Create service
kubectl expose deployment backend --name=backend-svc --port=80 --target-port=80

# Create deny-all NetworkPolicy
cat > deny-all.yaml << 'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all-ingress
spec:
  podSelector: {}
  policyTypes:
  - Ingress
EOF

kubectl apply -f deny-all.yaml

# Test (should fail)
FRONTEND_POD=$(kubectl get pod -l tier=frontend -o name | head -1)
kubectl exec ${FRONTEND_POD} -- wget -O- --timeout=2 http://backend-svc
# Should timeout

# Create allow frontend->backend policy
cat > allow-frontend.yaml << 'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-frontend-to-backend
spec:
  podSelector:
    matchLabels:
      tier: backend
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          tier: frontend
    ports:
    - protocol: TCP
      port: 80
EOF

kubectl apply -f allow-frontend.yaml

# Test again (should succeed)
kubectl exec ${FRONTEND_POD} -- wget -O- --timeout=2 http://backend-svc
# Should succeed
```

---

### TASK 11: RBAC - Complex Role Permissions (8 points, 12 min)
**Context:** Fine-grained access control
**Objective:** Create complex RBAC policies

```
You need to:

1. Create a user 'john' (simulate with ServiceAccount)

2. Create a ClusterRole 'pod-manager' that allows:
   - Verbs: get, list, watch, create, delete
   - Resources: pods
   - API Group: (core)
   - Only in custom-ns namespace (use RoleBinding)

3. Create a ClusterRole 'deployment-manager' that allows:
   - Verbs: get, list, watch, update, patch
   - Resources: deployments
   - API Group: apps

4. Create a user 'jane' with both roles in custom-ns

5. Create a user 'admin-user' with:
   - Cluster admin role (use built-in cluster-admin)

6. Verify:
   - john can get/delete pods but not deployments
   - jane can get/update deployments and get/delete pods
   - admin-user can do everything

GRADING CRITERIA:
✓ Users (ServiceAccounts) created
✓ Roles created with correct permissions
✓ RoleBindings created correctly
✓ Permissions verified with kubectl auth can-i
```

**Solution:**
```bash
# Create namespace
kubectl create namespace custom-ns

# Create service accounts as users
kubectl create serviceaccount john -n custom-ns
kubectl create serviceaccount jane -n custom-ns
kubectl create serviceaccount admin-user -n custom-ns

# Create pod-manager role in namespace
kubectl create role pod-manager -n custom-ns \
  --verb=get,list,watch,create,delete \
  --resource=pods

# Create deployment-manager role
kubectl create clusterrole deployment-manager \
  --verb=get,list,watch,update,patch \
  --resource=deployments.apps

# Bind john to pod-manager
kubectl create rolebinding john-pod-manager -n custom-ns \
  --role=pod-manager \
  --serviceaccount=custom-ns:john

# Bind jane to both roles
kubectl create rolebinding jane-pod-manager -n custom-ns \
  --role=pod-manager \
  --serviceaccount=custom-ns:jane

kubectl create rolebinding jane-deployment-manager -n custom-ns \
  --clusterrole=deployment-manager \
  --serviceaccount=custom-ns:jane

# Bind admin-user to cluster-admin
kubectl create clusterrolebinding admin-user-admin \
  --clusterrole=cluster-admin \
  --serviceaccount=custom-ns:admin-user

# Verify john
kubectl auth can-i get pods --as=system:serviceaccount:custom-ns:john -n custom-ns
# yes
kubectl auth can-i delete pods --as=system:serviceaccount:custom-ns:john -n custom-ns
# yes
kubectl auth can-i get deployments --as=system:serviceaccount:custom-ns:john -n custom-ns
# no

# Verify jane
kubectl auth can-i get pods --as=system:serviceaccount:custom-ns:jane -n custom-ns
# yes
kubectl auth can-i get deployments --as=system:serviceaccount:custom-ns:jane -n custom-ns
# yes
kubectl auth can-i update deployments --as=system:serviceaccount:custom-ns:jane -n custom-ns
# yes

# Verify admin-user
kubectl auth can-i '*' '*' --as=system:serviceaccount:custom-ns:admin-user -n custom-ns
# yes
```

---

### TASK 12: Storage - StatefulSet with Volumes (7 points, 12 min)
**Context:** Stateful application
**Objective:** Create StatefulSet with persistent storage

```
You need to:

1. Create a StorageClass named 'fast-storage':
   - Provisioner: kubernetes.io/mock-provisioner
   - Reclaim policy: Delete

2. Create a StatefulSet named 'mysql':
   - 2 replicas
   - Image: mysql:5.7
   - Container port: 3306
   - Environment: MYSQL_ROOT_PASSWORD=password123
   - Volume claim: 10Gi, access mode: ReadWriteOnce
   - Mount at: /var/lib/mysql

3. Verify:
   - StatefulSet created
   - 2 pods running
   - Each pod has own PVC
   - PVCs bound to PVs
   - Pods are numbered: mysql-0, mysql-1

4. Scale StatefulSet to 3 replicas

5. Verify new pod and new PVC created

GRADING CRITERIA:
✓ StorageClass created
✓ StatefulSet created with correct spec
✓ Pods named correctly (mysql-0, mysql-1)
✓ PVCs created and bound
✓ Scaling works
✓ New pod and PVC created
```

**Solution:**
```bash
# Create StorageClass
cat > storage-class.yaml << 'EOF'
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-storage
provisioner: kubernetes.io/mock
reclaimPolicy: Delete
EOF

kubectl apply -f storage-class.yaml

# Create StatefulSet
cat > mysql-statefulset.yaml << 'EOF'
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: mysql
spec:
  replicas: 2
  serviceName: mysql
  selector:
    matchLabels:
      app: mysql
  template:
    metadata:
      labels:
        app: mysql
    spec:
      containers:
      - name: mysql
        image: mysql:5.7
        env:
        - name: MYSQL_ROOT_PASSWORD
          value: password123
        ports:
        - containerPort: 3306
        volumeMounts:
        - name: data
          mountPath: /var/lib/mysql
  volumeClaimTemplates:
  - metadata:
      name: data
    spec:
      accessModes: [ "ReadWriteOnce" ]
      storageClassName: fast-storage
      resources:
        requests:
          storage: 10Gi
EOF

kubectl apply -f mysql-statefulset.yaml

# Verify
kubectl get statefulset mysql
kubectl get pods -l app=mysql
# Should show: mysql-0, mysql-1

kubectl get pvc
# Should show PVCs for each pod

# Scale up
kubectl scale statefulset mysql --replicas=3

# Verify
kubectl get pods -l app=mysql
# Should show: mysql-0, mysql-1, mysql-2

kubectl get pvc
# Should show 3 PVCs
```

---

### TASK 13: Workloads - ConfigMap Volume Mounting (6 points, 10 min)
**Context:** Application configuration as volumes
**Objective:** Mount ConfigMap as volume

```
You need to:

1. Create a ConfigMap with file:
   - Create nginx.conf configuration file content:
     server {
       listen 80;
       location / {
         root /usr/share/nginx/html;
       }
     }

2. Create Deployment 'nginx-custom':
   - 1 replica
   - Image: nginx:1.19
   - Mount ConfigMap at: /etc/nginx/conf.d/
   - File should be named: custom.conf

3. Verify:
   - Pod created
   - ConfigMap mounted as volume
   - File accessible in pod
   - nginx using custom config

GRADING CRITERIA:
✓ ConfigMap created with correct content
✓ Deployment created with volume mount
✓ File path correct
✓ File accessible in pod
✓ Pod running
```

**Solution:**
```bash
# Create nginx.conf content
cat > nginx.conf << 'EOF'
server {
  listen 80;
  location / {
    root /usr/share/nginx/html;
  }
}
EOF

# Create ConfigMap from file
kubectl create configmap nginx-config --from-file=nginx.conf

# Create Deployment
cat > nginx-custom-deploy.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-custom
spec:
  replicas: 1
  selector:
    matchLabels:
      app: nginx-custom
  template:
    metadata:
      labels:
        app: nginx-custom
    spec:
      containers:
      - name: nginx
        image: nginx:1.19
        ports:
        - containerPort: 80
        volumeMounts:
        - name: config
          mountPath: /etc/nginx/conf.d/
      volumes:
      - name: config
        configMap:
          name: nginx-config
          items:
          - key: nginx.conf
            path: custom.conf
EOF

kubectl apply -f nginx-custom-deploy.yaml

# Verify
kubectl get deployment nginx-custom
kubectl get pods -l app=nginx-custom

# Check config in pod
POD=$(kubectl get pod -l app=nginx-custom -o name | head -1)
kubectl exec ${POD} -- cat /etc/nginx/conf.d/custom.conf
```

---

### TASK 14: Troubleshooting - Deployment Stuck in Pending (8 points, 15 min)
**Context:** Scheduling issues
**Objective:** Diagnose and fix pending pods

```
You need to:

1. Create a deployment:
   - Name: stuck-deployment
   - Image: nginx
   - Replicas: 1
   - Resource requests: cpu=10, memory=100Gi (impossibly high)

2. Pod will be stuck in Pending

3. Diagnose:
   - Use kubectl describe pod
   - Check pod events
   - Identify SchedulerWarning or Insufficient resources
   - Find exact resource shortage

4. Fix by:
   - Updating deployment with reasonable resources:
     cpu: 100m, memory: 128Mi

5. Verify pod schedules and runs

6. Create another scenario:
   - Pod with node selector for non-existent node
   - Diagnose
   - Fix by correcting node selector

GRADING CRITERIA:
✓ Can identify Pending pod
✓ Correctly diagnose resource shortage
✓ Fix deployment with correct resources
✓ Pod starts running
✓ Can diagnose node selector issues
✓ Can fix node selector issues
```

**Solution:**
```bash
# Create deployment with high resource requests
cat > stuck-deployment.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: stuck-deployment
spec:
  replicas: 1
  selector:
    matchLabels:
      app: stuck-deployment
  template:
    metadata:
      labels:
        app: stuck-deployment
    spec:
      containers:
      - name: nginx
        image: nginx
        resources:
          requests:
            cpu: 10
            memory: 100Gi
EOF

kubectl apply -f stuck-deployment.yaml

# Wait and check
kubectl get pods
# Should show: Pending

# Diagnose
kubectl describe pod $(kubectl get pod -l app=stuck-deployment -o name | head -1)
# Look for: SchedulerWarning - Insufficient cpu, Insufficient memory

# Check events
kubectl get events | grep stuck-deployment

# Fix with reasonable resources
cat > stuck-deployment-fixed.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: stuck-deployment
spec:
  replicas: 1
  selector:
    matchLabels:
      app: stuck-deployment
  template:
    metadata:
      labels:
        app: stuck-deployment
    spec:
      containers:
      - name: nginx
        image: nginx
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
EOF

kubectl replace -f stuck-deployment-fixed.yaml

# Verify
kubectl get pods
# Should now show: Running

# Node selector scenario
cat > bad-selector.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: bad-selector-pod
spec:
  nodeSelector:
    disktype: nonexistent
  containers:
  - name: app
    image: nginx
EOF

kubectl apply -f bad-selector.yaml

# Check
kubectl get pods bad-selector-pod
# Pending

kubectl describe pod bad-selector-pod
# No node found with label disktype=nonexistent

# Fix: Update selector to match existing node
kubectl get nodes --show-labels

kubectl patch pod bad-selector-pod -p '{"spec":{"nodeSelector":{"kubernetes.io/hostname":"<actual-node>"}}}'
```

---

### TASK 15: Helm - Install, Upgrade, Rollback (7 points, 12 min)
**Context:** Helm chart management
**Objective:** Use Helm for deployments

```
You need to:

1. Add Helm repository:
   - Repo: stable (or use bitnami)
   - URL: https://charts.bitnami.com/bitnami

2. Update repository

3. Install a chart:
   - Chart: nginx
   - Release name: my-web
   - Set replicas: 2
   - Set custom values

4. Verify release:
   - kubectl get deployment
   - kubectl get pods
   - Verify replicas = 2

5. Upgrade release:
   - Change replicas: 3
   - Verify new pod created

6. Check release history

7. Rollback to previous version

8. Verify rollback (replicas back to 2)

GRADING CRITERIA:
✓ Repository added
✓ Chart installed
✓ Replicas correct
✓ Deployment working
✓ Upgrade successful
✓ New pod created
✓ Rollback successful
✓ Resources reverted
```

**Solution:**
```bash
# Add repository
helm repo add bitnami https://charts.bitnami.com/bitnami

# Update
helm repo update

# Search for chart
helm search repo bitnami | grep nginx

# Install release
helm install my-web bitnami/nginx --set replicaCount=2

# Verify
helm list
helm status my-web
kubectl get deployment my-web
kubectl get pods -l app.kubernetes.io/name=nginx

# Check values
helm get values my-web

# Upgrade
helm upgrade my-web bitnami/nginx --set replicaCount=3

# Verify upgrade
kubectl get deployment my-web -o jsonpath='{.spec.replicas}'
# Should be: 3

# Check history
helm history my-web

# Rollback
helm rollback my-web 1

# Verify rollback
kubectl get deployment my-web -o jsonpath='{.spec.replicas}'
# Should be: 2

# Cleanup
helm uninstall my-web
```

---

## 🏆 PRACTICE EXAM #2 (120 minutes)

[Following same 15 tasks with different scenarios]

Similar structure but different:
- Different namespaces
- Different image versions
- Different resource sizes
- Different configurations
- Different users/roles
- Different network scenarios

---

## 📊 PERFORMANCE TRACKING

Create a scoring sheet:

```
Task #  | Domain                | Points | Your Score | Notes
--------|----------------------|--------|------------|-------
1       | RBAC                 | 8      | ___/8      |
2       | Workloads            | 7      | ___/7      |
3       | Troubleshooting      | 8      | ___/8      |
4       | Services             | 7      | ___/7      |
5       | Storage              | 6      | ___/6      |
6       | Cluster Health       | 8      | ___/8      |
7       | ConfigMaps/Secrets   | 6      | ___/6      |
8       | Node Maintenance     | 7      | ___/7      |
9       | Multi-port Services  | 6      | ___/6      |
10      | NetworkPolicy        | 7      | ___/7      |
11      | Complex RBAC         | 8      | ___/8      |
12      | StatefulSet          | 7      | ___/7      |
13      | ConfigMap Volume     | 6      | ___/6      |
14      | Pending Pods         | 8      | ___/8      |
15      | Helm                 | 7      | ___/7      |
--------|----------------------|--------|------------|-------
TOTAL   |                      | 108    | ___/108    |

PERCENTAGE: _____ / 108 × 100 = _____%
PASS: 71.28% (77/108) or higher
```

---

## 🎯 TIPS FOR SUCCESS

### Before Exam
- [ ] Practice each task type 5+ times
- [ ] Time yourself (10-15 min per task)
- [ ] Know all 50+ commands by heart
- [ ] Set up aliases and test them
- [ ] Get familiar with Kubernetes docs

### During Exam
- [ ] Read EVERY task carefully
- [ ] Understand what's being asked
- [ ] Check grading criteria
- [ ] Don't rush - accuracy > speed
- [ ] Test each change before submitting
- [ ] Skip stuck tasks, return if time permits

### Common Mistakes
1. ❌ Not reading requirements fully
2. ❌ Wrong namespace
3. ❌ Missing labels/selectors
4. ❌ Wrong port mappings
5. ❌ Resource limits forgotten
6. ❌ RBAC permissions not verified
7. ❌ Not testing before moving on
8. ❌ Spelling mistakes in names
9. ❌ Wrong image versions
10. ❌ Running out of time

### Recovery Strategies
- If stuck > 2 minutes: **SKIP and move on**
- Note down the task number
- Return if time permits
- Don't panic - 66% is passing!

---

## 🎓 Difficulty Progression

**Easy (Practice Exams 1-2)**
- Basic pod operations
- Simple deployments
- Basic RBAC

**Medium (Practice Exams 3-4)**
- Complex RBAC
- NetworkPolicies
- Storage operations
- Troubleshooting

**Hard (Practice Exams 5+)**
- Cluster component issues
- HA setup
- Advanced networking
- Performance tuning

---

## 📈 Expected Scores

| Attempts | Expected Score | Comments |
|----------|----------------|----------|
| 1st      | 50-60%         | Learning phase |
| 2nd      | 60-70%         | Understanding concepts |
| 3rd      | 70-80%         | Gaining proficiency |
| 4th-5th  | 80-90%         | Near exam ready |
| 6th+     | 90%+           | Ready for real exam |

---

## ✅ FINAL CHECKLIST

Before registering for real exam:
- [ ] Scored 75%+ on 3+ practice exams
- [ ] Can solve any task in < 15 minutes
- [ ] Know all important commands
- [ ] Never used official docs except for YAML syntax
- [ ] Can identify and fix any error quickly
- [ ] Comfortable with cluster operations
- [ ] Can manage RBAC without thinking
- [ ] Network troubleshooting confident
- [ ] Storage operations smooth
- [ ] Time management solid

---

**You're ready when you can score 75%+ consistently!**

Good luck! 🚀

