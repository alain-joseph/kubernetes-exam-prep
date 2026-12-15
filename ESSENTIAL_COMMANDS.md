# Essential Commands for CKA Exam

Master these commands and you'll have a significant advantage on exam day. Practice until they become muscle memory.

---

## 🚀 Setup: Aliases & Auto-completion

**Run these at the start of your exam:**

```bash
# Create aliases for speed
alias k=kubectl
alias kgp="kubectl get pods"
alias kgpall="kubectl get pods -A"
alias kgd="kubectl get deployment"
alias kgs="kubectl get svc"
alias kgn="kubectl get nodes"
alias kdp="kubectl describe pod"
alias kdd="kubectl describe deployment"
alias kds="kubectl describe svc"
alias ke="kubectl edit"
alias ka="kubectl apply -f"
alias kdel="kubectl delete"
alias kl="kubectl logs"
alias kex="kubectl exec -it"
alias kctx="kubectl config current-context"
alias kns="kubectl config set-context --current --namespace"

# Save to bashrc for future exams
echo 'alias k=kubectl' >> ~/.bashrc
echo 'alias kgp="kubectl get pods"' >> ~/.bashrc
# ... etc
source ~/.bashrc

# Enable kubectl autocomplete
source <(kubectl completion bash)
complete -o default -F __start_kubectl k
```

---

## 📋 Cluster Management Commands

### View Cluster Information
```bash
# Get cluster info
kubectl cluster-info
kubectl cluster-info dump

# Get API server endpoint
kubectl config view
kubectl config current-context
kubectl config get-contexts

# Check cluster version
kubectl version
kubectl api-versions
kubectl api-resources

# Get component status (deprecated but still useful)
kubectl get componentstatuses
kubectl get cs
```

### Configure Context & Namespaces
```bash
# View all contexts
kubectl config view
kubectl config get-contexts

# Switch context
kubectl config use-context CONTEXT_NAME

# View current namespace
kubectl config view | grep namespace

# Change namespace for current context
kubectl config set-context --current --namespace=NAMESPACE_NAME
kubectl config set-context $(kubectl config current-context) --namespace=NAMESPACE_NAME

# Short form with alias
kns production  # switches to production namespace
```

### Node Management
```bash
# List all nodes
kubectl get nodes
kubectl get nodes -o wide
kubectl get nodes -o yaml

# Describe node details
kubectl describe node NODE_NAME

# Get node resource usage
kubectl top nodes
kubectl top node NODE_NAME

# Label nodes
kubectl label nodes NODE_NAME key=value
kubectl label nodes NODE_NAME key=value --overwrite

# Taint nodes (prevent scheduling)
kubectl taint nodes NODE_NAME key=value:NoSchedule
kubectl taint nodes NODE_NAME key=value:NoExecute
kubectl taint nodes NODE_NAME key-:NoSchedule  # remove taint

# Cordon/Drain nodes
kubectl cordon NODE_NAME          # prevent new pods
kubectl drain NODE_NAME --ignore-daemonsets --delete-emptydir-data
kubectl uncordon NODE_NAME        # allow new pods again
```

---

## 🎯 Pod & Container Commands

### View Pods
```bash
# List pods
kubectl get pods
kubectl get pods -A                    # all namespaces
kubectl get pods -n NAMESPACE          # specific namespace
kubectl get pods -o wide               # more details
kubectl get pods -o yaml               # full YAML
kubectl get pods -o json               # full JSON
kubectl get pods --show-labels         # show labels
kubectl get pods -l app=web            # filter by label
kubectl get pods --field-selector=status.phase=Running

# Watch pods
kubectl get pods -w                    # watch for changes
kubectl get pods -A -w                 # watch all namespaces
```

### Describe Pods
```bash
# Full pod details
kubectl describe pod POD_NAME
kubectl describe pod POD_NAME -n NAMESPACE
kubectl describe pods                  # all pods in namespace
kubectl describe pods -A               # all pods in cluster

# Get specific fields
kubectl get pod POD_NAME -o jsonpath='{.status.phase}'
kubectl get pod POD_NAME -o jsonpath='{.spec.containers[0].image}'
```

### Pod Logs
```bash
# View logs
kubectl logs POD_NAME
kubectl logs POD_NAME -n NAMESPACE
kubectl logs POD_NAME -c CONTAINER_NAME    # specific container
kubectl logs POD_NAME --previous            # previous container crash
kubectl logs POD_NAME -f                    # follow logs (like tail -f)
kubectl logs POD_NAME --tail=100            # last 100 lines
kubectl logs POD_NAME --since=10m           # last 10 minutes
kubectl logs POD_NAME --timestamps=true     # with timestamps

# Multiple pods
kubectl logs -l app=web                 # logs from pods with label
kubectl logs POD_NAME -c CONTAINER1 -c CONTAINER2
```

### Execute Commands in Pod
```bash
# Interactive shell
kubectl exec -it POD_NAME -- /bin/bash
kubectl exec -it POD_NAME -- sh
kubectl exec -it POD_NAME -c CONTAINER_NAME -- /bin/bash

# Run command and get output
kubectl exec POD_NAME -- ls -la /
kubectl exec POD_NAME -- cat /etc/hostname
kubectl exec POD_NAME -- curl http://localhost:8080

# Run command in multiple pods
kubectl exec -it POD_NAME -c CONTAINER_NAME -- command
```

### Copy Files
```bash
# Copy from pod to local
kubectl cp POD_NAME:/path/to/file local-file

# Copy from local to pod
kubectl cp local-file POD_NAME:/path/to/file

# Specific container
kubectl cp POD_NAME:/path/to/file local-file -c CONTAINER_NAME
```

### Delete Pods
```bash
# Delete single pod
kubectl delete pod POD_NAME
kubectl delete pod POD_NAME -n NAMESPACE

# Delete multiple pods
kubectl delete pod POD1 POD2 POD3
kubectl delete pods --all              # all pods in namespace
kubectl delete pods -A --all            # all pods in cluster

# Force delete (use if normal delete hangs)
kubectl delete pod POD_NAME --grace-period=0 --force
```

---

## 🚀 Deployment Commands

### Create Deployments
```bash
# Using kubectl run (fastest way)
kubectl run nginx --image=nginx:latest
kubectl run app --image=app:1.0 --replicas=3
kubectl run web --image=nginx:1.21 --port=80
kubectl run app --image=app:1.0 --env=ENV_VAR=value

# Generate YAML without applying
kubectl run nginx --image=nginx --dry-run=client -o yaml

# Create deployment from YAML
kubectl create deployment nginx --image=nginx:latest
kubectl create deployment app --image=app:1.0 --replicas=3
kubectl create deployment web --image=nginx:1.21 --dry-run=client -o yaml
```

### View Deployments
```bash
# List deployments
kubectl get deployments
kubectl get deploy
kubectl get deploy -A
kubectl get deploy -o wide
kubectl get deploy --show-labels

# Describe deployment
kubectl describe deployment DEPLOY_NAME
kubectl describe deploy DEPLOY_NAME

# View replica sets
kubectl get replicasets
kubectl get rs
kubectl describe rs REPLICA_SET_NAME
```

### Update Deployments
```bash
# Update image
kubectl set image deployment/DEPLOY_NAME CONTAINER_NAME=image:tag
kubectl set image deployment/app web=nginx:1.21

# Record the change (for rollout history)
kubectl set image deployment/app app=app:v2 --record

# Edit deployment
kubectl edit deployment DEPLOY_NAME
kubectl edit deploy app

# Scale deployment
kubectl scale deployment DEPLOY_NAME --replicas=5
kubectl scale deploy app --replicas=5

# Patch deployment
kubectl patch deployment DEPLOY_NAME -p '{"spec":{"replicas":3}}'
```

### Rollout & Rollback
```bash
# View rollout status
kubectl rollout status deployment/DEPLOY_NAME
kubectl rollout status deploy/app

# View rollout history
kubectl rollout history deployment/DEPLOY_NAME
kubectl rollout history deploy/app
kubectl rollout history deploy/app --revision=2

# Rollback to previous version
kubectl rollout undo deployment/DEPLOY_NAME
kubectl rollout undo deploy/app

# Rollback to specific revision
kubectl rollout undo deployment/DEPLOY_NAME --to-revision=2
kubectl rollout undo deploy/app --to-revision=1

# Pause/Resume rollout
kubectl rollout pause deployment/DEPLOY_NAME
kubectl rollout resume deployment/DEPLOY_NAME
```

### Delete Deployments
```bash
kubectl delete deployment DEPLOY_NAME
kubectl delete deploy app
kubectl delete deploy -A --all
```

---

## 🔧 Service & Networking Commands

### Create Services
```bash
# Expose deployment as service
kubectl expose deployment DEPLOY_NAME --type=ClusterIP --port=80 --target-port=8080
kubectl expose deployment app --type=NodePort --port=80

# Create service from YAML
kubectl apply -f service.yaml

# Generate service YAML
kubectl expose deployment web --type=ClusterIP --port=80 --dry-run=client -o yaml
```

### View Services & Endpoints
```bash
# List services
kubectl get services
kubectl get svc
kubectl get svc -A
kubectl get svc -o wide

# Describe service
kubectl describe service SERVICE_NAME
kubectl describe svc SERVICE_NAME

# View endpoints
kubectl get endpoints
kubectl get ep
kubectl describe endpoints SERVICE_NAME

# View service details
kubectl get svc SERVICE_NAME -o yaml
kubectl get svc SERVICE_NAME -o jsonpath='{.spec.selector}'
```

### Delete Services
```bash
kubectl delete service SERVICE_NAME
kubectl delete svc app
```

### Test Connectivity
```bash
# From pod to service
kubectl exec -it POD_NAME -- curl http://SERVICE_NAME:PORT
kubectl exec -it POD_NAME -- nslookup SERVICE_NAME
kubectl exec -it POD_NAME -- ping SERVICE_IP

# Port forward for local testing
kubectl port-forward POD_NAME 8080:8080          # local:remote
kubectl port-forward svc/SERVICE_NAME 8080:8080
kubectl port-forward deployment/app 8080:8080

# Access service from outside cluster
kubectl port-forward -n default svc/app 8080:80 --address 0.0.0.0
```

---

## 🔐 RBAC (Role-Based Access Control) Commands

### Create Roles
```bash
# Create role in namespace
kubectl create role pod-reader --verb=get,list,watch --resource=pods -n NAMESPACE

# Create role with API groups
kubectl create role pod-reader --verb=get,list --resource=pods --api-group="" -n default

# Create from YAML
kubectl apply -f role.yaml
```

### Create RoleBindings
```bash
# Bind role to user
kubectl create rolebinding jane-pod-reader --role=pod-reader --user=jane -n NAMESPACE

# Bind role to service account
kubectl create rolebinding sa-reader --role=pod-reader --serviceaccount=default:my-sa -n NAMESPACE

# Bind role to group
kubectl create rolebinding group-reader --role=pod-reader --group=developers -n NAMESPACE
```

### ClusterRole & ClusterRoleBinding
```bash
# Create cluster role
kubectl create clusterrole node-reader --verb=get,list,watch --resource=nodes

# Create cluster role binding
kubectl create clusterrolebinding node-reader-binding --clusterrole=node-reader --user=alice

# Service account cluster role binding
kubectl create clusterrolebinding admin-user --clusterrole=cluster-admin --user=admin@example.com
```

### View RBAC
```bash
# View roles
kubectl get roles -n NAMESPACE
kubectl get role ROLE_NAME -o yaml

# View role bindings
kubectl get rolebindings -n NAMESPACE
kubectl get rolebinding BINDING_NAME -o yaml

# View cluster roles
kubectl get clusterroles
kubectl get clusterrole admin -o yaml

# View cluster role bindings
kubectl get clusterrolebindings
kubectl get clusterrolebinding cluster-admin -o yaml
```

### Test RBAC Permissions
```bash
# Check if user can perform action
kubectl auth can-i get pods --as=USER_NAME
kubectl auth can-i get pods --as=USER_NAME -n NAMESPACE

# Check specific resource
kubectl auth can-i delete pods --as=USER_NAME
kubectl auth can-i create deployments --as=USER_NAME

# Check all permissions
kubectl auth can-i '*' '*' --as=USER_NAME
```

### Delete RBAC Objects
```bash
kubectl delete role ROLE_NAME -n NAMESPACE
kubectl delete rolebinding BINDING_NAME -n NAMESPACE
kubectl delete clusterrole CLUSTER_ROLE_NAME
kubectl delete clusterrolebinding BINDING_NAME
```

---

## 📦 ConfigMap & Secret Commands

### ConfigMaps
```bash
# Create from literal
kubectl create configmap app-config --from-literal=DATABASE_HOST=localhost
kubectl create configmap app-config --from-literal=DB_HOST=localhost --from-literal=DB_PORT=5432

# Create from file
kubectl create configmap app-config --from-file=config.properties
kubectl create configmap app-config --from-file=./config/

# Create from YAML
kubectl apply -f configmap.yaml

# View configmaps
kubectl get configmaps
kubectl get cm
kubectl describe configmap CONFIG_NAME
kubectl get cm CONFIG_NAME -o yaml

# Edit configmap
kubectl edit configmap CONFIG_NAME

# Delete configmap
kubectl delete configmap CONFIG_NAME
```

### Secrets
```bash
# Create generic secret
kubectl create secret generic db-secret --from-literal=password=secret123
kubectl create secret generic db-secret --from-literal=username=admin --from-literal=password=pass

# Create from file
kubectl create secret generic certs --from-file=tls.crt --from-file=tls.key

# Create TLS secret
kubectl create secret tls tls-secret --cert=path/to/cert --key=path/to/key

# Create docker registry secret
kubectl create secret docker-registry docker-secret \
  --docker-server=docker.io \
  --docker-username=user \
  --docker-password=pass \
  --docker-email=user@example.com

# View secrets
kubectl get secrets
kubectl get secret
kubectl describe secret SECRET_NAME
kubectl get secret SECRET_NAME -o yaml

# View secret value (base64 decoded)
kubectl get secret SECRET_NAME -o jsonpath='{.data.password}' | base64 -d

# Delete secret
kubectl delete secret SECRET_NAME
```

---

## 💾 Storage Commands

### PersistentVolume (PV)
```bash
# View PVs
kubectl get persistentvolumes
kubectl get pv
kubectl describe pv PV_NAME
kubectl get pv -o yaml

# Create PV (from YAML)
kubectl apply -f pv.yaml

# Delete PV
kubectl delete pv PV_NAME
```

### PersistentVolumeClaim (PVC)
```bash
# View PVCs
kubectl get persistentvolumeclaims
kubectl get pvc
kubectl get pvc -n NAMESPACE
kubectl describe pvc PVC_NAME

# Create PVC (from YAML)
kubectl apply -f pvc.yaml

# Check PVC binding status
kubectl describe pvc PVC_NAME | grep -i "volume"

# Expand PVC
kubectl patch pvc PVC_NAME -p '{"spec":{"resources":{"requests":{"storage":"10Gi"}}}}'

# Delete PVC
kubectl delete pvc PVC_NAME
```

### StorageClass
```bash
# View storage classes
kubectl get storageclass
kubectl get sc
kubectl describe sc SC_NAME
kubectl get sc SC_NAME -o yaml

# Check default storage class
kubectl get sc | grep default

# Create storage class (from YAML)
kubectl apply -f storageclass.yaml

# Mark as default
kubectl patch storageclass SC_NAME -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'

# Delete storage class
kubectl delete sc SC_NAME
```

---

## 🎯 Namespace Commands

```bash
# List namespaces
kubectl get namespaces
kubectl get ns

# Create namespace
kubectl create namespace NAMESPACE_NAME
kubectl create ns production

# View namespace details
kubectl describe namespace NAMESPACE_NAME
kubectl describe ns production

# Set default namespace
kubectl config set-context --current --namespace=NAMESPACE_NAME

# Delete namespace (and all resources in it)
kubectl delete namespace NAMESPACE_NAME

# Get resources in namespace
kubectl get all -n NAMESPACE_NAME
kubectl api-resources --namespaced=true
kubectl api-resources --namespaced=false
```

---

## 🔍 Troubleshooting Commands

### Debugging
```bash
# Full pod information
kubectl describe pod POD_NAME

# Get pod events
kubectl describe pod POD_NAME | grep -A 20 "Events:"

# Check pod logs
kubectl logs POD_NAME
kubectl logs POD_NAME --previous

# Debug pod
kubectl debug POD_NAME -it --image=nicolaka/netshoot

# Run debug pod
kubectl run -it --image=nicolaka/netshoot debug -- sh

# Get pod YAML
kubectl get pod POD_NAME -o yaml

# Check pod readiness/liveness
kubectl get pod POD_NAME -o jsonpath='{.status.conditions}'
```

### Resource Monitoring
```bash
# Node metrics
kubectl top nodes
kubectl top node NODE_NAME

# Pod metrics
kubectl top pods
kubectl top pods -A
kubectl top pods -n NAMESPACE
kubectl top pod POD_NAME -n NAMESPACE

# Describe node for allocatable resources
kubectl describe node NODE_NAME | grep -A 5 "Allocatable"
kubectl describe node NODE_NAME | grep -A 5 "Allocated resources"
```

### Check Cluster Health
```bash
# Component status
kubectl get componentstatuses
kubectl get cs

# Check all resources
kubectl get all -A

# Check events
kubectl get events
kubectl get events -A
kubectl get events -n NAMESPACE --sort-by='.lastTimestamp'

# Check API server
kubectl cluster-info
```

---

## 📝 Apply & Update Commands

```bash
# Apply (create or update)
kubectl apply -f file.yaml
kubectl apply -f directory/
kubectl apply -f - < file.yaml

# Apply with dry-run
kubectl apply -f file.yaml --dry-run=client
kubectl apply -f file.yaml --dry-run=server

# View what will change (diff)
kubectl diff -f file.yaml

# Replace (delete then create)
kubectl replace -f file.yaml
kubectl replace -f file.yaml --force

# Delete resources
kubectl delete -f file.yaml
kubectl delete pod POD_NAME
kubectl delete pods -A --all

# Patch resource
kubectl patch pod POD_NAME -p '{"spec":{"activeDeadlineSeconds":300}}'
kubectl patch deployment DEPLOY_NAME -p '{"spec":{"replicas":5}}'
```

---

## 🔄 Scaling & Resource Management

```bash
# Scale deployment
kubectl scale deployment DEPLOY_NAME --replicas=5
kubectl scale statefulset STATEFULSET_NAME --replicas=3

# Set resource requests/limits
kubectl set resources deployment DEPLOY_NAME --requests=cpu=100m,memory=128Mi --limits=cpu=500m,memory=512Mi
kubectl set resources deployment DEPLOY_NAME --limits=memory=1Gi

# Autoscaling (HPA)
kubectl autoscale deployment DEPLOY_NAME --min=2 --max=10 --cpu-percent=80

# View HPA
kubectl get hpa
kubectl describe hpa HPA_NAME
kubectl delete hpa HPA_NAME
```

---

## 🌐 Network Policy Commands

```bash
# Create network policy (from YAML)
kubectl apply -f networkpolicy.yaml

# View network policies
kubectl get networkpolicies
kubectl get netpol
kubectl describe networkpolicy POLICY_NAME

# View ingress/egress rules
kubectl describe netpol POLICY_NAME

# Delete network policy
kubectl delete networkpolicy POLICY_NAME
```

---

## 📊 Format & Output Commands

```bash
# Different output formats
kubectl get pods -o yaml          # YAML format
kubectl get pods -o json          # JSON format
kubectl get pods -o wide          # Wide format (more columns)
kubectl get pods -o custom-columns=NAME:.metadata.name,IMAGE:.spec.containers[0].image

# JSONPath queries
kubectl get pod POD_NAME -o jsonpath='{.spec.containers[0].image}'
kubectl get pods -o jsonpath='{range .items[*]}{.metadata.name}{"\n"}{end}'

# Select columns
kubectl get pods -o wide
kubectl get nodes -o wide

# Sort output
kubectl get pods --sort-by='.metadata.creationTimestamp'
kubectl get pods --sort-by='.status.phase'
```

---

## 💾 Context & Config Commands

```bash
# View current config
kubectl config view
kubectl config view --minify

# View all contexts
kubectl config get-contexts

# View current context
kubectl config current-context

# Switch context
kubectl config use-context CONTEXT_NAME

# Set context
kubectl config set-context CONTEXT_NAME --cluster=CLUSTER --user=USER --namespace=NAMESPACE

# Create new context
kubectl config set-context prod --cluster=production --user=admin --namespace=production

# Rename context
kubectl config rename-context OLD_NAME NEW_NAME

# Delete context
kubectl config delete-context CONTEXT_NAME

# Merge kubeconfig
kubectl config view --flatten > merged-config.yaml
export KUBECONFIG=~/.kube/config:~/kubeconfig.yaml
kubectl config view
```

---

## 🔍 Important JSONPath & Selectors

```bash
# Select by label
kubectl get pods -l app=web
kubectl get pods -l app=web,tier=backend
kubectl get pods -l "app in (web,api)"
kubectl get pods -l app!=web
kubectl get pods -l app

# Field selectors
kubectl get pods --field-selector=status.phase=Running
kubectl get pods --field-selector=metadata.namespace=default
kubectl get pods --field-selector=metadata.name=mypod

# Format output with custom columns
kubectl get pods -o=custom-columns=NAME:.metadata.name,READY:.status.conditions[?(@.type=="Ready")].status

# JSONPath expressions
{.spec.containers[0].image}      # First container image
{.status.phase}                  # Pod phase
{.metadata.name}                 # Resource name
{range .items[*]}{...}{end}      # Loop through items
```

---

## ⚡ Speed Tips for the Exam

```bash
# Use short flags
-n             # instead of --namespace
-A             # instead of --all-namespaces
-o             # instead of --output
-f             # instead of --filename
-l             # instead of --selector
-w             # instead of --watch

# Combine commands
kubectl get pods | grep -i crash
kubectl get nodes | grep NotReady

# Use watch for quick feedback
kubectl get pods -w
kubectl rollout status deployment/app -w

# Generate YAML quickly
kubectl run app --image=app:1.0 --dry-run=client -o yaml > deployment.yaml
kubectl create service clusterip web --tcp=80:8080 --dry-run=client -o yaml > svc.yaml

# Edit and apply in one go
kubectl edit deployment app  # Save and exit - applies immediately

# Delete multiple resources
kubectl delete pod pod1 pod2 pod3
kubectl delete deployment -l app=web
```

---

## 🎯 Exam Command Checklist

Before the exam, make sure you can quickly execute these:

- [ ] `kubectl get pods`, `kubectl get nodes`, `kubectl get deploy`
- [ ] `kubectl describe pod`, `kubectl describe node`
- [ ] `kubectl logs`, `kubectl logs --previous`
- [ ] `kubectl exec -it POD -- /bin/bash`
- [ ] `kubectl apply -f file.yaml`
- [ ] `kubectl set image deployment/app app=image:tag`
- [ ] `kubectl scale deployment/app --replicas=5`
- [ ] `kubectl rollout status`, `kubectl rollout history`, `kubectl rollout undo`
- [ ] `kubectl create role`, `kubectl create rolebinding`
- [ ] `kubectl auth can-i get pods --as=user`
- [ ] `kubectl create configmap`, `kubectl create secret`
- [ ] `kubectl get pvc`, `kubectl get pv`, `kubectl get sc`
- [ ] `kubectl port-forward svc/app 8080:80`
- [ ] `kubectl debug pod POD_NAME -it --image=nicolaka/netshoot`
- [ ] `kubectl patch resource ...`

---

**Pro Tip:** Copy these commands into a text file and practice typing them repeatedly until muscle memory takes over. During the exam, speed comes from muscle memory, not thinking.

**Last Tip:** Combine commands efficiently:
```bash
# Instead of multiple separate commands:
kubectl get deployment app -o yaml | kubectl apply -f -
kubectl create deployment app --image=app:1.0 --dry-run=client -o yaml | kubectl apply -f -
```

Good luck! 🚀
