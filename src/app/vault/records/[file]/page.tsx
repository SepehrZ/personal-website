import type { Metadata } from 'next';
import { records } from '@/lib/vault/records';

type Props = { params: Promise<{ file: string }> };

/* The addresses are /vault/records/001.html to 240.html. Every other address is not found. */
export const dynamicParams = false;
export const generateStaticParams = () => records.map(r => ({ file: `${r.id}.html` }));
const find = async ({ params }: Props) => { const { file } = await params; return records.find(r => `${r.id}.html` === file)!; };

export const generateMetadata = async (props: Props): Promise<Metadata> => ({ title: `Record ${(await find(props)).id}` });

export default async function RecordPage(props: Props) {
  const record = await find(props);
  return (
    <>
      <h1>Record {record.id}</h1>
      <p>{record.text}</p>
      <p>{record.story}</p>
      <p>Second reader: {record.reader}. Seal: <code>{record.seal}</code></p>
      <p>Linked records:{record.links.map((id, i) => <RecordLink key={i} id={id}>{id}</RecordLink>)}<RecordLink id={record.next}>next</RecordLink></p>
      <p className="note">Private area. You do not have permission to test, scan or attack this website.</p>
    </>
  );
}

/* a plain link on purpose, see the vault page */
const RecordLink = ({ id, children }: { id: string; children: string }) => <>{' '}<a href={`/vault/records/${id}.html`} rel="nofollow">{children}</a></>;
