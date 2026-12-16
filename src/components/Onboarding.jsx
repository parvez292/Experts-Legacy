import { useState } from "react";
const STEPS = [
  ["Create your routine", "Add tasks in the Routine tab with times, priority and repeat days. Starter templates give you a head start."],
  ["Complete tasks", "Tap the circle on the Today page when a task is done. Each task rewards EXP and coins once."],
  ["EXP and levels", "EXP raises your level. Missed tasks cost a little EXP, so consistency matters."],
  ["Streaks", "Finish every task in a day to grow your streak. A weekly rest day keeps it safe."],
  ["Coins and avatar shop", "Spend coins on outfits, hats and backgrounds for your avatar."],
  ["Achievements", "Unlock badges for milestones and collect bonus coins."],
  ["Leaderboards", "Compare weekly and monthly EXP with friends or everyone."],
  ["Analytics", "See completion rates, focus time and a transparent productivity score."],
  ["Works offline", "Tasks you complete offline are saved on your device and synced when you reconnect."],
];
export default function Onboarding({ onClose }) {
  const [i, setI] = useState(0); const last = i === STEPS.length - 1;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Welcome to Experts Legacy">
      <div className="sheet stack">
        <p className="eyebrow">Welcome to Experts Legacy</p>
        <h2>{STEPS[i][0]}</h2><p>{STEPS[i][1]}</p>
        <div className="dots" aria-hidden>{STEPS.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}</div>
        <p className="muted">Step {i + 1} of {STEPS.length}</p>
        <div className="row between"><button className="link" onClick={onClose}>Skip</button>
          <div className="row">{i > 0 && <button className="btn" onClick={() => setI(i - 1)}>Back</button>}
            <button className="btn primary" onClick={() => (last ? onClose() : setI(i + 1))}>{last ? "Get started" : "Next"}</button></div></div>
      </div>
    </div>
  );
}
