import { TypedTitle } from '@/components/TypedTitle';

export function MonitorHeader() {
  return (
    <header>
      <div className="bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="wrap head">
        <TypedTitle>Full monitor check</TypedTitle>
        <nav aria-label="Sections">
          <a href="#tests">
            <span className="w">Test my screen</span>
            <span className="n">Test</span>
          </a>
          <a href="#monitor">
            <span className="w">My screen and cable</span>
            <span className="n">My screen</span>
          </a>
          <a href="#results">
            <span className="w">My results</span>
            <span className="n">Results</span>
            <span id="nR" />
          </a>
          <a href="#find">
            <span className="w">Which monitor to buy</span>
            <span className="n">Buy</span>
          </a>
          <a href="#reaction">
            <span className="w">Reaction time</span>
            <span className="n">Reaction</span>
          </a>
          <a href="#guide">Help</a>
        </nav>
      </div>
    </header>
  );
}
