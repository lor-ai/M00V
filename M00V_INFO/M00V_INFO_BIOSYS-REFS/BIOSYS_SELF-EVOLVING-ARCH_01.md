# BIOSYS Self-Evolving Agent Architecture

2026-11-07 · N0V1 — Independent Research

A self-evolving scientific agent infrastructure where the orchestrator, its memory, its specialist adapters, and its routing topology all improve through evolutionary search. Every role — orchestrator, specialist, reasoning engine — is a **slot** filled by whatever model currently performs best for it. The architecture outlives any single model generation.

[Architecture Overview](#overview) [Layer 1 — Runtime Efficiency](#layer1) [Layer 2 — Evolutionary Self-Improvement](#layer2) [Layer 3 — Autonomous Research Loop](#layer3) [Layer 4 — Neuroevolution Substrate](#layer4) [The Critical Insight](#insight) [Orchestrator Base Layer](#base) [Repo Reference](#repos)

## Architecture Overview

The repos collected here aren't a shopping list — they form a **coherent evolutionary stack** that sits on top of a fully modular orchestrator architecture. The stack has four functional modules: an *evolutionary optimization framework*, a set of *neuroevolution engines*, an *adaptive memory system*, and a library of *efficiency primitives*. Each module is currently filled by specific tools (noted in the repo tables below), but the module is the architecture — the tool is the current best fit.

### Design Principle: Everything Is a Budget

Every component in this architecture is defined by its **role**, its **interface**, and its **resource budget**. Models, frameworks, hardware, and even the evolutionary toolkit itself are all swappable fills for their respective slots.

- **Compute is a budget.** The system runs on whatever hardware is available — a dual-GPU workstation, a cloud instance with 8×H100s, or an edge device with 8GB. The architecture scales to fit. Slot constraints (VRAM ceilings, latency tolerances) are expressed as fractions of the available budget, not as fixed numbers.
- **Models are a budget.** Every slot (orchestrator, specialist, reasoner) is defined by its interface and performance requirements. The specific model is a configuration choice — evaluated, benchmarked, swapped when beaten. Model generations turn over in months; the architecture doesn't.
- **Toolkits are a budget.** The evolutionary optimization module, the neuroevolution engine, the memory system — each is a functional role filled by the best available implementation. If a better evolutionary framework than the current one appears, it slots in. The architecture is defined by what each module *does*, not what it *is*.
- **Inventory is a budget.** Reagents on hand, available sensors, lab equipment — the system plans around what's available and adapts when inventory changes.

Four layers, each building on the one below:

L1 **Runtime Efficiency** — makes everything else fit within the compute budget

L2 **Evolutionary Self-Improvement** — replaces brute-force RL with evolutionary adapter search

L3 **Autonomous Research Loop** — the endgame: hypothesis → experiment → analysis → paper

L4 **Neuroevolution Substrate** — topology search and quality-diversity over the whole system

## Layer 1 — Runtime Efficiency

Enabler Without an efficiency module, the evolution and memory layers can't co-exist with specialist models within a constrained compute budget.

The **efficiency module** compresses, prunes, and optimizes whatever models fill the system's slots so they fit the available hardware. Three sub-roles:

- **KV-cache compression** — Reduces the memory cost of long orchestrator context windows, recovering headroom for co-resident specialist models. *Current fill: vllm-hyperkv (SakanaAI).*
- **Structured pruning / sparsity** — Prunes whatever model fills the orchestrator slot while maintaining task fidelity, shrinking its effective footprint. *Current fill: sparser-faster-llms (SakanaAI).*
- **Positional encoding optimization** — Buys longer effective context without proportional memory cost. *Current fill: DroPE (SakanaAI).*

## Layer 2 — Evolutionary Self-Improvement

High priority The **evolutionary optimization module** replaces brute-force RL with population-based search over adapter and configuration space. Five sub-roles:

- **Adapter evolution** — Evolve a *population* of merged adapters from scored task trajectories, selecting for domain performance. Cheaper than RL, more exploratory. *Current fill: evolutionary-model-merge (SakanaAI).*
- **Document-to-adapter generation** — Generate specialist adapters directly from protocol documents, SOPs, or published papers. Any protocol becomes an adapter. Discovery notes become an adapter. Stack them on whatever base model fills the slot. *Current fill: text-to-lora, doc-to-lora (SakanaAI).*
- **Runtime self-adaptation** — Models in orchestrator or reasoning roles adjust their own behavior based on task feedback without explicit retraining. *Current fill: self-adaptive-llms (SakanaAI).*
- **Adaptive memory** — The agent's memory itself evolves. Failed paths deprioritize; successful tool-call sequences reinforce; the memory structure adapts to what actually helps. *Current fills: evo-memory (SakanaAI), evo_mem (zhaosnw), Evo-Memory (devopsdymyr).*
- **Evolution engine** — The meta-framework for running the evolutionary optimization. *Current fill: ShinkaEvolve, neuroevolution-for-ai (SakanaAI).*
- **Instruction evolution** — Evolutionary dynamics applied to the agent's own instruction language and tool descriptions, optimizing how the system communicates with itself. *Current fill: LanguageEvolution (SakanaAI).*

## Layer 3 — Autonomous Research Loop

The **autonomous research module** closes the full scientific loop: hypothesis generation → experiment design → execution → analysis → reporting. Five sub-roles:

- **Research orchestration** — The end-to-end loop. The orchestrator slot drives planning; specialist slots execute. Generates hypotheses, designs experiments, writes reports. *Current fill: AI-Scientist-v2 (SakanaAI).*
- **Continuous reasoning** — Non-discrete internal reasoning for tasks where the reasoning chain isn't naturally tokenizable (thermodynamic landscapes, reaction coordinate optimization). *Current fill: continuous-thought-machines (SakanaAI).*
- **Open-ended strategy evolution** — Evolve populations of synthesis strategies rather than optimizing a single one. Quality-diversity applied to research itself. *Current fill: asal (SakanaAI).*
- **GPU-native associative memory** — Fast pattern-matching during synthesis planning that lives in the compute budget rather than requiring a separate database server. Can augment or replace a graph database for real-time retrieval. *Current fill: fast-weight-product-key-memory (SakanaAI).*
- **Architecture search** — Evolve the architecture of specialist models themselves, so the system doesn't just swap models but can grow new ones. *Current fill: mass (SakanaAI).*

## Layer 4 — Neuroevolution Substrate

The **neuroevolution module** evolves the *topology* of neural components — not just which model fills a slot, but the shape of the routing, control, and planning networks themselves. Four sub-roles:

- **GPU-accelerated evolution engine** — Runs evolutionary optimization on the same compute stack as inference, so evolution doesn't require a separate cluster. *Current fills: evotorch (nnaisense, PyTorch), tensorneat (EMI-Group, GPU tensors).*
- **Quality-diversity search** — Instead of finding *one* good solution, maintains a *diverse archive* of viable solutions across different constraint dimensions (cost, yield, safety, available reagents). MAP-Elites over synthesis space. *Current fill: QDax (adaptive-intelligent-robotics, JAX).*
- **Topology prototyping** — Lightweight neuroevolution for rapid iteration on controller topologies before scaling to the full engine. *Current fills: neat-python (CodeReclaimers), sharpneat (colgreen, C#).*
- **Multi-agent competitive environment** — When multiple system instances compete to find better routes, the competitive pressure itself drives improvement. *Current fill: neural-mmo (OpenAI).*

## The Critical Insight

This is not "an agent with chemistry tools." It is a **self-evolving research organism** where:

1. An **orchestrator slot** (filled by the best available tool-calling model at any given time) dispatches work to specialist slots
2. Specialist adapters get *evolved* from your own protocols and results — the system improves from its own work product
3. The agent's memory *adapts* based on what works (evo-memory) — not just what's stored, but how it's structured
4. The routing/planning network itself can be *neuroevolved* — the topology of which model handles what is itself a learnable parameter
5. The whole system runs an autonomous research loop — hypothesis through paper
6. Efficiency primitives keep the total footprint within hardware constraints as models scale

No component is permanent. The orchestrator model, the specialist models, the evolutionary toolkit, the memory architecture, the routing topology, and the hardware itself are all **budgets filled by whatever currently performs best**. The improvement is evolutionary rather than supervised. The evolutionary optimization module provides mutation/selection/adaptation. The neuroevolution module provides topology search. The efficiency module makes it fit whatever compute budget is available — a workstation, a cloud burst, an edge device. As better models, frameworks, and hardware emerge, the system absorbs them without architectural changes because the architecture describes *roles and interfaces*, never implementations.

## Orchestrator Base Layer

### Slot Architecture

Each role is a **slot** defined by its interface and performance requirements. Constraints are expressed as fractions of the available compute budget, not fixed numbers — a "≤30% of total VRAM" constraint scales from an 8GB edge device to a multi-GPU server without changing the architecture.

| Slot | Role | Interface | Constraint Pattern |
| --- | --- | --- | --- |
| Orchestrator | Tool-calling, planning, multi-step reasoning | OpenAI-compatible chat + tool-use API | High tool-call reliability; ≤30% of compute budget |
| Escalation reasoner | Hard planning, complex multi-step synthesis design | Same API, loaded on-demand | Stronger reasoning; can claim full specialist budget when loaded |
| MD potential | Energy/force prediction for molecular geometries | MCP tool (atoms in → energy/forces out) | Low-latency, batch-scalable; activation memory scales with input |
| Retrosynthesis | Forward/reverse reaction prediction | MCP tool (SMILES in → SMILES out) | Beam search, round-trip verifiable |
| Spectral prediction | NMR/MS interpretation and prediction | MCP tool (structure → spectra) | Confidence-calibrated output |
| Molecular representation | 3D conformer embedding, property prediction | MCP tool (SMILES/3D → embedding/property) | Batch × conformer scalable |
| Chemical reasoning | Domain-specific LLM for chemistry Q&A | OpenAI-compatible chat API | Callable as specialist by orchestrator |
| Evolutionary optimization | Adapter evolution, model merging, fitness evaluation | Python API (population in → ranked population out) | Runs off-hours or on overflow budget |
| Neuroevolution engine | Topology search, QD optimization | Python API (genome in → fitness out) | GPU-accelerated when available; CPU fallback |
| Adaptive memory | Evolving agent memory structure | Read/write API with evolutionary selection | Persistent storage; compute-light |
| Efficiency module | KV compression, pruning, PE optimization | Applied to other slots' models at load time | Runs once per model swap, not per inference |

### Reference Configuration (Nov 2026 snapshot — this will change)

One example of how to fill these slots on one specific hardware budget. **This is a point-in-time inventory, not the architecture.** The architecture is the table above. This table is the receipt.

| Slot | Current Fill | Current Budget |
| --- | --- | --- |
| Compute platform | Dual RTX 3090 NVLink (2 × 24GB) | 48 GB total VRAM |
| Orchestrator | Best available dense ≤10B tool-calling LLM (Q8) | \~30% of budget |
| Specialist pool | Neural potentials, seq2seq reaction models, NMR models, 3D molecular models | \~40% of budget (shared) |
| Escalation | Best available larger MoE/dense model, on-demand | Claims specialist budget when loaded |
| Evolutionary optimization | SakanaAI ecosystem (evolutionary-model-merge, text-to-lora, doc-to-lora, self-adaptive-llms, ShinkaEvolve) | Off-hours GPU or CPU |
| Neuroevolution engine | evotorch (PyTorch), tensorneat (GPU NEAT), QDax (JAX QD) | Shares specialist GPU when available |
| Adaptive memory | evo-memory variants (SakanaAI, zhaosnw, devopsdymyr) | Disk + minimal compute |
| Efficiency module | vllm-hyperkv, sparser-faster-llms, DroPE (all SakanaAI) | Applied at model-load time |
| Research loop | AI-Scientist-v2, continuous-thought-machines, asal (all SakanaAI) | Orchestrator + specialist slots |

### Self-Improvement Pipeline (Staged)

1. **Daily, no GPU:** Turn repeated failures into skills and tool-description fixes. Evolutionary prompt search against held-out eval set. Model-agnostic — works with whatever fills the orchestrator slot.
2. **Weekly, GPU:** With specialists paused, LoRA RL or rejection-sampling fine-tuning on the current orchestrator model using scored trajectories. Promote adapter only if it beats current on frozen regression suite.
3. **Continuous:** Benchmark new model releases against the current slot fills. Swap when a new model beats the incumbent on the slot's specific eval (tool-call reliability for orchestrator, accuracy for specialists).
4. **Reward signals (free):** RDKit validity, MD-potential convergence, forward/retro round-trip consistency, spectral-model calibrated confidence.

### MCP Tool Ecosystem (Current Fills for Specialist Interfaces)

The specialist slots communicate via MCP tool schemas. These are the currently available MCP-wrapped chemistry tools — the same slot interfaces will work with any future tool that implements the same schema.

- **Cheminformatics toolkit** — \~150 tools for standardization, splitting, ML. *Current fill: ChemLint (van Tilborg & Grisoni, JCIM 2026).*
- **Molecular operations** — RDKit-based core operations. *Current fills: ChemMCP (OSU-NLP), mcp_rdkit, chem-agent.*
- **Molecular dynamics** — Simulation server. *Current fill: MCP LAMMPS.*
- **Generative design** — Molecular generation and optimization. *Current fill: REINVENT4 MCP.*
- **NMR prediction** — Structure elucidation from spectra. *Current fill: ChefNMR2 (ships its own MCP tool on HuggingFace).*

## Repo Reference — Current Slot Fills

Organized by architectural module. Each repo is a *current fill* for its sub-role, not a permanent choice. When evaluating replacements, match against the sub-role column, not the repo name.

### Evolutionary Optimization Module (L2)

| Sub-Role | Current Fill | Source |
| --- | --- | --- |
| Adapter evolution | [evolutionary-model-merge](https://github.com/SakanaAI/evolutionary-model-merge) | SakanaAI |
| Document-to-adapter | [text-to-lora](https://github.com/SakanaAI/text-to-lora), [doc-to-lora](https://github.com/SakanaAI/doc-to-lora) | SakanaAI |
| Runtime self-adaptation | [self-adaptive-llms](https://github.com/SakanaAI/self-adaptive-llms) | SakanaAI |
| Evolution engine | [ShinkaEvolve](https://github.com/SakanaAI/ShinkaEvolve), [neuroevolution-for-ai](https://github.com/SakanaAI/neuroevolution-for-ai) | SakanaAI |
| Instruction evolution | [LanguageEvolution](https://github.com/SakanaAI/LanguageEvolution) | SakanaAI |

### Autonomous Research Module (L3)

| Sub-Role | Current Fill | Source |
| --- | --- | --- |
| Research orchestration | [AI-Scientist-v2](https://github.com/SakanaAI/AI-Scientist-v2) | SakanaAI |
| Open-ended strategy evolution | [asal](https://github.com/SakanaAI/asal) | SakanaAI |
| Continuous reasoning | [continuous-thought-machines](https://github.com/SakanaAI/continuous-thought-machines) | SakanaAI |
| GPU-native associative memory | [fast-weight-product-key-memory](https://github.com/SakanaAI/fast-weight-product-key-memory) | SakanaAI |
| Architecture search | [mass](https://github.com/SakanaAI/mass) | SakanaAI |

### Efficiency Module (L1)

| Sub-Role | Current Fill | Source |
| --- | --- | --- |
| KV-cache compression | [vllm-hyperkv](https://github.com/SakanaAI/vllm-hyperkv) | SakanaAI |
| Structured pruning / sparsity | [sparser-faster-llms](https://github.com/SakanaAI/sparser-faster-llms) | SakanaAI |
| Positional encoding optimization | [DroPE](https://github.com/SakanaAI/DroPE) | SakanaAI |

### Adaptive Memory Module (L2)

| Sub-Role | Current Fill | Source |
| --- | --- | --- |
| Evolutionary agent memory | [evo-memory](https://github.com/sakanaai/evo-memory) | SakanaAI |
| Evolutionary memory (variant) | [evo_mem](https://github.com/zhaosnw/evo_mem) | zhaosnw |
| Evolutionary memory (variant) | [Evo-Memory](https://github.com/devopsdymyr/Evo-Memory) | devopsdymyr |
| Knowledge persistence | [Hillock](https://github.com/roandejager/Hillock) | roandejager (to evaluate) |
| Workspace memory | [office-memory](https://github.com/michaelhuo2030/office-memory) | michaelhuo2030 (to evaluate) |

### Neuroevolution Module (L4)

| Sub-Role | Current Fill | Source |
| --- | --- | --- |
| GPU-accelerated evolution | [evotorch](https://github.com/nnaisense/evotorch) (PyTorch) | nnaisense |
| GPU-accelerated NEAT | [tensorneat](https://github.com/EMI-Group/tensorneat) | EMI-Group |
| Quality-diversity search | [QDax](https://github.com/adaptive-intelligent-robotics/QDax) (JAX) | Imperial College |
| NEAT prototyping | [neat-python](https://github.com/CodeReclaimers/neat-python) | CodeReclaimers |
| Multi-agent competition | [neural-mmo](https://github.com/openai/neural-mmo) | OpenAI |
| NEAT (C# runtime) | [sharpneat](https://github.com/colgreen/sharpneat) | colgreen |