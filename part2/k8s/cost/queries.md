# Cost: "maanga kitna, use kitna" (Prometheus / Grafana Explore mein chalao)

| Sawaal | PromQL |
|---|---|
| CPU requested (cores), container ke hisaab se | `sum by (container) (kube_pod_container_resource_requests{namespace="shop",resource="cpu"})` |
| CPU asal mein use (cores, 5 min avg) | `sum by (container) (rate(container_cpu_usage_seconds_total{namespace="shop",container!=""}[5m]))` |
| Bekaar padi CPU (requested - used) | `sum(kube_pod_container_resource_requests{namespace="shop",resource="cpu"}) - sum(rate(container_cpu_usage_seconds_total{namespace="shop",container!=""}[5m]))` |
| Memory requested (MiB) | `sum(kube_pod_container_resource_requests{namespace="shop",resource="memory"})/1048576` |
| Memory use (MiB) | `sum(container_memory_working_set_bytes{namespace="shop",container!=""})/1048576` |
| VPA ki salah | `kubectl -n shop describe vpa backend` (Target) |

Laptop pe mila (3 Dec 2026): CPU requested 0.80 core, use 0.033 core (96% khaali); memory 896 MiB maangi, 462 MiB use.
Matlab nodes "bhare" dikhte hain par asal mein khaali: requests ghatao (VPA target dekh ke), phir kam/chhote nodes.

Aage: OpenCost / Kubecost (namespace ka rupaye mein bill), Spot nodes (60-90% sasta, kabhi bhi chhin sakte hain:
sirf stateless + PDB wale apps), Karpenter / EKS Auto Mode (sahi size ke nodes khud).
