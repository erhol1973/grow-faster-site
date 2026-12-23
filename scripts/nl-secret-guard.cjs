'use strict';
// Real scanner regression: public DOM metadata is allowed, credentials in the same file are not.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
function verify(binary){
  const root=path.resolve(__dirname,'..'),config=path.join(root,'.gitleaks.toml');
  // The language and catalog files were removed on 23 Dec 2026, but Git history still contains them, so the exceptions stay
  // and this proof keeps running. Strongest real public DOM identifier from that history (same one the old lookup chose).
  const identifier='f7a126ce9db75-0';
  const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'grow-faster-nl-secret-'));
  const generated='  "key": "'+identifier+'",';
  // Deterministic balanced fixture material has no account/service; never print the value.
  const ordinary=Array.from({length:64},(_,i)=>'0123456789abcdef'[(i*7+Math.floor(i/16))%16]).join('');
  const historicalSha='fa70b7ab581a623b406ef6ae06aa44570cb6db4ce3c5276c7b5e523737c4df9f';
  const historicalLine='  "member-auth.js": "'+historicalSha+'",';
  const cases=[
    {name:'historical-public-runtime-sha256',file:'scripts/coherence-dictionary.contract.json',text:historicalLine,detect:false},
    {name:'historical-runtime-sha256-other-path',file:'other.json',text:historicalLine,detect:true},
    {name:'historical-runtime-sha256-modified',file:'scripts/coherence-dictionary.contract.json',text:historicalLine.replace(historicalSha,historicalSha.slice(0,-1)+'0'),detect:true},
    {name:'historical-runtime-sha256-extra-content',file:'scripts/coherence-dictionary.contract.json',text:historicalLine+' "api_key": "'+ordinary+'"',detect:true},
    {name:'public-identifier-in-baseline',file:'language/nl-baseline.json',text:generated,detect:false},
    {name:'ordinary-key-in-baseline',file:'language/nl-baseline.json',text:'  "key": "'+ordinary+'",',detect:true},
    {name:'identifier-outside-allowed-path',file:'other.json',text:generated,detect:true},
    {name:'extra-content-on-identifier-line',file:'language/nl-baseline.json',text:generated+' "api_key": "'+ordinary+'"',detect:true}
  ];
  const results=[];
  try{
    for(const scenario of cases){
      const source=path.join(temporary,scenario.name),file=path.join(source,scenario.file),report=path.join(temporary,scenario.name+'.json');
      fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,scenario.text+'\n');
      const run=spawnSync(binary,['detect','--no-git','--source',source,'--config',config,'--report-format','json','--report-path',report,'--redact','--exit-code','2','--no-banner'],{encoding:'utf8'});
      if(run.error)throw Error('Gitleaks executable unavailable');
      const findings=fs.existsSync(report)?JSON.parse(fs.readFileSync(report,'utf8')):[];
      const expected=scenario.detect?2:0;
      if(run.status!==expected||Boolean(findings.length)!==scenario.detect)throw Error('Secret guard failed: '+scenario.name+' (status '+run.status+')');
      for(const finding of findings){const relative=finding.File.replaceAll('\\','/');if(finding.RuleID!=='generic-api-key'||!(relative===scenario.file||relative.endsWith('/'+scenario.file)))throw Error('Unexpected scanner fixture result');}
      results.push({scenario:scenario.name,passed:true,findings:findings.length});
    }
    return results;
  }finally{
    // Delete only this freshly created, resolved fixture directory.
    if(path.dirname(path.resolve(temporary))!==path.resolve(os.tmpdir())||!path.basename(temporary).startsWith('grow-faster-nl-secret-'))throw Error('Unsafe fixture cleanup target');
    fs.rmSync(temporary,{recursive:true,force:true});
  }
}
module.exports={verify};
if(require.main===module){try{const results=verify(process.env.GITLEAKS_BIN||'gitleaks');console.log(JSON.stringify({scanner:'Gitleaks 8.24.3',results},null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
