export function ScreenView() {
  return (
    <main className="wrap" id="v-monitor" hidden>
      <div className="duo">
        <section className="own">
          <h2 id="mName">Your monitor</h2>
          <p className="note" id="newM" role="status" hidden />
          <div className="pic">
            <div className="face" id="face">
              <b id="fRes" />
              <span id="fHz">Measuring…</span>
            </div>
            <span className="dim v" id="dH" />
            <span className="dim" id="dW" />
          </div>
          <dl className="facts in1">
            <div>
              <dt>Pixel density</dt>
              <dd id="fPpi" />
            </div>
            <div>
              <dt>Shape</dt>
              <dd id="fAsp" />
            </div>
            <div>
              <dt>Total pixels</dt>
              <dd id="fMp" />
            </div>
            <div>
              <dt>Colour range</dt>
              <dd id="fGam" />
            </div>
            <div>
              <dt>HDR</dt>
              <dd id="fHdr" />
            </div>
            <div>
              <dt>Scaling</dt>
              <dd id="fScl" />
            </div>
          </dl>
          <span id="fCon" hidden />
          <button id="forget" className="in2">
            Start fresh for another monitor
          </button>
        </section>
        <section>
          <h2>How sharp is it?</h2>
          <div className="set in3">
            <label htmlFor="inch">
              Screen size, inches
              <input autoComplete="off" id="inch" type="number" inputMode="decimal" min="3" max="120" step="0.1" placeholder="27" />
            </label>
          </div>
          <div className="den" id="den" />
          <p className="note in4" id="far" />
          <p className="note nocal in4">Not sure of the size? Search for your model&apos;s name and &quot;screen size&quot;.</p>
          <details id="cal">
            <summary>I don&apos;t know the size</summary>
            <p className="note">
              Hold any bank card against the screen and move the slider until the box matches it. All bank cards are the same size, so this gives your
              real screen size.
            </p>
            <p className="note" id="mac" hidden>
              On a Mac set to a scaled size, the resolution shown is the one macOS draws, not the panel&apos;s own.
            </p>
            <div className="in5">
              <div className="card" id="card">
                <span>Bank card</span>
              </div>
            </div>
            <input autoComplete="off" type="range" id="slide" min="50" max="900" step="1" defaultValue="340" aria-label="Card width" />
            <div className="acts">
              <button className="main" id="useC" disabled>
                Use this size
              </button>
              <span id="cOut" />
            </div>
          </details>
        </section>
      </div>
      <section className="setup in6" aria-labelledby="gH">
        <div>
          <h2 id="gH" />
          <p className="note" id="gS" />
          <div className="set">
            <label htmlFor="rated">
              My monitor is sold as
              <select autoComplete="off" id="rated" />
            </label>
            <label htmlFor="con">
              Connected with
              <select autoComplete="off" id="con" />
            </label>
            <label htmlFor="rres" id="rresL" hidden>
              That speed is for
              <select autoComplete="off" id="rres">
                <option value="">Not sure</option>
                <option value="here">This resolution</option>
                <option value="1920x1080">1080p only (dual-mode)</option>
                <option value="2560x1440">1440p only (dual-mode)</option>
                <option value="1280x720">720p only (dual-mode)</option>
                <option value="3072x1728">3072 × 1728 only (dual-mode)</option>
                <option value="2560x1080">2560 × 1080 only (dual-mode)</option>
                <option value="1720x720">1720 × 720 only (dual-mode)</option>
              </select>
            </label>
            <label htmlFor="rnat" id="rnatL" hidden>
              Full speed at this resolution
              <select autoComplete="off" id="rnat" />
            </label>
          </div>
          <p className="note">Not sure of the port? Look at the plug, or use the Windows lookup at the bottom of this page.</p>
        </div>
        <ul className="chk" id="chk" />
      </section>
      <section className="sec con" aria-labelledby="cH">
        <div className="ca">
          <h2 id="cH">Cable and port</h2>
          <p className="note in7">
            A browser can&apos;t see your port, so this works out what your picture needs and which ports can carry it. Laptop and phone screens use an
            internal link, so it doesn&apos;t apply to them.
          </p>
          <div className="set">
            <label htmlFor="cHz">
              Refresh rate
              <select autoComplete="off" id="cHz" />
            </label>
            <label htmlFor="bit">
              Colour depth
              <select autoComplete="off" id="bit">
                <option value="8">8-bit</option>
                <option value="10">10-bit, for HDR</option>
              </select>
            </label>
          </div>
        </div>
        <div className="cb">
          <p id="need" />
          <p id="you" />
        </div>
        <details id="pD">
          <summary>Compare every port</summary>
          <div className="ports" id="ports" />
          <p className="note in8">
            The red line is what your picture needs. Bars use a log scale, so each step up is bigger than it looks. DSC is compression you won&apos;t
            normally notice, but the monitor and graphics card must both support it. USB-C usually carries DisplayPort 1.4, at half the speed if a
            dock or hub on the same cable also runs fast USB. VRR (FreeSync, G-Sync) is optional on every port, so check your monitor&apos;s manual.
          </p>
        </details>
        <details>
          <summary>Find my real port, model and size (Windows)</summary>
          <ol>
            <li>Press Start, type PowerShell and open it. You don&apos;t need admin.</li>
            <li>
              Copy this command, paste it there and press Enter. It only reads information and changes nothing.
              <pre id="cmd" />
              <button id="cc">Copy command</button>
              <p className="note in7">
                It asks Windows for three things about each monitor: its name (WmiMonitorID), its port type (WmiMonitorConnectionParams) and its size
                in cm (WmiMonitorBasicDisplayParams). There&apos;s nothing to edit.
              </p>
            </li>
            <li>
              <label htmlFor="paste">Paste the lines it prints here. They stay on this page.</label>
              <textarea autoComplete="off" id="paste" placeholder="MONITOR|DELL S2721DGF|10|60|34" />
              <div className="acts" id="found" />
              <p id="pm" role="status" />
            </li>
          </ol>
        </details>
      </section>
    </main>
  );
}
