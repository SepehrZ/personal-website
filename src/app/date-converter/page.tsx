import { DateConverter } from '@/components/date-converter/DateConverter';
import { SiteBar } from '@/components/SiteBar';
import { TypedTitle } from '@/components/TypedTitle';
import { Year } from '@/components/Year';

export default function DateConverterPage() {
  return (
    <>
      <SiteBar page="Date converter" />
      <TypedTitle className="pix">Date &amp; Time Converter</TypedTitle>
      <DateConverter />
      <footer className="foot"><p>© <span id="yr"><Year built={new Date().getFullYear()} /></span> Sepehr</p></footer>
    </>
  );
}
