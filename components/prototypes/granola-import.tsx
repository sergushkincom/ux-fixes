"use client";

import { useState } from "react";

// Sketch of the after screen. Labels follow that screen.
// [DENYS: replace the wording in importPrompt if you want your own]

const SOURCES = [
  { id: "zoom", name: "Zoom", hint: "Agent · File" },
  { id: "meet", name: "Google Meet", hint: "Agent · File" },
  { id: "notion", name: "Notion", hint: "Agent · File" },
  { id: "gong", name: "Gong", hint: "Agent · File" },
  { id: "otter", name: "Otter", hint: "File" },
  { id: "fathom", name: "Fathom", hint: "File" },
  { id: "wispr", name: "Wispr Flow", hint: "File" },
  { id: "other", name: "Other", hint: "File · Paste" },
] as const;

const AGENTS = ["Claude", "ChatGPT", "Cursor", "VS Code", "Custom MCP"] as const;

const METHODS = [
  { id: "agent", name: "With AI agent", recommended: true },
  { id: "upload", name: "Upload export", recommended: false },
  { id: "paste", name: "Paste manually", recommended: false },
] as const;

const NAV = [
  "Preferences",
  "Profile",
  "Referrals",
  "Calendar",
  "Notifications",
  "Connectors",
  "Voice typing",
  "Import transcripts",
  "Get help",
];

const WORKSPACE = ["General", "Members", "Customer calls", "Spaces", "Analytics", "Billing"];

type SourceId = (typeof SOURCES)[number]["id"];
type AgentId = (typeof AGENTS)[number];
type MethodId = (typeof METHODS)[number]["id"];

function importPrompt(source: string, agent: string, method: MethodId) {
  if (method === "upload") {
    return `The export from ${source} is attached. Add it to Granola as a private note. Keep the speakers, the words, and the order.`;
  }
  if (method === "paste") {
    return `The transcript from ${source} is pasted below. Add it to Granola as a private note. Keep the speakers, the words, and the order.`;
  }
  return `Import the transcript from ${source} with ${agent}, into Granola, as a private note. Keep the speakers, the words, and the order. Do not add a summary.`;
}

function Mark({ d, stroke = false }: { d: string; stroke?: boolean }) {
  return (
    <svg className="proto-mark" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d={d}
        fill={stroke ? "none" : "currentColor"}
        stroke={stroke ? "currentColor" : undefined}
        strokeWidth={stroke ? 1.6 : undefined}
        strokeLinecap="round"
      />
    </svg>
  );
}

const SOURCE_MARK: Record<SourceId, string> = {
  zoom: "M2 4.5h7.2v5.2H2V4.5zm8 1.2 4 1.6v2.4l-4 1.6V5.7z",
  meet: "M3 4.2h6.2v7.6H3V4.2zm7 1.4 3.2-1.6v8l-3.2-1.6V5.6z",
  notion: "M4 2.2h6.2l2.2 2.2v9.4H4V2.2zm1.4 1.4v8.8h5.6V5.2H9.2V3.6H5.4z",
  gong: "M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8zm0 2.2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
  otter: "M1.5 8h1.4v2.2H1.5V8zm2.2-2.4h1.4v7.2H3.7V5.6zm2.2 1.6h1.4V12H5.9V7.2zm2.2-3h1.4V12H8.1V4.2zm2.2 2.2h1.4V12h-1.4V6.4zm2.2.8h1.4v4.8h-1.4V7.2z",
  fathom: "M3 2.4h7.2l2.4 2.4v8.8H3V2.4zm1.4 1.4v8.4h6.8V5.6H9.2V3.8H4.4z",
  wispr: "M1.2 10c1.8-4 3.4-4 5.2 0s3.4 4 5.2 0 3.2-4 3.2-4",
  other: "M3.2 6.4h2.2v2.2H3.2V6.4zm3.7 0h2.2v2.2H6.9V6.4zm3.7 0H12.8v2.2h-2.2V6.4z",
};

export function GranolaImportPrototype() {
  const [source, setSource] = useState<SourceId>("zoom");
  const [method, setMethod] = useState<MethodId>("agent");
  const [agent, setAgent] = useState<AgentId>("Claude");
  const [agentLink, setAgentLink] = useState<Partial<Record<AgentId, boolean>>>({
    Claude: true,
  });
  const [sourceLink, setSourceLink] = useState<Record<string, boolean>>({});
  const [fileReady, setFileReady] = useState(false);
  const [paste, setPaste] = useState("");
  const [copied, setCopied] = useState(false);

  const sourceName = SOURCES.find((item) => item.id === source)?.name ?? "Zoom";
  const agentOn = Boolean(agentLink[agent]);
  const pairKey = `${agent}::${source}`;
  const sourceOn = Boolean(sourceLink[pairKey]);

  let left = 0;
  if (method === "agent") left = Number(!agentOn) + Number(!sourceOn);
  else if (method === "upload") left = fileReady ? 0 : 1;
  else left = paste.trim() ? 0 : 1;
  const ready = left === 0;

  const sourceHopOn = method === "agent" ? sourceOn : ready;
  const hint = !ready
    ? method === "upload"
      ? "Available after an export is chosen."
      : method === "paste"
        ? "Available after a transcript is pasted."
        : !agentOn
          ? `Available after ${agent} is connected to Granola.`
          : `Available after ${sourceName} is connected.`
    : "";

  function touch(change: () => void) {
    change();
    setCopied(false);
  }

  async function copyPrompt() {
    if (!ready) return;
    const text = importPrompt(sourceName, agent, method);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (ok) setCopied(true);
    }
  }

  return (
    <div className="proto-scroll" data-testid="prototype-scroll">
      <div className="proto">
        <div className="proto-bar">
          <span className="proto-lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Settings
        </div>
        <div className="proto-app">
          <div className="proto-side">
            <p className="proto-who">Denys</p>
            <ul className="proto-nav">
              {NAV.map((item) => (
                <li key={item} aria-current={item === "Import transcripts" ? "page" : undefined}>
                  {item}
                  {item === "Voice typing" ? <span className="proto-beta">Beta</span> : null}
                </li>
              ))}
            </ul>
            <p className="proto-side-label">Workspace</p>
            <ul className="proto-nav">
              {WORKSPACE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="proto-signout">Sign out</p>
          </div>
          <div className="proto-main">
            <p className="proto-title">Import transcripts</p>
            <p className="proto-sub">
              Pick a source and a method. Each transcript becomes a private note.
            </p>
            <div className="proto-path" data-testid="import-path">
              <p className="proto-path-label">Your import path</p>
              {left > 0 ? (
                <p className="proto-left">
                  {left} connection{left === 1 ? "" : "s"} left
                </p>
              ) : (
                <p className="proto-left is-ready">Ready</p>
              )}
              <div className="proto-path-row">
                <span className="proto-node">
                  <Mark d={SOURCE_MARK[source]} stroke={source === "wispr"} />
                  {sourceName}
                  <i className={sourceHopOn ? "dot on" : "dot"} aria-hidden="true" />
                </span>
                <span className={sourceHopOn ? "proto-hop is-on" : "proto-hop"}>
                  <span>{sourceHopOn ? "Connected" : "Not connected"}</span>
                  <span className="proto-hop-line" aria-hidden="true" />
                </span>
                {method === "agent" ? (
                  <>
                    <span className="proto-node">
                      <Mark d="M8 1.4 9.4 6h4.8L10.4 8.8l1.4 4.6L8 10.6 4.2 13.4 5.6 8.8 1.8 6h4.8L8 1.4z" />
                      {agent}
                      <i className={agentOn ? "dot on" : "dot"} aria-hidden="true" />
                    </span>
                    <span className={agentOn ? "proto-hop is-on" : "proto-hop"}>
                      <span>{agentOn ? "Connected" : "Not connected"}</span>
                      <span className="proto-hop-line" aria-hidden="true" />
                    </span>
                  </>
                ) : null}
                <span className="proto-node">
                  <Mark d="M3 3.2h10v9.6H3V3.2zm1.4 1.4v7h7.2v-7H4.4z" />
                  Granola
                  <i className="dot on" aria-hidden="true" />
                </span>
              </div>
            </div>

            <fieldset className="proto-step">
              <legend>
                <span className="proto-step-num">1</span>
                Where are your transcripts?
              </legend>
              <div className="proto-sources">
                {SOURCES.map((item) => (
                  <label key={item.id} className="proto-choice">
                    <input
                      type="radio"
                      name="import-source"
                      value={item.id}
                      checked={source === item.id}
                      onChange={() => touch(() => setSource(item.id))}
                    />
                    <span className="proto-choice-name">
                      <Mark d={SOURCE_MARK[item.id]} stroke={item.id === "wispr"} />
                      {item.name}
                      {source === item.id ? (
                        <span className="proto-tick" aria-hidden="true">
                          ✓
                        </span>
                      ) : null}
                    </span>
                    <span className="proto-choice-hint">{item.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="proto-step">
              <legend>
                <span className="proto-step-num">2</span>
                How do you want to import?
              </legend>
              <div className="proto-segment">
                {METHODS.map((item) => (
                  <label key={item.id}>
                    <input
                      type="radio"
                      name="import-method"
                      value={item.id}
                      checked={method === item.id}
                      onChange={() => touch(() => setMethod(item.id))}
                    />
                    <span>{item.name}</span>
                    {item.recommended ? <span className="proto-rec">Recommended</span> : null}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="proto-step">
              <legend>
                <span className="proto-step-num">3</span>
                Connect
              </legend>
              {method === "agent" ? (
                <>
                  <div className="proto-agents">
                    <span className="proto-agents-label">Agent</span>
                    {AGENTS.map((name) => (
                      <label key={name} className="proto-agent">
                        <input
                          type="radio"
                          name="import-agent"
                          value={name}
                          checked={agent === name}
                          onChange={() => touch(() => setAgent(name))}
                        />
                        {name}
                      </label>
                    ))}
                  </div>
                  <ul className="proto-check">
                    <li className={!agentOn ? "is-next" : undefined}>
                      <span>
                        {agentOn
                          ? `${agent} connected to Granola`
                          : `Connect ${agent} to Granola`}
                      </span>
                      {agentOn ? (
                        <span className="proto-status">Connected</span>
                      ) : (
                        <button
                          type="button"
                          className="proto-connect"
                          onClick={() =>
                            touch(() => setAgentLink((current) => ({ ...current, [agent]: true })))
                          }
                        >
                          Connect {agent}
                        </button>
                      )}
                    </li>
                    <li className={agentOn && !sourceOn ? "is-next" : undefined}>
                      <span>
                        {sourceOn
                          ? `${agent} connected with ${sourceName}`
                          : `Connect ${agent} with ${sourceName}`}
                      </span>
                      {sourceOn ? (
                        <span className="proto-status">Connected</span>
                      ) : (
                        <button type="button" className="proto-connect" onClick={() =>
                          touch(() =>
                            setSourceLink((current) => ({ ...current, [pairKey]: true })),
                          )
                        }>
                          Connect {sourceName}
                        </button>
                      )}
                    </li>
                    <li>
                      <span>Copy import prompt</span>
                      <span className="proto-locked">{ready ? "Ready" : "Locked"}</span>
                    </li>
                  </ul>
                </>
              ) : null}
              {method === "upload" ? (
                <div className="proto-panel">
                  <p>{fileReady ? "weekly-sync.txt" : "Choose a sample export."}</p>
                  <button
                    type="button"
                    className="proto-connect"
                    onClick={() => touch(() => setFileReady((value) => !value))}
                  >
                    {fileReady ? "Remove sample export" : "Choose sample export"}
                  </button>
                </div>
              ) : null}
              {method === "paste" ? (
                <div className="proto-panel">
                  <label className="proto-paste-label" htmlFor="import-paste">
                    Transcript
                  </label>
                  <textarea
                    id="import-paste"
                    value={paste}
                    rows={4}
                    onChange={(event) => touch(() => setPaste(event.target.value))}
                  />
                </div>
              ) : null}
              <div className="proto-action">
                <button
                  type="button"
                  className="proto-primary"
                  disabled={!ready}
                  aria-describedby={ready ? undefined : "copy-hint"}
                  onClick={copyPrompt}
                >
                  {copied && ready ? "Copied" : "Copy import prompt"}
                </button>
                {ready ? null : (
                  <p id="copy-hint" className="proto-hint">
                    {hint}
                  </p>
                )}
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
}
