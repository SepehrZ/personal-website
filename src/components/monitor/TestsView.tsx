export function TestsView() {
  return (
    <main className="wrap" id="v-tests">
      <section className="fast" aria-labelledby="fH">
        <div>
          <h2 id="fH">
            Quick test, <span>about a minute</span>
          </h2>
          <p className="note">
            Dead pixels, light leaks, patches, banding and refresh rate. 8 screens, then one short checklist. First turn off Night Light, dim the room
            and wipe the screen.
          </p>
          <div className="acts">
            <button className="main" id="fast">
              Start quick test
            </button>
            <button id="fast0" hidden>
              Start over
            </button>
            <button id="fullb" />
          </div>
          <p className="note alt">
            The full check is 29 tests, and a few need a phone camera.{' '}
            <button id="gset" className="lnk">
              Check my gaming setup
            </button>{' '}
            or{' '}
            <button id="gfind" className="lnk">
              find a new monitor
            </button>
          </p>
        </div>
        <div className="hero" aria-hidden="true">
          <canvas id="hv" />
        </div>
      </section>
      <div className="work">
        <section className="wh" aria-labelledby="tH">
          <h2 id="tH">Or pick your own tests</h2>
          <a href="#monitor" id="facts1" />
          <div className="pre" id="pre" role="group" aria-label="Test sets" />
          <p className="note" id="setD" />
        </section>
        <section className="see" aria-label="Preview">
          <div className="scr" id="scr">
            <canvas id="pv" role="img" />
            <span className="p3" id="pv3" hidden />
            <span className="sim" id="sim" hidden>
              Simulated fault
            </span>
            <button id="pz" hidden>
              Pause
            </button>
          </div>
          <div className="bar">
            <h2 id="sN" aria-live="polite" />
            <div className="seg" id="seg" role="group" aria-label="Preview shows">
              <button data-b="0">Healthy</button>
              <button data-b="1">Problem</button>
            </div>
          </div>
          <div className="more">
            <p className="note" id="sL" />
            <p className="note" id="sF" hidden />
            <div className="acts">
              <button id="one">
                Run<span className="w2"> this test</span>
              </button>
              <button id="tick" />
            </div>
          </div>
        </section>
        <div id="list" />
      </div>
    </main>
  );
}
