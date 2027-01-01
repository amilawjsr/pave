// Extracts only the brand glyphs we use from simple-icons (CC0), so the bundle stays small.
import * as s from 'simple-icons'; import { writeFileSync } from 'fs'
const k='Kubernetes Argo Flux Githubactions Gitlab Jenkins Tekton Buildkite Circleci Terraform Opentofu Pulumi Backstage Prometheus Grafana Opentelemetry Jaeger Falco Vault Harbor Docker Helm Git Github Postgresql Redis Apachekafka Natsdotio Rabbitmq Istio Cilium Envoyproxy Keycloak Trivy Snyk Dependabot Spinnaker Linkerd Knative Modelcontextprotocol Claude Nvidia Mlflow Ray Vitess Gitpod Coder Jfrog Sonarqubeserver Podman Bazel Gradle Datadog K6 Owasp Minio Vllm Huggingface Renovate Ansible Cloudflare Temporal Rook'.split(' ')
const o={}; for(const n of k){ const i=s['si'+n]; if(i) o[n]=i.path; else console.log('missing',n) }
writeFileSync('src/logos.json',JSON.stringify(o)); console.log(Object.keys(o).length,'logos')
