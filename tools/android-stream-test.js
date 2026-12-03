const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const source = fs.readFileSync(path.join(__dirname, '../android/app/src/main/java/com/thirtytwovisualisations/app/MainActivity.java'), 'utf8');
const start = source.indexOf('private static class LimitedInputStream');
const end = source.indexOf('public class AndroidBridge', start);
assert.ok(start > 0 && end > start);
const streamClass = source.slice(start, end).replace('private static class', 'static class');
const serve = source.slice(source.indexOf('private WebResourceResponse serveAudioDescriptor'), source.indexOf('private class LocalWebViewClient'));
assert.ok(serve.includes('new LimitedInputStream(stream, end + 1)'), 'WebView receives a zero-based stream bounded at the requested range end');
assert.ok(!serve.includes('stream.skip('), 'The bridge must not perform WebView\'s range seek twice');
const java = `import java.io.*;
public class StreamTest {
${streamClass}
static void check(boolean value, String message) { if (!value) throw new AssertionError(message); }
public static void main(String[] args) throws Exception {
  byte[] bytes = new byte[2000000];
  for (int i=0;i<bytes.length;i++) bytes[i]=(byte)(i%251);
  LimitedInputStream stream=new LimitedInputStream(new ByteArrayInputStream(bytes),bytes.length);
  check(stream.available()==bytes.length,"Whole resource length available before WebView seeks");
  check(stream.skip(1000000)==1000000,"Nonzero range seek");
  check(stream.available()==1000000,"Available length follows seek");
  for(int i=0;i<16;i++) check(stream.read()==(bytes[1000000+i]&255),"Exact nonzero range bytes");
  check(stream.skip(Long.MAX_VALUE)==999984,"Skip clamps at resource end");
  check(stream.available()==0 && stream.read()==-1,"EOF at the declared resource boundary");
  stream=new LimitedInputStream(new ByteArrayInputStream(bytes),1000016);
  check(stream.skip(1000000)==1000000,"Closed range skips once from byte zero");
  check(stream.available()==16,"Closed range exposes exactly its requested length");
  for(int i=0;i<16;i++) check(stream.read()==(bytes[1000000+i]&255),"Closed range byte accuracy");
  check(stream.read()==-1,"Closed range does not stream the rest of the file");
  stream=new LimitedInputStream(new ByteArrayInputStream(bytes),16);
  check(stream.skip(-10)==0,"Negative skip leaves position unchanged");
  byte[] block=new byte[32]; check(stream.read(block,0,32)==16,"Reads cannot exceed resource length");
  check(stream.read(block,0,32)==-1,"Bounded EOF"); stream.close();
  System.out.println("Android stream: whole-file contract, byte ranges, skip, available and EOF passed.");
}}
`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), '32v-stream-test-'));
try {
  fs.writeFileSync(path.join(dir, 'StreamTest.java'),java);
  const bin = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME,'bin') : 'C:/Program Files/Android/Android Studio/jbr/bin';
  for(const [command,args] of [['javac',['StreamTest.java']],['java',['-cp',dir,'StreamTest']]]) {
    const r=spawnSync(path.join(bin,command+'.exe'),args,{cwd:dir,encoding:'utf8',windowsHide:true});
    if(r.error) throw r.error;
    assert.equal(r.status,0,r.stderr); if(r.stdout) process.stdout.write(r.stdout);
  }
} finally {
  const resolved=fs.realpathSync(dir), root=fs.realpathSync(os.tmpdir());
  assert.equal(path.dirname(resolved).toLowerCase(),root.toLowerCase());
  assert.ok(path.basename(resolved).startsWith('32v-stream-test-'));
  fs.rmSync(resolved,{recursive:true,force:true});
}
