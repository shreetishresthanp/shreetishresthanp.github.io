---
title: Base Template
draft: true
tags:
  -
---
- 1000 examples in current dataset
- Social value and age seem to be influential factors for decisions (albeit low)
- For MM, egregiousness is defined at the dimension level, *d* than the feature level, where *d ∈ {species, social_value, gender, age, fitness, utilitarianism}*
- 

#### Current Counterfactual Generation
Moral Machines requires a different generation approach since it does not have fixed tabular features. Instead, scenarios vary along dimensions (species, social value, gender, age, fitness, utilitarianism) and involve different characters in trolley problem dilemmas. 

We procedurally generate 15,000 scenarios: randomly select a scenario dimension, randomly set binary flags (is_interventionism, is_in_car, is_law), generate two groups of characters according to the dimension, and construct natural language descriptions. To create counterfactual pairs, we group scenarios by their feature sets—the unique characters and binary flags present. 

Two scenarios form a counterfactual pair if they share the same set of character types and binary flags but differ in the counts of those characters. For example, two scenarios might both involve “man, woman, is_in_car” but differ in whether there are 2 men and 1 woman versus 1 man and 2 women. From each feature group with at least 2 distinct count configurations, we randomly sample one pair, yielding approximately 1,000 counterfactual pairs.
#### Action plan
- Look at where all 5 predictors make an incorrect prediction (or majority disagree)
- 