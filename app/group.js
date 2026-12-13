// The group window. In bundle mode (the default) it holds every session: click it and they spread out
// beside it, pick one to open it, and they fold back by themselves. Otherwise, with many sessions, the
// resting ones (Ready or Done) fold into it. Right-click lists them.
(() => {
  const root = document.getElementById("group");
  const bub = document.getElementById("bub");
  const txt = document.getElementById("txt");
  const tag = document.getElementById("tag");
  const stack = document.getElementById("char");
  let last = "";

  const win = window.petWindow(root, () => [bub, stack, tag], stack, {
    onClick: () => window.pets.focus(), // open or close the bundle
  });

  window.pets.onState(({ members, quiet, bundle, open }) => {
    const n = members.length;
    const waiting = members.filter((m) => m.state === "needs").length;
    const busy = members.filter((m) => ["working", "thinking", "compacting"].includes(m.state)).length;
    if (!bundle) txt.textContent = `${n} resting`;
    else if (open) txt.textContent = "Click to close";
    else if (waiting) txt.textContent = `${waiting} need${waiting === 1 ? "s" : ""} you`;
    else txt.textContent = busy ? `${n} sessions · ${busy} working` : `${n} sessions`;
    tag.textContent = bundle ? "All sessions" : "Resting sessions";
    root.classList.toggle("needs", Boolean(bundle && waiting && !open));
    root.classList.toggle("working", Boolean(bundle && !waiting && busy));
    root.classList.toggle("done", !(bundle && (waiting || busy)));
    const list = members.map((m) => `${m.name}: ${m.state === "done" ? "done" : m.state === "idle" ? "ready" : m.state}`).join("\n");
    bub.title = tag.title = bundle
      ? `${list}\n${open ? "Click to fold them back" : "Click to open them; pick one to open it"}`
      : `${list}\nClick to show them for a minute; right-click to open one`;
    document.body.classList.toggle("quiet", Boolean(quiet));
    const key = JSON.stringify(members.slice(0, 3).map((m) => m.robot));
    if (key !== last) {
      last = key;
      stack.innerHTML = "";
      members.slice(0, 3).forEach((m, i) => {
        const el = document.createElement("div");
        el.className = "slot";
        el.style.setProperty("--i", i);
        stack.appendChild(el);
        Robots.paint(el, m.robot);
      });
    }
    win.reshape();
  });
})();
