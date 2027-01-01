<img src="public/logo.svg" width="72" alt="Pave logo">

# Pave

**Platform engineering, from first principles to AI-native.** One road, one day, drawn live in your browser.

### [Take the road →](https://amilawjsr.github.io/pave/)

![Pave](public/og.jpg)

| Act | Hour | What you see |
| --- | --- | --- |
| Why | Before dawn | The wall, twenty years of history, cognitive load, the maths of a platform |
| What | Daybreak | The definition, seven principles, golden paths, six myths |
| How | Noon | The five planes, one request end to end, thirteen capabilities, build your own stack |
| Flow | Golden hour | CI/CD, testing, GitOps, release strategies, DevSecOps, supply chain |
| People | Dusk | Team Topologies, maturity, metrics, the J-curve, the principal architect's view |
| Agents | Night | AI as an amplifier, the AI-native lifecycle, guardrails, the full reference map, how to start |

Most scenes are interactive: tear down the wall, break the pipeline, destroy a cluster, give an agent a dangerous job.

## Sources

Every scene links to the document it comes from: CNCF, DORA, OpenGitOps, OpenSSF SLSA, NIST, OWASP, the Linux Foundation, Team Topologies, ACM Queue and others. The full list is in [`src/sources.ts`](src/sources.ts) and on the site. Diagrams are simplified to teach, and timings in them are illustrative.

## How it is made

- **Three.js** with custom shaders for the opening and closing landscapes. About 2,000 paving stones are animated individually on the GPU.
- **Canvas 2D** and a small drawing kit ([`src/kit.ts`](src/kit.ts)) for the scenes.
- **Web Audio** for the music, composed live by code. No audio files. It starts by itself, or on the first click or tap where the browser blocks autoplay.
- **Mona Sans**, **Lenis**, **Lucide**, **Simple Icons**, **Vite**, **TypeScript**.

It respects reduced-motion settings and works with a keyboard.

```bash
npm install
npm run dev
```

## Author

Made by [Amila Wijesooriya](https://amilawjsr.github.io/).

## Licence

Code is MIT. Product names and logos belong to their owners and appear as examples, not endorsements.
