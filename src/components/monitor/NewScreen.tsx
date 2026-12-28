export function NewScreen() {
  return (
    <div className="wrap" id="mv" role="status" hidden>
      <div className="ask1">
        <b id="mvT" />
        <span className="acts">
          <button id="mvS">Same monitor, new resolution</button>
          <button className="main" id="mvD">
            Different monitor
          </button>
        </span>
      </div>
    </div>
  );
}
