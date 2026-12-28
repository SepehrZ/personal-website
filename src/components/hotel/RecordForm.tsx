'use client';
import { useState } from 'react';
import { ConfirmButton } from './parts';

export const formValues = (form: HTMLFormElement) => Object.fromEntries(new FormData(form));
export const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export const DialogTitle = ({ children }: { children: React.ReactNode }) => <h2 id="dt" tabIndex={-1}>{children}</h2>;

type FieldProps = { name: string; label: string; half?: boolean } & React.ComponentProps<'input'>;
export function Field({ name, label, half, ...rest }: FieldProps) {
  return <label className={half ? 'half' : undefined}>{label}<input id={name} name={name} {...rest} /></label>;
}

/* The form for one record: fields, a hint, an error line, Save, Close and (for a saved record) Delete.
   "save" and "remove" throw an Error with a message for the visitor when a rule blocks the change. */
export function RecordForm({ children, hint, save, saveLabel = 'Save', remove, removeLabel = 'Delete', clear, close }: {
  children: React.ReactNode;
  hint?: string;
  save: (values: Record<string, unknown>) => void;
  saveLabel?: string;
  remove?: () => void;
  removeLabel?: string;
  clear?: () => void;
  close: () => void;
}) {
  const [error, setError] = useState('');
  const attempt = (run: () => void) => { try { run(); close(); } catch (e) { setError(messageOf(e)); } };
  return (
    <form id="f" noValidate onInput={() => setError('')} onSubmit={e => { e.preventDefault(); const values = formValues(e.currentTarget); attempt(() => save(values)); }}>
      {children}
      <p className="hint" id="hint">{hint}</p>
      <p className="err" id="err" role="alert">{error}</p>
      <div className="acts">
        <button className="btn ok" type="submit">{saveLabel}</button>
        {clear && <button className="btn go" type="button" id="clear" onClick={clear}>Clear form</button>}
        <button className="btn" type="button" id="cancel" onClick={close}>Close</button>
        {remove && <ConfirmButton id="del" label={removeLabel} ask="Delete for good?" act={() => attempt(remove)} />}
      </div>
    </form>
  );
}
