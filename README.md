# Kubernetes Complete Course in Hindi: Part 1 (Zero se AWS EKS tak)

**Code Improve** YouTube channel ke "Kubernetes One Shot in Hindi" video ka poora code, commands aur notes.
Video ke saath chalo: har chapter ki commands `GUIDE.md` mein hain, aur sab kuch asli cluster par test kiya hua hai.

## Kya hai is repo mein

| Folder / file | Kya hai |
|---|---|
| `app/` | Demo app (K8s Shop): React frontend, Node.js backend, MySQL, Redis, plus Docker Compose |
| `k8s/learn/` | Har concept ki chhoti demo YAML: Pod, Deployment, Service, ConfigMap, OOM, Jobs, RBAC, Security, NetworkPolicy, Scheduling, Sidecar, Blue-Green/Canary, Debug |
| `k8s/app/` | Poora app ek command se: `kubectl apply -k k8s/app` |
| `k8s/eks/` | AWS EKS ke liye cluster config + kustomize overlay |
| `k8s/labs/` | 12 troubleshooting labs (har ek mein ek cheez jaan-boojh ke tooti hui hai) |
| `charts/shop/` | Isi app ka Helm chart |
| `GUIDE.md` | Chapter-wise saari commands, video ke order mein |
| `KEYWORDS.md` | Har YAML keyword ka matlab, Hindi mein |
| `TROUBLESHOOTING.md` | Troubleshooting framework + 12 labs ke jawab |
| `INTERVIEW.md` | 30 Kubernetes interview sawaal + jawab |
| `PRACTICE.md` | Har chapter ka "khud karo" task |
| `CHEATSHEET.md` | kubectl + Helm commands, pod status ka matlab |
| `SERIES-PLAN.md` | Poori series ka plan (Part 1 se 4) |

## Shuru kaise karein

Tools: Docker, kubectl, kind, helm.

```bash
kind create cluster --name oneshot --config k8s/kind/cluster.yaml
```

Phir `GUIDE.md` follow karo, chapter by chapter.

## Dhyan do

- YAML aur commands mein jo passwords hain (`Shop@12345` waghera), wo sirf demo ke liye hain. Asli project mein kabhi
  aise password mat rakho aur Secrets git mein mat daalo (video ka Chapter 9 dekho).
- AWS EKS par kharcha aata hai. Kaam ke baad `GUIDE.md` ka cleanup chapter zaroor chalao.

## Series

Part 1: Kubernetes One Shot (ye repo) · Part 2: Production Kubernetes · Part 3: Advanced · Part 4: CKA/CKAD prep
