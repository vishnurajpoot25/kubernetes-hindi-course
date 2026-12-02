# Khud karo: har chapter ka practice task

Video pause karo, khud karo, phir aage badho. Jawab isi repo ki files mein hain.

| Chapter | Task |
|---|---|
| 4a Docker | `redis:7-alpine` container chalao, `docker exec` karke `redis-cli ping` chalao |
| 4b YAML | `kubectl create deployment demo --image=nginx --dry-run=client -o yaml > demo.yaml`, har line ka matlab KEYWORDS.md se padho |
| 5 Pod | `busybox` ka pod banao jo har 5 second `date` print kare. `kubectl logs -f` se dekho |
| 6 ReplicaSet | 4 replicas ka RS banao. Ek pod ka label `kubectl label pod ... app=other --overwrite` se badlo. Kya hua? (RS naya pod banayega!) |
| 7 Deployment | `httpd:2.4` ka Deployment banao, `2.4-alpine` pe update karo, phir rollback |
| 8 Services | Upar wale Deployment ka NodePort Service banao (port 30090) aur `docker exec oneshot-worker curl localhost:30090` |
| 9 Config | ConfigMap se `WELCOME_MSG` env var do aur pod mein `echo $WELCOME_MSG` karo |
| 10 Quota | Namespace `dev` banao jismein max 3 pods hon. 5 replicas ka Deployment chala ke dekho |
| 11 Resources | `oom-demo` mein memory limit 200Mi karo. Ab kitni `leak` calls mein OOM hota hai? |
| 12 Probes | backend ka readinessProbe path galat (`/api/nahi`) karo. Pods ka READY aur endpointslices dekho |
| 13-14 StatefulSet | `replicas: 2` karke dekho `mysql-1` aur `data-mysql-1` PVC bante hain (phir wapas 1) |
| 15 Ingress | Ingress mein `/hello` path add karo jo `web-clusterip` Service pe jaye |
| 15b Networking | Do alag nodes ke pods ke IP nikalo, ek se doosre ko `wget` karo |
| 16 HPA | HPA ka target 30% karo, load generator chalao. Ab kitne pods? Formula se pehle hi andaza lagao |
| 17 Jobs | CronJob jo har 2 minute "backup done" print kare |
| 18 RBAC | ServiceAccount `deployer` banao jo sirf `shop` namespace mein deployments `get/list/update` kar sake. `auth can-i` se check |
| 18b Security | `nginx:1.27-alpine` ko `secure` namespace mein chalane ki koshish karo. Kyun fail hua? (root + port 80) |
| 18c NetworkPolicy | Policy likho: `shop` namespace mein sirf backend pods MySQL (3306) tak pahunch sakein |
| 18d Scheduling | Ek worker pe `env=prod:NoSchedule` taint lagao, aur ek Deployment banao jo sirf wahin chale |
| 18e Sidecar | Init container likho jo `mysql` Service ke DNS ka wait kare, phir backend chale |
| 18f Canary | Canary ko 50% traffic do (sirf replicas badal ke) |
| 19 Debug | Dost se koi galti karwao (galat image/port/selector), bina YAML dekhe sirf kubectl se dhoondho |
| 19b Ops | etcd snapshot lo, phir `kubectl config` se ek naya context `shop-ctx` banao jiska namespace `shop` ho |
| 20 Helm | `values-prod.yaml` banao (backend 4 replicas, HPA max 20) aur `helm upgrade -f` se lagao |
| 21 EKS | (optional, kharcha) Apne AWS account pe poora Part B chalao aur cleanup karo |
