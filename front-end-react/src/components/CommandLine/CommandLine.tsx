import styles from './CommandLine.module.css';

interface CommandLineProps {
  cmd: string;
  args: string;
}

/** The `$ cmd args` page header repeated in New, View and Edit (one component instead of 3 copies). */
export function CommandLine({ cmd, args }: CommandLineProps) {
  return (
    <h2 className={styles.commandLine}>
      <span className={styles.prompt} aria-hidden="true">
        $
      </span>
      <span className={styles.cmd}>{cmd}</span>
      <span className={styles.args}>{args}</span>
    </h2>
  );
}
