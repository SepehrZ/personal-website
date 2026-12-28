export function ResultsView() {
  return (
    <main className="wrap" id="v-results" hidden>
      <div className="hd">
        <span id="rI" aria-hidden="true" />
        <h2 id="rH" tabIndex={-1} />
      </div>
      <p className="note in7" id="rS" />
      <div className="acts in9">
        <button className="main" id="copy">
          Copy report
        </button>
        <button id="clear">Clear results</button>
      </div>
      <div className="acts in2" id="rN">
        <button className="main" id="rN1">
          Start quick test
        </button>
        <button id="rN2">Pick tests</button>
      </div>
      <div id="rX" className="ex">
        <div>
          <div className="xv" aria-hidden="true">
            <span className="xi">!</span>
            <b>1 problem found</b>
          </div>
          <b>A clear answer</b>
          <p>Each problem comes with what to do next, in plain words.</p>
        </div>
        <div>
          <div className="xv" aria-hidden="true">
            <b className="xn">143.9 Hz</b>
            <b className="xn">6.9 ms</b>
          </div>
          <b>Real numbers</b>
          <p>Refresh rate, motion blur, gamma, darkest visible level and pixel density.</p>
        </div>
        <div>
          <div className="xv" aria-hidden="true">
            <span className="xm">
              <i />
            </span>
          </div>
          <b>A map of dead pixels</b>
          <p>Exact positions, ready to copy into a warranty claim.</p>
        </div>
      </div>
      <div className="duo in10">
        <section>
          <div id="rB">
            <h3>Problems and what to do</h3>
            <ul className="rl" id="rl" />
          </div>
          <div id="rE">
            <h3>Wake a stuck pixel</h3>
            <p className="note in11">
              For a stuck coloured pixel, rapid colour changes sometimes wake it up. It doesn&apos;t always work, and it won&apos;t fix a black pixel. The small
              square flashes quickly, so don&apos;t use it if you have photosensitive epilepsy.
            </p>
            <button id="fix">Try the pixel exerciser</button>
          </div>
        </section>
        <section id="rS2">
          <div id="rM">
            <h3>Marked spots</h3>
            <div className="map" id="map" />
            <ul className="rl" id="ml" />
          </div>
          <div id="rT">
            <h3>Measurements</h3>
            <dl className="nums in8" id="nums" />
          </div>
        </section>
      </div>
      <div className="ask1 in12" id="rQ" hidden>
        <b id="rQt" />
        <label htmlFor="rQs">
          It is sold as <select autoComplete="off" id="rQs" />
        </label>
      </div>
      <section id="rG" className="in13">
        <h3>By area</h3>
        <div className="areas" id="gl" />
      </section>
      <textarea autoComplete="off" id="rep" hidden readOnly aria-label="Report text" />
    </main>
  );
}
