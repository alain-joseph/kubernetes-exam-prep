# CKA Exam Prep Website - Exam Alignment Guide

This study platform is **fully aligned** with the official Certified Kubernetes Administrator (CKA) exam curriculum as defined by the Cloud Native Computing Foundation (CNCF).

## 📊 Exam Domain Breakdown

The CKA exam tests five core domains with the following weight distribution:

### 1. 🏗️ Cluster Architecture, Installation & Configuration (25%)

**What You'll Study:**
- Manage role-based access control (RBAC) for securing cluster access
- Prepare underlying infrastructure and prerequisites for cluster setup
- Create and manage Kubernetes clusters using kubeadm
- Manage cluster lifecycle (upgrades, backups, recovery)
- Implement and configure highly-available control planes
- Use Helm and Kustomize for cluster component installation
- Understand extension interfaces: CNI, CSI, CRI
- Understand and install CRDs (Custom Resource Definitions)
- Install and configure Kubernetes operators

**Key Topics Covered:**
- RBAC components: Roles, ClusterRoles, RoleBindings, ClusterRoleBindings
- kubeadm workflow and commands
- High-availability setup with stacked etcd and external etcd
- Control plane nodes and quorum requirements
- CNI (Flannel, Weave, Calico), CSI (AWS EBS, NFS), CRI (containerd, CRI-O)
- Custom resources and operator patterns

**Exam Tips:**
- Practice creating RBAC policies with kubectl
- Understand kubeadm init, join, and upgrade commands
- Know the requirements for HA (3 or 5 control planes, odd numbers)
- Be comfortable troubleshooting HA cluster setup

---

### 2. 🌐 Services & Networking (20%)

**What You'll Study:**
- Understand and troubleshoot pod-to-pod connectivity
- Define and enforce Network Policies
- Use ClusterIP, NodePort, and LoadBalancer service types
- Understand and use endpoints
- Use the Gateway API and Ingress for traffic management
- Configure and troubleshoot Ingress controllers
- Understand CoreDNS for service discovery

**Key Topics Covered:**
- Pod networking model (no NAT, cluster-scoped IPs)
- Service types with practical examples
- Network policies for traffic control
- Ingress resources with TLS termination
- DNS resolution and CoreDNS configuration
- Service discovery and endpoints

**Exam Tips:**
- Know service types and when to use each
- Understand how endpoints connect services to pods
- Practice writing network policies
- Troubleshoot DNS resolution issues
- Know ingress path types: Exact, Prefix, ImplementationSpecific

---

### 3. ⚙️ Workloads & Scheduling (15%)

**What You'll Study:**
- Understand application deployments and rolling updates
- Perform rollbacks of deployments
- Use ConfigMaps and Secrets for application configuration
- Configure workload autoscaling (HPA/VPA)
- Understand pod primitives for robust, self-healing deployments
- Configure pod admission and scheduling
- Understand resource limits and node affinity

**Key Topics Covered:**
- Deployment strategies: Rolling Update and Recreate
- Rollout history and undo operations
- ConfigMaps and Secrets usage patterns
- Horizontal Pod Autoscaler (HPA) configuration
- Resource requests and limits (CPU, memory)
- QoS classes: Guaranteed, Burstable, BestEffort
- Node affinity and pod affinity
- Liveness and readiness probes

**Exam Tips:**
- Practice kubectl rollout commands
- Understand HPA requirements (resource requests)
- Know how to create and use Secrets and ConfigMaps
- Be comfortable with YAML pod definitions
- Understand resource requests vs limits

---

### 4. 💾 Storage (10%)

**What You'll Study:**
- Implement storage classes and dynamic volume provisioning
- Configure volume types and access modes
- Manage reclaim policies for persistent data
- Manage PersistentVolumes (PV) and PersistentVolumeClaims (PVC)
- Understand volume binding and provisioning modes

**Key Topics Covered:**
- Volume types: emptyDir, hostPath, ConfigMap, Secret, NFS, PVC
- Access modes: ReadWriteOnce (RWO), ReadOnlyMany (ROX), ReadWriteMany (RWX)
- PV lifecycle: Provisioning, Binding, Using, Reclaiming
- Reclaim policies: Retain, Delete, Recycle (deprecated)
- Storage classes for dynamic provisioning
- Volume expansion and stateful applications

**Exam Tips:**
- Know which access modes are supported by each volume type
- Understand PV/PVC binding and lifecycle
- Practice creating storage classes
- Know the reclaim policy implications
- Understand static vs dynamic provisioning

---

### 5. 🔧 Troubleshooting (30% - LARGEST DOMAIN)

**What You'll Study:**
- Troubleshoot cluster health and node issues
- Troubleshoot cluster components (API server, scheduler, controller-manager, etcd)
- Monitor cluster and application resource usage
- Manage and evaluate container output streams (logs, metrics)
- Troubleshoot services and networking issues
- Debug pod states and container issues
- Resolve connectivity and DNS problems

**Key Topics Covered:**
- Node status checking and NotReady troubleshooting
- Control plane component diagnostics
- etcd health and quorum
- Pod states and conditions
- Container status codes (CrashLoopBackOff, ImagePullBackOff, etc.)
- kubectl logs, exec, and describe commands
- Metrics Server and kubectl top
- Resource quotas and limit ranges
- Network policy debugging
- Ingress troubleshooting
- CoreDNS troubleshooting

**Exam Tips:**
- This is 30% of the exam - spend significant study time here!
- Practice kubectl describe and kubectl logs extensively
- Know how to access pod shells with kubectl exec
- Understand pod phases, conditions, and container statuses
- Be comfortable reading and interpreting events
- Know basic container runtime troubleshooting
- Understand kubelet logs and systemctl status

---

## 📚 Study Recommendations

### For Each Domain:

1. **Read & Understand**: Review all topics in the study materials
2. **Practice**: Create live examples in a test cluster or Kubernetes Playground
3. **Troubleshoot**: Create intentional issues and fix them
4. **Test**: Use practice questions organized by domain
5. **Review**: Use flashcards for quick recall

### Time Allocation:
- Cluster Architecture: 25% of study time
- Services & Networking: 20% of study time
- Workloads & Scheduling: 15% of study time
- Storage: 10% of study time
- Troubleshooting: 30% of study time ⚠️ (Most important!)

## 🎯 Exam Strategy

### Before the Exam:
- Ensure you have a Linux-based test environment (Linux Foundations requirement)
- Practice with realistic kubectl commands and YAML manifests
- Understand YAML indentation and syntax
- Get comfortable with vim/nano for editing files in the exam
- Know the official Kubernetes documentation layout (you can reference during exam)

### During the Exam:
- Read questions carefully for exact requirements
- Test commands in the actual cluster before submitting answers
- Use `kubectl explain` to verify resource properties
- Practice time management (you have 2-3 hours for ~17-20 questions)
- Focus on troubleshooting questions (30% of exam)

### Common Exam Scenarios:
1. Fix a broken deployment
2. Create RBAC policies for specific use cases
3. Debug networking issues
4. Troubleshoot node problems
5. Configure storage for applications
6. Scale and update deployments
7. Configure resource limits and quotas

## 🔗 Additional Resources

- **Official CKA Exam Info**: https://www.cncf.io/certification/cka/
- **Kubernetes Documentation**: https://kubernetes.io/docs/
- **kubectl Cheat Sheet**: https://kubernetes.io/docs/reference/kubectl/cheatsheet/
- **API Reference**: https://kubernetes.io/docs/reference/api-overview/
- **Exam Environment**: https://docs.linuxfoundation.org/en/articles/8176981-cka-exam-environment-overview

## 📈 Progress Tracking

This website includes:
- ✅ Dashboard with progress tracking
- ✅ Organized study materials by domain
- ✅ Practice questions organized by difficulty
- ✅ Flashcards for quick learning
- ✅ Timed quizzes to simulate exam conditions
- ✅ Notes feature for personal study notes

Use these features to track your learning progress and identify weak areas that need more practice.

---

**Last Updated**: December 2024
**CKA Exam Version**: 1.27+ (content is version-agnostic where possible)
**Study Platform**: Kubernetes Exam Prep - GitHub Pages

Good luck on your CKA exam! 🚀
