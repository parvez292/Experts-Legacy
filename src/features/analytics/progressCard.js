export async function makeCard({ title, name, st, sc, streak }) {
  const c = document.createElement("canvas"); c.width = c.height = 1080; const x = c.getContext("2d");
  x.fillStyle = "#0b1f3a"; x.fillRect(0, 0, 1080, 1080);
  x.strokeStyle = "#c9a24b"; x.lineWidth = 4; x.strokeRect(40, 40, 1000, 1000);
  x.fillStyle = "#c9a24b"; x.textAlign = "center"; x.font = "bold 64px Georgia, serif"; x.fillText("EXPERTS LEGACY", 540, 170);
  x.fillStyle = "#fff"; x.font = "44px Georgia, serif"; x.fillText(title, 540, 250);
  x.font = "bold 220px Georgia, serif"; x.fillStyle = "#c9a24b"; x.fillText(String(sc), 540, 520);
  x.font = "36px Georgia, serif"; x.fillStyle = "#cfd8e8"; x.fillText("Productivity score / 100", 540, 580);
  const cells = [["Completion", st.pct + "%"], ["Tasks done", st.completed], ["Missed", st.missed], ["EXP earned", st.exp], ["Streak", streak + " days"], ["Focus", (st.focusMin / 60).toFixed(1) + " h"]];
  cells.forEach(([k, v], i) => { const cx = 220 + (i % 3) * 320, cy = 720 + Math.floor(i / 3) * 170;
    x.fillStyle = "#fff"; x.font = "bold 56px Georgia, serif"; x.fillText(String(v), cx, cy); x.fillStyle = "#cfd8e8"; x.font = "30px Georgia, serif"; x.fillText(k, cx, cy + 44); });
  x.fillStyle = "#cfd8e8"; x.font = "32px Georgia, serif"; x.fillText(name, 540, 1000);
  return new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
}
export async function shareBlob(blob, name) {
  const f = new File([blob], name, { type: "image/jpeg" });
  if (!navigator.canShare?.({ files: [f] })) throw new Error("Sharing is not supported on this browser. Use Download instead.");
  await navigator.share({ files: [f], title: "My progress" });
}
