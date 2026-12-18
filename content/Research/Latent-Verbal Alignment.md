---
title: "Latent-Verbal Alignment: Characterizing SAE Feature Patterns Across CoT Reasoning Steps"
created: 2026-04-01
description: Do the SAE features active at each chain-of-thought step correspond to what the model writes in that step?
tags:
  - interpretability
---

> Final project for CS 7180 Actionable Interpretability, Northeastern University.

[Code ↗](https://github.com/shreetishresthanp/latent_verbal_gap) · <a href="../assets/CS7180_Final_Report.pdf" target="_blank" rel="noopener" data-router-ignore>Final paper ↗</a>

## Question

Chain-of-thought (CoT) reasoning is increasingly treated as both a performance mechanism and a window into model behavior, on the assumption that what a model writes reflects what it computes. Prior work on CoT faithfulness tests this at the text level, by comparing prompts against verbalized reasoning. This project looks inside the model instead and asks: **do the SAE features most active at each CoT step semantically correspond to the verbal content of that step?**

## Approach

- **Model and SAE.** Goodfire's open-source sparse autoencoder on layer 37 of DeepSeek R1-671B (28,672 features with auto-interpreted labels), with activations from 93 mathematical reasoning traces in OpenR1-Math-220k.
- **Steps and features.** Each trace is segmented into steps (21,518 in total). For every step, the top-3 features are taken by MAX pooling, with activations normalized for step length.
- **Latent-Verbal Alignment (LVA).** An LLM judge (Claude Haiku) scores how well each feature's label matches the step's text on a 0–1 scale, strictly, so that generic labels such as "mathematical reasoning" score low. 5,994 (step, feature) pairs are scored from a stratified sample of 1,998 steps; scores above 0.40 count as step-specific. Re-scoring a subsample gave an inter-run correlation of r = 0.980.
- **Hypotheses.** Whether alignment exceeds chance baselines (H1), whether it varies across reasoning stages (H2), and whether some features are persistently misaligned with any verbal content (H3).

## Findings

- **Alignment is sparse but precise.** 88.5% of active features are broad context encoders with no step-specific correspondence. The remaining 11.5% are genuinely step-local: pairing them with the adjacent step's text drops their mean score from 0.592 to 0.340 (Cohen's d = 1.058).
- **Self-correction is encoded rarely, but precisely.** Self-correction steps are the least likely to activate a step-specific feature (28.6%, against 41.2% for setup/planning), yet when they do, they show the highest match quality (mean LVA = 0.652). This reversal rests on a small sample and needs replication at larger scale.
- **Auto-interpretation labels can misfire.** Persistently low-scoring features point to two failure modes: syntactic features labelled as semantic ("commas in mathematical reasoning"), and domain-specific labels on broadly-activating features ("prime numbers and divisibility tests" firing across all mathematical context).

Taken together, a single-layer CoT monitor at this layer would capture contextual framing reliably but miss step-specific computation most of the time.

## Limitations and next steps

- LVA compares feature labels with text, so it is only as good as the auto-interpreted labels; richer feature descriptions from maximally activating examples would help.
- Only 93 traces were available, which limits statistical power for the self-correction result and the silent-feature analysis.
- All analyses use a single layer and mathematical reasoning only. Extending to other layers and domains, and validating causally with activation patching, are the most important next steps.
