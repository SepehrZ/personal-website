export function StartBar() {
  return (
    <div id="go">
      <div className="wrap">
        <span id="sum" role="status" />
        <span className="acts">
          <button className="main" id="cont" hidden />
          <button className="main" id="all">
            Start
          </button>
        </span>
      </div>
    </div>
  );
}
