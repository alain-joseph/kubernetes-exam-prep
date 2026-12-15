// Kubernetes Exam Preparation Data
export const examData = {
  domains: [
    {
      id: "cluster-architecture",
      name: "Cluster Architecture, Installation & Configuration",
      weight: 25,
      description: "Foundation of Kubernetes cluster management",
      topics: [
        {
          id: "rbac",
          name: "RBAC Management",
          description: "Role-Based Access Control",
          content: `
            <h3>RBAC Components</h3>
            <ul>
              <li><strong>Roles:</strong> Set of permissions within a namespace</li>
              <li><strong>ClusterRoles:</strong> Non-namespaced, cluster-wide roles</li>
              <li><strong>RoleBindings:</strong> Grant roles to users/groups/service accounts</li>
              <li><strong>ClusterRoleBindings:</strong> Bind cluster roles cluster-wide</li>
            </ul>
            <h3>Key Concepts</h3>
            <p>RBAC is built on 4 API objects:</p>
            <ul>
              <li>Role</li>
              <li>RoleBinding</li>
              <li>ClusterRole</li>
              <li>ClusterRoleBinding</li>
            </ul>
          `
        },
        {
          id: "kubeadm",
          name: "Cluster Creation with kubeadm",
          description: "Using kubeadm to initialize and manage clusters",
          content: `
            <h3>kubeadm Basic Workflow</h3>
            <ol>
              <li>kubeadm init - Initialize control plane</li>
              <li>Install CNI plugin (Flannel, Weave, Calico)</li>
              <li>kubeadm join - Add worker nodes</li>
            </ol>
            <h3>Important Commands</h3>
            <pre><code>kubeadm init --pod-network-cidr=10.244.0.0/16
kubeadm token create --print-join-command
kubeadm upgrade plan
kubeadm upgrade apply</code></pre>
          `
        },
        {
          id: "ha-control-plane",
          name: "High Availability Control Plane",
          description: "Implementing highly-available Kubernetes control planes",
          content: `
            <h3>HA Components</h3>
            <ul>
              <li>Multiple control plane nodes (usually 3 or 5)</li>
              <li>Load balancer for API server</li>
              <li>Stacked etcd (control plane nodes) or external etcd</li>
            </ul>
            <h3>Key Considerations</h3>
            <ul>
              <li>Odd number of control plane nodes</li>
              <li>etcd quorum requirements</li>
              <li>Network load balancer configuration</li>
              <li>Certificate management</li>
            </ul>
          `
        }
      ]
    },
    {
      id: "services-networking",
      name: "Services & Networking",
      weight: 20,
      description: "Network connectivity and service discovery",
      topics: [
        {
          id: "services",
          name: "Service Types",
          description: "Understanding ClusterIP, NodePort, LoadBalancer",
          content: `
            <h3>Service Types</h3>
            <ul>
              <li><strong>ClusterIP:</strong> Internal communication within cluster (default)</li>
              <li><strong>NodePort:</strong> Expose service on each node's static port (30000-32767)</li>
              <li><strong>LoadBalancer:</strong> External IP via cloud provider</li>
              <li><strong>ExternalName:</strong> Map external DNS names</li>
            </ul>
            <h3>ClusterIP Service Example</h3>
            <pre><code>apiVersion: v1
kind: Service
metadata:
  name: my-service
spec:
  type: ClusterIP
  selector:
    app: myapp
  ports:
  - port: 80
    targetPort: 8080</code></pre>
          `
        },
        {
          id: "network-policies",
          name: "Network Policies",
          description: "Enforce traffic rules between pods",
          content: `
            <h3>Network Policy Basics</h3>
            <ul>
              <li>Default: All pods can communicate with all pods</li>
              <li>Network policies restrict this traffic</li>
              <li>Requires CNI plugin support (Calico, Weave, etc.)</li>
            </ul>
            <h3>Policy Types</h3>
            <ul>
              <li><strong>Ingress:</strong> Incoming traffic rules</li>
              <li><strong>Egress:</strong> Outgoing traffic rules</li>
            </ul>
          `
        }
      ]
    },
    {
      id: "workloads-scheduling",
      name: "Workloads & Scheduling",
      weight: 15,
      description: "Application deployment and pod scheduling",
      topics: [
        {
          id: "deployments",
          name: "Deployments & Rolling Updates",
          description: "Managing application deployments",
          content: `
            <h3>Deployment Strategies</h3>
            <ul>
              <li><strong>Rolling Update:</strong> Gradually replace pods (default)</li>
              <li><strong>Recreate:</strong> Delete all pods then create new ones</li>
            </ul>
            <h3>Rollback Example</h3>
            <pre><code>kubectl rollout history deployment/myapp
kubectl rollout undo deployment/myapp
kubectl rollout undo deployment/myapp --to-revision=2</code></pre>
          `
        },
        {
          id: "configmaps-secrets",
          name: "ConfigMaps and Secrets",
          description: "Application configuration management",
          content: `
            <h3>ConfigMaps vs Secrets</h3>
            <ul>
              <li><strong>ConfigMaps:</strong> Store non-confidential data (key-value pairs)</li>
              <li><strong>Secrets:</strong> Store sensitive data (base64 encoded)</li>
            </ul>
            <h3>Secret Types</h3>
            <ul>
              <li>Opaque (default)</li>
              <li>kubernetes.io/service-account-token</li>
              <li>kubernetes.io/dockercfg</li>
              <li>kubernetes.io/dockerconfigjson</li>
              <li>kubernetes.io/basic-auth</li>
            </ul>
          `
        },
        {
          id: "autoscaling",
          name: "Pod Autoscaling",
          description: "Configure horizontal and vertical pod autoscaling",
          content: `
            <h3>Autoscaling Types</h3>
            <ul>
              <li><strong>HPA (Horizontal Pod Autoscaler):</strong> Scale number of pods</li>
              <li><strong>VPA (Vertical Pod Autoscaler):</strong> Adjust resource requests</li>
            </ul>
            <h3>HPA Metrics</h3>
            <ul>
              <li>CPU utilization</li>
              <li>Memory utilization</li>
              <li>Custom metrics</li>
            </ul>
          `
        }
      ]
    },
    {
      id: "storage",
      name: "Storage",
      weight: 10,
      description: "Persistent storage and volume management",
      topics: [
        {
          id: "volumes",
          name: "Volume Types and Access Modes",
          description: "Understanding different storage options",
          content: `
            <h3>Volume Types</h3>
            <ul>
              <li>emptyDir</li>
              <li>hostPath</li>
              <li>configMap, secret</li>
              <li>nfs</li>
              <li>persistentVolumeClaim (PVC)</li>
            </ul>
            <h3>Access Modes</h3>
            <ul>
              <li><strong>ReadWriteOnce (RWO):</strong> Single node read-write</li>
              <li><strong>ReadOnlyMany (ROX):</strong> Multiple nodes read-only</li>
              <li><strong>ReadWriteMany (RWX):</strong> Multiple nodes read-write</li>
            </ul>
          `
        },
        {
          id: "pv-pvc",
          name: "Persistent Volumes & Claims",
          description: "Managing PV and PVC lifecycle",
          content: `
            <h3>PV Lifecycle</h3>
            <ul>
              <li><strong>Provisioning:</strong> Static or dynamic</li>
              <li><strong>Binding:</strong> PVC bound to PV</li>
              <li><strong>Using:</strong> Pod uses PVC</li>
              <li><strong>Reclaiming:</strong> Delete, Retain, or Recycle</li>
            </ul>
            <h3>Reclaim Policies</h3>
            <ul>
              <li><strong>Delete:</strong> PV deleted when PVC deleted</li>
              <li><strong>Retain:</strong> PV retained for manual cleanup</li>
              <li><strong>Recycle:</strong> Basic scrub (deprecated)</li>
            </ul>
          `
        },
        {
          id: "storage-classes",
          name: "Storage Classes",
          description: "Dynamic volume provisioning",
          content: `
            <h3>Storage Class Components</h3>
            <ul>
              <li>Provisioner (AWS EBS, GCE PD, etc.)</li>
              <li>Parameters (type, iops, etc.)</li>
              <li>Reclaim Policy</li>
              <li>Allow Volume Expansion</li>
            </ul>
            <h3>Key Feature</h3>
            <p>Enables dynamic provisioning: PVC automatically creates PV</p>
          `
        }
      ]
    },
    {
      id: "troubleshooting",
      name: "Troubleshooting",
      weight: 30,
      description: "Cluster and application troubleshooting",
      topics: [
        {
          id: "cluster-troubleshooting",
          name: "Cluster Troubleshooting",
          description: "Debug cluster issues",
          content: `
            <h3>Common Cluster Issues</h3>
            <ul>
              <li>Control plane components down</li>
              <li>Node status NotReady</li>
              <li>etcd issues</li>
            </ul>
            <h3>Diagnostic Commands</h3>
            <pre><code>kubectl get nodes
kubectl describe node NODE_NAME
kubectl get componentstatuses
kubectl logs -n kube-system POD_NAME</code></pre>
          `
        },
        {
          id: "pod-troubleshooting",
          name: "Pod Troubleshooting",
          description: "Debug pod and container issues",
          content: `
            <h3>Pod States</h3>
            <ul>
              <li>Pending: Waiting to be scheduled</li>
              <li>Running: Successfully running</li>
              <li>Succeeded: Completed successfully</li>
              <li>Failed: Container exited with error</li>
              <li>CrashLoopBackOff: Repeatedly crashing</li>
            </ul>
            <h3>Debugging Commands</h3>
            <pre><code>kubectl describe pod POD_NAME
kubectl logs POD_NAME
kubectl logs -c CONTAINER_NAME POD_NAME
kubectl exec -it POD_NAME -- /bin/bash</code></pre>
          `
        },
        {
          id: "resource-monitoring",
          name: "Resource Monitoring",
          description: "Monitor cluster and app resource usage",
          content: `
            <h3>Monitoring Tools</h3>
            <ul>
              <li>kubectl top - Basic metrics</li>
              <li>Metrics Server - Provides metrics API</li>
              <li>Prometheus - Full monitoring suite</li>
            </ul>
            <h3>Key Metrics Commands</h3>
            <pre><code>kubectl top nodes
kubectl top pods --all-namespaces
kubectl describe node</code></pre>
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
