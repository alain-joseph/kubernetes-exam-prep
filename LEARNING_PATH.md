# CKA Learning Path & Study Guide

This guide provides a structured learning path to prepare for the Certified Kubernetes Administrator (CKA) exam, organized by prerequisite knowledge and exam domains.

---

## 📚 Learning Path Structure

The CKA exam requires foundational knowledge before diving into Kubernetes-specific topics. This path builds from fundamentals to exam-ready skills.

```
Prerequisites (Linux & Containers)
        ↓
Kubernetes Basics
        ↓
Exam Domain Study (Cluster Architecture, Networking, etc.)
        ↓
Practice & Mock Exams
        ↓
CKA Certification
```

---

## Phase 1: Prerequisites (1-2 weeks)

### Essential Linux Knowledge
Before tackling Kubernetes, you need Linux command-line comfort.

**Topics to Study:**
- Linux file system and permissions
- Working with text files (cat, grep, sed, awk)
- Process management (ps, systemctl, journalctl)
- Networking basics (IP, DNS, ports)
- SSH and remote connections
- Package management (apt, yum)
- System services and systemd

**Key Commands to Practice:**
```bash
# File operations
ls -la, cd, mkdir, rm, cp, mv, grep, sed, awk

# User & permissions
sudo, chmod, chown, useradd, passwd

# Process management
ps aux, top, kill, systemctl status/start/stop/restart

# Network
ifconfig, ip addr, ping, curl, nslookup, dig, netstat, ss

# System info
uname -a, df -h, free -h, uptime, whoami

# Log inspection
journalctl, tail -f /var/log/...
```

**Practice Activity:**
- Set up a Linux VM (Ubuntu or CentOS)
- Practice SSH into it
- Become comfortable with text editors (vim)
- Write a simple bash script

---

## Phase 2: Container Fundamentals (1-2 weeks)

### Docker & Container Basics
Kubernetes orchestrates containers, so understand them first.

**Topics to Study:**
- Docker images and registries
- Running containers (docker run)
- Container networking
- Volumes and storage in containers
- Environment variables and configuration
- Container logs and debugging

**Key Docker Commands:**
```bash
# Image operations
docker pull, docker images, docker build, docker tag, docker push

# Container operations
docker run, docker ps, docker stop, docker rm, docker inspect

# Debugging
docker logs, docker exec -it, docker cp

# Networking
docker network ls, docker network inspect

# Clean up
docker system prune
```

**Practice Activity:**
- Build a simple Docker image
- Run containers with various options
- Use volumes to persist data
- Understand container networking
- Practice debugging container issues

---

## Phase 3: Kubernetes Fundamentals (2-3 weeks)

### Core Kubernetes Concepts
Now that you understand Linux and containers, learn Kubernetes basics.

**Topics to Study:**

#### 3.1 Kubernetes Architecture
- Master node components (API server, etcd, scheduler, controller-manager)
- Worker node components (kubelet, kube-proxy, container runtime)
- How components communicate

#### 3.2 Basic API Objects
- Pods (smallest deployable unit)
- ReplicaSets and Deployments
- Services (ClusterIP, NodePort, LoadBalancer)
- Namespaces
- ConfigMaps and Secrets

#### 3.3 kubectl Essentials
```bash
# Most important commands
kubectl get, kubectl describe, kubectl logs, kubectl exec
kubectl apply, kubectl delete, kubectl edit
kubectl create, kubectl run
kubectl rollout, kubectl scale
```

**Practice Activity:**
- Set up local Kubernetes (minikube, kind, or kubeadm)
- Create pods directly
- Deploy applications with Deployments
- Expose services
- Use ConfigMaps and Secrets
- Practice kubectl commands daily

---

## Phase 4: Exam Domain Study (4-6 weeks)

Now study each exam domain in depth. The website covers all these topics comprehensively.

### Domain 1: Cluster Architecture (25%) - 1.5 weeks
**Study in this order:**
1. Manage RBAC
2. Prepare infrastructure & prerequisites
3. Create clusters with kubeadm
4. Manage cluster lifecycle
5. High-availability clusters
6. Extension interfaces (CNI, CSI, CRI)
7. CRDs and Operators

**Key Lab Practice:**
- Create cluster from scratch with kubeadm
- Set up 3-node HA cluster
- Configure RBAC roles and bindings
- Verify RBAC with `auth can-i`
- Install CNI plugin
- Understand etcd basics

### Domain 2: Services & Networking (20%) - 1.5 weeks
**Study in this order:**
1. Pod connectivity model
2. Service types and endpoints
3. Network policies
4. DNS and CoreDNS
5. Ingress controllers
6. Service discovery

**Key Lab Practice:**
- Create services of each type
- Test connectivity between pods
- Implement network policies
- Configure ingress for routing
- Troubleshoot DNS issues
- Fix unreachable services

### Domain 3: Workloads & Scheduling (15%) - 1 week
**Study in this order:**
1. Deployments and rolling updates
2. ConfigMaps and Secrets
3. Pod autoscaling (HPA)
4. Resource requests and limits
5. Node affinity and pod affinity
6. Pod admission and scheduling

**Key Lab Practice:**
- Create and update deployments
- Implement rolling updates and rollbacks
- Use ConfigMaps and Secrets
- Configure HPA with metrics
- Set resource requests/limits
- Apply node/pod affinity rules

### Domain 4: Storage (10%) - 1 week
**Study in this order:**
1. Volume types and access modes
2. Persistent volumes and claims
3. Storage classes and dynamic provisioning
4. Reclaim policies
5. StatefulSets for stateful apps

**Key Lab Practice:**
- Create PVs and PVCs
- Mount volumes in pods
- Create storage classes
- Test dynamic provisioning
- Understand reclaim policies
- Troubleshoot storage issues

### Domain 5: Troubleshooting (30%) - 2 weeks
**Study in this order:**
1. Cluster troubleshooting
2. Node diagnostics
3. Component troubleshooting (API server, scheduler, controller, etcd)
4. Pod troubleshooting
5. Container logging
6. Resource monitoring
7. Network troubleshooting
8. Service debugging

**Key Lab Practice:**
- Break components intentionally and fix
- Diagnose node status issues
- Troubleshoot pod failures
- Fix networking problems
- Debug service connectivity
- Analyze logs and metrics
- Troubleshoot etcd issues

---

## Phase 5: Practice & Reinforcement (2-3 weeks)

### Practice Questions
1. Start with the **30 practice questions** on this website
2. Begin with easy questions
3. Move to medium, then hard
4. Focus on weak domains with targeted questions

### Flashcard Review
1. Use the **35 flashcards** for quick recall
2. Review daily for 15-20 minutes
3. Focus on terminology and key concepts
4. Test yourself before looking at answers

### Hands-On Labs
1. Create your own clusters from scratch
2. Intentionally break components and fix them
3. Practice troubleshooting scenarios
4. Time yourself to simulate exam pressure

### Domain-Specific Practice
Focus on the **troubleshooting domain** (30%) most heavily:
- Troubleshoot node issues
- Fix failed deployments
- Debug networking problems
- Resolve pod failures
- Fix service connectivity

---

## Phase 6: Mock Exams & Final Prep (1-2 weeks)

### Week Before Exam

**Days 1-3:**
- Take full-length mock exams
- Time yourself strictly (2 hours)
- Identify weak areas
- Review explanations for wrong answers

**Days 4-5:**
- Light review of weak areas
- Practice 2-3 specific topics
- Get good sleep
- Reduce study intensity

**Day 6:**
- Light review only
- Prepare exam environment (desk, lighting, ID, etc.)
- Test camera and internet
- Get excellent sleep

**Exam Day:**
- Login early (30 minutes before)
- Review all tasks before starting
- Manage time by task weight
- Skip stuck tasks and return later

---

## 📊 Study Time Breakdown

**Recommended schedule:** 2-3 hours daily for 8-12 weeks

| Phase | Duration | Focus | Hours |
|-------|----------|-------|-------|
| Prerequisites | 1-2 weeks | Linux & Docker | 20-30 |
| Kubernetes Basics | 2-3 weeks | Core concepts | 30-45 |
| Cluster Architecture | 1.5 weeks | RBAC, kubeadm, HA | 20-25 |
| Networking | 1.5 weeks | Services, DNS, Policies | 20-25 |
| Workloads | 1 week | Deployments, ConfigMaps, HPA | 15-20 |
| Storage | 1 week | PV, PVC, StorageClass | 15-20 |
| Troubleshooting | 2 weeks | Diagnostics, debugging | 25-35 |
| Practice & Labs | 2-3 weeks | Questions, mock exams | 30-45 |
| **Total** | **8-12 weeks** | **Full preparation** | **180-250 hours** |

---

## ✅ Daily Study Routine

### Morning Session (1-1.5 hours)
- Watch video or read topic documentation
- Take notes on key concepts
- Review flashcards

### Afternoon Session (1-1.5 hours)
- Hands-on labs for the topic
- Create resources, troubleshoot issues
- Practice kubectl commands

### Evening Session (30-45 minutes)
- Review notes and flashcards
- Answer practice questions on topic
- Plan next day's study

### Weekend (optional)
- Take a full mock exam
- Review weak areas from the week
- Prepare for next week

---

## 🎯 Milestones & Checkpoints

### End of Phase 1 (Linux + Docker)
- [ ] Comfortable with Linux command line
- [ ] Can build and run Docker images
- [ ] Understand container networking

### End of Phase 2 (Kubernetes Basics)
- [ ] Can create pods and deployments
- [ ] Can expose services
- [ ] Know kubectl basic commands
- [ ] Comfortable with YAML syntax

### End of Phase 3 (Domain Study)
- [ ] Cluster Architecture: Can set up multi-node cluster
- [ ] Networking: Can troubleshoot service connectivity
- [ ] Workloads: Can update deployments safely
- [ ] Storage: Can create PV/PVC and use storage classes
- [ ] Troubleshooting: Can diagnose common issues

### End of Phase 4 (Practice)
- [ ] Score 80%+ on practice questions
- [ ] All flashcards reviewed regularly
- [ ] Can solve lab problems in time

### Pre-Exam (Mock Exams)
- [ ] Score 70%+ on mock exams
- [ ] Consistently finish within 2 hours
- [ ] Comfortable with exam environment

---

## 🚀 Exam Day Checklist

### Week Before
- [ ] Check exam date and time
- [ ] Verify test environment requirements
- [ ] Test camera and microphone
- [ ] Prepare ID documents
- [ ] Clear desk of non-essentials

### Day Before
- [ ] Light review only (1 hour max)
- [ ] Check room setup (desk, lighting)
- [ ] Get good sleep (8+ hours)
- [ ] Prepare simple breakfast/snacks

### Exam Morning
- [ ] Eat good breakfast
- [ ] Use bathroom before exam
- [ ] Clear desk and close distractions
- [ ] Login 30 minutes early
- [ ] Read all instructions carefully

---

## 📌 Important Tips

1. **Hands-on is Key:** 70% of your preparation should be actual lab work
2. **Time Matters:** Practice under time pressure (2-hour limit)
3. **Read Carefully:** Misreading costs points; read questions twice
4. **Test Your Work:** Always verify your solution after implementing it
5. **Know When to Quit:** If stuck > 5 mins, skip and come back later
6. **Use Allowed Docs:** Practice with official Kubernetes docs during prep
7. **Multiple Attempts OK:** You have one free retake included
8. **Build Confidence:** Each lab and question builds real skills
9. **Stay Calm:** Proctored exams are intimidating but designed fairly
10. **Just Do It:** At some point, stop studying and take the exam

---

## 🎓 After the Exam

**Passed?** 🎉
- Celebrate your achievement
- Update LinkedIn and resume
- Next step: Consider CKS (security specialist)

**Didn't Pass?**
- Review weak domains
- Do targeted practice in those areas
- Schedule retake (2-3 weeks out)
- Use your free retake strategically
- You've got this! Second attempt is usually successful.

---

## 📚 Resource Summary

**On This Website:**
- Complete study materials for all 5 domains
- 30 practice questions (easy, medium, hard)
- 35 flashcards for quick review
- Exam alignment guide
- Exam tips and strategy guide

**External Resources:**
- Official Kubernetes docs: https://kubernetes.io/docs/
- CKA Exam Info: https://www.cncf.io/certification/cka/
- Exam Handbook: https://docs.linuxfoundation.org/tc-docs/certification/certification-and-compliance-manual
- KodeKloud Labs: https://kodekloud.com/studio/labs/kubernetes

---

**Start Date:** _______________  
**Target Exam Date:** _______________  
**Exam Scheduled:** _______________

Good luck on your CKA journey! 🚀 You've got the resources; now put in the work.
