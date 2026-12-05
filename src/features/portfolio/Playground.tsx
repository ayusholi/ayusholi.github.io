// The architecture playground's markup, shared by the archive and the homepage.
// features/portfolio/playground.ts drives it by these ids; keep them stable.
export const Playground = ({ robot = true }: { robot?: boolean }) => (
  <div className="pg" id="playground" data-reveal="">
    <div className="pg__toolbar" role="group" aria-label="Scenarios">
      <span className="pg__label">Run a scenario</span>
      <button type="button" className="chip" data-scenario="booking">Make a booking</button>
      <button type="button" className="chip" data-scenario="payment">Take a payment</button>
      <button type="button" className="chip" data-scenario="notify">Send a reminder</button>
      <button type="button" className="chip chip--ai" data-scenario="agent">AI agent uses a tool</button>
      <button type="button" className="chip" data-scenario="failure">Fail and recover</button>
      <button type="button" className="chip chip--ghost" id="pg-reset">Reset</button>
    </div>

    <div className="pg__stage">
      <p className="pg__hint" aria-hidden="true">Swipe the diagram sideways →</p>
      <div className="pg__scroll" tabIndex={0} role="region" aria-label="Architecture diagram. Scroll sideways on small screens.">
        <div className="pg__diagram" id="pg-diagram">
          <svg className="pg__wires" id="pg-wires" aria-hidden="true">
            <defs>
              <marker id="pg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill="currentColor"/>
              </marker>
            </defs>
          </svg>

          <button type="button" className="node" data-node="client" style={{ "--c": "1", "--r": "1" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">▢</span><span className="node__name">Client</span><span className="node__tip">Browser or mobile app</span></button>
          <button type="button" className="node" data-node="web" style={{ "--c": "2", "--r": "1" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">&lt;/&gt;</span><span className="node__name">Frontend</span><span className="node__tip">UI, routing, form checks</span></button>
          <button type="button" className="node" data-node="api" style={{ "--c": "3", "--r": "1" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">&#123; &#125;</span><span className="node__name">API</span><span className="node__tip">Business rules live here</span></button>
          <button type="button" className="node" data-node="db" style={{ "--c": "4", "--r": "1" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">≡</span><span className="node__name">Database</span><span className="node__tip">Source of truth</span></button>
          <button type="button" className="node node--ai" data-node="llm" style={{ "--c": "2", "--r": "2" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">✦</span><span className="node__name">AI model</span><span className="node__tip">Proposes, never executes</span></button>
          <button type="button" className="node node--ai" data-node="agent" style={{ "--c": "3", "--r": "2" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">⌘</span><span className="node__name">Agent runtime</span><span className="node__tip">Validates every tool call</span></button>
          <button type="button" className="node" data-node="queue" style={{ "--c": "4", "--r": "2" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">⇶</span><span className="node__name">Event queue</span><span className="node__tip">Decouples slow work</span></button>
          <button type="button" className="node node--ai" data-node="tools" style={{ "--c": "2", "--r": "3" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">⚙</span><span className="node__name">Tools</span><span className="node__tip">App functions the agent may call</span></button>
          <button type="button" className="node" data-node="ext" style={{ "--c": "3", "--r": "3" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">↗</span><span className="node__name">External APIs</span><span className="node__tip">Payments, email, SMS</span></button>
          <button type="button" className="node" data-node="worker" style={{ "--c": "4", "--r": "3" } as React.CSSProperties}><span className="node__dot" aria-hidden="true"></span><span className="node__icon" aria-hidden="true">↻</span><span className="node__name">Workers</span><span className="node__tip">Background jobs with retries</span></button>

          {/* The robot's home: it only ever moves inside this dock */}
          {robot && (
            <div className="pg__dock" id="robot-dock">
              <div className="robot" id="robot">
                <p className="robot__bubble" id="robot-bubble" aria-live="polite"></p>
                <button type="button" className="robot__btn" id="robot-btn" aria-label="Say hello to the robot">
                  <svg className="robot__svg" viewBox="0 0 80 100" aria-hidden="true">
                    <g className="robot__body-wrap">
                      {/* an original grump: exhaust chimney, half-shut lids, a lopsided smirk, a dented chest */}
                      <rect x="52" y="-8" width="5" height="5" className="robot__puff"/>
                      <rect x="51" y="3" width="8" height="12" className="robot__plate"/>
                      <rect x="49" y="0" width="12" height="4" className="robot__antenna"/>
                      <g className="robot__head">
                        <rect x="10" y="14" width="60" height="34" className="robot__plate"/>
                        <rect x="13" y="17" width="3" height="3" className="robot__rivet"/>
                        <rect x="64" y="17" width="3" height="3" className="robot__rivet"/>
                        <rect x="16" y="20" width="48" height="15" className="robot__visor"/>
                        <g className="robot__eyes">
                          <rect x="25" y="24" width="8" height="8" className="robot__eye"/>
                          <rect x="47" y="24" width="8" height="8" className="robot__eye"/>
                        </g>
                        <path d="M16 20h48v5l-48 3z" className="robot__lid"/>
                        <path d="M29 41h15l7-3" className="robot__mouth"/>
                      </g>
                      <rect x="20" y="52" width="40" height="30" className="robot__plate"/>
                      <rect x="26" y="58" width="13" height="6" className="robot__light"/>
                      <path d="M43 72l4 3 6-2" className="robot__dent"/>
                      <rect x="23" y="76" width="3" height="3" className="robot__rivet"/>
                      <rect x="54" y="76" width="3" height="3" className="robot__rivet"/>
                      <g className="robot__arm robot__arm--l"><rect x="9" y="55" width="9" height="19" className="robot__plate"/><rect x="7" y="72" width="13" height="5" className="robot__plate"/></g>
                      <g className="robot__arm robot__arm--r"><rect x="62" y="55" width="9" height="19" className="robot__plate"/><rect x="60" y="72" width="13" height="5" className="robot__plate"/></g>
                      <g className="robot__leg robot__leg--l"><rect x="27" y="84" width="8" height="10" className="robot__plate"/><rect x="24" y="93" width="13" height="5" className="robot__plate"/></g>
                      <g className="robot__leg robot__leg--r"><rect x="45" y="84" width="8" height="10" className="robot__plate"/><rect x="43" y="93" width="13" height="5" className="robot__plate"/></g>
                    </g>
                  </svg>
                </button>
              </div>
            </div>
          )}

          <ul className="pg__legend" aria-label="Legend">
            <li><span className="lg lg--wire"></span>Request path</li>
            <li><span className="lg lg--packet"></span>Data packet</li>
            <li><span className="lg lg--ai"></span>AI component</li>
            <li><span className="lg lg--err"></span>Failure, then retry</li>
          </ul>
        </div>
      </div>

      <aside className="pg__panel" id="pg-panel" aria-live="polite">
        <div className="pg__panel-head">
          <p className="pg__kicker" id="pg-kicker">Explore</p>
          <button type="button" className="pg__close" id="pg-close" aria-label="Close details" hidden>×</button>
        </div>
        <div id="pg-content">
          <h3>Pick a component</h3>
          <p>Hover or tab to a box to see what it does. Click it for the details, or run a scenario above to watch a request move through the system.</p>
        </div>
      </aside>
    </div>
  </div>
);
