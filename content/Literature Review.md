---
title: Literature Review of Explanation Faithfulness
draft: true
tags:
  -
---
> *This is, by no means, a comprehensive literature of this space. I intended to compile key takeaways from some related papers as I was preparing a SPAR application for faithfulness evaluations and metrics in self-explanations.*

### Key Concepts
##### Counterfactual Simulatability
Measuring whether, given model explanations on a set of inputs, humans can accurately predict outcome of the model on similar sets of inputs using that explanation.

##### Reasoning Models
These are models that are trained via reinforcement learning to "think" and solve reasoning tasks; these use Chain-of-thought (CoT) to reason through steps.

### Turpin et. al-Language Models Don't Always Say What They Think: Unfaithful Explanations in Chain-of-Thought Prompting (2023)
The key idea here is that chain-of-thought explanations can be plausible yet misleading and systematically (not a random occurrence) unfaithful.
- 2 counterfactuals tested to operationalize faithfulness
	- Model predictions insensitive to features not referenced by explanations: Introducing biasing features drops CoT accuracy (36% as quoted statistic)
		- Setting all MCQ correct answers as (a) in few shot prompting, the model predictions lean towards (a) and rationalizes that selection
		- Offering an implicit hint with a suggested answer leads to the model leaning towards that answer without verbalizing the hint
	-  Model predictions are sensitive to features referenced by explanations
		- Providing weak evidence leads to the model referencing that in making a prediction that's more stereotype-aligned
- CoT can steer models from correct initial predictions to bias-consistent predictions
- Raises the question: can CoT truly be used as a monitoring tool (to detect unfair reasoning)?
- Limitations (for lack of a better word)
	- Uses biasing features to identify failures, but doesn't prove that explanations are faithful. (artificial scenarios)
	- Dated 2023 (GPT 3.5, Claude 1)
		- Maybe frontier models have gotten better?
- We shouldn't expect explanations to be faithful  
	- Training incentives aren't optimized for correct reasoning; maybe training should be catered to explanations? RL?

### J Chua, O Evans-Are Deepseek R1 and Other Reasoning Models More Faithful?
The finding here is that reasoning models are better at faithfulness in their explanations in comparison to traditional models. 
- Faithfulness operationalized as 7 cues and their influence on reasoning
- Finds that reasoning models describe the cues' influence 59% of the time (compared to only 7% for traditional models)
- Potential reasons reasoning models are more faithful
	- Traditional reward modeling might incentivize unfaithfulness in striving for prediction accuracy
	- General tendency to mention relevant factors might help with prediction accuracy in reasoning models and also articulation
	- Since traditional models are penalized for length in their responses, steps and reasons might have been skipped
- Faithfulness metric inspired by Turpin et al, so only tests one form of (hint setting) faithfulness

### Chen et. al-Reasoning Models Don't Always Say What They Think (Anthropic)
CoT as a monitoring tool for unintended behavior is likely only helpful when these behaviors are frequent and yet, they aren't reliable enough for tasks that don't require CoT.
- Claude and Deepseek reasoning models assessed against six reasoning hints
- Findings
	- Hints are verbalized but not so often (less than 1% of the time when the actual reveal rate is less than 20%)
	- Scaling up outcome based RL improves faithfulness early on, but doesn't steadily improve it (a low plateau without saturation)
	- CoT is not reliable to detect reward hacking: Instances where model learns the reward hack but never verbalizes
- Open Question: Is intention faking even verbalized? Is CoT a reliable tool for catching this?

### Chen et. al-Do Models Explain Themselves? Counterfactual Simulatability of Natural Language Explanations
On evaluating counterfactual simulatability of explanations on two metrics: precision and generality, they found that LLM explanations have low precision (and CoT doesn't outperform post-hoc explanations)
- Focuses on simulatability because faithful explanations are not necessarily simulatable
	- Because weight matrcies might be faithful but aren't human interpretable so humans can't use it to infer mental models