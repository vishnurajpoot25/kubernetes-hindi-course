# Kubernetes Complete Series (Hindi): Code Improve

Goal: Kubernetes zero se senior-level interview + CKA tak. Har part ek alag video, sab ek hi app (K8s Shop) pe,
taaki viewer ek ke baad ek dekhta rahe. Har part ke end mein agle part ka hook.

| Part | Video | Length | Kiske liye | Status |
|---|---|---|---|---|
| 1 | Kubernetes One Shot: zero se AWS EKS tak | ~4h 15m | Beginner -> fresher/junior interview | Files + demos ready, tested (kind) |
| 2 | Production Kubernetes: monitoring, logs, CI/CD, GitOps, TLS | ~3h | Junior -> mid (2-4 saal) | Banana hai |
| 3 | Advanced Kubernetes: internals, operators, service mesh, security, troubleshooting labs | ~3h | Mid -> senior / SRE | Banana hai |
| 4 | CKA / CKAD exam prep: kubeadm cluster, speed drills, mock exam | ~2h 30m | Certification | Banana hai |

---

## Part 1: Kubernetes One Shot (ready)

Docker crash course, architecture, YAML anatomy, Pod, ReplicaSet, Deployment (rolling update/rollback), Services
+ DNS, ConfigMap/Secret, Namespace/Quota/LimitRange, requests/limits/QoS/OOMKilled, probes, StatefulSet + PV/PVC/
StorageClass, Kustomize, Ingress, networking internals (CNI, kube-proxy, CoreDNS), HPA, DaemonSet/Job/CronJob,
RBAC, Pod Security, NetworkPolicy, scheduling (taints/tolerations/affinity), init + sidecar, blue-green + canary,
debugging, etcd backup/kubeconfig/upgrade, Helm, AWS EKS (Auto Mode, ECR, ALB, EBS, node autoscaling, PDB/drain),
cleanup, 30 interview questions. Details: `VIDEO-PLAN.md`, `GUIDE.md`.

## Part 2: Production Kubernetes

| # | Chapter | Kya seekhenge |
|---|---|---|
| 1 | Production ka matlab | Part 1 recap, "chal raha hai" vs "production ready" checklist |
| 2 | App ko observable banao | `/metrics` endpoint (prom-client), structured JSON logs, request id |
| 3 | Prometheus | kube-prometheus-stack (Helm), scrape, ServiceMonitor, PromQL basics (rate, sum by, histogram_quantile) |
| 4 | Grafana dashboards | Cluster + app dashboard: RPS, error %, p95 latency, CPU/memory, pod restarts |
| 5 | Alerting | PrometheusRule (high error rate, pod crashlooping, high latency), Alertmanager routing (Slack/email) |
| 6 | Logs | Loki + Grafana Alloy, LogQL, logs aur metrics ek dashboard mein |
| 7 | Tracing (intro) | OpenTelemetry concept, traces vs metrics vs logs |
| 8 | Gateway API | Ingress ka successor: GatewayClass, Gateway, HTTPRoute, traffic splitting (canary by weight), header routing |
| 9 | TLS / HTTPS | cert-manager, Issuer/ClusterIssuer, Certificate, Let's Encrypt (EKS) vs self-signed (kind) |
| 10 | Secrets properly | Sealed Secrets (git mein safe), External Secrets + AWS Secrets Manager (EKS) |
| 11 | CI/CD | GitHub Actions: test, Docker build, image scan (Trivy), ECR push via OIDC (no access keys) |
| 12 | GitOps | Argo CD: Application, auto-sync, self-heal, rollback via git revert, app-of-apps |
| 13 | Autoscaling deep | VPA (recommendations), KEDA (queue/cron based scaling), Karpenter / Auto Mode node pools |
| 14 | Reliability | PDB, topology spread across zones, graceful shutdown, resource right-sizing, priority classes |
| 15 | Backup & DR | Velero: namespace backup + restore, PV snapshots |
| 16 | Cost | requests right-sizing, Spot nodes, OpenCost |
| 17 | Interview: 25 production sawaal | |

## Part 3: Advanced Kubernetes

| # | Chapter | Kya seekhenge |
|---|---|---|
| 1 | API internals | API groups, watch, informers, resourceVersion, admission (mutating/validating) |
| 2 | CRD + Operator | apni CRD likho, ek chhota operator (controller loop) banao, CloudNativePG jaisa real operator use karo |
| 3 | Admission policies | ValidatingAdmissionPolicy (CEL), Kyverno: "latest tag mana", "requests zaroori" |
| 4 | Supply chain security | Trivy scan, image signing (cosign), SBOM, private registry, imagePullSecrets |
| 5 | Security deep | RBAC audit, ServiceAccount tokens, IRSA / EKS Pod Identity, secrets encryption at rest, audit logs |
| 6 | Service mesh | Istio/Linkerd: sidecar vs ambient, mTLS, retries, traffic shifting, observability |
| 7 | Networking deep | CNI comparison (VPC CNI, Calico, Cilium/eBPF), kube-proxy iptables vs IPVS vs nftables, NetworkPolicy egress |
| 8 | Storage deep | CSI, volume snapshots, expansion, ReadWriteMany (EFS), StatefulSet scaling issues |
| 9 | Scheduling deep | priority & preemption, pod overhead, descheduler, topology-aware routing |
| 10 | Troubleshooting labs | Node NotReady, DNS fail, disk pressure/evictions, cert expiry, stuck Terminating/finalizers, CrashLoop without logs, Service no endpoints, HPA unknown metrics |
| 11 | Multi-cluster & multi-tenancy | namespaces vs clusters, vcluster idea, Argo CD multi-cluster |
| 12 | Interview: 25 senior / SRE sawaal (system design style) | |

## Part 4: CKA / CKAD prep

| # | Chapter | Kya seekhenge |
|---|---|---|
| 1 | Exam format + tips | time management, aliases, `kubectl explain`, docs bookmark, imperative commands |
| 2 | kubeadm cluster from scratch | VMs pe control plane + worker, CNI install, join |
| 3 | Cluster upgrade hands-on | kubeadm upgrade, drain/uncordon |
| 4 | etcd backup + restore hands-on | snapshot save + restore, static pods |
| 5 | Troubleshooting (CKA 30%) | kubelet down, wrong static pod manifest, broken kubeconfig |
| 6 | Speed drills | 40 chhote tasks, timer ke saath |
| 7 | Mock exam | 17 sawaal, 2 ghante format, live solve |

---

## Production order

1. Part 1: narration script + recordings (abhi)
2. Part 2: files + demos banao, kind pe test (jo AWS-only hai wo EKS pe recording ke time)
3. Part 3, Part 4 isi tarah
Har part: `projects/k8s-oneshot/partN/` (GUIDE, VIDEO-PLAN, files), `KEYWORDS.md` + checker har part ke YAML pe.
