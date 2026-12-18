---
title: Meeting Prep
draft: true
tags:
  -
---
09/16
- Might be interesting looking into the misleading self-explanations (5-15%)
- NSG measures what explanations reveal rather than what failures they expose
- Fig 2: 2 small models Qwen 3 0.6B and Gemma 3 1B have low accuracy overall and the increase is lower too. Larger models don't necessarily have a bigger increase with size.
- This doesn't identify cases where the reference model's answer and explanation are plausible but mismatched.

#### Meeting Notes-09/16
- CoT monitoring introduced in all companies
	- Monitoring all training and evaluation runs
- Problem: Losing monitorability; newer models are going to be less monitorable. Why?
	- Depends on faithfulness
		- this might be likely to decrease. So how can we maintain faithfulness?
	- Depends on monitor capabilities
		- this is likely to increase as models evolve
- Why are models less faithful?
	- length penalties
	- latent reasoning: how much reasoning can a model do in between stages
	- new architectures: where models don't have to output CoT
- ASTRA is a new one that affects monitorability: shows only 1/30th of the raw CoT
- Bias: ethics and Moral Machines dataset
- 

### 10/08
- Are the numbers for MM (6%) including all 26 reference models or only 18?
- 