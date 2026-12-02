# Kubernetes YAML keywords: har ek ka matlab (Hindi)

Is project ki har YAML file ka har keyword yahan hai. Video mein har chapter ka YAML **line-by-line** isi
list se samjhaya jayega. Koi bhi field bhool jao to terminal mein: `kubectl explain <object>.<field>`
(jaise `kubectl explain deployment.spec.strategy`).

Check script: `python3 tools/check_keywords.py` (YAML ka koi keyword yahan missing ho to batata hai).

---

## 1. Har YAML ke 4 top-level hisse

| Keyword | Matlab | Example |
|---|---|---|
| `apiVersion` | Ye object Kubernetes API ke kis group/version ka hai. Core cheezein `v1`, baaki `group/version` | `v1`, `apps/v1`, `autoscaling/v2` |
| `kind` | Object ka type: kya bana rahe ho | `Pod`, `Deployment`, `Service` |
| `metadata` | Object ki pehchaan: naam, namespace, labels, annotations | |
| `spec` | **Desired state**: hum kya chahte hain. Kubernetes isi ko sach banane mein laga rehta hai | |
| `status` | (hum nahi likhte) **Actual state**, Kubernetes bharta hai. `kubectl get -o yaml` mein dikhta hai | |
| `data` | ConfigMap/Secret ka content (key: value). Secret mein base64 | `DB_HOST: "mysql"` |
| `stringData` | Secret mein plain text likho, Kubernetes khud base64 kar deta hai | `DB_PASSWORD: supersecret` |
| `---` | Ek file mein kai objects alag karne ka separator | |

## 2. metadata ke andar

| Keyword | Matlab |
|---|---|
| `name` | Object ka naam (namespace ke andar unique) |
| `namespace` | Kis "folder" mein hai. Na likho to `default` |
| `labels` | Key-value "stickers" (`app: backend`). Selectors inhi se objects dhoondhte hain |
| `annotations` | Extra info, selection ke liye nahi. Tools/controllers padhte hain |
| `kubernetes.io/change-cause` | Annotation: rollout history mein "kya badla" dikhta hai |
| `storageclass.kubernetes.io/is-default-class` | Annotation: ye StorageClass default hai (PVC mein naam na likho to yahi) |
| `alb.ingress.kubernetes.io/healthcheck-path` | Annotation (EKS): ALB is path se pod ki health check karega |

## 3. Pod / container (`spec.containers[]`)

| Keyword | Matlab |
|---|---|
| `containers` | Pod ke andar chalne wale containers ki list |
| `name` | Container ka naam (logs/exec mein `-c` ke saath kaam aata hai) |
| `image` | Kaunsi Docker image chalani hai (`repo:tag`) |
| `imagePullPolicy` | Image kab download kare: `Always`, `IfNotPresent` (local hai to wahi), `Never` |
| `command` | Container ka entrypoint badlo (Docker `ENTRYPOINT`) |
| `args` | Command ke arguments (Docker `CMD`) |
| `ports` | Container kaunse ports pe sunta hai (documentation + naam dene ke liye) |
| `containerPort` | Container ke andar ka port (app 3000 pe sunta hai) |
| `name` (port ka) | Port ko naam do (`http`), probes/Service mein number ki jagah naam likh sakte ho |
| `env` | Ek-ek environment variable |
| `value` | env var ki seedhi value |
| `valueFrom` | Value kahin aur se lao: ConfigMap, Secret, ya pod ki khud ki info |
| `configMapKeyRef` / `secretKeyRef` | ConfigMap/Secret ki ek `key` se value |
| `key` | ConfigMap/Secret ke andar kaunsi key |
| `fieldRef` + `fieldPath` | Downward API: pod ki apni info (jaise `spec.nodeName` = kis node pe hoon) |
| `envFrom` | ConfigMap/Secret ki **saari** keys ek saath env vars bana do |
| `configMapRef` / `secretRef` | envFrom mein kaunsa ConfigMap/Secret |
| `volumeMounts` | Volume ko container ke andar kis folder pe lagana hai |
| `mountPath` | Woh folder (`/var/lib/mysql`) |
| `volumes` | Pod level pe volumes ki list (configMap, PVC, emptyDir...) |
| `configMap` (volume) | ConfigMap ki keys ko files bana ke mount karo |
| `items` | Sirf chuni hui keys, apne file naam (`path`) ke saath |
| `restartPolicy` | Container ruk gaya to: `Always` (default), `OnFailure`, `Never` |
| `terminationGracePeriodSeconds` | Band karte waqt SIGTERM ke baad itne second, phir SIGKILL |
| `lifecycle.preStop` | Band hone se **pehle** chalne wali command (yahan `sleep 5`: traffic hatne ka time) |
| `nodeSelector` | Pod sirf in labels wale nodes pe jaye (`kubernetes.io/arch: amd64`) |
| `topologySpreadConstraints` | Pods ko nodes/zones mein barabar faila do |
| `maxSkew` | Do nodes ke pod count mein max kitna fark chalega (1) |
| `topologyKey` | Kis label se "jagah" gino: `kubernetes.io/hostname` = node, `topology.kubernetes.io/zone` = zone |
| `whenUnsatisfiable` | Rule poora na ho to: `DoNotSchedule` (ruk jao) ya `ScheduleAnyway` (phir bhi chalao) |
| `labelSelector` | Kin pods pe ye rule lagega |

## 4. CPU / Memory (`resources`)

| Keyword | Matlab |
|---|---|
| `resources` | Container ko kitna CPU/memory chahiye |
| `requests` | **Minimum guarantee**. Scheduler isi se node chunta hai. HPA ka % isi pe |
| `limits` | **Maximum**. CPU zyada -> throttle (slow). Memory zyada -> **OOMKilled** |
| `cpu` | `1` = 1 core, `250m` = 0.25 core (m = milli) |
| `memory` | `128Mi` (mebibyte), `1Gi`. (`M`/`G` bhi chalta hai par `Mi`/`Gi` use karo) |
| QoS class | requests = limits -> `Guaranteed`; kuch diya -> `Burstable`; kuch nahi -> `BestEffort` (pehle maara jaata hai) |

## 5. Health checks (probes)

| Keyword | Matlab |
|---|---|
| `startupProbe` | App start ho gaya? Jab tak pass nahi, baaki probes ruke rehte hain (slow start apps) |
| `readinessProbe` | Traffic lene ke liye ready? Fail -> Service se naam hat jaata hai (restart NAHI) |
| `livenessProbe` | Zinda hai? Fail -> kubelet container **restart** karta hai |
| `httpGet` + `path` + `port` | HTTP GET karo, 200-399 = pass |
| `tcpSocket` | Sirf port khula hai ya nahi |
| `exec` + `command` | Container ke andar command chalao, exit 0 = pass |
| `initialDelaySeconds` | Pehli check se pehle kitna ruko |
| `periodSeconds` | Har kitne second mein check |
| `failureThreshold` | Lagatar kitni fail ke baad "fail" maano |

## 6. ReplicaSet / Deployment

| Keyword | Matlab |
|---|---|
| `replicas` | Kitne pods chahiye |
| `selector` + `matchLabels` | Kin labels wale pods is Deployment ke hain. **template ke labels se match hona zaroori** |
| `template` | Naya pod is "saanche" se banta hai (andar wahi `metadata` + `spec` jo Pod mein) |
| `strategy.type` | `RollingUpdate` (dheere-dheere, default) ya `Recreate` (sab band, phir sab naye) |
| `rollingUpdate.maxSurge` | Update ke time kitne **extra** pods ban sakte hain |
| `rollingUpdate.maxUnavailable` | Update ke time kitne pods **kam** ho sakte hain (0 = zero downtime) |
| `revisionHistoryLimit` | Kitne purane ReplicaSets rakho (rollback ke liye) |

## 7. Service

| Keyword | Matlab |
|---|---|
| `type` | `ClusterIP` (andar se, default), `NodePort` (har node ka port), `LoadBalancer` (cloud LB) |
| `selector` | Traffic kin labels wale pods ko jaye (Service mein seedha labels, `matchLabels` nahi) |
| `ports.port` | Service ka port (`backend:3000`) |
| `targetPort` | Pod ka port jahan traffic bhejna hai (number ya port ka naam) |
| `nodePort` | NodePort Service ka node pe port (30000-32767) |
| `protocol` | `TCP` (default) / `UDP` |
| `clusterIP: None` | **Headless** Service: koi virtual IP nahi, DNS seedha pod IPs deta hai (StatefulSet ke liye) |

## 8. StatefulSet + Storage

| Keyword | Matlab |
|---|---|
| `serviceName` | Kaunsi headless Service in pods ko DNS degi (`mysql-0.mysql`) |
| `volumeClaimTemplates` | Har pod ke liye apni PVC (disk) apne aap banao: `data-mysql-0` |
| `accessModes` | `ReadWriteOnce` (ek node se read/write), `ReadOnlyMany`, `ReadWriteMany` |
| `resources.requests.storage` | Disk ka size (`2Gi`) |
| `storageClassName` | Kaunsi StorageClass se disk bane (na likho to default) |
| StorageClass `provisioner` | Disk banane wala driver (`ebs.csi.eks.amazonaws.com` = AWS EBS) |
| `parameters` | Driver ki settings (`type: gp3`, `encrypted: "true"`) |
| `volumeBindingMode` | `WaitForFirstConsumer`: disk tab bane jab pod schedule ho (sahi zone mein) |
| `reclaimPolicy` | PVC delete pe disk: `Delete` ya `Retain` (rakh lo) |

## 9. HPA (`autoscaling/v2`)

| Keyword | Matlab |
|---|---|
| `scaleTargetRef` | Kis Deployment ko scale karna hai |
| `minReplicas` / `maxReplicas` | Kam se kam / zyada se zyada pods |
| `metrics` | Kis cheez pe scale: `type: Resource` (cpu/memory) |
| `resource.name` | `cpu` ya `memory` |
| `target.type: Utilization` + `averageUtilization` | **request** ka kitna % average rakhna hai (60 = 60%) |
| `behavior` | Kitni tezi se scale up/down |
| `scaleUp` / `scaleDown` | Badhane / ghatane ke rules |
| `stabilizationWindowSeconds` | Itni der dekh ke decide karo (flapping se bachao) |
| `policies` | `type: Pods, value: 4` = ek baar mein max 4 pods; `type: Percent, value: 50` = 50% |
| `periodSeconds` | Policy kitne second ki window pe lage |

## 10. Ingress

| Keyword | Matlab |
|---|---|
| `ingressClassName` | Kaunsa Ingress Controller ye rules chalayega (`traefik`, `alb`) |
| `rules` | Routing rules ki list |
| `host` | (optional) domain (`shop.example.com`); na likho to sab |
| `http.paths` | Path rules |
| `path` + `pathType` | `/api` + `Prefix` = `/api` se shuru hone wala sab. (`Exact` = bilkul yahi) |
| `backend.service.name` / `port.number` | Traffic kis Service ke kis port pe |
| IngressClass `controller` | Kaunsa controller is class ko sambhalta hai (`eks.amazonaws.com/alb`) |
| IngressClass `parameters` (`apiGroup`, `kind`, `name`) | Extra settings wale object ka reference |
| IngressClassParams `scheme` | `internet-facing` (public) ya `internal` |
| IngressClassParams `targetType` | `ip` = ALB seedha pod IPs pe; `instance` = node ke NodePort pe |

## 11. PodDisruptionBudget

| Keyword | Matlab |
|---|---|
| `minAvailable` | Maintenance (drain) ke time kam se kam itne pods chalte rahein |
| `maxUnavailable` | (alternative) zyada se zyada itne pods ek saath band ho sakte hain |

## 12. Job / CronJob / DaemonSet

| Keyword | Matlab |
|---|---|
| `backoffLimit` | Job fail hua to kitni baar retry |
| `ttlSecondsAfterFinished` | Job khatam hone ke itne second baad khud delete |
| `schedule` | Cron format: `min hour day month weekday` (`*/1 * * * *` = har minute, `0 2 * * *` = roz 2 AM) |
| `jobTemplate` | CronJob har baar is template se Job banata hai |
| `successfulJobsHistoryLimit` / `failedJobsHistoryLimit` | Kitne purane Jobs dikhte rahein |
| DaemonSet | `replicas` nahi hota: har (matching) node pe khud ek pod |

## 13. RBAC

| Keyword | Matlab |
|---|---|
| ServiceAccount | Pod/app ki identity (user jaisa, par machines ke liye) |
| Role / ClusterRole | Permissions ka set: ek namespace / poora cluster |
| `rules` | Permissions ki list |
| `apiGroups` | Kis API group ke resources (`""` = core: pods, services, secrets) |
| `resources` | Kin cheezon pe (`pods`, `pods/log`) |
| `verbs` | Kya kar sakte ho: `get`, `list`, `watch`, `create`, `update`, `patch`, `delete` |
| RoleBinding `subjects` | Kisko (User / Group / ServiceAccount) |
| RoleBinding `roleRef` | Kaunsa Role dena hai (baad mein badal nahi sakte) |

## 14. Namespace budget

| Keyword | Matlab |
|---|---|
| ResourceQuota `hard` | Namespace ki total limit |
| `pods` | Max pods |
| `requests.cpu` / `requests.memory` | Saare pods ke total requests |
| `limits.cpu` / `limits.memory` | Saare pods ke total limits |
| LimitRange `limits[].type: Container` | Har container pe lagne wale rules |
| `defaultRequest` | Request na likha ho to yeh |
| `default` | Limit na likha ho to yeh |
| `max` | Isse zyada koi container nahi maang sakta |

## 15. kind / eksctl config (cluster banane wali files)

| Keyword | Matlab |
|---|---|
| kind `nodes[].role` | `control-plane` ya `worker` |
| `extraPortMappings` (`containerPort`, `hostPort`, `protocol`) | kind node ka port laptop ke port pe kholo (30080 -> 8080) |
| eksctl `metadata.region` | AWS region (`ap-south-1` = Mumbai) |
| `autoModeConfig.enabled` | EKS Auto Mode: AWS nodes, load balancer aur disk controllers khud sambhalta hai |

## 16. Kustomize (`kustomization.yaml`)

| Keyword | Matlab |
|---|---|
| `resources` | Kaunsi YAML files / folders shaamil karo |
| `images` (`name`, `newName`, `newTag`) | Image naam/tag badlo bina YAML chhede |
| `patches` (`target`, `patch`) | Kisi object mein chhota badlav (JSON patch: `op: add/replace`, `path`, `value`) |

## 17. Helm template syntax (`charts/shop/templates`)

| Syntax | Matlab |
|---|---|
| `{{ .Values.x }}` | values.yaml se value |
| `{{ .Release.Name }}` / `.Release.Namespace` | `helm install <naam>` ka naam / namespace |
| `{{- if ... }} ... {{- end }}` | Condition (jaise ingress enabled hai to hi) |
| `{{- with .Values.x }}` | x khaali nahi hai to andar ka block |
| `toYaml . \| nindent 8` | Object ko YAML bana ke 8 space indent ke saath daalo |
| `-` (`{{-`) | Aage/peeche ki khaali jagah hata do |

## 18. Scheduling: pod kis node pe jayega

| Keyword | Matlab |
|---|---|
| Taint (node pe) | Node kehta hai "mere paas mat aao". `kubectl taint nodes <node> key=value:Effect` |
| `tolerations` | Pod kehta hai "mujhe ye taint chalega". Toleration sirf **ijazat** deta hai, us node pe bhejta nahi |
| `key` / `value` | Taint ka naam aur value (`gpu=true`) |
| `operator` | `Equal` (key + value match) ya `Exists` (sirf key ho, value koi bhi). Affinity mein: `In`, `NotIn`, `Exists`, `DoesNotExist` |
| `effect` | `NoSchedule` (naye pods nahi), `PreferNoSchedule` (koshish karo nahi), `NoExecute` (chal rahe pods bhi nikalo) |
| `affinity` | Pasand/naapasand ke rules: nodeAffinity, podAffinity, podAntiAffinity |
| `nodeAffinity` | nodeSelector ka advanced version: "sirf in labels wale nodes" (In/NotIn ke saath) |
| `requiredDuringSchedulingIgnoredDuringExecution` | **Hard rule**: poora na ho to pod Pending. (`preferred...` = soft, koshish karo). "IgnoredDuringExecution" = chalte pod pe baad mein label badle to pod nahi hatega |
| `nodeSelectorTerms` | Rules ki list (koi ek term match = chalega) |
| `matchExpressions` | `key` + `operator` + `values` wale conditions |
| `values` | Allowed values ki list (`["ssd"]`) |
| `podAntiAffinity` | "Mere jaise pods ke paas mat rakho" (HA ke liye alag nodes) |
| `podAffinity` | "In pods ke paas rakho" (jaise app aur uska cache ek node pe) |

## 19. Multi-container pods

| Keyword | Matlab |
|---|---|
| `initContainers` | Main containers se **pehle**, ek-ek karke chalte hain; sab pass hone ke baad hi app shuru |
| `restartPolicy: Always` (initContainer mein) | **Native sidecar** (K8s 1.29+): app ke saath poori life chalta hai, pehle start, baad mein band |
| `emptyDir` | Pod ki zindagi tak ka khaali folder; ek pod ke saare containers share karte hain |

## 20. NetworkPolicy (pods ka firewall)

| Keyword | Matlab |
|---|---|
| `podSelector` | Ye policy kin pods pe lagti hai (`{}` = namespace ke saare) |
| `policyTypes` | `Ingress` (andar aane wala traffic), `Egress` (bahar jaane wala) |
| `ingress` (NetworkPolicy mein) | Andar aane ki ijazat ke rules (Ingress object se alag cheez!) |
| `from` | Kahan se allowed: `podSelector`, `namespaceSelector`, `ipBlock` |
| `ports` (`protocol`, `port`) | Sirf in ports pe allowed |
| Default | Koi policy nahi = sab allowed. Ek bhi policy pod ko select kare = jo likha wahi allowed |

## 21. Security

| Keyword | Matlab |
|---|---|
| `securityContext` | Pod/container ki security settings (pod level + container level) |
| `runAsNonRoot` | Root (uid 0) se chalne hi nahi dega |
| `runAsUser` / `runAsGroup` | Kis user id / group id se chalega (1000) |
| `seccompProfile` (`type: RuntimeDefault`) | Khatarnak Linux system calls block |
| `allowPrivilegeEscalation` | `false` = process apni power badha nahi sakta (setuid/sudo jaisa) |
| `readOnlyRootFilesystem` | Container ki files sirf-padhne wali (likhna ho to emptyDir mount karo) |
| `capabilities.drop` | Linux ki extra powers hatao (`["ALL"]`), zaroorat ho to sirf ek `add` karo |
| `privileged` | `true` = host jaisi poori power. Production mein kabhi nahi |
| `pod-security.kubernetes.io/enforce` | Namespace label: `privileged` / `baseline` / `restricted`. Rule toda to pod reject |
