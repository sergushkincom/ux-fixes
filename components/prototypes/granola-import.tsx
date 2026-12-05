"use client";

import { useState } from "react";
import {
  Asterisk,
  AudioLines,
  AudioWaveform,
  Bell,
  Calendar,
  ChartColumn,
  Check,
  CircleHelp,
  ClipboardPaste,
  Code,
  CreditCard,
  Ellipsis,
  File,
  FileText,
  Gift,
  Hexagon,
  LayoutGrid,
  Leaf,
  Lock,
  type LucideIcon,
  Mic,
  MousePointer2,
  Phone,
  Plug,
  Settings,
  SlidersHorizontal,
  Sparkle,
  Terminal,
  Unplug,
  Upload,
  User,
  Users,
  Video,
} from "lucide-react";

// Icons are Lucide, https://lucide.dev , ISC license.
// The window is original CSS in the shape of the after screen. It is not the product.
// [DENYS: replace the wording in importPrompt if you want your own]

const SOURCES = [
  { id: "zoom", name: "Zoom", hint: "Agent · File", icon: Video },
  { id: "meet", name: "Google Meet", hint: "Agent · File", icon: Video },
  { id: "notion", name: "Notion", hint: "Agent · File", icon: FileText },
  { id: "gong", name: "Gong", hint: "Agent · File", icon: AudioLines },
  { id: "otter", name: "Otter", hint: "File", icon: AudioWaveform },
  { id: "fathom", name: "Fathom", hint: "File", icon: File },
  { id: "wispr", name: "Wispr Flow", hint: "File", icon: AudioWaveform },
  { id: "other", name: "Other", hint: "File · Paste", icon: Ellipsis },
] as const;

const AGENTS = [
  { name: "Claude", icon: Asterisk },
  { name: "ChatGPT", icon: Hexagon },
  { name: "Cursor", icon: MousePointer2 },
  { name: "VS Code", icon: Code },
  { name: "Custom MCP", icon: Terminal },
] as const;

const METHODS = [
  { id: "agent", name: "With AI agent", recommended: true, icon: Sparkle },
  { id: "upload", name: "Upload export", recommended: false, icon: Upload },
  { id: "paste", name: "Paste manually", recommended: false, icon: ClipboardPaste },
] as const;

const NAV: { label: string; icon: LucideIcon; beta?: boolean }[] = [
  { label: "Preferences", icon: SlidersHorizontal },
  { label: "Profile", icon: User },
  { label: "Referrals", icon: Gift },
  { label: "Calendar", icon: Calendar },
  { label: "Notifications", icon: Bell },
  { label: "Connectors", icon: Unplug },
  { label: "Voice typing", icon: Mic, beta: true },
  { label: "Import transcripts", icon: FileText },
  { label: "Get help", icon: CircleHelp },
];

const WORKSPACE: { label: string; icon: LucideIcon }[] = [
  { label: "General", icon: Settings },
  { label: "Members", icon: Users },
  { label: "Customer calls", icon: Phone },
  { label: "Spaces", icon: LayoutGrid },
  { label: "Analytics", icon: ChartColumn },
  { label: "Billing", icon: CreditCard },
];

type SourceId = (typeof SOURCES)[number]["id"];
type AgentName = (typeof AGENTS)[number]["name"];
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

function Glyph({ id, icon: Icon }: { id: string; icon: LucideIcon }) {
  return (
    <span className={`proto-glyph proto-glyph-${id}`} aria-hidden="true">
      <Icon size={11} strokeWidth={2.25} />
    </span>
  );
}

export function GranolaImportPrototype() {
  const [source, setSource] = useState<SourceId>("zoom");
  const [method, setMethod] = useState<MethodId>("agent");
  const [agent, setAgent] = useState<AgentName>("Claude");
  const [agentLink, setAgentLink] = useState<Partial<Record<AgentName, boolean>>>({
    Claude: true,
  });
  const [sourceLink, setSourceLink] = useState<Record<string, boolean>>({});
  const [fileReady, setFileReady] = useState(false);
  const [paste, setPaste] = useState("");
  const [copied, setCopied] = useState(false);

  const sourceName = SOURCES.find((item) => item.id === source)?.name ?? "Zoom";
  const sourceIcon = SOURCES.find((item) => item.id === source)?.icon ?? Video;
  const agentIcon = AGENTS.find((item) => item.name === agent)?.icon ?? Asterisk;
  const agentOn = Boolean(agentLink[agent]);
  const pairKey = `${agent}::${source}`;
  const sourceOn = Boolean(sourceLink[pairKey]);

  let left = 0;
  if (method === "agent") left = Number(!agentOn) + Number(!sourceOn);
  else if (method === "upload") left = fileReady ? 0 : 1;
  else left = paste.trim() ? 0 : 1;
  const ready = left === 0;
  const sourceHopOn = method === "agent" ? sourceOn : ready;
  const granolaHopOn = method === "agent" ? agentOn : ready;

  const hint = !ready
    ? method === "upload"
      ? "Available after an export is chosen."
      : method === "paste"
        ? "Available after a transcript is pasted."
        : !agentOn
          ? `Available after ${agent} is connected to Granola.`
          : `Available after ${sourceName} is connected.`
    : "Available after Zoom is connected.";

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
            <p className="proto-who">
              <span className="proto-avatar" aria-hidden="true">
                <svg viewBox="0 0 22 22" width="22" height="22" focusable="false">
                  <circle cx="11" cy="8.6" r="3.2" fill="currentColor" />
                  <circle cx="11" cy="17.6" r="6.6" fill="currentColor" />
                </svg>
              </span>
              You
            </p>
            <ul className="proto-nav">
              {NAV.map((item) => (
                <li key={item.label} aria-current={item.label === "Import transcripts" ? "page" : undefined}>
                  <item.icon size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.beta ? <span className="proto-beta">Beta</span> : null}
                </li>
              ))}
            </ul>
            <p className="proto-side-label">Workspace</p>
            <ul className="proto-nav">
              {WORKSPACE.map((item) => (
                <li key={item.label}>
                  <item.icon size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </li>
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
              <p className={left > 0 ? "proto-left" : "proto-left is-ready"}>
                {left > 0 ? `${left} connection${left === 1 ? "" : "s"} left` : "Ready"}
              </p>
              <div className="proto-path-row">
                <span className="proto-node">
                  <Glyph id={source} icon={sourceIcon} />
                  <span className="proto-node-label">{sourceName}</span>
                  <i className={sourceHopOn ? "dot on" : "dot"} aria-hidden="true" />
                </span>
                <span className={sourceHopOn ? "proto-hop is-on" : "proto-hop"}>
                  <span>{sourceHopOn ? "Connected" : "Not connected"}</span>
                  <span className="proto-hop-line" aria-hidden="true" />
                </span>
                <span className="proto-node">
                  {method === "agent" ? (
                    <Glyph id="agent" icon={agentIcon} />
                  ) : (
                    <Glyph id="file" icon={File} />
                  )}
                  <span className="proto-node-label">{method === "agent" ? agent : "File"}</span>
                  <i className={granolaHopOn ? "dot on" : "dot"} aria-hidden="true" />
                </span>
                <span className={granolaHopOn ? "proto-hop is-on" : "proto-hop"}>
                  <span>{granolaHopOn ? "Connected" : "Not connected"}</span>
                  <span className="proto-hop-line" aria-hidden="true" />
                </span>
                <span className="proto-node">
                  <Glyph id="granola" icon={Leaf} />
                  <span className="proto-node-label">Granola</span>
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
                      <Glyph id={item.id} icon={item.icon} />
                      <span>{item.name}</span>
                    </span>
                    <span className="proto-choice-hint">{item.hint}</span>
                    <Check className="proto-tick" size={14} strokeWidth={2.5} aria-hidden="true" />
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="proto-step">
              <legend>
                <span className="proto-step-num">2</span>
                How do you want to import?
              </legend>
              <div className="proto-segment" role="presentation">
                {METHODS.map((item) => (
                  <label key={item.id}>
                    <input
                      type="radio"
                      name="import-method"
                      value={item.id}
                      checked={method === item.id}
                      onChange={() => touch(() => setMethod(item.id))}
                    />
                    <item.icon size={14} strokeWidth={1.75} aria-hidden="true" />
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
              <div className="proto-stage" data-testid="proto-stage">
                {method === "agent" ? (
                  <>
                    <div className="proto-agents">
                      <span className="proto-agents-label">Agent</span>
                      {AGENTS.map((item) => (
                        <label key={item.name} className="proto-agent">
                          <input
                            type="radio"
                            name="import-agent"
                            value={item.name}
                            checked={agent === item.name}
                            onChange={() => touch(() => setAgent(item.name))}
                          />
                          <item.icon size={13} strokeWidth={1.75} aria-hidden="true" />
                          {item.name}
                        </label>
                      ))}
                    </div>
                    <ul className="proto-check">
                      <li className={!agentOn ? "is-next" : undefined} data-testid="agent-row">
                        <Check size={14} strokeWidth={2.25} aria-hidden="true" />
                        <span className="proto-check-label">
                          {agentOn ? `${agent} connected to Granola` : `Connect ${agent} to Granola`}
                        </span>
                        <span className="proto-check-action">
                          {agentOn ? (
                            <span className="proto-status">Connected</span>
                          ) : (
                            <button
                              type="button"
                              className="proto-connect"
                              onClick={() =>
                                touch(() =>
                                  setAgentLink((current) => ({ ...current, [agent]: true })),
                                )
                              }
                            >
                              Connect {agent}
                            </button>
                          )}
                        </span>
                      </li>
                      <li className={agentOn && !sourceOn ? "is-next" : undefined} data-testid="source-row">
                        <Plug size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span className="proto-check-label">
                          {sourceOn
                            ? `${agent} connected with ${sourceName}`
                            : `Connect ${agent} with ${sourceName}`}
                        </span>
                        <span className="proto-check-action">
                          {sourceOn ? (
                            <span className="proto-status">Connected</span>
                          ) : (
                            <button
                              type="button"
                              className="proto-connect"
                              onClick={() =>
                                touch(() =>
                                  setSourceLink((current) => ({ ...current, [pairKey]: true })),
                                )
                              }
                            >
                              Connect {sourceName}
                            </button>
                          )}
                        </span>
                      </li>
                      <li data-testid="lock-row">
                        <Lock size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span className="proto-check-label">Copy import prompt</span>
                        <span className="proto-check-action">
                          <span className="proto-locked">{ready ? "Ready" : "Locked"}</span>
                        </span>
                      </li>
                    </ul>
                  </>
                ) : null}
                {method === "upload" ? (
                  <div className="proto-panel">
                    <p>{fileReady ? "weekly-sync.txt" : "Choose a sample export."}</p>
                    <button
                      type="button"
                      className="proto-connect proto-file"
                      onClick={() => touch(() => setFileReady((value) => !value))}
                    >
                      {fileReady ? "Remove sample export" : "Choose sample export"}
                    </button>
                  </div>
                ) : null}
                {method === "paste" ? (
                  <div className="proto-panel proto-panel-paste">
                    <label className="proto-paste-label" htmlFor="import-paste">
                      Transcript
                    </label>
                    <textarea
                      id="import-paste"
                      value={paste}
                      rows={3}
                      onChange={(event) => touch(() => setPaste(event.target.value))}
                    />
                  </div>
                ) : null}
              </div>
              <div className="proto-action">
                <button
                  type="button"
                  className="proto-primary"
                  data-testid="copy-prompt"
                  disabled={!ready}
                  aria-describedby="copy-hint"
                  onClick={copyPrompt}
                >
                  {copied && ready ? "Copied" : "Copy import prompt"}
                </button>
                <p id="copy-hint" className={ready ? "proto-hint is-idle" : "proto-hint"}>
                  {hint}
                </p>
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
}
