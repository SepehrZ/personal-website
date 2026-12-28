export function TestStage() {
  return (
    <div id="stage" hidden tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="hN">
      <canvas id="cv" role="img" aria-labelledby="hN" />
      <span className="p3" id="cv3" hidden />
      <div id="steady" hidden />
      <div id="mks" />
      <div id="xh" hidden />
      <p id="live" className="vh" role="status" />
      <div id="hud">
        <div id="dots" />
        <div className="t">
          <h2 id="hN" />
          <p id="hC" />
        </div>
        <p id="hL" />
        <p id="hI" hidden />
        <p id="hT" hidden className="in17" />
        <b id="mC" hidden />
        <div className="acts">
          <button id="bN" className="main">
            Next
          </button>
          <label id="spd" htmlFor="hR" hidden>
            Sold as <select autoComplete="off" id="hR" />
          </label>
          <span id="par">
            <button id="pM" aria-label="Lower">
              −
            </button>
            <output id="pV" />
            <button id="pA" aria-label="Higher">
              +
            </button>
          </span>
          <span id="opt" hidden>
            <b id="oN" />
            <button data-o="dark">Same-shade smear</button>
            <button data-o="clean">Clean</button>
            <button data-o="halo">Opposite edge</button>
            <button data-o="undo">Undo</button>
          </span>
          <button id="bS" hidden>
            Play sound
          </button>
          <button id="bU" title="Undo (Ctrl+Z)" aria-label="Undo" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
            </svg>
            <span>Undo</span>
          </button>
          <button id="bR" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
            </svg>
            <span>Redo</span>
          </button>
          <button id="bC" title="Remove every spot in this test" aria-label="Remove all" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
            </svg>
            <span>Remove all</span>
          </button>
          <button id="bF" title="Move this box to the other end of the screen" aria-label="Move box" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" />
            </svg>
            <span>Move box</span>
          </button>
          <button id="bM">Mark a spot</button>
          <button id="bP">Back</button>
          <button id="bZ" hidden>
            Pause
          </button>
          <button id="bA" aria-pressed="false">
            Auto-advance
          </button>
          <button id="bI" aria-expanded="false">
            More
          </button>
          <button id="bH">Hide</button>
          <button id="bK">Skip test</button>
          <button id="bO" aria-expanded="false">
            Options
          </button>
          <button id="bX">Exit</button>
        </div>
      </div>
      <div id="ask" hidden>
        <div id="a2" hidden>
          <h2 id="a2h">Did anything look wrong?</h2>
          <div id="qL" />
          <div className="acts">
            <button className="main" id="qG">
              Nothing wrong, finish
            </button>
            <button id="qR">Look again</button>
          </div>
        </div>
        <div id="a1">
          <h2 id="aN" />
          <p id="aL" />
          <p id="aP" hidden />
          <div className="jd" id="aJ" />
          <p className="note" id="aM" />
          <div className="acts">
            <button className="main" id="aG">
              Looks good
            </button>
            <button id="aB">Found a problem</button>
            <button id="aR">Look again</button>
            <button id="aS">Skip</button>
          </div>
          <p className="note kb">Keys: G for good, P for problem.</p>
        </div>
      </div>
    </div>
  );
}
