export function GuideView() {
  return (
    <main className="wrap" id="v-guide" hidden>
      <div className="duo">
        <section>
          <h2>Get your screen ready</h2>
          <ul>
            <li>Let the monitor warm up for about 20 minutes.</li>
            <li>Use the monitor&apos;s own resolution and 100% browser zoom.</li>
            <li>Turn off Night light, HDR and any blue light filter.</li>
            <li>Wipe the screen. Dust looks a lot like a dead pixel.</li>
            <li>Use a dark room for glow and near-black tests.</li>
          </ul>
        </section>
        <section>
          <h2>Buttons and keys</h2>
          <ul className="tc">
            <li>Tap the screen for next.</li>
            <li>Tap Options for back, mark a spot, or exit.</li>
            <li>Drag in the blooming test to move the light.</li>
          </ul>
          <dl className="keys">
            <dt>Click</dt>
            <dd>Next screen</dd>
            <dt>Right-click</dt>
            <dd>Back</dd>
            <dt>Wheel, ↑ ↓</dt>
            <dd>Change the setting, where there is one</dd>
            <dt>
              <kbd>M</kbd>
            </dt>
            <dd>Mark a spot, then click on it</dd>
            <dt>
              <kbd>A</kbd>
            </dt>
            <dd>Change screens by itself every 4 seconds</dd>
            <dt>
              <kbd>H</kbd>
            </dt>
            <dd>Hide or show the controls</dd>
            <dt>
              Arrows, <kbd>Enter</kbd>
            </dt>
            <dd>Move and place while marking, or pick a tile in Tiny shade differences</dd>
            <dt>
              <kbd>G</kbd> <kbd>P</kbd>
            </dt>
            <dd>Answer Good or Problem</dd>
            <dt>
              <kbd>Esc</kbd>
            </dt>
            <dd>Exit</dd>
          </dl>
          <div className="chk kb in4">
            <label htmlFor="kon">
              <input autoComplete="off" type="checkbox" id="kon" />
              Use the letter shortcuts (M, A, H, G, P)
            </label>
          </div>
        </section>
      </div>
      <section className="sec">
        <h2>What the words mean</h2>
        <dl className="math">
          <div>
            <dt>Hz, refresh rate</dt>
            <dd>How many pictures a second the screen shows. More is smoother.</dd>
          </div>
          <div>
            <dt>ppi, pixel density</dt>
            <dd>Pixels per inch. More means sharper text.</dd>
          </div>
          <div>
            <dt>Nits, brightness</dt>
            <dd>
              How bright the screen gets. Spec pages often write cd/m², which is the same thing. SDR is the normal picture, and the HDR number is only
              for small bright spots.
            </dd>
          </div>
          <div>
            <dt>VRR, G-Sync, FreeSync</dt>
            <dd>The screen waits for each game frame, so motion does not tear or stutter.</dd>
          </div>
          <div>
            <dt>Overdrive, response time</dt>
            <dd>How hard the monitor pushes its pixels to change. Too little smears, too much leaves a reversed edge.</dd>
          </div>
          <div>
            <dt>Gamma</dt>
            <dd>How bright the middle greys look. 2.2 is the normal setting.</dd>
          </div>
          <div>
            <dt>8-bit and 10-bit</dt>
            <dd>How many shades each colour has. 10-bit is smoother and used for HDR.</dd>
          </div>
          <div>
            <dt>Uniformity, banding</dt>
            <dd>Uneven patches across the screen, and visible steps in a smooth fade.</dd>
          </div>
          <div>
            <dt>Backlight bleed, IPS glow</dt>
            <dd>Bleed is light leaking at the edges that stays put. Glow moves with your head and is normal.</dd>
          </div>
          <div>
            <dt>Blooming, local dimming</dt>
            <dd>A backlight split into zones that dim one by one. Blooming is the halo it leaves around bright objects.</dd>
          </div>
          <div>
            <dt>Burn-in</dt>
            <dd>A faint old image that stays, mostly on OLED.</dd>
          </div>
          <div>
            <dt>Strobing, blur reduction</dt>
            <dd>The backlight flashes once per frame, so motion looks sharper. Sold as ULMB, DyAc or ELMB.</dd>
          </div>
          <div>
            <dt>DSC</dt>
            <dd>Compression that lets a cable carry more. You will not normally see it.</dd>
          </div>
          <div>
            <dt>RGB and BGR</dt>
            <dd>The order of the tiny colour stripes in each pixel. It affects how clean text looks.</dd>
          </div>
        </dl>
      </section>
      <section className="sec">
        <details>
          <summary>The maths behind it</summary>
          <dl className="math">
            <div>
              <dt>Gamma</dt>
              <dd>
                Lines that are fully on and fully off mix in your eye to an exact share of full light. If half the lines are lit, that&apos;s 50% light. A
                solid grey only matches it when grey = 255 × 0.5^(1/gamma), so the setting where the box vanishes is your gamma.
              </dd>
            </div>
            <div>
              <dt>Refresh rate</dt>
              <dd>
                The browser reports the time of every screen refresh. Rate = refreshes ÷ time. A gap twice as long as normal means one refresh came
                and went with no new picture, so it counts as a missed frame.
              </dd>
            </div>
            <div>
              <dt>Motion blur</dt>
              <dd>
                Each frame stays still while your eye keeps moving. Blur in pixels = speed ÷ refresh rate, so 960 pixels a second at 60 Hz smears 16
                pixels, and at 240 Hz only 4.
              </dd>
            </div>
            <div>
              <dt>Measured blur (MPRT)</dt>
              <dd>
                This is how long each frame stays lit, not how fast the pixels change. Moving stripes average to flat grey when one light and dark
                pair is as wide as the smear your eye sees. Time = that width ÷ speed.
              </dd>
            </div>
            <div>
              <dt>Pixel density</dt>
              <dd>
                Pixels per inch = √(width² + height²) ÷ diagonal. Normal sight separates about 1/60 of a degree, so single pixels vanish at about 3438
                ÷ ppi inches.
              </dd>
            </div>
            <div>
              <dt>Cable speed</dt>
              <dd>
                Data = (width + 80) × lines including the gap between frames × refresh rate × bits per pixel. 4K at 60 Hz in 8-bit comes to 12.5
                Gbit/s, which is why it needs HDMI 2.0.
              </dd>
            </div>
            <div>
              <dt>Subpixel order</dt>
              <dd>
                Each pixel is three stripes, a third of a pixel apart. A diagonal is worked out for both orders, and only the one that matches your
                panel looks smooth.
              </dd>
            </div>
            <div>
              <dt>Banding</dt>
              <dd>
                8 bits give 256 steps from black to white, and 6 bits give 64. The two are drawn together, so you can see which one your screen looks
                like.
              </dd>
            </div>
            <div>
              <dt>Finest shade</dt>
              <dd>
                The difference shrinks by about a third after each right answer and grows after a miss. It ends after three misses, and the score is
                the smallest difference you found out of 255.
              </dd>
            </div>
          </dl>
        </details>
      </section>
      <section className="sec">
        <h2>What a web page can&apos;t measure</h2>
        <ul>
          <li>Real brightness and contrast numbers. Those need a light meter.</li>
          <li>True colour accuracy. That needs a colorimeter.</li>
          <li>Input lag. That needs a high-speed camera or a sensor.</li>
          <li>Your exact port version, or whether VRR is switched on or flickers in dark scenes.</li>
        </ul>
      </section>
    </main>
  );
}
