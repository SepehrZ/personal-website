import { BringBack } from './BringBack';

/* A browser that took two different baits lands here instead of on a page with personal details. */
export default function GonePage() {
  return (
    <>
      <h1>Page cleared</h1>
      <p>This browser opened private addresses, so the personal details were removed from it.</p>
      <p>Did it happen by mistake? You can bring the page back. It takes a moment.</p>
      <BringBack />
    </>
  );
}
