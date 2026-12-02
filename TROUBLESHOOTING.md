# Kubernetes Troubleshooting: interview + real life

Interview mein sabse zyada poocha jaata hai: **"X kaam nahi kar raha, aap kaise troubleshoot karoge?"**
Interviewer jawab se zyada **tareeka** dekhta hai. Isliye ek fixed framework yaad karo aur har baar wahi bolo.

---

## 1. Framework: upar se neeche (bolne layak)

> "Main pehle symptom confirm karunga, phir request ke raaste mein ek-ek layer check karunga:
> **Ingress → Service → Endpoints → Pod → Container → Node**. Har layer pe pehle `get`, phir `describe` (Events),
> phir `logs`, phir andar se test (`exec` / temporary pod). Jo layer fail mili, wahan root cause dhoondh ke fix karunga,
> aur fix ke baad verify karunga ki dobara na ho (probe, alert, limit)."

| Step | Command | Kya dekhna hai |
|---|---|---|
| 1. Status | `kubectl get pods -o wide` | STATUS, READY, RESTARTS, NODE |
| 2. Events | `kubectl describe pod <p>` (neeche Events) | Scheduling, image pull, probe fail, OOM, mount |
| 3. Namespace events | `kubectl get events --sort-by=.lastTimestamp` | Saari warnings ek jagah |
| 4. Logs | `kubectl logs <p> [-c c] [--previous]` | App ka error; `--previous` = crash se pehle wala container |
| 5. Andar se | `kubectl exec -it <p> -- sh` / `kubectl run tmp --rm -it --image=busybox:1.36 -- sh` | DNS, port, env vars, file |
| 6. Service chain | `kubectl get svc,endpointslices` | Endpoints khaali = selector/readiness problem |
| 7. Node | `kubectl describe node <n>`, `kubectl top node` | NotReady, pressure, taints, allocatable |
| 8. Config | `kubectl get <obj> -o yaml` | Typo, galat port/naam/namespace |

---

## 2. Pod STATUS se seedha shak

| STATUS / Symptom | Matlab | Sabse common wajah | Command |
|---|---|---|---|
| `Pending` | Koi node nahi mila | CPU/memory kam, taint, nodeSelector/affinity, PVC Pending, quota | `describe pod` → `FailedScheduling` |
| `ContainerCreating` (atka) | Container ban nahi pa raha | Volume mount, Secret/ConfigMap missing (volume mein), CNI | `describe pod` |
| `CreateContainerConfigError` | Container config galat | env mein ConfigMap/Secret ya key missing | `describe pod` → `couldn't find key` / `not found` |
| `ErrImagePull` / `ImagePullBackOff` | Image nahi mili | Galat naam/tag, private registry login, arch mismatch | `describe pod` → `Failed to pull image` |
| `CrashLoopBackOff` | Start → crash → wait → repeat | App error, config missing, galat command, DB connect fail | `logs --previous`, exit code |
| `OOMKilled` / exit 137 | Memory limit cross | Limit kam, memory leak | `describe pod` → Last State |
| Exit code 1 | App ne khud error se exit kiya | Code/config | `logs --previous` |
| Running, READY `0/1` | Readiness fail | Galat path/port, dependency down | `describe pod` → `Readiness probe failed` |
| RESTARTS badhte ja rahe | Liveness fail ya crash | Galat liveness port/path, slow start (startupProbe nahi) | `describe pod` → `Liveness probe failed` |
| `Terminating` (atka) | Delete nahi ho raha | Finalizer, node down | `get -o yaml` → finalizers |
| `Evicted` | Node ne nikala | Node pe disk/memory pressure | `describe node` → Conditions |

---

## 3. Object ke hisaab se: "ye kaam nahi kar raha"

### Deployment rollout atka
1. `kubectl rollout status deploy/x`, `kubectl get rs`: naya RS ke pods kis state mein?
2. Naye pod ka `describe`: image pull? Pending? readiness?
3. `maxUnavailable: 0` hai to purane pods chalte rahenge (achha), naye fix karo ya `kubectl rollout undo`.

### Service se connect nahi hota
1. `kubectl get endpointslices -l kubernetes.io/service-name=<svc>`
   - **Khaali** → selector aur pod labels match nahi (Lab 01) ya pods ready nahi (Lab 05)
   - **Bhare hue par refused** → `targetPort` galat (Lab 02), app us port pe sun nahi raha
2. Andar se test: `kubectl run tmp --rm -it --image=busybox:1.36 -- wget -qO- http://<svc>.<ns>:<port>`
3. Naam resolve nahi hota → DNS (Lab 08), namespace galat (doosre namespace mein `<svc>.<ns>`)

### Ingress pe 404 / 502 / 503
| Code | Matlab | Check |
|---|---|---|
| Kuch nahi / connection refused | Controller tak hi nahi pahunche | Controller pods, LB/NodePort, DNS |
| 404 | Koi rule match nahi | `ingressClassName` sahi? (`kubectl get ingressclass`), host/path, `pathType` |
| Galat app ka page | Aapka rule kisi controller ne nahi uthaya, doosre Ingress ka catch-all `/` jawab de raha hai | `ingressClassName` (Lab 03), host header |
| 503 | Rule mila par Service ke ready pods nahi | endpoints, readiness |
| 502 / 504 | Pod tak gaya par jawab nahi/galat port | Service port/targetPort, app crash, timeouts |
Controller ke logs: `kubectl logs -n traefik deploy/traefik` (EKS: ALB target group health, `kubectl describe ingress`).

### ConfigMap/Secret badla par app mein nahi aaya
env vars pod start pe hi padhte hain. `kubectl rollout restart deploy/x`. (Volume mount wali files ~1 min mein update hoti hain, `subPath` wali nahi.)

### PVC Pending
`kubectl describe pvc`: StorageClass exist karti hai? (`kubectl get sc`, Lab 06). `WaitForFirstConsumer` mein pod
schedule hone tak Pending normal hai. EKS: EBS CSI driver / Auto Mode, AZ mismatch.

### HPA `<unknown>` / scale nahi hota
1. metrics-server chal raha hai? `kubectl top pods`
2. Container mein `resources.requests.cpu` hai? (Lab 07, `missing request for cpu`)
3. `maxReplicas` tak pahunch gaya? Pods Pending (node full)? → Cluster Autoscaler / Auto Mode.

### DNS fail (`bad address`, `could not resolve`)
1. `kubectl get pods -n kube-system -l k8s-app=kube-dns` (CoreDNS chal raha hai?)
2. Pod ke andar `cat /etc/resolv.conf`
3. NetworkPolicy egress ne UDP/TCP 53 block to nahi kiya? (Lab 08)
4. Poora naam try karo: `<svc>.<ns>.svc.cluster.local`

### Forbidden (RBAC)
`kubectl auth can-i <verb> <resource> --as=system:serviceaccount:<ns>:<sa> -n <ns>`.
Role mein `resources` plural aur sahi `apiGroups`? RoleBinding sahi namespace/ServiceAccount? (Lab 10)

### Pods restart loop (liveness)
`describe pod` → `Liveness probe failed: connection refused` → probe ka port/path galat (Lab 09), ya app slow
start (startupProbe lagao, ya `initialDelaySeconds`).

### Node `NotReady`
1. `kubectl describe node`: Conditions (MemoryPressure, DiskPressure, PIDPressure, Ready=Unknown)
2. Node pe kubelet/container runtime down? (`systemctl status kubelet`, `journalctl -u kubelet`)
3. Kubernetes ~5 min baad us node ke pods doosre nodes pe le aata hai (toleration `node.kubernetes.io/unreachable` 300s).
Demo (kind): `docker stop oneshot-worker2` → `kubectl get nodes -w` → NotReady → `docker start oneshot-worker2`.

### App slow hai
`kubectl top pods`: CPU limit pe atka (throttling)? → limit badhao / HPA. Memory limit ke paas? → OOM ka khatra.
Readiness flapping? Downstream (DB/Redis) slow? Node overloaded (`kubectl top node`)?

---

## 4. Labs: jawab (pehle khud try karo!)

| Lab | Symptom | Root cause | Kaise mila | Fix |
|---|---|---|---|---|
| 01 | Service se kuch nahi milta | Service `selector: app=webapp`, pods `app=web` | `get endpointslices` khaali, `get pods --show-labels` | selector `app: web` |
| 02 | Endpoints hain par connection refused | `targetPort: 8080`, nginx 80 pe | `describe svc` TargetPort vs containerPort | `targetPort: 80` |
| 03 | `blog.local` pe blog ki jagah shop ka page | `ingressClassName: nginx` cluster mein hai hi nahi, to blog ka rule kisi controller ne uthaya hi nahi; shop ka catch-all `/` rule jawab de raha hai | `kubectl get ingressclass` (sirf traefik), `kubectl describe ingress blog` (ADDRESS khaali) | `ingressClassName: traefik` |
| 04 | Pod start nahi, logs khaali | ConfigMap `worker-config` exist nahi karta | STATUS `CreateContainerConfigError`, `describe` | ConfigMap banao |
| 05 | Running par 0/1, traffic nahi | readiness `/healthz` nginx pe 404 | `describe pod` → `Readiness probe failed: 404` | path `/` (ya app mein /healthz) |
| 06 | DB pod Pending | PVC ki StorageClass `fast-ssd` exist nahi | `describe pvc` | sahi StorageClass (`kubectl get sc`) |
| 07 | HPA `<unknown>` | container mein CPU request nahi | `describe hpa` → `missing request for cpu` | `resources.requests.cpu` do |
| 08 | DNS fail | NetworkPolicy egress mein port 53 allowed nahi | `exec nslookup` fail, `get networkpolicy` | kube-dns ko UDP/TCP 53 allow |
| 09 | Har minute restart | liveness port 8080, app 80 pe | `describe pod` → `Liveness probe failed` | liveness port 80 |
| 10 | Forbidden | Role mein `resources: ["pod"]` (singular) | `auth can-i` → no | `resources: ["pods"]` |
| 11 | 3 mein se 1 Pending | Har pod 6 CPU maangta, node pe 8 | `describe pod` → `Insufficient cpu` | sahi requests (ya bade nodes / autoscaler) |
| 12 | Node NotReady | Node (kubelet) band | `get nodes`, `describe node` | node/kubelet wapas, pods reschedule |

---

## 5. Interview mein jawab ka format (STAR jaisa)

1. **Clarify:** "Kya poori app down hai ya kuch users? Kab se? Kya badla tha (deploy/config)?"
2. **Framework:** layer by layer, upar wali commands naam lekar
3. **Hypothesis + check:** "Endpoints khaali hain to selector ya readiness. Labels compare karunga..."
4. **Fix + verify:** "Selector theek kiya, endpoints aa gaye, curl 200."
5. **Prevent:** "Isko pakadne ke liye alert / probe / CI check / policy lagaunga."

"Pehle `kubectl rollout undo` karke users ko bachaunga, phir root cause dhoondhunga" bolna senior wala jawab hai.
