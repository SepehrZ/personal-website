import { FindView } from '@/components/monitor/FindView';
import { GuideView } from '@/components/monitor/GuideView';
import { MonitorEngine } from '@/components/monitor/MonitorEngine';
import { MonitorHeader } from '@/components/monitor/MonitorHeader';
import { NewScreen } from '@/components/monitor/NewScreen';
import { ReactionStage } from '@/components/monitor/ReactionStage';
import { ReactionView } from '@/components/monitor/ReactionView';
import { ResultsView } from '@/components/monitor/ResultsView';
import { ScreenView } from '@/components/monitor/ScreenView';
import { StartBar } from '@/components/monitor/StartBar';
import { TestStage } from '@/components/monitor/TestStage';
import { TestsView } from '@/components/monitor/TestsView';
import { SiteBar } from '@/components/SiteBar';

/* Every view is on the page from the start. The engine shows the one that the address names, such as /monitor/#results */
export default function MonitorPage() {
  return (
    <>
      <a className="skip" href="#all" id="sk1">Skip to content</a>
      <SiteBar page="Monitor check" />
      <MonitorHeader />
      <NewScreen />
      <TestsView />
      <StartBar />
      <ScreenView />
      <ResultsView />
      <ReactionView />
      <FindView />
      <GuideView />
      <div id="toast" role="status" hidden />
      <p id="say" className="vh" role="status" />
      <ReactionStage />
      <TestStage />
      <MonitorEngine />
    </>
  );
}
