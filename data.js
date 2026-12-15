// Kubernetes Exam Preparation Data
export const examData = {
  domains: [
    {
      id: "cluster-architecture",
      name: "Cluster Architecture, Installation & Configuration",
      weight: 25,
      description: "Master Kubernetes cluster setup, management, and security",
      icon: "🏗️",
      topics: [
        {
          id: "rbac",
          name: "Manage Role Based Access Control (RBAC)",
          description: "Role-Based Access Control implementation and management",
          content: `
            <h3>RBAC Overview</h3>
            <p><strong>RBAC</strong> is a method of regulating access to computer or network resources based on the roles of individual users within an enterprise.</p>
            
            <h3>Core RBAC Objects</h3>
            <ul>
              <li><strong>Role:</strong> Defines permissions within a single namespace</li>
              <li><strong>ClusterRole:</strong> Cluster-wide permissions (non-namespaced)</li>
              <li><strong>RoleBinding:</strong> Grants role permissions to users/groups/service accounts in a namespace</li>
              <li><strong>ClusterRoleBinding:</strong> Grants cluster role permissions cluster-wide</li>
            </ul>

            <h3>Role Example</h3>
            <pre><code>apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
  namespace: default
rules:
- apiGroups: [""]
  resources: ["pods"]
  verbs: ["get", "watch", "list"]</code></pre>

            <h3>RoleBinding Example</h3>
            <pre><code>apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: read-pods
  namespace: default
subjects:
- kind: User
  name: jane
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io</code></pre>

            <h3>Key Commands</h3>
            <pre><code>kubectl create role pod-reader --verb=get --verb=list --resource=pods
kubectl create rolebinding read-pods --clusterrole=pod-reader --user=jane
kubectl get roles,rolebindings -n default
kubectl auth can-i get pods --as=jane</code></pre>
          `
        },
        {
          id: "cluster-installation",
          name: "Prepare and Create Kubernetes Clusters",
          description: "Infrastructure preparation and cluster creation with kubeadm",
          content: `
            <h3>Prerequisites for Cluster Setup</h3>
            <ul>
              <li><strong>Hardware:</strong> At least 2GB RAM, 2 CPUs per machine</li>
              <li><strong>Networking:</strong> Full network connectivity between nodes</li>
              <li><strong>Unique:</strong> Hostname, MAC address, product_uuid on each node</li>
              <li><strong>Network Ports:</strong> Required control plane and worker ports open</li>
              <li><strong>Container Runtime:</strong> Docker, containerd, CRI-O, etc.</li>
              <li><strong>kubeadm, kubelet, kubectl:</strong> Installed on all nodes</li>
            </ul>

            <h3>kubeadm Cluster Creation Workflow</h3>
            <ol>
              <li><strong>Prepare Infrastructure:</strong> Set up machines with container runtime</li>
              <li><strong>Initialize Control Plane:</strong> kubeadm init</li>
              <li><strong>Install CNI Plugin:</strong> Deploy network add-on (Flannel, Weave, Calico)</li>
              <li><strong>Add Worker Nodes:</strong> kubeadm join</li>
            </ol>

            <h3>Control Plane Initialization</h3>
            <pre><code>kubeadm init --pod-network-cidr=10.244.0.0/16 --kubernetes-version=1.27.0

# Configure kubectl for current user
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config</code></pre>

            <h3>Add Worker Nodes</h3>
            <pre><code># On control plane - get join command
kubeadm token create --print-join-command

# On worker node - join cluster
kubeadm join 192.168.1.10:6443 --token xyz123 --discovery-token-ca-cert-hash sha256:abc...</code></pre>

            <h3>Key Commands</h3>
            <pre><code>kubeadm init
kubeadm join
kubeadm token create
kubeadm token list
kubeadm upgrade plan
kubeadm upgrade apply
kubeadm reset</code></pre>
          `
        },
        {
          id: "ha-control-plane",
          name: "Implement and Configure High Availability Control Plane",
          description: "Design and implement highly-available Kubernetes control planes",
          content: `
            <h3>High Availability Architecture</h3>
            <p>HA ensures continuous cluster operation even if one or more control plane nodes fail.</p>

            <h3>HA Components</h3>
            <ul>
              <li><strong>Multiple Control Plane Nodes:</strong> Typically 3 or 5 for quorum (odd number)</li>
              <li><strong>Load Balancer:</strong> Distributes API server traffic</li>
              <li><strong>etcd Cluster:</strong> Distributed key-value store with replication</li>
              <li><strong>Network:</strong> Low-latency, high-bandwidth connection between control planes</li>
            </ul>

            <h3>HA Setup Options</h3>
            <ul>
              <li><strong>Stacked etcd:</strong> etcd runs on control plane nodes (simpler, requires 3+ nodes)</li>
              <li><strong>External etcd:</strong> etcd on separate machines (more flexible, complex)</li>
            </ul>

            <h3>HA with Stacked etcd</h3>
            <pre><code># Initialize first control plane
kubeadm init --control-plane-endpoint=192.168.1.100:6443 \\
  --pod-network-cidr=10.244.0.0/16

# Get certificate key for additional control planes
kubeadm init phase upload-certs --upload-certs

# Join additional control plane
kubeadm join 192.168.1.100:6443 --token abc123 \\
  --discovery-token-ca-cert-hash sha256:xyz... \\
  --control-plane --certificate-key def456</code></pre>

            <h3>Key Considerations</h3>
            <ul>
              <li>Odd number of control planes (3, 5, 7)</li>
              <li>etcd quorum: (n+1)/2 nodes must be healthy</li>
              <li>Low-latency networking between control planes</li>
              <li>Load balancer health checks for API server</li>
              <li>Certificate management across control planes</li>
            </ul>
          `
        },
        {
          id: "extensions",
          name: "Understand Extension Interfaces (CNI, CSI, CRI)",
          description: "Container Network Interface, Container Storage Interface, Container Runtime Interface",
          content: `
            <h3>Extension Interfaces Overview</h3>
            <p>Kubernetes uses pluggable interfaces to support multiple vendors and implementations.</p>

            <h3>CNI - Container Network Interface</h3>
            <ul>
              <li><strong>Purpose:</strong> Manage pod networking and IP allocation</li>
              <li><strong>Implementations:</strong> Flannel, Weave, Calico, Cilium, AWS VPC CNI</li>
              <li><strong>Deployment:</strong> Installed as DaemonSet or static pods</li>
              <li><strong>Config Location:</strong> /etc/cni/net.d/</li>
            </ul>

            <h3>CSI - Container Storage Interface</h3>
            <ul>
              <li><strong>Purpose:</strong> Manage persistent storage from external systems</li>
              <li><strong>Implementations:</strong> AWS EBS, GCP PD, Azure Disk, NFS, etc.</li>
              <li><strong>Components:</strong> Controller plugin, Node plugin</li>
              <li><strong>Use:</strong> Enable dynamic provisioning via StorageClass</li>
            </ul>

            <h3>CRI - Container Runtime Interface</h3>
            <ul>
              <li><strong>Purpose:</strong> Abstract container runtime from kubelet</li>
              <li><strong>Runtimes:</strong> containerd, CRI-O, Docker (via dockershim deprecated)</li>
              <li><strong>Protocol:</strong> gRPC-based communication</li>
              <li><strong>Operations:</strong> Create, delete, start, stop containers</li>
            </ul>

            <h3>Pod Network Plugin Installation Example</h3>
            <pre><code># Flannel
kubectl apply -f https://raw.githubusercontent.com/coreos/flannel/master/Documentation/kube-flannel.yml

# Calico
kubectl apply -f https://raw.githubusercontent.com/projectcalico/calico/release-v3.26/manifests/tigera-operator.yaml</code></pre>
          `
        },
        {
          id: "crds-operators",
          name: "Understand and Configure CRDs and Operators",
          description: "Custom Resource Definitions and Kubernetes Operators",
          content: `
            <h3>Custom Resource Definitions (CRDs)</h3>
            <p>CRDs allow you to extend Kubernetes API with custom resources.</p>

            <h3>CRD Basics</h3>
            <ul>
              <li><strong>Purpose:</strong> Define custom resources specific to your application</li>
              <li><strong>Stored:</strong> In etcd like built-in resources</li>
              <li><strong>API:</strong> Full CRUD operations via kubectl</li>
              <li><strong>Validation:</strong> Schema validation at API level</li>
            </ul>

            <h3>CRD Example - Database Resource</h3>
            <pre><code>apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: databases.example.com
spec:
  names:
    kind: Database
    plural: databases
  scope: Namespaced
  group: example.com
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
              version:
                type: string</code></pre>

            <h3>Kubernetes Operators</h3>
            <ul>
              <li><strong>Pattern:</strong> Packages applications with operational knowledge</li>
              <li><strong>Controller:</strong> Implements logic via custom controller</li>
              <li><strong>CRDs:</strong> Uses CRDs to represent application state</li>
              <li><strong>Examples:</strong> Prometheus Operator, etcd Operator, MySQL Operator</li>
            </ul>

            <h3>Operator Lifecycle Stages</h3>
            <ul>
              <li><strong>Install:</strong> Deploy operator and CRDs</li>
              <li><strong>Create Instance:</strong> Create custom resource for application</li>
              <li><strong>Monitor:</strong> Operator watches and reconciles state</li>
              <li><strong>Update:</strong> Upgrade application via custom resource</li>
            </ul>
          `
        }
      ]
    },
    {
      id: "services-networking",
      name: "Services & Networking",
      weight: 20,
      description: "Network connectivity, service discovery, and traffic management",
      icon: "🌐",
      topics: [
        {
          id: "pod-connectivity",
          name: "Understand Connectivity Between Pods",
          description: "Pod-to-pod communication and networking model",
          content: `
            <h3>Kubernetes Networking Model</h3>
            <ul>
              <li>All pods can communicate with all other pods without NAT</li>
              <li>All nodes can communicate with all pods without NAT</li>
              <li>Pod sees itself with the same IP as others see it</li>
            </ul>

            <h3>Pod IP Addresses</h3>
            <ul>
              <li><strong>Ephemeral:</strong> Pod gets new IP each time it's created</li>
              <li><strong>Cluster-scoped:</strong> IP unique across cluster</li>
              <li><strong>CNI Assigned:</strong> Network plugin assigns from configured range</li>
            </ul>

            <h3>Pod-to-Pod Communication</h3>
            <ul>
              <li><strong>Same Node:</strong> Direct IP-to-IP via veth pair</li>
              <li><strong>Different Nodes:</strong> Via CNI plugin (overlay network or routing)</li>
              <li><strong>Service Discovery:</strong> DNS or environment variables</li>
            </ul>

            <h3>Testing Pod Connectivity</h3>
            <pre><code># Exec into pod and test connectivity
kubectl exec -it POD_NAME -- sh

# Test DNS resolution
nslookup SERVICE_NAME
dig SERVICE_NAME.NAMESPACE.svc.cluster.local

# Test network connectivity
ping POD_IP
curl http://SERVICE_IP:PORT</code></pre>
          `
        },
        {
          id: "services",
          name: "Use Service Types and Endpoints",
          description: "ClusterIP, NodePort, LoadBalancer, ExternalName services",
          content: `
            <h3>Service Types</h3>
            <ul>
              <li><strong>ClusterIP:</strong> Exposes internally (default), stable IP within cluster</li>
              <li><strong>NodePort:</strong> Exposes on node IP at static port (30000-32767)</li>
              <li><strong>LoadBalancer:</strong> Exposes via external load balancer (cloud providers)</li>
              <li><strong>ExternalName:</strong> Maps to external DNS name via CNAME</li>
            </ul>

            <h3>ClusterIP Service (Default)</h3>
            <pre><code>apiVersion: v1
kind: Service
metadata:
  name: web-service
  namespace: default
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
  - port: 80
    targetPort: 8080
    protocol: TCP</code></pre>

            <h3>NodePort Service</h3>
            <pre><code>apiVersion: v1
kind: Service
metadata:
  name: web-nodeport
spec:
  type: NodePort
  selector:
    app: web
  ports:
  - port: 80
    targetPort: 8080
    nodePort: 30080  # Optional, auto-assigned if omitted</code></pre>

            <h3>LoadBalancer Service</h3>
            <pre><code>apiVersion: v1
kind: Service
metadata:
  name: web-lb
spec:
  type: LoadBalancer
  selector:
    app: web
  ports:
  - port: 80
    targetPort: 8080</code></pre>

            <h3>Endpoints</h3>
            <ul>
              <li><strong>Auto-Created:</strong> Service automatically creates Endpoints object</li>
              <li><strong>Tracks Pods:</strong> Lists IPs of selected pods</li>
              <li><strong>Manual Endpoints:</strong> Can create without selector for external services</li>
            </ul>

            <h3>Key Commands</h3>
            <pre><code>kubectl get services
kubectl get svc
kubectl describe svc SERVICE_NAME
kubectl get endpoints
kubectl get ep</code></pre>
          `
        },
        {
          id: "network-policies",
          name: "Define and Enforce Network Policies",
          description: "Control ingress and egress traffic between pods",
          content: `
            <h3>Network Policy Overview</h3>
            <ul>
              <li><strong>Default:</strong> All pods accept traffic from all pods (open by default)</li>
              <li><strong>Purpose:</strong> Restrict traffic between pods and namespaces</li>
              <li><strong>Requirement:</strong> CNI plugin must support NetworkPolicy (Calico, Weave, etc.)</li>
              <li><strong>Selector-based:</strong> Uses labels to select pods</li>
            </ul>

            <h3>Policy Types</h3>
            <ul>
              <li><strong>Ingress:</strong> Controls inbound traffic to pods</li>
              <li><strong>Egress:</strong> Controls outbound traffic from pods</li>
            </ul>

            <h3>Deny All Pods in Namespace</h3>
            <pre><code>apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
  namespace: production
spec:
  podSelector: {}
  policyTypes:
  - Ingress</code></pre>

            <h3>Allow Specific Traffic</h3>
            <pre><code>apiVersion: networking.k8s.io/v1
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
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 8080</code></pre>

            <h3>Egress Policy Example</h3>
            <pre><code>apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-external
spec:
  podSelector:
    matchLabels:
      tier: restricted
  policyTypes:
  - Egress
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: kube-system
    ports:
    - protocol: TCP
      port: 53</code></pre>
          `
        },
        {
          id: "ingress",
          name: "Use Ingress Controllers and Resources",
          description: "Manage HTTP/HTTPS access and routing",
          content: `
            <h3>Ingress Overview</h3>
            <ul>
              <li><strong>Purpose:</strong> Manage external HTTP/HTTPS access to services</li>
              <li><strong>Resources:</strong> Ingress object defines routing rules</li>
              <li><strong>Controller:</strong> Implements the routing (nginx, HAProxy, cloud provider)</li>
              <li><strong>Use Cases:</strong> Path-based routing, host-based routing, TLS termination</li>
            </ul>

            <h3>Ingress Resource Example</h3>
            <pre><code>apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  rules:
  - host: app.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: api-service
            port:
              number: 8080
      - path: /web
        pathType: Prefix
        backend:
          service:
            name: web-service
            port:
              number: 80</code></pre>

            <h3>Ingress with TLS</h3>
            <pre><code>apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: secure-ingress
spec:
  tls:
  - hosts:
    - app.example.com
    secretName: app-tls-cert
  rules:
  - host: app.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web-service
            port:
              number: 80</code></pre>

            <h3>Path Types</h3>
            <ul>
              <li><strong>Exact:</strong> Exact string match</li>
              <li><strong>Prefix:</strong> Path prefix match</li>
              <li><strong>ImplementationSpecific:</strong> Depends on controller</li>
            </ul>

            <h3>Key Commands</h3>
            <pre><code>kubectl get ingress
kubectl describe ingress INGRESS_NAME
kubectl edit ingress INGRESS_NAME</code></pre>
          `
        },
        {
          id: "coredns",
          name: "Understand and Use CoreDNS",
          description: "Service discovery via DNS in Kubernetes",
          content: `
            <h3>CoreDNS Overview</h3>
            <ul>
              <li><strong>Purpose:</strong> Provides DNS-based service discovery</li>
              <li><strong>Default:</strong> Installed as ClusterIP service in kube-system</li>
              <li><strong>Pod DNS:</strong> Every pod gets /etc/resolv.conf pointing to CoreDNS</li>
              <li><strong>Pluggable:</strong> Plugin architecture for custom DNS features</li>
            </ul>

            <h3>DNS Name Resolution</h3>
            <ul>
              <li><strong>Pod:</strong> POD_IP.POD_NAMESPACE.pod.cluster.local</li>
              <li><strong>Service (same NS):</strong> SERVICE_NAME</li>
              <li><strong>Service (different NS):</strong> SERVICE_NAME.NAMESPACE.svc.cluster.local</li>
              <li><strong>Full FQDN:</strong> SERVICE_NAME.NAMESPACE.svc.cluster.local</li>
            </ul>

            <h3>Testing DNS Resolution</h3>
            <pre><code># Access service by name (same namespace)
curl http://web-service:80

# Access service with namespace
curl http://web-service.production.svc.cluster.local

# Check DNS from pod
kubectl run -it --image=nicolaka/netshoot debug -- sh
nslookup kubernetes.default
dig web-service.production.svc.cluster.local</code></pre>

            <h3>CoreDNS Configuration</h3>
            <ul>
              <li><strong>ConfigMap:</strong> coredns in kube-system namespace</li>
              <li><strong>Corefile:</strong> Main configuration file</li>
              <li><strong>Plugins:</strong> Enable/disable features (cache, errors, log)</li>
            </ul>

            <h3>View CoreDNS Logs</h3>
            <pre><code>kubectl logs -n kube-system -l k8s-app=kube-dns
kubectl logs -n kube-system -l k8s-app=coredns</code></pre>
          `
        }
      ]
    },
    {
      id: "workloads-scheduling",
      name: "Workloads & Scheduling",
      weight: 15,
      description: "Deployment strategies, configuration, and pod scheduling",
      icon: "⚙️",
      topics: [
        {
          id: "deployments",
          name: "Understand Deployments and Rolling Updates/Rollbacks",
          description: "Managing application deployments and updates",
          content: `
            <h3>Deployment Overview</h3>
            <ul>
              <li><strong>Purpose:</strong> Manage ReplicaSets and provide declarative updates</li>
              <li><strong>Abstraction:</strong> Higher level than ReplicaSets and Pods</li>
              <li><strong>Features:</strong> Rolling updates, rollbacks, scaling, history</li>
              <li><strong>Selector:</strong> Uses labels to identify and manage pods</li>
            </ul>

            <h3>Deployment Strategies</h3>
            <ul>
              <li><strong>Rolling Update (default):</strong> Gradually replace pods</li>
              <li><strong>Recreate:</strong> Delete all pods, then create new ones</li>
            </ul>

            <h3>Rolling Update Configuration</h3>
            <pre><code>apiVersion: apps/v1
kind: Deployment
metadata:
  name: app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: app
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1          # Max pods above desired replicas
      maxUnavailable: 1    # Max pods below desired replicas
  template:
    metadata:
      labels:
        app: app
    spec:
      containers:
      - name: app
        image: app:v1</code></pre>

            <h3>Deployment Update Example</h3>
            <pre><code># Update image
kubectl set image deployment/app app=app:v2

# View rollout status
kubectl rollout status deployment/app

# View rollout history
kubectl rollout history deployment/app

# Rollback to previous version
kubectl rollout undo deployment/app

# Rollback to specific revision
kubectl rollout undo deployment/app --to-revision=2

# View revision details
kubectl rollout history deployment/app --revision=2</code></pre>

            <h3>Recreate Strategy</h3>
            <pre><code>apiVersion: apps/v1
kind: Deployment
metadata:
  name: db
spec:
  strategy:
    type: Recreate
  replicas: 1
  selector:
    matchLabels:
      app: database
  template:
    metadata:
      labels:
        app: database
    spec:
      containers:
      - name: db
        image: mysql:8.0</code></pre>
          `
        },
        {
          id: "configmaps-secrets",
          name: "Use ConfigMaps and Secrets",
          description: "Application configuration and sensitive data management",
          content: `
            <h3>ConfigMaps vs Secrets</h3>
            <ul>
              <li><strong>ConfigMap:</strong> Non-sensitive configuration data (key-value pairs)</li>
              <li><strong>Secret:</strong> Sensitive data with base64 encoding</li>
              <li><strong>Size Limit:</strong> Both limited to 1MB per object</li>
            </ul>

            <h3>Creating ConfigMaps</h3>
            <pre><code># From literal values
kubectl create configmap app-config --from-literal=DATABASE_HOST=localhost --from-literal=DEBUG=false

# From file
kubectl create configmap app-config --from-file=config.properties

# From directory
kubectl create configmap app-config --from-file=./config/

# Using YAML
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  DATABASE_HOST: localhost
  DATABASE_PORT: "5432"
  config.properties: |
    app.name=MyApp
    app.version=1.0</code></pre>

            <h3>Using ConfigMaps in Pods</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app-pod
spec:
  containers:
  - name: app
    image: app:1.0
    # Method 1: Env vars from ConfigMap
    env:
    - name: DB_HOST
      valueFrom:
        configMapKeyRef:
          name: app-config
          key: DATABASE_HOST
    # Method 2: Mount as volume
    volumeMounts:
    - name: config
      mountPath: /etc/config
  volumes:
  - name: config
    configMap:
      name: app-config</code></pre>

            <h3>Secret Types</h3>
            <ul>
              <li><strong>Opaque:</strong> Default type, arbitrary data</li>
              <li><strong>kubernetes.io/service-account-token:</strong> Service account token</li>
              <li><strong>kubernetes.io/dockercfg:</strong> Docker config</li>
              <li><strong>kubernetes.io/basic-auth:</strong> Basic authentication</li>
              <li><strong>kubernetes.io/tls:</strong> TLS certificate and key</li>
            </ul>

            <h3>Creating Secrets</h3>
            <pre><code># Generic secret from literals
kubectl create secret generic db-secret --from-literal=password=secret123

# TLS secret from cert files
kubectl create secret tls tls-secret --cert=path/to/cert --key=path/to/key

# Docker config secret
kubectl create secret docker-registry docker-secret --docker-server=docker.io --docker-username=user --docker-password=pass

# YAML definition
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
data:
  username: YWRtaW4=     # base64 encoded
  password: c2VjcmV0MTIz</code></pre>

            <h3>Using Secrets in Pods</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app-pod
spec:
  containers:
  - name: app
    image: app:1.0
    env:
    - name: DB_PASSWORD
      valueFrom:
        secretKeyRef:
          name: db-secret
          key: password
    volumeMounts:
    - name: secret
      mountPath: /etc/secrets
  volumes:
  - name: secret
    secret:
      secretName: db-secret</code></pre>

            <h3>Key Commands</h3>
            <pre><code>kubectl get configmaps
kubectl get secrets
kubectl describe configmap CONFIG_NAME
kubectl edit configmap CONFIG_NAME
kubectl delete configmap CONFIG_NAME</code></pre>
          `
        },
        {
          id: "autoscaling",
          name: "Configure Workload Autoscaling",
          description: "Horizontal and Vertical Pod Autoscaling",
          content: `
            <h3>Autoscaling Overview</h3>
            <ul>
              <li><strong>HPA:</strong> Horizontal Pod Autoscaler - scale number of pods</li>
              <li><strong>VPA:</strong> Vertical Pod Autoscaler - adjust resource requests</li>
              <li><strong>Metrics Server:</strong> Required for metrics collection</li>
            </ul>

            <h3>HPA - Horizontal Pod Autoscaler</h3>
            <ul>
              <li><strong>Purpose:</strong> Automatically scale pod replicas based on metrics</li>
              <li><strong>Metrics:</strong> CPU utilization, memory, custom metrics</li>
              <li><strong>Target:</strong> Can target Deployment, ReplicaSet, StatefulSet</li>
            </ul>

            <h3>HPA Configuration</h3>
            <pre><code>apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: app-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: app
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80</code></pre>

            <h3>HPA v1 (Basic CPU-based)</h3>
            <pre><code>apiVersion: autoscaling/v1
kind: HorizontalPodAutoscaler
metadata:
  name: app-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: app
  minReplicas: 1
  maxReplicas: 5
  targetCPUUtilizationPercentage: 80</code></pre>

            <h3>Pod Resource Requests (Required for HPA)</h3>
            <pre><code>apiVersion: apps/v1
kind: Deployment
metadata:
  name: app
spec:
  replicas: 1
  selector:
    matchLabels:
      app: app
  template:
    metadata:
      labels:
        app: app
    spec:
      containers:
      - name: app
        image: app:1.0
        resources:
          requests:
            cpu: 250m          # Required for HPA
            memory: 256Mi
          limits:
            cpu: 500m
            memory: 512Mi</code></pre>

            <h3>Pod Admission and Scheduling</h3>
            <ul>
              <li><strong>Requests:</strong> Minimum resources needed</li>
              <li><strong>Limits:</strong> Maximum resources allowed</li>
              <li><strong>QoS Classes:</strong> Guaranteed, Burstable, BestEffort</li>
            </ul>

            <h3>Node Affinity</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app-pod
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
        - matchExpressions:
          - key: kubernetes.io/hostname
            operator: In
            values:
            - worker-1
            - worker-2
  containers:
  - name: app
    image: app:1.0</code></pre>

            <h3>Pod Affinity</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app-pod
spec:
  affinity:
    podAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
      - labelSelector:
          matchExpressions:
          - key: app
            operator: In
            values:
            - web
        topologyKey: kubernetes.io/hostname
  containers:
  - name: app
    image: app:1.0</code></pre>

            <h3>Key Commands</h3>
            <pre><code>kubectl get hpa
kubectl describe hpa HPA_NAME
kubectl autoscale deployment app --min=2 --max=10 --cpu-percent=80</code></pre>
          `
        }
      ]
    },
    {
      id: "storage",
      name: "Storage",
      weight: 10,
      description: "Volume management and persistent storage",
      icon: "💾",
      topics: [
        {
          id: "volumes",
          name: "Understand Volume Types and Access Modes",
          description: "Different volume types and their access modes",
          content: `
            <h3>Volume Types</h3>
            <ul>
              <li><strong>emptyDir:</strong> Empty directory, deleted when pod terminates</li>
              <li><strong>hostPath:</strong> File/directory on node's filesystem</li>
              <li><strong>configMap:</strong> Provide config data</li>
              <li><strong>secret:</strong> Provide sensitive data</li>
              <li><strong>nfs:</strong> NFS mount</li>
              <li><strong>persistentVolumeClaim:</strong> Request for persistent storage</li>
            </ul>

            <h3>emptyDir Example</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app-with-storage
spec:
  containers:
  - name: app
    image: app:1.0
    volumeMounts:
    - name: scratch
      mountPath: /data
  volumes:
  - name: scratch
    emptyDir: {}</code></pre>

            <h3>hostPath Example</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: logging-pod
spec:
  containers:
  - name: logger
    image: logger:1.0
    volumeMounts:
    - name: logs
      mountPath: /var/log
  volumes:
  - name: logs
    hostPath:
      path: /var/log
      type: Directory</code></pre>

            <h3>Access Modes</h3>
            <ul>
              <li><strong>ReadWriteOnce (RWO):</strong> Single node read-write</li>
              <li><strong>ReadOnlyMany (ROX):</strong> Multiple nodes read-only</li>
              <li><strong>ReadWriteMany (RWX):</strong> Multiple nodes read-write</li>
              <li><strong>ReadWriteOncePod (RWOP):</strong> Single pod read-write (K8s 1.22+)</li>
            </ul>

            <h3>Access Mode Support</h3>
            <table style="width:100%; border-collapse:collapse;">
              <tr style="border-bottom:1px solid #ddd;">
                <th style="text-align:left; padding:8px;">Volume Type</th>
                <th style="text-align:left; padding:8px;">RWO</th>
                <th style="text-align:left; padding:8px;">ROX</th>
                <th style="text-align:left; padding:8px;">RWX</th>
              </tr>
              <tr style="border-bottom:1px solid #ddd;">
                <td style="padding:8px;">emptyDir</td>
                <td style="padding:8px;">✓</td>
                <td style="padding:8px;">-</td>
                <td style="padding:8px;">-</td>
              </tr>
              <tr style="border-bottom:1px solid #ddd;">
                <td style="padding:8px;">hostPath</td>
                <td style="padding:8px;">✓</td>
                <td style="padding:8px;">-</td>
                <td style="padding:8px;">-</td>
              </tr>
              <tr style="border-bottom:1px solid #ddd;">
                <td style="padding:8px;">NFS</td>
                <td style="padding:8px;">✓</td>
                <td style="padding:8px;">✓</td>
                <td style="padding:8px;">✓</td>
              </tr>
              <tr style="border-bottom:1px solid #ddd;">
                <td style="padding:8px;">AWS EBS</td>
                <td style="padding:8px;">✓</td>
                <td style="padding:8px;">-</td>
                <td style="padding:8px;">-</td>
              </tr>
            </table>
          `
        },
        {
          id: "pv-pvc",
          name: "Manage Persistent Volumes and Claims",
          description: "PV and PVC lifecycle and management",
          content: `
            <h3>PV and PVC Overview</h3>
            <ul>
              <li><strong>PV:</strong> Cluster resource for storage provisioning</li>
              <li><strong>PVC:</strong> User's request for storage</li>
              <li><strong>Binding:</strong> PVC bound to PV when specifications match</li>
            </ul>

            <h3>PV Lifecycle</h3>
            <ul>
              <li><strong>Provisioning:</strong> Static or dynamic creation</li>
              <li><strong>Binding:</strong> PVC bound to matching PV</li>
              <li><strong>Using:</strong> Pod uses the PVC</li>
              <li><strong>Releasing:</strong> PVC deleted, PV in Released state</li>
              <li><strong>Reclaiming:</strong> Delete, Retain, or Recycle based on policy</li>
            </ul>

            <h3>Creating a PersistentVolume</h3>
            <pre><code>apiVersion: v1
kind: PersistentVolume
metadata:
  name: data-pv
spec:
  capacity:
    storage: 10Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  nfs:
    server: nfs-server.example.com
    path: "/exports/data"</code></pre>

            <h3>Creating a PersistentVolumeClaim</h3>
            <pre><code>apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data-pvc
  namespace: default
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi</code></pre>

            <h3>Using PVC in Pod</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app-pod
spec:
  containers:
  - name: app
    image: app:1.0
    volumeMounts:
    - name: data
      mountPath: /data
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data-pvc</code></pre>

            <h3>Reclaim Policies</h3>
            <ul>
              <li><strong>Retain:</strong> PV retained after PVC deletion (manual cleanup)</li>
              <li><strong>Delete:</strong> PV deleted when PVC deleted (default for dynamic)</li>
              <li><strong>Recycle:</strong> PV content scrubbed, made available again (deprecated)</li>
            </ul>

            <h3>Key Commands</h3>
            <pre><code>kubectl get pv
kubectl get pvc
kubectl describe pv PV_NAME
kubectl describe pvc PVC_NAME
kubectl delete pv PV_NAME
kubectl delete pvc PVC_NAME</code></pre>
          `
        },
        {
          id: "storage-classes",
          name: "Configure Storage Classes",
          description: "Dynamic provisioning and storage class management",
          content: `
            <h3>Storage Class Overview</h3>
            <ul>
              <li><strong>Purpose:</strong> Enable dynamic provisioning of PVs</li>
              <li><strong>Provisioner:</strong> Backend storage system (AWS, GCP, NFS, etc.)</li>
              <li><strong>Parameters:</strong> Configuration options for provisioner</li>
              <li><strong>Reclaim Policy:</strong> Delete or Retain (default from SC)</li>
            </ul>

            <h3>Storage Class Example - AWS EBS</h3>
            <pre><code>apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
provisioner: kubernetes.io/aws-ebs
parameters:
  type: gp2
  iops: "1000"
  fstype: ext4
allowVolumeExpansion: true
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer</code></pre>

            <h3>Storage Class Example - NFS</h3>
            <pre><code>apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: nfs-storage
provisioner: nfs-provisioner
parameters:
  nfsServer: nfs.example.com
  nfsPath: "/exports"
reclaimPolicy: Retain</code></pre>

            <h3>PVC with Storage Class</h3>
            <pre><code>apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: db-pvc
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: fast
  resources:
    requests:
      storage: 20Gi</code></pre>

            <h3>Key Features</h3>
            <ul>
              <li><strong>Dynamic Provisioning:</strong> PV created automatically on PVC creation</li>
              <li><strong>Allow Volume Expansion:</strong> Increase PVC size without recreating</li>
              <li><strong>Volume Binding Mode:</strong> WaitForFirstConsumer or Immediate</li>
              <li><strong>Default Storage Class:</strong> Used if SC not specified</li>
            </ul>

            <h3>Expand PVC</h3>
            <pre><code># Edit PVC and increase storage request
kubectl edit pvc db-pvc

# Check expansion progress
kubectl describe pvc db-pvc</code></pre>

            <h3>Key Commands</h3>
            <pre><code>kubectl get storageclass
kubectl get sc
kubectl describe sc SC_NAME
kubectl get pvc</code></pre>
          `
        }
      ]
    },
    {
      id: "troubleshooting",
      name: "Troubleshooting",
      weight: 30,
      description: "Cluster diagnostics and problem resolution",
      icon: "🔧",
      topics: [
        {
          id: "cluster-troubleshooting",
          name: "Troubleshoot Clusters and Nodes",
          description: "Cluster-level diagnostics and node troubleshooting",
          content: `
            <h3>Cluster Troubleshooting Overview</h3>
            <ul>
              <li>Check control plane components</li>
              <li>Check node status</li>
              <li>Check etcd health</li>
              <li>Review logs from components</li>
            </ul>

            <h3>Check Node Status</h3>
            <pre><code>kubectl get nodes
kubectl describe node NODE_NAME

# Check node conditions
kubectl get nodes -o wide
kubectl top nodes</code></pre>

            <h3>Node Conditions</h3>
            <ul>
              <li><strong>Ready:</strong> Node is healthy and can accept pods</li>
              <li><strong>DiskPressure:</strong> Low disk space</li>
              <li><strong>MemoryPressure:</strong> Low memory</li>
              <li><strong>PIDPressure:</strong> Too many processes</li>
              <li><strong>NetworkUnavailable:</strong> Network not configured</li>
            </ul>

            <h3>Fix NotReady Node</h3>
            <pre><code># SSH to node and check status
# Check container runtime
systemctl status docker
systemctl status containerd

# Check kubelet service
systemctl status kubelet
journalctl -u kubelet -n 50

# Restart kubelet
systemctl restart kubelet</code></pre>

            <h3>Check Control Plane Components</h3>
            <pre><code># List system pods
kubectl get pods -n kube-system

# Check component status
kubectl get componentstatuses

# Check etcd
kubectl get pods -n kube-system | grep etcd

# View API server logs
kubectl logs -n kube-system -l component=kube-apiserver</code></pre>

            <h3>Common Node Issues</h3>
            <ul>
              <li><strong>Not Ready:</strong> Check kubelet service, container runtime, disk/memory</li>
              <li><strong>Not Registered:</strong> Check kubeadm join command, tokens</li>
              <li><strong>Cordoned:</strong> kubectl uncordon NODE_NAME</li>
            </ul>

            <h3>Drain and Upgrade Node</h3>
            <pre><code># Cordon node (no new pods scheduled)
kubectl cordon NODE_NAME

# Drain node (evict all pods)
kubectl drain NODE_NAME --ignore-daemonsets --delete-emptydir-data

# Upgrade node (OS updates, kubelet, etc.)
# After upgrade...

# Uncordon node
kubectl uncordon NODE_NAME</code></pre>
          `
        },
        {
          id: "component-troubleshooting",
          name: "Troubleshoot Cluster Components",
          description: "API server, scheduler, controller-manager, etcd issues",
          content: `
            <h3>Control Plane Components</h3>
            <ul>
              <li><strong>kube-apiserver:</strong> REST API for all operations</li>
              <li><strong>etcd:</strong> Key-value store for all cluster data</li>
              <li><strong>kube-scheduler:</strong> Assigns pods to nodes</li>
              <li><strong>kube-controller-manager:</strong> Runs controllers</li>
            </ul>

            <h3>API Server Issues</h3>
            <ul>
              <li>Certificate expired or missing</li>
              <li>Listening port blocked</li>
              <li>Insufficient memory/resources</li>
              <li>etcd connectivity issues</li>
            </ul>

            <h3>Check API Server</h3>
            <pre><code># Verify API server is running
kubectl get pod -n kube-system | grep apiserver

# Check certificates
kubectl logs -n kube-system -l component=kube-apiserver | head -50

# Check if API server responds
kubectl cluster-info
curl https://API_SERVER:6443 --cert client.crt --key client.key --cacert ca.crt</code></pre>

            <h3>Scheduler Issues</h3>
            <ul>
              <li>Pod remains in Pending state</li>
              <li>Pods not scheduled to available nodes</li>
              <li>Scheduler unable to find suitable node</li>
            </ul>

            <h3>Check Scheduler Logs</h3>
            <pre><code>kubectl logs -n kube-system -l component=kube-scheduler
kubectl describe pod POD_NAME  # Shows scheduling events</code></pre>

            <h3>Controller Manager Issues</h3>
            <ul>
              <li>Deployments not creating pods</li>
              <li>ReplicaSets not scaling</li>
              <li>DaemonSets not deploying</li>
            </ul>

            <h3>Check Controller Manager</h3>
            <pre><code>kubectl logs -n kube-system -l component=kube-controller-manager

# Check specific controller
kubectl logs -n kube-system -l component=kube-controller-manager | grep deployment</code></pre>

            <h3>etcd Issues</h3>
            <ul>
              <li>Data corruption</li>
              <li>Cluster split (network partition)</li>
              <li>High load/slow responses</li>
              <li>Disk full</li>
            </ul>

            <h3>Check etcd Health</h3>
            <pre><code># Access etcd pod
kubectl exec -it -n kube-system etcd-master -- sh

# Check health
etcdctl --endpoints=127.0.0.1:2379 endpoint health
etcdctl --endpoints=127.0.0.1:2379 member list

# View etcd logs
kubectl logs -n kube-system etcd-master</code></pre>
          `
        },
        {
          id: "resource-monitoring",
          name: "Monitor Cluster and Application Resource Usage",
          description: "Track CPU, memory, and other resource metrics",
          content: `
            <h3>Monitoring Tools</h3>
            <ul>
              <li><strong>kubectl top:</strong> Built-in metrics (requires Metrics Server)</li>
              <li><strong>Metrics Server:</strong> Collects metrics from kubelet</li>
              <li><strong>Prometheus:</strong> Full monitoring and alerting</li>
              <li><strong>Grafana:</strong> Visualization of metrics</li>
            </ul>

            <h3>Metrics Server Installation</h3>
            <pre><code>kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# Verify installation
kubectl get deployment metrics-server -n kube-system</code></pre>

            <h3>Using kubectl top</h3>
            <pre><code># Node metrics
kubectl top nodes
kubectl top node NODE_NAME

# Pod metrics
kubectl top pods
kubectl top pods -n NAMESPACE
kubectl top pods -A  # All namespaces
kubectl top pod POD_NAME -n NAMESPACE</code></pre>

            <h3>Resource Requests and Limits</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  containers:
  - name: app
    image: app:1.0
    resources:
      requests:
        memory: "256Mi"
        cpu: "250m"
      limits:
        memory: "512Mi"
        cpu: "500m"</code></pre>

            <h3>QoS Classes</h3>
            <ul>
              <li><strong>Guaranteed:</strong> Requests == Limits (highest priority)</li>
              <li><strong>Burstable:</strong> Requests < Limits (medium priority)</li>
              <li><strong>BestEffort:</strong> No requests/limits (lowest priority)</li>
            </ul>

            <h3>View Resource Usage</h3>
            <pre><code># Verbose node description
kubectl describe node NODE_NAME

# Shows:
# Allocatable: Total resources available
# Allocated resources: Current usage by all pods</code></pre>

            <h3>Resource Quotas</h3>
            <pre><code>apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute-quota
  namespace: production
spec:
  hard:
    requests.cpu: "10"
    requests.memory: "20Gi"
    limits.cpu: "20"
    limits.memory: "40Gi"
    pods: "100"</code></pre>

            <h3>Limit Ranges</h3>
            <pre><code>apiVersion: v1
kind: LimitRange
metadata:
  name: pod-limits
  namespace: production
spec:
  limits:
  - type: Pod
    max:
      cpu: "2"
      memory: "4Gi"
    min:
      cpu: "100m"
      memory: "128Mi"
  - type: Container
    max:
      cpu: "1"
      memory: "1Gi"
    min:
      cpu: "50m"
      memory: "64Mi"</code></pre>
          `
        },
        {
          id: "pod-troubleshooting",
          name: "Troubleshoot Pods and Container Output",
          description: "Debug pods, containers, and application logs",
          content: `
            <h3>Pod States and Phases</h3>
            <ul>
              <li><strong>Pending:</strong> Pod not yet scheduled or container not pulling image</li>
              <li><strong>Running:</strong> Pod scheduled, containers running</li>
              <li><strong>Succeeded:</strong> Pod completed successfully (Jobs)</li>
              <li><strong>Failed:</strong> Pod terminated with error</li>
              <li><strong>Unknown:</strong> No status from kubelet</li>
            </ul>

            <h3>Pod Conditions</h3>
            <ul>
              <li><strong>PodScheduled:</strong> Pod assigned to node</li>
              <li><strong>Ready:</strong> Pod ready to accept traffic</li>
              <li><strong>Initialized:</strong> Init containers completed</li>
              <li><strong>ContainersReady:</strong> All containers ready</li>
            </ul>

            <h3>Container Statuses</h3>
            <ul>
              <li><strong>CrashLoopBackOff:</strong> Container crashing repeatedly</li>
              <li><strong>ImagePullBackOff:</strong> Unable to pull image</li>
              <li><strong>ErrImagePull:</strong> Image pull error</li>
              <li><strong>CreateContainerConfigError:</strong> Configuration error</li>
            </ul>

            <h3>Pod Debugging Commands</h3>
            <pre><code># Describe pod for events
kubectl describe pod POD_NAME -n NAMESPACE

# View pod logs
kubectl logs POD_NAME
kubectl logs POD_NAME -c CONTAINER_NAME
kubectl logs POD_NAME --previous  # Previous container crash
kubectl logs POD_NAME -f          # Follow logs
kubectl logs POD_NAME --tail=100  # Last 100 lines

# Access pod shell
kubectl exec -it POD_NAME -- /bin/bash
kubectl exec -it POD_NAME -c CONTAINER_NAME -- /bin/sh

# Copy files
kubectl cp POD_NAME:/path/to/file local-file
kubectl cp local-file POD_NAME:/path/to/file</code></pre>

            <h3>Debug Pod Example</h3>
            <pre><code># Run debug pod with network tools
kubectl run -it --image=nicolaka/netshoot debug -- sh

# Or attach to running pod
kubectl debug POD_NAME -it --image=nicolaka/netshoot

# From inside, test connectivity
curl http://service:port
ping POD_IP
nslookup SERVICE_NAME</code></pre>

            <h3>Fix Common Pod Issues</h3>
            <ul>
              <li><strong>ImagePullBackOff:</strong> Check image name, registry credentials</li>
              <li><strong>CrashLoopBackOff:</strong> Check application logs, entry point</li>
              <li><strong>Pending:</strong> Check resource requests, node availability</li>
              <li><strong>Not Ready:</strong> Check liveness/readiness probes</li>
            </ul>

            <h3>Liveness and Readiness Probes</h3>
            <pre><code>apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  containers:
  - name: app
    image: app:1.0
    livenessProbe:
      httpGet:
        path: /health
        port: 8080
      initialDelaySeconds: 30
      periodSeconds: 10
    readinessProbe:
      httpGet:
        path: /ready
        port: 8080
      initialDelaySeconds: 5
      periodSeconds: 5</code></pre>
          `
        },
        {
          id: "service-networking-troubleshooting",
          name: "Troubleshoot Services and Networking",
          description: "Debug service connectivity and network issues",
          content: `
            <h3>Service Troubleshooting</h3>
            <ul>
              <li>Service not reachable</li>
              <li>Pods selected by service</li>
              <li>Endpoint issues</li>
              <li>DNS resolution problems</li>
            </ul>

            <h3>Debug Service Connectivity</h3>
            <pre><code># Check service exists
kubectl get svc SERVICE_NAME

# Check endpoints
kubectl get endpoints SERVICE_NAME
kubectl describe svc SERVICE_NAME

# Test DNS from pod
kubectl exec -it POD_NAME -- nslookup SERVICE_NAME
kubectl exec -it POD_NAME -- dig SERVICE_NAME.NAMESPACE.svc.cluster.local

# Test connectivity
kubectl exec -it POD_NAME -- curl http://SERVICE_NAME:PORT
kubectl exec -it POD_NAME -- nc -zv SERVICE_IP PORT</code></pre>

            <h3>No Endpoints Issue</h3>
            <ul>
              <li>Service selector doesn't match any pods</li>
              <li>Pods in different namespace</li>
              <li>Pods not ready (failing probes)</li>
            </ul>

            <h3>Fix No Endpoints</h3>
            <pre><code># Verify service selector
kubectl get svc SERVICE_NAME -o jsonpath='{.spec.selector}'

# Check pod labels
kubectl get pods --show-labels

# Ensure labels match
kubectl label pods POD_NAME LABEL_KEY=LABEL_VALUE

# Check pod readiness
kubectl describe pod POD_NAME | grep -A5 "Conditions"</code></pre>

            <h3>Network Policy Troubleshooting</h3>
            <pre><code># List network policies
kubectl get networkpolicies

# Describe policy
kubectl describe networkpolicy POLICY_NAME

# Check if traffic is blocked
# Try connecting from pod and check for timeout/denied errors
kubectl exec -it POD_NAME -- curl -v http://TARGET_SERVICE:PORT</code></pre>

            <h3>DNS Issues</h3>
            <ul>
              <li>CoreDNS pod not running</li>
              <li>CoreDNS service not configured</li>
              <li>Pod /etc/resolv.conf incorrect</li>
            </ul>

            <h3>Fix DNS Issues</h3>
            <pre><code># Check CoreDNS
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl get pods -n kube-system -l k8s-app=coredns

# Check CoreDNS logs
kubectl logs -n kube-system -l k8s-app=coredns

# Check CoreDNS config
kubectl get configmap -n kube-system coredns -o yaml

# Test DNS from pod
kubectl exec -it POD_NAME -- nslookup kubernetes.default
kubectl exec -it POD_NAME -- cat /etc/resolv.conf</code></pre>

            <h3>Ingress Troubleshooting</h3>
            <pre><code># Check Ingress
kubectl get ingress
kubectl describe ingress INGRESS_NAME

# Check Ingress controller running
kubectl get pods -n ingress-nginx

# Check ingress controller logs
kubectl logs -n ingress-nginx -l app=nginx-ingress

# Verify service backend
kubectl describe svc BACKEND_SERVICE</code></pre>
          `
        }
      ]
    }
  ],

  practiceQuestions: [
    {
      id: "q1",
      domain: "cluster-architecture",
      difficulty: "easy",
      question: "What is the default authorization mode in Kubernetes?",
      options: [
        "RBAC",
        "ABAC",
        "Node",
        "Webhook"
      ],
      correctAnswer: 0,
      explanation: "RBAC (Role-Based Access Control) is the default authorization mode in modern Kubernetes clusters."
    },
    {
      id: "q2",
      domain: "cluster-architecture",
      difficulty: "medium",
      question: "What command initializes a Kubernetes control plane node?",
      options: [
        "kubeadm start",
        "kubeadm init",
        "kubeadm begin",
        "kubeadm setup"
      ],
      correctAnswer: 1,
      explanation: "kubeadm init is used to initialize a Kubernetes control plane node."
    },
    {
      id: "q3",
      domain: "services-networking",
      difficulty: "easy",
      question: "Which service type exposes the service on each node's IP at a static port?",
      options: [
        "ClusterIP",
        "NodePort",
        "LoadBalancer",
        "ExternalName"
      ],
      correctAnswer: 1,
      explanation: "NodePort exposes the service externally using a static port on each node (range: 30000-32767)."
    },
    {
      id: "q4",
      domain: "services-networking",
      difficulty: "medium",
      question: "What is the default service type if not specified?",
      options: [
        "NodePort",
        "LoadBalancer",
        "ClusterIP",
        "ExternalName"
      ],
      correctAnswer: 2,
      explanation: "ClusterIP is the default service type, providing internal cluster communication."
    },
    {
      id: "q5",
      domain: "workloads-scheduling",
      difficulty: "easy",
      question: "What is the default deployment strategy in Kubernetes?",
      options: [
        "Recreate",
        "Blue-Green",
        "Canary",
        "Rolling Update"
      ],
      correctAnswer: 3,
      explanation: "Rolling Update is the default strategy, gradually replacing old pods with new ones."
    },
    {
      id: "q6",
      domain: "workloads-scheduling",
      difficulty: "medium",
      question: "Which object stores non-sensitive configuration data in Kubernetes?",
      options: [
        "Secret",
        "ConfigMap",
        "Volume",
        "PersistentVolume"
      ],
      correctAnswer: 1,
      explanation: "ConfigMap stores non-sensitive key-value configuration data."
    },
    {
      id: "q7",
      domain: "storage",
      difficulty: "easy",
      question: "What does PVC stand for in Kubernetes?",
      options: [
        "Persistent Volume Cluster",
        "Persistent Volume Claim",
        "Pod Volume Configuration",
        "Persistent Virtual Container"
      ],
      correctAnswer: 1,
      explanation: "PVC (Persistent Volume Claim) is a request for storage by a pod."
    },
    {
      id: "q8",
      domain: "storage",
      difficulty: "medium",
      question: "Which reclaim policy allows automatic cleanup when a PVC is deleted?",
      options: [
        "Retain",
        "Recycle",
        "Delete",
        "Archive"
      ],
      correctAnswer: 2,
      explanation: "Delete policy automatically removes the PV when the PVC is deleted."
    },
    {
      id: "q9",
      domain: "troubleshooting",
      difficulty: "easy",
      question: "Which command shows the status of Kubernetes nodes?",
      options: [
        "kubectl status",
        "kubectl get nodes",
        "kubectl nodes",
        "kubectl describe nodes"
      ],
      correctAnswer: 1,
      explanation: "kubectl get nodes displays the status of all nodes in the cluster."
    },
    {
      id: "q10",
      domain: "troubleshooting",
      difficulty: "medium",
      question: "What does the 'CrashLoopBackOff' pod status indicate?",
      options: [
        "Pod is running normally",
        "Pod failed and is being restarted repeatedly",
        "Pod is pending scheduling",
        "Pod is successfully completed"
      ],
      correctAnswer: 1,
      explanation: "CrashLoopBackOff means the container is crashing and Kubernetes is restarting it with increasing backoff delays."
    },
    {
      id: "q11",
      domain: "cluster-architecture",
      difficulty: "hard",
      question: "You need to give a user 'alice' permission to list pods only in the 'production' namespace. What RBAC resources do you need to create?",
      options: [
        "ClusterRole and ClusterRoleBinding",
        "Role in production namespace and RoleBinding",
        "Secret and RoleBinding",
        "ServiceAccount and ClusterRole"
      ],
      correctAnswer: 1,
      explanation: "For namespace-specific permissions, you need a Role (not ClusterRole) in the 'production' namespace and a RoleBinding to grant it to alice."
    },
    {
      id: "q12",
      domain: "cluster-architecture",
      difficulty: "hard",
      question: "What is the minimum number of control plane nodes required for a highly-available Kubernetes cluster?",
      options: [
        "1",
        "2",
        "3",
        "5"
      ],
      correctAnswer: 2,
      explanation: "HA clusters require an odd number of control planes for etcd quorum. Minimum is 3 for true HA (1 failure tolerance)."
    },
    {
      id: "q13",
      domain: "services-networking",
      difficulty: "hard",
      question: "A pod is unable to reach a service. The service has no endpoints. What is the most likely cause?",
      options: [
        "Network policy is blocking traffic",
        "The service selector doesn't match any running pods",
        "The pod doesn't have DNS configured",
        "The service port is incorrect"
      ],
      correctAnswer: 1,
      explanation: "If a service has no endpoints, it means the selector labels don't match any running pods. Check pod labels and service selector."
    },
    {
      id: "q14",
      domain: "services-networking",
      difficulty: "medium",
      question: "What is the DNS name for a service 'web' in the 'production' namespace?",
      options: [
        "web",
        "web.production",
        "web.production.svc.cluster.local",
        "web.svc.cluster.local"
      ],
      correctAnswer: 2,
      explanation: "The full FQDN for a service is SERVICE_NAME.NAMESPACE.svc.cluster.local"
    },
    {
      id: "q15",
      domain: "workloads-scheduling",
      difficulty: "medium",
      question: "A Deployment has 3 replicas but only 2 pods are running. What command would show you why?",
      options: [
        "kubectl get pods",
        "kubectl describe deployment NAME",
        "kubectl logs deployment NAME",
        "kubectl rollout history deployment NAME"
      ],
      correctAnswer: 1,
      explanation: "kubectl describe deployment will show the ReplicaSet status and events explaining why the third pod isn't running."
    },
    {
      id: "q16",
      domain: "workloads-scheduling",
      difficulty: "medium",
      question: "What is the purpose of liveness probe in Kubernetes?",
      options: [
        "To verify the container can receive traffic",
        "To restart the container if it becomes unresponsive",
        "To schedule the pod on the right node",
        "To allocate resources to the container"
      ],
      correctAnswer: 1,
      explanation: "Liveness probe checks if the application is still running. If it fails, the container is restarted."
    },
    {
      id: "q17",
      domain: "workloads-scheduling",
      difficulty: "hard",
      question: "An HPA is not scaling your deployment even though CPU usage is at 80%. What is required for HPA to work?",
      options: [
        "High CPU threshold (at least 90%)",
        "Resource requests must be defined on the pod",
        "More than 3 replicas",
        "StatefulSet instead of Deployment"
      ],
      correctAnswer: 1,
      explanation: "HPA requires resource requests to be defined. It calculates percentage as actual_usage/request. Without requests, HPA can't function."
    },
    {
      id: "q18",
      domain: "storage",
      difficulty: "easy",
      question: "What volume type is deleted when the pod terminates?",
      options: [
        "hostPath",
        "emptyDir",
        "PersistentVolume",
        "ConfigMap"
      ],
      correctAnswer: 1,
      explanation: "emptyDir volumes are created when a pod is assigned to a node and deleted when the pod terminates."
    },
    {
      id: "q19",
      domain: "storage",
      difficulty: "medium",
      question: "What does the 'Retain' reclaim policy do?",
      options: [
        "Automatically deletes the PV when PVC is deleted",
        "Recycles the data for reuse",
        "Keeps the PV for manual cleanup after PVC deletion",
        "Prevents the PVC from being deleted"
      ],
      correctAnswer: 2,
      explanation: "Retain policy keeps the PV in 'Released' state after PVC deletion. The data remains and admin must manually clean it up."
    },
    {
      id: "q20",
      domain: "storage",
      difficulty: "hard",
      question: "You have a PVC bound to a PV with Delete reclaim policy. What happens when you delete the PVC?",
      options: [
        "PVC is deleted, PV remains",
        "PVC is deleted and PV is also deleted",
        "PVC is deleted, PV is retained",
        "Nothing happens automatically"
      ],
      correctAnswer: 1,
      explanation: "Delete reclaim policy automatically removes the PV when the PVC is deleted. The storage is released back to the backend."
    },
    {
      id: "q21",
      domain: "troubleshooting",
      difficulty: "hard",
      question: "A node is in 'NotReady' state. You SSHed into the node and found the kubelet service is stopped. What command restarts it?",
      options: [
        "kubelet restart",
        "systemctl restart kubelet",
        "kubectl restart node NODE_NAME",
        "kubeadm restart kubelet"
      ],
      correctAnswer: 1,
      explanation: "kubelet is a systemd service. Use 'systemctl restart kubelet' to restart it on the node."
    },
    {
      id: "q22",
      domain: "troubleshooting",
      difficulty: "medium",
      question: "How do you view logs from the previous container that crashed?",
      options: [
        "kubectl logs POD_NAME",
        "kubectl logs POD_NAME --previous",
        "kubectl logs POD_NAME --restart",
        "kubectl debug POD_NAME"
      ],
      correctAnswer: 1,
      explanation: "Use 'kubectl logs POD_NAME --previous' to view logs from the previous container instance after a crash."
    },
    {
      id: "q23",
      domain: "troubleshooting",
      difficulty: "hard",
      question: "The API server is consuming excessive memory. What should you check first?",
      options: [
        "Network bandwidth",
        "Number of custom resources and CRDs",
        "kubelet logs",
        "Node CPU"
      ],
      correctAnswer: 1,
      explanation: "High API server memory often indicates too many custom resources or frequent API calls. Check ETCD and CRD sizes first."
    },
    {
      id: "q24",
      domain: "cluster-architecture",
      difficulty: "easy",
      question: "Which CNI plugin is used for creating overlay networks in Kubernetes?",
      options: [
        "kubelet",
        "etcd",
        "Flannel or Weave (or other CNI implementations)",
        "API server"
      ],
      correctAnswer: 2,
      explanation: "CNI plugins like Flannel, Weave, and Calico handle pod networking and IP allocation. They're installed separately from core components."
    },
    {
      id: "q25",
      domain: "services-networking",
      difficulty: "hard",
      question: "You've created a NetworkPolicy denying all ingress traffic to a namespace. How do pods access external APIs?",
      options: [
        "They can't, NetworkPolicy blocks everything",
        "NetworkPolicy blocks ingress but not egress",
        "You need a separate EgressPolicy",
        "Network policies don't affect external traffic"
      ],
      correctAnswer: 1,
      explanation: "NetworkPolicy with policyTypes: [Ingress] only blocks incoming traffic. Egress is allowed unless you explicitly add egress rules."
    },
    {
      id: "q26",
      domain: "workloads-scheduling",
      difficulty: "hard",
      question: "A Secret contains database credentials. How should you mount it in a pod?",
      options: [
        "As an environment variable",
        "As a volume mount",
        "Either as env var or volume mount",
        "Secrets cannot be mounted"
      ],
      correctAnswer: 2,
      explanation: "Secrets can be mounted as volumes (readable as files) or injected as environment variables. Use volume mounts for better security."
    },
    {
      id: "q27",
      domain: "storage",
      difficulty: "medium",
      question: "What access mode allows multiple nodes to read and write to the same volume?",
      options: [
        "ReadWriteOnce",
        "ReadOnlyMany",
        "ReadWriteMany",
        "ReadExclusive"
      ],
      correctAnswer: 2,
      explanation: "ReadWriteMany (RWX) allows multiple nodes to read and write simultaneously. Only supported by network storage like NFS."
    },
    {
      id: "q28",
      domain: "troubleshooting",
      difficulty: "hard",
      question: "kubectl top pods shows no metrics even though pods are running. What's missing?",
      options: [
        "Prometheus",
        "kubelet metrics",
        "Metrics Server",
        "API server"
      ],
      correctAnswer: 2,
      explanation: "kubectl top requires Metrics Server to be installed. It collects metrics from kubelets and provides the metrics API."
    },
    {
      id: "q29",
      domain: "workloads-scheduling",
      difficulty: "medium",
      question: "What does maxSurge parameter in rolling update control?",
      options: [
        "Maximum pods below desired replicas during update",
        "Maximum pods above desired replicas during update",
        "Maximum percentage of pods to update",
        "Maximum time for rolling update"
      ],
      correctAnswer: 1,
      explanation: "maxSurge defines how many pods can exceed the desired replica count during a rolling update. Allows faster updates."
    },
    {
      id: "q30",
      domain: "cluster-architecture",
      difficulty: "hard",
      question: "You're setting up an HA cluster with 3 control planes and external etcd. How many total machines do you need?",
      options: [
        "3 (all combined)",
        "6 (3 control + 3 etcd)",
        "At least 5 (3 control + 2 etcd minimum)",
        "7 (3 control + 3 etcd + 1 load balancer)"
      ],
      correctAnswer: 2,
      explanation: "3 control planes + minimum 3 separate etcd nodes for quorum = at least 6. But 5 is acceptable (control plane etcd support). Load balancer is usually a service, not a node."
    }
  ],

  flashcards: [
    {
      id: "fc1",
      front: "What is RBAC?",
      back: "Role-Based Access Control - a method to regulate access to Kubernetes resources based on roles assigned to users or service accounts."
    },
    {
      id: "fc2",
      front: "What's the difference between Role and ClusterRole?",
      back: "Role is namespaced (applies to one namespace), while ClusterRole is cluster-wide (non-namespaced)."
    },
    {
      id: "fc3",
      front: "What is a Deployment?",
      back: "A higher-level construct that manages ReplicaSets and provides declarative updates for pods and ReplicaSets."
    },
    {
      id: "fc4",
      front: "What is a StatefulSet?",
      back: "A workload API object for managing stateful applications, providing stable network identity and persistent storage."
    },
    {
      id: "fc5",
      front: "What is DaemonSet?",
      back: "Ensures that a pod runs on every node in the cluster, useful for logging, monitoring, and node utilities."
    },
    {
      id: "fc6",
      front: "What is a Namespace?",
      back: "A virtual cluster within a physical cluster, used to divide cluster resources among multiple teams or projects."
    },
    {
      id: "fc7",
      front: "What is a Service?",
      back: "An abstract way to expose applications running on pods as a network service using a stable IP and DNS name."
    },
    {
      id: "fc8",
      front: "What is an Ingress?",
      back: "An API object that manages external HTTP/HTTPS access to services, typically routing based on hostnames or paths."
    },
    {
      id: "fc9",
      front: "What is etcd?",
      back: "A distributed key-value store that serves as the backing store for all Kubernetes cluster data."
    },
    {
      id: "fc10",
      front: "What is a PersistentVolume (PV)?",
      back: "A piece of storage in the cluster that has been provisioned by an administrator, independent of pods."
    },
    {
      id: "fc11",
      front: "What command creates an RBAC Role?",
      back: "kubectl create role ROLE_NAME --verb=get,list,watch --resource=pods"
    },
    {
      id: "fc12",
      front: "What is kubeadm init?",
      back: "Command to initialize a Kubernetes control plane node. Generates certs, starts core components, and prints join command."
    },
    {
      id: "fc13",
      front: "What is high availability in Kubernetes?",
      back: "Multiple control plane nodes (3 or 5) with load balancer, allowing cluster to continue operating if one control plane fails."
    },
    {
      id: "fc14",
      front: "What is a CNI plugin?",
      back: "Container Network Interface plugin that handles pod networking, IP allocation, and pod-to-pod communication."
    },
    {
      id: "fc15",
      front: "Difference between ClusterIP and NodePort?",
      back: "ClusterIP: Internal only. NodePort: Exposed on each node's IP at port 30000-32767, allowing external access."
    },
    {
      id: "fc16",
      front: "What is a NetworkPolicy?",
      back: "API object that restricts network traffic between pods and namespaces using selectors and rules."
    },
    {
      id: "fc17",
      front: "What is rolling update?",
      back: "Default Deployment strategy that gradually replaces old pods with new ones while maintaining service availability."
    },
    {
      id: "fc18",
      front: "kubectl rollout undo does what?",
      back: "Reverts a Deployment to its previous version by rolling back the ReplicaSet."
    },
    {
      id: "fc19",
      front: "What is ConfigMap?",
      back: "Kubernetes object for storing non-sensitive configuration data as key-value pairs, up to 1MB."
    },
    {
      id: "fc20",
      front: "What is a Secret?",
      back: "Kubernetes object for storing sensitive data like passwords and tokens, base64 encoded, up to 1MB."
    },
    {
      id: "fc21",
      front: "What is HPA?",
      back: "Horizontal Pod Autoscaler - automatically scales pod replicas based on CPU, memory, or custom metrics."
    },
    {
      id: "fc22",
      front: "HPA requires what on pods?",
      back: "Resource requests (cpu/memory) must be defined. HPA uses these to calculate utilization percentage."
    },
    {
      id: "fc23",
      front: "What is emptyDir volume?",
      back: "Temporary directory created when pod is assigned to node, deleted when pod terminates. Useful for temporary data."
    },
    {
      id: "fc24",
      front: "PVC and PV relationship?",
      back: "PVC is a user's request for storage. PV is actual storage provisioned in cluster. PVC binds to matching PV."
    },
    {
      id: "fc25",
      front: "What reclaim policies exist?",
      back: "Delete (removes PV when PVC deleted), Retain (keeps PV for manual cleanup), Recycle (deprecated, scrubs data)."
    },
    {
      id: "fc26",
      front: "What is StorageClass?",
      back: "Enables dynamic provisioning of PVs. Specifies provisioner, parameters, and reclaim policy."
    },
    {
      id: "fc27",
      front: "kubectl get nodes shows what?",
      back: "Lists all nodes with their status (Ready/NotReady), roles, age, version, and addresses."
    },
    {
      id: "fc28",
      front: "What causes NotReady node status?",
      back: "Usually: kubelet service stopped, container runtime issue, disk/memory pressure, network problems, or node cordoned."
    },
    {
      id: "fc29",
      front: "kubectl logs POD_NAME --previous",
      back: "Shows logs from the previous container instance after a crash or restart."
    },
    {
      id: "fc30",
      front: "What is CrashLoopBackOff?",
      back: "Container status indicating the pod keeps crashing. Kubelet restarts it with exponential backoff delays."
    },
    {
      id: "fc31",
      front: "kubectl top pods requires?",
      back: "Metrics Server must be installed in kube-system namespace to provide metrics API."
    },
    {
      id: "fc32",
      front: "What is liveness probe?",
      back: "Health check that determines if container is running. Failure causes container to be restarted."
    },
    {
      id: "fc33",
      front: "What is readiness probe?",
      back: "Health check that determines if pod is ready to receive traffic. Failure removes pod from service endpoints."
    },
    {
      id: "fc34",
      front: "Resource request vs limit?",
      back: "Request: guaranteed resources. Limit: maximum resources allowed. Pod evicted if memory exceeds limit."
    },
    {
      id: "fc35",
      front: "What is QoS class Guaranteed?",
      back: "Pod where requests == limits for CPU/memory. Highest priority, only evicted if system-critical pods need resources."
    }
  ],

  resources: [
    {
      title: "Official Kubernetes Documentation",
      url: "https://kubernetes.io/docs/",
      category: "Official"
    },
    {
      title: "CKA Exam Curriculum",
      url: "https://www.cncf.io/certification/cka/",
      category: "Official"
    },
    {
      title: "Kubernetes API Reference",
      url: "https://kubernetes.io/docs/reference/api-overview/",
      category: "Reference"
    },
    {
      title: "kubectl Cheat Sheet",
      url: "https://kubernetes.io/docs/reference/kubectl/cheatsheet/",
      category: "Tools"
    },
    {
      title: "Linux Academy - Kubernetes Basics",
      url: "https://linuxacademy.com/",
      category: "Learning"
    },
    {
      title: "KodeKloud - CKA Prep Course",
      url: "https://kodekloud.com/",
      category: "Learning"
    }
  ]
};

export default examData;
