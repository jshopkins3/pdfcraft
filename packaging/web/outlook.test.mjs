import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('only the Command parent can deliver once after editor startup', () => {
  const html = readFileSync(new URL('./outlook.html',import.meta.url),'utf8');
  const origin='https://pdf.mychomeloans.com', command='https://command.mychomeloans.com';
  let send;
  const events=[];
  const parent={postMessage:(msg,url)=>events.push([msg,url])};
  const frame={contentWindow:{postMessage:(msg,url)=>events.push([msg.type,url])}};
  vm.runInNewContext(html.split('<script>')[1].split('</script>')[0], {
    window:{addEventListener:(_,fn)=>send=fn},parent,document:{querySelector:()=>frame},location:{origin},ArrayBuffer
  });
  const data={type:'pdf-open',bytes:new ArrayBuffer(9)};
  send({source:parent,origin:command,data});
  send({source:frame.contentWindow,origin,data:{type:'pdfcraft:ready'}});
  send({source:parent,origin:'https://other.invalid',data});
  send({source:{},origin:command,data});
  assert.equal(events.length,1);
  send({source:parent,origin:command,data});
  send({source:parent,origin:command,data});
  assert.deepEqual(events,[['pdf-ready',command],['pdfcraft:open',origin],['pdf-received',command]]);
});
