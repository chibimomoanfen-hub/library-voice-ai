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

## Final classroom workflow
- Reader submissions now persist in localStorage under a versioned key; the librarian inbox reads submissions within the same origin and browser profile. No server, login, cross-device synchronization or paid service. Use synthetic feedback only.
- Inbox supports single analysis, pending batch, explicit reanalysis of all, persisted results/review, and confirmed clearing. External CSV/XLSX remains available.
- Frontend Design: task-oriented reader confirmation and inbox workflow. Data Visualization: existing sentiment, service and intent dashboards preserved. Browser acceptance test remains required.

## Simplified librarian workspace
- Three tabs: opinion management, analytics, and reports. The existing reader, speech, model, local inbox and storage key remain unchanged. Single/all analysis scope is displayed explicitly; selected labels are shown by default, with draft editing and confirm/cancel review, and advanced filters are collapsed. Existing charts and CSV/XLSX retained. No new dependencies or authentication.

## Final analysis quality refinement
- Original binary model labels and confidence retained; separate four-way domain-rule suggestions with reasons and disagreement flags. Suggestions never overwrite statistics without human confirmation. Expanded bilingual intent vocabulary. Quick sentiment review preserves other labels; reset restores automatic snapshots for new results (legacy records use current rules). CSV/XLSX includes original, suggested, reviewed and effective sentiment. Ten synthetic cases plus targeted edge checks validate rule behavior, not model accuracy or independent generalization.

## Report synchronization
- Analytics and report tab share one aggregation function based on the filtered effective sentiment and review state. Report tab includes expandable statistical tables and improvement summary. Excel exports eight worksheets (detail first to retain existing import compatibility), numeric counts and percentage formatting; CSV remains detail-only. No embedded Excel charts, paid dependencies or model changes.
