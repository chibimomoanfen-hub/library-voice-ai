# Library Voice 2.0 — Skill integration

## Frontend Design
- Repository: https://github.com/anthropics/skills
- Skill: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- Applied principles: intentional visual direction, domain-specific user experience, coherent typography and color, responsive layout and interaction feedback.
- Implementation: index.html and design.css; separate home, reader and librarian views; original SVG voice/book illustration, voice consent notice and confirmation flow.

## Data Visualization
- Repository: https://github.com/atlassian-labs/data-visualization-skill
- Skill: https://github.com/atlassian-labs/data-visualization-skill/blob/main/skills/visualization/SKILL.md
- Applied principles: semantic colors, direct labels, clear denominators and appropriate comparisons. Implemented with native HTML/CSS rather than copying Python Plotly code.
- Implementation: professional.js; positive/negative service counts, multi-label cross-tabulation, filtered metrics, date grouping and explicit missing-data counts.

## Other technology
Web Speech API is additional browser technology, not a third Skill. Original Transformers.js 3.0.0 English DistilBERT and Chinese Erlangshen classifiers are retained. Service and intent tags use rules; neutral/mixed are human judgments. This is a classroom prototype, not a live submission system. No paid API key is required; browser speech may use a remote provider. Reader CSV can be manually imported by staff.

## Verification
Nine pure logic checks passed (taxonomy, multiple labels, quoted CSV, missing date, invalid date, valid month, multi-intent, human override, spreadsheet formula escaping). JavaScript syntax checks passed. Browser speech, actual model inference after rebuild, XLSX and responsive rendering require live acceptance testing. No production merge.
