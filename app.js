import { kb, sample, draft, ticket } from "./core.js";
import { $, esc, say, download } from "./ui.js";
let rows = sample.map(([a, b], i) => ticket(a, b, 2048 + i)),
  now = rows[0],
  filter = "All";
$("nav").innerHTML =
  '<button id="new">＋ New ticket</button><button id="export" class="main">Export review ↓</button>';
$("caption").textContent =
  "Fictional store · Local classifier and template replies · No messages sent or saved after reload";
$("app").innerHTML =
  `<div class="top row"><div><div class="eyebrow">Northline　/　Support</div><h1>Review inbox</h1></div><div class="flex" id="counts"></div></div><div class="desk"><aside class="block"><div class="row pad"><h3>Tickets</h3><select id="filter" aria-label="Filter tickets"><option>All</option><option>Open</option><option>Approved</option><option>Escalated</option></select></div><div id="list"></div></aside><section class="block pad stack" id="detail"></section><aside class="stack" id="evidence"></aside></div>`;
function render() {
  $("counts").innerHTML = ["Open", "Approved", "Escalated"]
    .map(
      (s, i) =>
        `<span class="chip ${["", "ok", "warn"][i]}">${rows.filter((r) => r.status === s).length} ${s}</span>`,
    )
    .join("");
  const visible = rows.filter((r) => filter === "All" || r.status === filter);
  $("list").innerHTML =
    visible
      .map(
        (r) =>
          `<button data-id="${r.id}" class="${r === now ? "chosen" : ""}"><small class="row"><span class="mono">#${r.id}</span>${r.risk ? "Priority · " : ""}${r.status}</small><strong>${esc(r.title)}</strong><small>${esc(r.body)}</small></button>`,
      )
      .join("") || '<p class="pad">No matching tickets.</p>';
  const t = now;
  $("detail").hidden = $("evidence").hidden = !t;
  if (!t) return;
  const locked = t.status !== "Open";
  $("detail").innerHTML =
    `<div class="row"><span class="eyebrow">Ticket ${t.id}　/　${t.status}</span><span class="chip ${t.manual ? "warn" : "ok"}">${t.risk ? "Security review" : t.manual ? "Needs triage" : t.category}</span></div>
<h2>${esc(t.title)}</h2><p class="question">${esc(t.body)}</p>
<div class="row"><b>Suggested reply</b><span class="mono muted">${t.pick || "No source"}</span></div>
<textarea aria-label="Reply" id="reply" rows="10" maxlength="3000" ${locked ? "readonly" : ""}>${esc(t.reply)}</textarea>
<small>${t.risk ? "Security cases require escalation." : !t.pick ? "Select a source or escalate this ticket." : "Check the policy and edit before approval. Approval only records a decision."}</small>
<div class="row">${locked ? '<button id="reopen">Reopen ticket</button>' : `<button id="escalate">Escalate ↗</button><button id="approve" class="main" ${t.risk || !t.pick || !t.reply.trim() ? "disabled" : ""}>Approve draft ✓</button>`}</div>`;
  const src = kb.find((k) => k.id === t.pick);
  $("evidence").innerHTML =
    `<section class="block pad stack"><h3>Policy match</h3><span class="eyebrow">Local search · ${t.category}</span>${src ? `<div class="citation"><b>${esc(src.title)}</b><p>${esc(src.answer)}</p></div>` : "<p>No matching policy. Check manually.</p>"}
<div class="flex">${(t.hits.find((h) => h.id === t.pick)?.terms || []).map((w) => `<span class="chip">${esc(w)}</span>`).join("")}</div>
<label>Knowledge base<select id="policy" ${locked || t.risk ? "disabled" : ""}><option value="">Select a source</option>${kb.map((a) => `<option value="${a.id}" ${a.id === t.pick ? "selected" : ""}>${a.id} · ${a.title}</option>`).join("")}</select></label><small>Choosing a policy replaces the suggested text.</small></section>
<section class="block pad stack"><h3>Review history</h3>${t.log.map((s) => '<div class="event">' + esc(s) + "</div>").join("")}</section>`;
  $("policy").onchange = (e) => {
    let value = e.target.value;
    if (t.reply !== draft(t.pick) && !confirm("Replace your edited draft?")) {
      render();
      return;
    }
    t.pick = value;
    t.reply = draft(value);
    t.log.push("Source → " + (value || "none"));
    render();
  };
  $("reply").oninput = (e) => {
    t.reply = e.target.value;
    $("approve").disabled = t.risk || !t.pick || !t.reply.trim();
  };
  for (let [id, s] of [
    ["reopen", "Open"],
    ["approve", "Approved"],
    ["escalate", "Escalated"],
  ])
    if ($(id))
      $(id).onclick = () => {
        t.status = s;
        t.log.push(s + (t.reply !== draft(t.pick) ? " · edited" : ""));
        if (filter !== "All") now = rows.find((r) => r.status === filter);
        render();
        say(s + " · saved in this session");
      };
}
$("list").onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    now = rows.find((t) => t.id == b.dataset.id);
    render();
  }
};
$("filter").onchange = (e) => {
  filter = e.target.value;
  now = rows.find((t) => filter === "All" || filter === t.status);
  render();
};
$("export").onclick = () =>
  download("review.json", JSON.stringify(rows, null, 2), "application/json");
$("new").onclick = () => {
  $("modal").innerHTML =
    `<form id="ticket" class="stack"><h2>New ticket</h2><small>Use a fictional English request. No customer data.</small><label>Subject<input id="subject" required maxlength="100"></label><label>Message<textarea id="text" rows="5" required maxlength="2000"></textarea></label><div class="row"><button type="button" id="cancel">Cancel</button><button class="main">Classify &amp; draft</button></div></form>`;
  $("cancel").onclick = () => $("modal").close();
  $("ticket").onsubmit = (e) => {
    e.preventDefault();
    if (!$("subject").value.trim() || !$("text").value.trim()) return;
    now = ticket(
      $("subject").value.trim(),
      $("text").value.trim(),
      2048 + rows.length,
    );
    rows.unshift(now);
    $("filter").value = filter = "All";
    $("modal").close();
    render();
    $("list").scrollTop = 0;
  };
  $("modal").showModal();
};
render();
