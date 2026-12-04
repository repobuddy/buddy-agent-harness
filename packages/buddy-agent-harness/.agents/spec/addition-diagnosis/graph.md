# Addition diagnosis: decision graph

Each checked addition goes through this graph once per instruction file.

```mermaid
flowchart TD
  S[A checked addition] -->|E1| H{The instruction file holds its section?}
  H -->|E2 neither file does| O1[One missing row, no finding]
  H -->|E3 yes| W{The section's wording}
  W -->|E4 the current text| O2[A current row]
  W -->|E5 a retired wording| O3[An outdated row and one finding]
  W -->|E6 neither| O4[An edited row, no finding]
  O3 -->|E7| A[Severity advisory, no command, the enhance skill named]
```
