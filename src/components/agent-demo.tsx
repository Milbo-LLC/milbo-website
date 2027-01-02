"use client";
import { useState } from "react";
import {
  ArrowRight,
  CircleCheck,
  CircleHelp,
  Loader,
  RotateCcw,
  Terminal,
} from "lucide-react";

const steps = [
  {
    status: "Working",
    task: "Running tests",
    action: "Advance task",
    Icon: Loader,
  },
  {
    status: "Needs input",
    task: "Update snapshots?",
    action: "Approve update",
    Icon: CircleHelp,
  },
  {
    status: "Complete",
    task: "All tests passed",
    action: "Run again",
    Icon: CircleCheck,
  },
];

export function AgentDemo() {
  const [step, setStep] = useState(0);
  const { status, task, action, Icon } = steps[step];
  return (
    <div className="preview agents">
      <div className="agent-top">
        <span>
          <Terminal size={17} /> Sessions
        </span>
        <small>Simulation</small>
      </div>
      <div className="session" aria-live="polite">
        <div>
          <strong>Codex</strong>
          <span className={"state step-" + step}>
            <Icon size={16} />
            {status}
          </span>
        </div>
        <p>{task}</p>
      </div>
      <button
        type="button"
        data-action="simulation"
        onClick={() => setStep((step + 1) % steps.length)}
      >
        {action}
        {step === 2 ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
      </button>
    </div>
  );
}
