// COVE_ROOT must point to a Cove checkout with the phone browser fixture.
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=resolve(process.env.COVE_ROOT||'../cove','services/local-service');
const local=name=>fileURLToPath(new URL(name,import.meta.url));
const temp=mkdtempSync(join(tmpdir(),'dayflow-paired-'));
try{
  const overlay=join(temp,'overlay.json');
  writeFileSync(overlay,JSON.stringify({Replace:{[join(root,'internal/phone/dayflow_test.go')]:local('paired_test.go')}}));
  const result=spawnSync('go',['test','-overlay',overlay,'-count=1','-timeout=70s','-run','^TestDayflowPaired$','./internal/phone'],{
    cwd:root,stdio:'inherit',env:{...process.env,COVE_DATA_DIR:temp,DAYFLOW_PACKAGE:local('../../apps/cove/dayflow/versions/0.1.7/package'),DAYFLOW_CLIENT:local('client.mjs')}
  });
  process.exitCode=result.status??1;
}finally{rmSync(temp,{recursive:true,force:true})}
