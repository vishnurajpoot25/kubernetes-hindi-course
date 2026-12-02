# Kubernetes Interview: 30 sawaal (Hindi jawab)

Har jawab 30-60 second mein bolne layak. Bracket mein video ka chapter, jahan live demo hai.

## Basics

**1. Kubernetes kya hai aur kyun chahiye?**
Container orchestrator. Docker ek container chalata hai. Kubernetes 100 servers pe 1000 containers chalata hai,
crash pe restart, load pe scale, bina downtime update, aur traffic baantne ka kaam khud karta hai. (Ch 1)

**2. Control plane ke components batao.**
- **kube-apiserver:** sabka gate (kubectl isi se baat karta hai)
- **etcd:** saara state (key-value DB)
- **kube-scheduler:** pod ke liye node chunta hai
- **kube-controller-manager:** desired state ko actual banane wale controllers (ReplicaSet, Node, Job...)
- **cloud-controller-manager:** cloud (LB, disks) se baat
(Ch 2)

**3. Worker node pe kya chalta hai?**
**kubelet** (pods chalata hai, probes check karta hai), **kube-proxy** (Service ke network rules), **container
runtime** (containerd). (Ch 2, 15b)

**4. `kubectl apply -f deploy.yaml` ke baad kya-kya hota hai?**
1. apiserver validate karke etcd mein likhta hai.
2. Deployment controller ek ReplicaSet banata hai, aur ReplicaSet controller pods.
3. Scheduler har pod ko node deta hai.
4. Us node ka kubelet image pull karke container chalata hai.
5. Readiness pass hone par Service/EndpointSlice mein IP judta hai.
(Ch 2)

**5. Pod vs Container vs Deployment?**
Container = ek process ki image. Pod = ek ya zyada containers jo IP aur volumes share karte hain (sabse chhoti
unit). Deployment = pods ko manage karta hai (replicas, rolling update, rollback) ReplicaSet ke through. (Ch 5-7)

**6. ReplicaSet aur Deployment mein fark?**
ReplicaSet sirf N copies rakhta hai. Deployment ReplicaSets ka manager hai: har update pe naya RS banata hai, isliye
rollback possible hai. Seedha ReplicaSet kabhi nahi banate. (Ch 6-7)

**7. Labels aur selectors kya hain? Annotations se fark?**
Labels = key-value stickers. Service/Deployment/NetworkPolicy inhi se pods chunte hain. Annotations = extra info
(change-cause, ALB settings), selection ke liye nahi. (Ch 4b, 6)

## Networking

**8. Service ke types?**
ClusterIP (andar se, default), NodePort (har node ka 30000-32767 port), LoadBalancer (cloud LB), ExternalName
(DNS alias). Headless (`clusterIP: None`) = DNS seedha pod IPs (StatefulSet). (Ch 8)

**9. Service ka ClusterIP asal mein kahan hai?**
Kisi interface pe nahi. kube-proxy har node pe iptables/IPVS rules likhta hai jo us virtual IP ka traffic pod IPs
pe bhej dete hain. (Ch 15b, live `iptables` output)

**10. Pod doosre node ke pod se kaise baat karta hai?**
CNI plugin (kindnet, AWS VPC CNI, Calico, Cilium) har pod ko unique IP deta hai aur nodes ke beech routing karta
hai. Kubernetes ka rule: har pod bina NAT ke har pod tak pahunch sakta hai. (Ch 15b)

**11. DNS kaise kaam karta hai?**
CoreDNS. Service ka naam `<service>.<namespace>.svc.cluster.local`. Same namespace mein sirf `backend` kaafi hai,
kyunki `/etc/resolv.conf` mein search domains hote hain. (Ch 8, 15b)

**12. Ingress vs LoadBalancer Service?**
LoadBalancer = har Service ka alag cloud LB (mehenga, L4). Ingress = ek LB, path/host ke rules se kai Services
(L7). Ingress ko ek controller chahiye (Traefik, ALB). Naya standard: Gateway API. (Ch 15)

**13. NetworkPolicy kya hai? Default behaviour?**
Pods ka firewall. Default: sab allowed. Jab koi policy pod ko select karti hai to sirf likha hua traffic allowed.
CNI support zaroori hai. (Ch 18c)

## Config, storage, resources

**14. ConfigMap vs Secret? Secret safe hai?**
Dono key-value config. Secret base64 hai, encryption nahi. Safe banane ke liye: etcd encryption at rest, RBAC se
access band, external secret manager (AWS Secrets Manager + External Secrets). (Ch 9)

**15. PV, PVC, StorageClass?**
PV = asli disk. PVC = pod ki "mujhe 2Gi chahiye" request. StorageClass = disk apne aap banane ka tareeka
(dynamic provisioning, jaise EBS gp3). (Ch 13)

**16. StatefulSet kab aur Deployment se fark?**
Databases jaise stateful apps ke liye. Fixed naam (mysql-0), fixed DNS, har pod ki apni PVC, order mein
start/stop. (Ch 13-14)

**17. requests vs limits? CPU aur memory limit cross hone pe kya hota hai?**
Request = guarantee (scheduling isi se). Limit = maximum. CPU cross = throttle (slow). Memory cross = OOMKilled
(exit 137). (Ch 11)

**18. QoS classes?**
Guaranteed (requests = limits), Burstable (kuch diya), BestEffort (kuch nahi). Node pe memory kam ho to pehle
BestEffort maare jaate hain. (Ch 11)

**19. Liveness vs Readiness vs Startup probe?**
Liveness fail = restart. Readiness fail = traffic band (restart nahi). Startup = slow start apps ke liye, tab tak
baaki probes ruke rehte hain. Galti: liveness mein DB check daalna (DB gira to saare pods restart loop). (Ch 12, 14)

## Scaling, deploy, scheduling

**20. HPA kaise decide karta hai?**
metrics-server se usage. `desired = ceil(current × usage / target)`. 2 pods, CPU 150% of request, target 60%
→ 5 pods. Requests set na hon to CPU % ka HPA kaam nahi karta. (Ch 16)

**21. HPA vs VPA vs Cluster Autoscaler/Karpenter?**
HPA = pods ki ginti. VPA = ek pod ke requests badalna. Cluster Autoscaler / Karpenter / EKS Auto Mode = nodes ki
ginti (Pending pods dekh ke). (Ch 16, 21d)

**22. Rolling update zero-downtime kaise?**
`maxUnavailable: 0`, `maxSurge: 1`, readiness probe, preStop sleep + graceful SIGTERM handling. Rollback:
`kubectl rollout undo`. (Ch 7, 16)

**23. Blue-green vs Canary?**
Blue-green: do poore versions, Service selector ek jhatke mein switch (turant rollback, double resources). Canary:
naya version thode % traffic ko, phir dheere-dheere badhao. (Ch 18f)

**24. Taints/tolerations vs nodeAffinity?**
Taint = node logon ko door rakhta hai. Toleration = pod ko ijazat (bhejta nahi). nodeAffinity = pod khud kuch nodes
chunta hai. Dedicated nodes (GPU) ke liye dono saath. (Ch 18d)

**25. DaemonSet, Job, CronJob kab?**
DaemonSet = har node pe ek (logs, monitoring). Job = ek baar ka kaam (migration). CronJob = schedule pe Job. (Ch 17)

## Security & operations

**26. RBAC samjhao.**
Role/ClusterRole (kya kar sakte ho) + RoleBinding/ClusterRoleBinding (kisko). Subjects: User, Group,
ServiceAccount. Check: `kubectl auth can-i`. (Ch 18)

**27. Container ko secure kaise karoge?**
Non-root, readOnlyRootFilesystem, drop ALL capabilities, no privilege escalation, namespace pe Pod Security
"restricted", image scanning, NetworkPolicy, least-privilege ServiceAccount. (Ch 18b)

**28. etcd backup kyun aur kaise?**
etcd = poore cluster ka state. Gaya to cluster gaya. `etcdctl snapshot save` (restore: `etcdutl snapshot restore`).
EKS mein AWS manage karta hai. (Ch 19b)

## Scenario (live terminal ke saath)

**29. Pod `Pending` hai. Kya karoge?**
`kubectl describe pod` → Events. Common: insufficient CPU/memory (requests kam karo / nodes badhao), taint bina
toleration ke, nodeSelector/affinity match nahi, PVC bound nahi, quota exceed. (Ch 19, 18d, 10)

**30. Pod `CrashLoopBackOff` / app chalta hai par traffic nahi aa raha. Kya karoge?**
CrashLoop: `kubectl logs --previous`, exit code (137 = OOM, 1 = app error), env/config/secret missing.
Traffic nahi: readiness probe fail? `kubectl get endpointslices` khaali? Service selector aur pod labels match?
targetPort sahi? Ingress path/class sahi? NetworkPolicy block to nahi kar rahi? (Ch 19)

---

**Bonus (bolne layak):** Gateway API (Ingress ka successor), Helm vs Kustomize, GitOps (Argo CD), service mesh
(Istio/Linkerd), observability (Prometheus + Grafana), `kubectl drain` + PodDisruptionBudget (Ch 21d).
