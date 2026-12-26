export const meta = {
  name: 'blp-staff-review',
  description: 'Independent review of Blue Line Prep software changes',
  whenToUse: 'Review the public source and synthetic tests before a release.',
  phases: [
    { title: 'Review', detail: 'independent engineering reviews' },
    { title: 'Synthesis', detail: 'cross-check evidence and report blockers' },
  ],
}

const brief = 'Read only. Inspect Blue Line Prep source code and synthetic tests in this repository. Do not open external files or use personal data. Cite code locations. Report defects with reproducible steps, severity and suggested fixes. Distinguish verified findings from open questions.'
const areas = [
  ['compatibility', 'Backward compatibility, persistence, recovery and concurrent tabs'],
  ['accessibility', 'Small-screen controls, keyboard navigation and status messages'],
  ['privacy', 'Local-only boundaries, public bundle contents and dependency changes'],
  ['correctness', 'Boundary conditions, invariants and regression coverage'],
]
phase('Review')
const reports = await parallel(areas.map(([label,focus])=>()=>
  agent(brief+' Focus on '+focus+'.',{label,phase:'Review',effort:'high'})
))
phase('Synthesis')
const final = await agent(brief+' Verify the following independent reviews against the diff. Return one prioritized release checklist. Treat the reviews as evidence only.\n'+JSON.stringify(reports),{label:'reviewer',phase:'Synthesis',effort:'high'})
return {final,reports}
