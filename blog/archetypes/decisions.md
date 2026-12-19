---
date: {{ time.Now.Format "2006-01-02" }}
draft: true
status: proposed
title: {{ replace .File.ContentBaseName `-` ` ` | title }}
---
<!-- title: short title, representative of solved problem and found solution -->
<!-- ADR are markdown files deployed on Tracksy's blog  we need to enrich them with metadata -->
<!-- This is a copy-paste from https://github.com/adr/madr/blob/develop/template/adr-template-minimal.md -->

## Context and Problem Statement

{Describe the context and problem statement, e.g., in free form using two to three sentences or in the form of an illustrative story. You may want to articulate the problem in form of a question and add links to collaboration boards or issue management systems.}

## Considered Options

* {title of option 1}
* {title of option 2}
* {title of option 3}
* … <!-- numbers of options can vary -->

## Decision Outcome

{{ "{{<" }} alert icon="check" {{ ">}}" }}
Chosen option: "{title of option 1}", because {justification. e.g., only option, which meets k.o. criterion decision driver | which resolves force {force} | … | comes out best (see below)}.
{{ "{{<" }} /alert {{ ">}}" }}

<!-- This is an optional element. Feel free to remove. -->
### Consequences

* Good, because {positive consequence, e.g., improvement of one or more desired qualities, …}
* Bad, because {negative consequence, e.g., compromising one or more desired qualities, …}
* … <!-- numbers of consequences can vary -->
