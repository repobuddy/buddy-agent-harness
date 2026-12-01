# Subagent model: decision graph

Every Markdown file under a declared subagent directory goes through this graph. Whether the harness is enabled is
never asked.

```mermaid
flowchart TD
  S[A declared subagent directory] -->|E1| M{A Markdown file below it?}
  M -->|E2 no| O1[Nothing reported]
  M -->|E7 yes| F{The file opens with frontmatter?}
  F -->|E3 no| O1
  F -->|E8 yes| P{The frontmatter's model value, unquoted}
  P -->|E5 absent, empty, or inherit| O1
  P -->|E4 anything else| O2[One finding at the file's path]
  O2 -->|E6| A[Severity advisory, no command, no skill named]
```
