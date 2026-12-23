'use strict';
// WCAG 2.2 AA-controle voor elke pagina.
const {expect}=require('playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
async function audit(page,info,label){
  // Deze site gebruikt geen content-visibility, dus alles is al getekend (de CSP laat ook geen ingevoegde stijl toe).
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  await info.attach(label,{body:JSON.stringify(result,null,2),contentType:'application/json'});
  expect(result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))).toEqual([]);
}
module.exports={audit};
