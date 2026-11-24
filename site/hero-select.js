// Dropdown-urile din uneltele hero-ului (Calculator JT + Priză de pământ), în stilul ferestrei
// „Adaugă Contract” (Codex): câmp închis la culoare, contur violet la focus, listă proprie rotunjită.
// Lista nativă a browserului nu se poate stiliza, așa că <select>-ul rămâne în pagină (ascuns),
// cu valoarea și traducerile lui; aici doar îl desenăm și îi trimitem „change” la alegere.
(function () {
  "use strict";
  let open = null;

  function close(dd, focus) {
    if (!dd) return;
    dd.classList.remove("is-open");
    dd.querySelector(".hs-button").setAttribute("aria-expanded", "false");
    if (focus) dd.querySelector(".hs-button").focus();
    if (open === dd) open = null;
  }

  function build(select) {
    const dd = document.createElement("div");
    dd.className = "hs";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hs-button";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    const label = select.closest("label")?.querySelector("span");
    if (label) {
      label.id = label.id || `hs-l-${select.name}-${Math.random().toString(36).slice(2, 7)}`;
      btn.setAttribute("aria-labelledby", `${label.id} ${label.id}-v`);
    }
    btn.innerHTML = `<span class="hs-value"${label ? ` id="${label.id}-v"` : ""}></span><svg class="hs-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>`;
    const list = document.createElement("ul");
    list.className = "hs-list";
    list.setAttribute("role", "listbox");
    list.tabIndex = -1;
    dd.append(btn, list);
    select.classList.add("hs-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.after(dd);

    function render() {
      btn.querySelector(".hs-value").textContent = select.options[select.selectedIndex]?.text || "";
      list.innerHTML = "";
      [...select.options].forEach((opt, i) => {
        const li = document.createElement("li");
        li.className = "hs-option";
        li.setAttribute("role", "option");
        li.dataset.index = i;
        li.setAttribute("aria-selected", String(i === select.selectedIndex));
        li.innerHTML = `<span></span><svg class="hs-check" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>`;
        li.firstChild.textContent = opt.text;
        list.append(li);
      });
    }
    function active() { return list.querySelector(".hs-option.is-active"); }
    function setActive(li) {
      list.querySelectorAll(".is-active").forEach((x) => x.classList.remove("is-active"));
      if (li) { li.classList.add("is-active"); li.scrollIntoView({ block: "nearest" }); }
    }
    function choose(i) {
      if (select.selectedIndex !== i) {
        select.selectedIndex = i;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      render();
      close(dd, true);
    }
    function show() {
      if (open && open !== dd) close(open);
      render();
      dd.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      open = dd;
      setActive(list.children[select.selectedIndex]);
    }

    btn.addEventListener("click", () => (dd.classList.contains("is-open") ? close(dd) : show()));
    list.addEventListener("click", (e) => { const li = e.target.closest(".hs-option"); if (li) choose(Number(li.dataset.index)); });
    list.addEventListener("mousemove", (e) => { const li = e.target.closest(".hs-option"); if (li && !li.classList.contains("is-active")) setActive(li); });
    btn.addEventListener("keydown", (e) => {
      const isOpen = dd.classList.contains("is-open");
      const items = [...list.children];
      const cur = active();
      const idx = cur ? items.indexOf(cur) : select.selectedIndex;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen) return show();
        const next = Math.min(items.length - 1, Math.max(0, idx + (e.key === "ArrowDown" ? 1 : -1)));
        setActive(items[next]);
      } else if (e.key === "Home" || e.key === "End") {
        if (!isOpen) return;
        e.preventDefault();
        setActive(items[e.key === "Home" ? 0 : items.length - 1]);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!isOpen) return show();
        choose(idx);
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        close(dd);
      } else if (e.key === "Tab" && isOpen) {
        close(dd);
      }
    });
    // traducerile (build-ul static sau schimbarea limbii) scriu în <option>; desenul le urmează
    select.addEventListener("change", render);
    new MutationObserver(render).observe(select, { subtree: true, childList: true, characterData: true });
    document.addEventListener("site:lang-applied", render);
    render();
  }

  document.addEventListener("click", (e) => { if (open && !open.contains(e.target)) close(open); });
  document.querySelectorAll(".hero-tools select").forEach(build);
})();
