/** What every script in this folder needs: where the project is, what was typed after its name, and how it ends. */
import { resolve } from 'node:path';

/** A path inside the project, wherever the script was started from. */
export const inProject = (...parts: string[]) => resolve(import.meta.dirname, '../..', ...parts);

/** What was typed after the command's name. */
export const typed = process.argv.slice(2);

/** The names among it: everything but the flags. */
export const typedNames = typed.filter((word) => !word.startsWith('-'));

/** The word typed after a flag: with `--width 1440`, "1440". */
export function valueOf(flag: string): string | undefined {
  const at = typed.indexOf(flag);
  return at === -1 ? undefined : typed[at + 1];
}

/** Runs a script. It reports failure to whatever started it when it finds problems, or cannot finish. */
export function run(script: () => Promise<number | void>): void {
  script().then(
    (problems) => process.exit(problems ? 1 : 0),
    (error: unknown) => {
      console.error(error);
      process.exit(1);
    },
  );
}
