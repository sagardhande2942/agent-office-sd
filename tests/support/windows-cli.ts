import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import { existsSync } from 'node:fs';
import path from 'node:path';

// Windows doesn't execute a Node shebang. Run only this test's temporary CLI
// through Node, preserving argv, streams, exit status and timeout handling.
export function windowsCli(bin: string, name: string) {
  if (process.platform !== 'win32') return () => {};
  const spawn = childProcess.spawn;
  const script = path.join(bin, name);
  childProcess.spawn = ((cmd: string, args: string[], options: childProcess.SpawnOptions) => {
    if (cmd === name && process.env.PATH?.split(path.delimiter)[0] === bin && existsSync(script)) {
      return spawn(process.execPath, [script, ...args], options);
    }
    if (path.dirname(cmd) === bin && /^(claude|codex)\.cmd$/i.test(path.basename(cmd))) {
      return spawn(process.execPath, [cmd.slice(0,-4), ...args], options);
    }
    return spawn(cmd, args, options);
  }) as typeof spawn;
  syncBuiltinESMExports();
  return () => {
    childProcess.spawn = spawn;
    syncBuiltinESMExports();
  };
}
