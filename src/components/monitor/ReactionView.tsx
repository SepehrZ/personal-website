export function ReactionView() {
  return (
    <main className="wrap" id="v-reaction" hidden>
      <div className="two">
        <section>
          <h2>How fast are you?</h2>
          <p className="note">
            The screen starts white. The moment it turns green, hit it: click, tap or press any key. You get five tries, then your average.
          </p>
          <p className="note">The wait is random every time, so guessing doesn&apos;t work. Hit too soon and that try starts again.</p>
          <div className="acts">
            <button className="main" id="tGo">
              Start
            </button>
            <button id="tClr" hidden>
              Clear my times
            </button>
          </div>
        </section>
        <section id="tR" aria-live="polite">
          <div id="tNo">
            <h3>Your times show up here</h3>
            <p className="note">Average, fastest and slowest, next to a typical person, plus a guess at your age.</p>
          </div>
          <div id="tYes" hidden>
            <h3>Your average</h3>
            <p id="tBig" />
            <p id="tVs" />
            <div id="tBars" />
            <ol id="tTry" aria-label="Your five tries" />
            <div id="tAge">
              <span id="tAl" />
              <b id="tA" />
              <p className="note" id="tAn" />
            </div>
            <p className="note" id="tOwn" />
          </div>
        </section>
      </div>
      <section className="sec">
        <details>
          <summary>Where these numbers come from</summary>
          <dl className="math">
            <div>
              <dt>Typical person: 273 ms</dt>
              <dd>
                About the middle result reported for click tests like this one on home computers. Lab tests with faster equipment get lower numbers.
              </dd>
            </div>
            <div>
              <dt>Age guess</dt>
              <dd>
                A study of 1,469 people (Woods and others, 2015) measured average times from 218 ms at age 18 to 24 up to 239 ms at 59 to 65. Those
                are moved up by 42 ms here, the gap between that lab&apos;s average and home click tests.
              </dd>
            </div>
            <div>
              <dt>Why it is only for fun</dt>
              <dd>
                Age changes the average by about 21 ms. People of the same age differ by more than that, and so do screens, mice, sleep and coffee.
              </dd>
            </div>
            <div>
              <dt>Too soon, too slow</dt>
              <dd>Under 100 ms counts as a guess, because nobody reacts that fast to a picture. After 2 seconds the try starts again.</dd>
            </div>
          </dl>
        </details>
      </section>
    </main>
  );
}
