import { NightSky } from './NightSky';

export function FindView() {
  return (
    <main className="wrap" id="v-find" hidden>
      <h2>What should your monitor have?</h2>
      <p className="note">Say what it&apos;s for and what you plug in. The answer changes as you go. No products, no shop links, no ads.</p>
      <div>
        <section id="fTop" aria-labelledby="fK">
          <div>
            <p id="fK">Look for these features</p>
            <p id="fHead" />
            <ul id="fSub" />
          </div>
          <div id="fPic" aria-hidden="true" />
        </section>
        <div className="fg">
          <section aria-label="Your answers">
            <div className="fq">
              <h3 id="fUh">What is it for?</h3>
              <div className="fc" id="fUse" role="group" aria-labelledby="fUh" />
              <div id="fMore">
                <p id="fGh">What do you play most?</p>
                <div className="fc" id="fGame" role="group" aria-labelledby="fGh" />
              </div>
            </div>
            <div className="fq">
              <h3>What do you plug in?</h3>
              <div className="fs">
                <label htmlFor="fDev" id="fDevL" className="wd">
                  Console or computer
                  <select autoComplete="off" id="fDev">
                    <optgroup label="Computer">
                      <option value="pc">PC</option>
                      <option value="lap">Laptop or Mac</option>
                    </optgroup>
                    <optgroup label="Console">
                      <option value="ps5">PS5</option>
                      <option value="ps5p">PS5 Pro</option>
                      <option value="xsx">Xbox Series X</option>
                      <option value="xss">Xbox Series S</option>
                      <option value="sw2">Switch 2</option>
                      <option value="sm">Steam Machine</option>
                    </optgroup>
                    <optgroup label="Older console">
                      <option value="ps4">PS4 or PS4 Slim</option>
                      <option value="ps4p">PS4 Pro</option>
                      <option value="sw1">Nintendo Switch</option>
                      <option value="xb1">Xbox One (first model)</option>
                      <option value="xbs">Xbox One S</option>
                      <option value="xbx">Xbox One X</option>
                    </optgroup>
                  </select>
                </label>
                <label htmlFor="fCur" id="fCurL" className="wd">
                  Resolution you play at now
                  <select autoComplete="off" id="fCur">
                    <option value="">Not sure</option>
                    <option value="fhd">1080p (1920 × 1080)</option>
                    <option value="qhd">1440p (2560 × 1440)</option>
                    <option value="uhd">4K (3840 × 2160)</option>
                    <option value="uw">Ultrawide (3440 × 1440)</option>
                    <option value="suw">Super wide (5120 × 1440)</option>
                    <option value="k5">5K (5120 × 2880)</option>
                  </select>
                </label>
                <label htmlFor="fFps" id="fFpsL">
                  Frames per second
                  <select autoComplete="off" id="fFps">
                    <option value="">Not sure</option>
                    <option value="30">Under 60</option>
                    <option value="60">60 to 99</option>
                    <option value="100">100 to 143</option>
                    <option value="144">144 to 239</option>
                    <option value="240">240 or more</option>
                  </select>
                </label>
                <label htmlFor="fSt" id="fStL">
                  Is it steady?
                  <select autoComplete="off" id="fSt">
                    <option value="">Not sure</option>
                    <option value="y">Yes</option>
                    <option value="n">No, it jumps</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="fq">
              <h3>How bright is your room?</h3>
              <div className="fs">
                <label htmlFor="fRoom" id="fRoomL" className="wd">
                  Light in the room
                  <select autoComplete="off" id="fRoom">
                    <option value="">Normal, or not sure</option>
                    <option value="b">Bright, near a window</option>
                    <option value="d">Dark, mostly at night</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="fq">
              <h3>Already have one in mind?</h3>
              <p className="note">You can skip this. Just a size or just a resolution is enough.</p>
              <div className="fs">
                <label htmlFor="bSize" id="bSizeL">
                  Size
                  <select autoComplete="off" id="bSize">
                    <option value="">Help me choose</option>
                    <option value="24">24 inches</option>
                    <option value="27">27 inches</option>
                    <option value="32">32 inches</option>
                    <option value="34">34, ultrawide</option>
                    <option value="42">42 inches</option>
                    <option value="45">45, ultrawide</option>
                    <option value="49">49, super wide</option>
                  </select>
                </label>
                <label htmlFor="bRes" id="bResL" className="wd">
                  Resolution
                  <select autoComplete="off" id="bRes">
                    <option value="">Help me choose</option>
                    <option value="fhd">1080p (1920 × 1080)</option>
                    <option value="qhd">1440p (2560 × 1440)</option>
                    <option value="uhd">4K (3840 × 2160)</option>
                    <option value="uw">Ultrawide (3440 × 1440)</option>
                    <option value="suw">Super wide (5120 × 1440)</option>
                    <option value="k5">5K (5120 × 2880)</option>
                  </select>
                </label>
                <label htmlFor="bHz" id="bHzL">
                  Refresh rate
                  <select autoComplete="off" id="bHz">
                    <option value="">Help me choose</option>
                    <option value="60">60 Hz</option>
                    <option value="100">100 Hz</option>
                    <option value="120">120 Hz</option>
                    <option value="144">144 Hz</option>
                    <option value="180">180 Hz</option>
                    <option value="240">240 Hz</option>
                    <option value="360">360 Hz</option>
                    <option value="480">480 Hz</option>
                  </select>
                </label>
              </div>
              <div className="acts in9">
                <button id="fClr">Clear my answers</button>
              </div>
            </div>
          </section>
          <section aria-labelledby="fLh">
            <h3 id="fLh">Your list</h3>
            <ul id="fWarn" aria-label="Worth knowing first" />
            <ul className="fl" id="fList" aria-labelledby="fLh" />
            <p className="note" id="fTip" />
            <div className="acts in8">
              <button className="main" id="fCopy">
                Copy this list
              </button>
            </div>
            <textarea autoComplete="off" id="fText" hidden readOnly aria-label="Your list as text" className="in14" />
          </section>
        </div>
      </div>
      <section className="sec duo">
        <div>
          <h2 id="fTh">Which size for which resolution?</h2>
          <p className="note in7">From a normal desk distance.</p>
          <table className="ft" id="fTab" aria-labelledby="fTh" />
        </div>
        <div>
          <h2>Ultrawide or normal?</h2>
          <p className="note in7">
            34 inches with 3440&nbsp;×&nbsp;1440 is the common one. 49 inches with 5120&nbsp;×&nbsp;1440 is like two 27-inch screens side by side.
          </p>
          <ul className="pc in15">
            <li>You see more at the sides in games that support it. Great for racing, flight and RPGs</li>
            <li>Room for two windows side by side, or a long video timeline</li>
            <li className="c">Consoles can&apos;t fill it, and some online games and most videos show black bars</li>
            <li className="c">34 inches has a third more pixels than normal 1440p, so you get fewer fps</li>
          </ul>
          <p className="note in4">
            Panels: many ultrawides are VA, with deep blacks for a fair price. OLED ones look best in games. IPS ones suit work.
          </p>
        </div>
      </section>
      <section className="sec" aria-labelledby="fPanH">
        <h2 id="fPanH">Which panel type?</h2>
        <p className="note in7">The panel is the screen itself. It decides how dark black looks, how colours look and how clear movement is.</p>
        <div className="fw">
          <div>
            <h3>Blacks make the biggest difference</h3>
            <p>
              Contrast is how dark black looks next to white, and it is a big part of picture quality. In a dark room the jump from IPS to OLED is
              huge: night scenes look completely different. In a bright room you notice it much less.
            </p>
            <h3 className="in16">Brightness decides if you can read it</h3>
            <p>By a window, a screen under 300 nits looks washed out. Go for 350 or more there. Away from a window, about 250 is fine.</p>
          </div>
          <div>
            <h3>How to decide</h3>
            <ul className="fd">
              <li>
                <span>You have the money, and mostly play games or watch films</span>
                <b>OLED</b>
              </li>
              <li>
                <span>Sunny room and a bigger budget, or bright HDR</span>
                <b>Mini LED</b>
              </li>
              <li>
                <span>Dark games and films for less</span>
                <b>VA</b>
              </li>
              <li>
                <span>Fast games for less</span>
                <b>Fast IPS</b>
              </li>
              <li>
                <span>Office work, or a sunny room for less</span>
                <b>IPS</b>
              </li>
              <li>
                <span>Work all day and games at night on one screen</span>
                <b>Fast IPS or mini LED</b>
              </li>
            </ul>
          </div>
        </div>
        <ul className="fb" aria-label="How black looks on each type">
          <li>
            <NightSky black="#000" hills="#050506" />
            <b>OLED</b>
            <span>Pure black</span>
          </li>
          <li>
            <NightSky black="#020203" hills="#070708" glow />
            <b>Mini LED</b>
            <span>Deep black, with a glow around bright things</span>
          </li>
          <li>
            <NightSky black="#101013" hills="#151518" />
            <b>VA</b>
            <span>Nearly black. Contrast about 3,000&nbsp;to&nbsp;1</span>
          </li>
          <li>
            <NightSky black="#29292e" hills="#303036" />
            <b>IPS and Fast IPS</b>
            <span>Dark grey. Contrast about 1,000&nbsp;to&nbsp;1</span>
          </li>
        </ul>
        <p className="note">A night sky in a dark room. Drawn stronger than real life, so you can see it on any screen.</p>
        <p className="note in16" id="fPh" />
        <div id="fPan">
          <details data-p="oled">
            <summary>
              OLED
              <em />
            </summary>
            <p>The best picture you can buy, if you have the money.</p>
            <ul className="pc">
              <li>Perfect blacks, because every pixel turns off by itself</li>
              <li>The fastest and clearest movement</li>
              <li>Strong colours from any angle</li>
              <li className="c">Costs the most, but prices have dropped a lot</li>
              <li className="c">A taskbar shown all day can leave marks after a few years (burn-in). Look for a 3-year burn-in warranty</li>
              <li className="c">Many stop near 250 nits on a white page, too dim by a sunny window. Some newer ones reach 300 or more</li>
              <li className="c">Small text can have coloured edges</li>
            </ul>
          </details>
          <details data-p="mini">
            <summary>
              Mini LED
              <em />
            </summary>
            <p>The bright one. An IPS or VA screen with many small lights behind it.</p>
            <ul className="pc">
              <li>Very bright, so it is easy to read in a sunny room and HDR has real punch</li>
              <li>Deep blacks with no burn-in</li>
              <li>Often a bit cheaper than OLED</li>
              <li className="c">A soft glow around bright things on black (blooming)</li>
              <li className="c">Quality differs a lot. More dimming zones is better, and 1,000 or more is good</li>
            </ul>
          </details>
          <details data-p="va">
            <summary>
              VA
              <em />
            </summary>
            <p>Deep blacks for little money. Common in ultrawides.</p>
            <ul className="pc">
              <li>Black is about 3 times darker than on IPS</li>
              <li>Good price, also in big sizes</li>
              <li>No burn-in</li>
              <li className="c">Dark things can smear when they move fast</li>
              <li className="c">Colours fade when you look from the side</li>
            </ul>
          </details>
          <details data-p="ips">
            <summary>
              IPS
              <em />
            </summary>
            <p>The safe one for work and everyday use.</p>
            <ul className="pc">
              <li>True colours from any angle</li>
              <li>Crisp text and no burn-in</li>
              <li>Bright ones are easy to find, so it suits a sunny room</li>
              <li className="c">Black looks dark grey in a dark room. &quot;IPS Black&quot; is about twice as dark, mostly in office monitors</li>
              <li className="c">Corners can glow a little</li>
              <li className="c">Fast movement blurs more than on Fast IPS</li>
            </ul>
          </details>
          <details data-p="fast">
            <summary>
              Fast IPS
              <em />
            </summary>
            <p>IPS with quicker pixels. Many new gaming monitors have it.</p>
            <ul className="pc">
              <li>Clearer movement than normal IPS and VA</li>
              <li>Same good colours and side view as IPS</li>
              <li>No burn-in, and costs less than OLED</li>
              <li className="c">Blacks are still grey in the dark, like normal IPS</li>
              <li className="c">Brands also call it Rapid IPS or Nano IPS. The name alone proves little, so check a review for blur</li>
            </ul>
          </details>
          <details data-p="tn">
            <summary>
              TN
              <em />
            </summary>
            <p>The old fast one.</p>
            <ul className="pc">
              <li>Cheap and quick</li>
              <li className="c">Weak colours and blacks</li>
              <li className="c">The picture changes when you look from the side</li>
            </ul>
          </details>
        </div>
        <details>
          <summary>QD-OLED or WOLED?</summary>
          <p>
            Both are OLED. In a dark room both have perfect blacks. QD-OLED has the stronger colours, but with lights on its black can look a bit
            purple or grey. WOLED keeps black dark in a bright room.
          </p>
        </details>
      </section>
      <section className="sec">
        <h2>Before you buy, and after</h2>
        <ol id="fDo" />
        <div className="acts in16">
          <button id="fTest">Got it already? Test the new monitor</button>
        </div>
        <details>
          <summary>Where these facts come from</summary>
          <dl className="math">
            <div>
              <dt>Consoles</dt>
              <dd>
                What each console can send comes from the pages of Sony, Microsoft, Nintendo and Valve, and from press tests. Checked in December
                2026. Updates can change it.
              </dd>
            </div>
            <div>
              <dt>Ports</dt>
              <dd>Worked out with the same maths as the My screen and cable page, in 10-bit colour, with DSC compression where it is needed.</dd>
            </div>
            <div>
              <dt>Frames at a new resolution</dt>
              <dd>
                The low number assumes the graphics card does all the work, so frames drop as fast as pixels grow. Real games usually land above it.
              </dd>
            </div>
            <div>
              <dt>Panels, brightness and sizes</dt>
              <dd>
                From measured reviews and long-term burn-in tests by independent labs, checked in December 2026. Contrast numbers are typical, and
                single monitors differ. Your eyes, room and budget decide.
              </dd>
            </div>
          </dl>
        </details>
      </section>
    </main>
  );
}
