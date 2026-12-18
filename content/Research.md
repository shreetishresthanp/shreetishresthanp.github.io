---
title: Research
---

<!-- One `##` heading per project; each becomes a card on the homepage.
     An italic first line (*Area*) becomes the small label above the title. -->

## Latent-Verbal Alignment: Characterizing SAE Feature Patterns Across CoT Reasoning Steps

_Interpretability_

<p class="pf-card-abstract"> 

*This work was the final project for CS7180 Actionable Interpretability at Northeastern.*

Here I compute Latent-Verbal Alignment (LVA), a correspondence score measuring the semantic match between auto-interpreted SAE feature labels and step-level reasoning text. At each chain-of-thought step, LVA evaluates the top-k most active SAE features against the corresponding verbal content.  Alignment is sparse but precise: 88.5% of activated features are broad context encoders with no step-specific correspondence, while the remaining 11.5% are genuinely step-local. I'd conclude this as a preliminary analysis since no causal relationships were examined.</p>

[Code ↗](https://github.com/shreetishresthanp/latent_verbal_gap) <a href="assets/CS7180_Final_Report.pdf" target="_blank" rel="noopener" data-router-ignore>Final paper ↗</a>
