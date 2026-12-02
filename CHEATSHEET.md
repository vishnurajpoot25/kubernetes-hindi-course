# kubectl cheat sheet (video mein use hui commands)

## Dekhna
```bash
kubectl get pods -o wide                 # IP + node
kubectl get all -n shop
kubectl get pods -l app=backend          # label se filter
kubectl get pods -w                      # live watch
kubectl get pod <p> -o yaml              # poora object (status samet)
kubectl describe pod <p>                 # Events = debugging ki jaan
kubectl get events --sort-by=.lastTimestamp
kubectl top nodes / kubectl top pods     # metrics-server chahiye
kubectl explain deployment.spec.strategy # field ka documentation
kubectl api-resources
```

## Banana / badalna
```bash
kubectl apply -f file.yaml               # create ya update (declarative)
kubectl apply -k folder/                 # kustomize
kubectl delete -f file.yaml
kubectl create deployment web --image=nginx --replicas=3 --dry-run=client -o yaml
kubectl create secret generic s --from-literal=KEY=value
kubectl scale deploy/web --replicas=5
kubectl set image deploy/web web=nginx:1.28-alpine
kubectl annotate deploy/web kubernetes.io/change-cause="msg" --overwrite
kubectl label node <n> disktype=ssd      # aakhir mein "-" = hatao: disktype-
kubectl taint nodes <n> key=val:NoSchedule   # hatao: ...NoSchedule-
kubectl patch svc <s> -p '{"spec":{...}}'
```

## Rollout
```bash
kubectl rollout status deploy/web
kubectl rollout history deploy/web
kubectl rollout undo deploy/web [--to-revision=2]
kubectl rollout restart deploy/web       # config badli to pods naye karo
```

## Andar jhaankna
```bash
kubectl logs <p> [-c container] [-f] [--previous]
kubectl exec -it <p> -- sh
kubectl port-forward svc/backend 3000:3000
kubectl run tmp --rm -it --image=busybox:1.36 -- sh      # cluster ke andar se test
kubectl auth can-i delete pods --as=system:serviceaccount:default:x
```

## Context / namespace
```bash
kubectl config get-contexts
kubectl config use-context <ctx>
kubectl config set-context --current --namespace=shop
```

## Nodes
```bash
kubectl cordon <n> / kubectl uncordon <n>
kubectl drain <n> --ignore-daemonsets --delete-emptydir-data
```

## Helm
```bash
helm repo add <name> <url> && helm repo update
helm install <release> <chart> -n <ns> --create-namespace --set k=v
helm upgrade <release> <chart> -f values.yaml
helm list -A | helm history <r> | helm rollback <r> 1 | helm uninstall <r>
helm template <r> <chart>                # final YAML dekho
```

## Status ka matlab
| STATUS | Matlab | Pehla kadam |
|---|---|---|
| Pending | Node nahi mila | `describe` -> Events |
| ContainerCreating | Image pull / volume attach | thoda ruko, `describe` |
| ImagePullBackOff / ErrImagePull | Image nahi mili | naam, tag, registry login |
| CrashLoopBackOff | Baar-baar crash | `logs --previous` |
| OOMKilled (137) | Memory limit cross | limit badhao / leak |
| Running, READY 0/1 | Readiness fail | probe path, dependencies |
| Terminating (atka) | Finalizer / node down | `describe`, node status |
