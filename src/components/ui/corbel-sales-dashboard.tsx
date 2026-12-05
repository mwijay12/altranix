"use client";

/** Altraware studio workspace, inspired by Corbel by Code and Chill. */
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { DURATION, EASE_EXPO, EASE_OUT, SPRING_SNAPPY, STAGGER } from "@/lib/motion";
import { ArrowDownToLine, ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronRight, CircleHelp, ClipboardList, FileText, LayoutGrid, Menu, Moon, PanelLeftClose, PanelLeftOpen, Pencil, Plus, Search, Settings2, Sun, Trash2, Users, X } from "lucide-react";
import { ClientForm, ProjectForm } from "./admin-forms";
import { AdminBackendPanel } from "./admin-backend-panel";
import { Dialog } from "./admin-dialog";
import { Documents } from "./admin-documents";
import { Tasks } from "./admin-tasks";
import { WorkspacePulse } from "./workspace-pulse";
import { ClientDetail } from "./admin-client-detail";
import { type Client, type Project, type ProjectStatus, type Quote, type Task, type Workspace, initials, money, sampleWorkspace, statuses, isWorkspace, paymentSummary, projectValueByStatus } from "./admin-data";
import s from "./admin.module.css";

type View = "Overview" | "Projects" | "Clients" | "Tasks" | "Documents" | "Settings";
const nav = [{ name: "Overview", icon: LayoutGrid }, { name: "Projects", icon: BriefcaseBusiness }, { name: "Clients", icon: Users }, { name: "Tasks", icon: ClipboardList }, { name: "Documents", icon: FileText }, { name: "Settings", icon: Settings2 }] as const;
const STORAGE = "altraware-admin-workspace-v1";
const cloneSample = () => structuredClone(sampleWorkspace);
function exportProjects(projects: Project[], clients: Client[]) {
  const csv = [["Project", "Client", "Service", "Status", "Value (TZS)", "Date"], ...projects.map(p => [p.name, clients.find(c => c.id === p.clientId)?.organisation ?? "", p.service, p.status, String(p.value), p.date])].map(row => row.map(value => `"${(/^[\s]*[=+\-@\t\r]/.test(value) ? "'" + value : value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = "altraware-projects.csv"; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function CorbelDashboard() {
  const reduced = useReducedMotion();
  const [workspace, setWorkspace] = useState<Workspace>(cloneSample);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [view, setView] = useState<View>("Overview");
  const [documentDirty, setDocumentDirty] = useState(false);
  const onDirtyChange = useCallback((dirty: boolean) => setDocumentDirty(dirty), []);
  const [menu, setMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(238);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const [drawerOffset, setDrawerOffset] = useState(0);
  const touchStart = useRef<{x:number; y:number} | null>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const drag = useRef<{startX: number; startWidth: number; lastX: number; lastTime: number; velocity: number} | null>(null);
  /* eslint-disable react-hooks/set-state-in-effect -- restore saved layout and subscribe to viewport after hydration. */
  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem("altraware-sidebar-layout") || "null"); if (saved && typeof saved.collapsed === "boolean" && typeof saved.width === "number" && Number.isFinite(saved.width)) { setCollapsed(saved.collapsed); setSidebarWidth(Math.max(220, Math.min(360, saved.width))); } } catch { /* optional preference */ }
    const media = window.matchMedia("(max-width: 760px)");
    const sync = () => setMobile(media.matches); sync(); media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  const saveSidebar = (folded: boolean, width: number) => { try { localStorage.setItem("altraware-sidebar-layout", JSON.stringify({collapsed: folded, width})); } catch { /* optional preference */ } };
  const toggleSidebar = () => { const next = !collapsed; setCollapsed(next); saveSidebar(next, sidebarWidth); };
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b" && !target.closest("input,textarea,select,[contenteditable=true]")) { event.preventDefault(); if (mobile) setMenu(value => !value); else { const next = !collapsed; setCollapsed(next); saveSidebar(next, sidebarWidth); } }
    };
    document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key);
  }, [mobile, sidebarWidth, collapsed]);
  useEffect(() => {
    if (!mobile || !menu) return;
    const previous = document.activeElement as HTMLElement | null;
    const trigger = menuTrigger.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebarRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setMenu(false); }
      if (event.key === "Tab") {
        const items = Array.from(sidebarRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]') ?? []).filter(el => el.getClientRects().length > 0);
        if (!items.length) return;
        if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length-1].focus(); }
        else if (!event.shiftKey && document.activeElement === items[items.length-1]) { event.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener("keydown", key); return () => { document.removeEventListener("keydown", key); document.body.style.overflow = previousOverflow; (trigger ?? previous)?.focus(); };
  }, [mobile, menu]);
  useEffect(() => {
    if (!mobile || menu) return;
    let start: {x:number; y:number} | null = null;
    const down = (event: TouchEvent) => { const t = event.touches[0]; start = t.clientX < 24 ? {x:t.clientX, y:t.clientY} : null; };
    const up = (event: TouchEvent) => { const t = event.changedTouches[0]; if (start && t.clientX - start.x > 70 && Math.abs(t.clientY - start.y) < 60) setMenu(true); start = null; };
    document.addEventListener("touchstart", down, {passive:true}); document.addEventListener("touchend", up, {passive:true});
    return () => { document.removeEventListener("touchstart", down); document.removeEventListener("touchend", up); };
  }, [mobile, menu]);
  const beginResize = (event: ReactPointerEvent<HTMLDivElement>) => { if (mobile) return; event.currentTarget.setPointerCapture(event.pointerId); drag.current = {startX:event.clientX, startWidth:collapsed ? 64 : sidebarWidth, lastX:event.clientX, lastTime:performance.now(), velocity:0}; setDragWidth(collapsed ? 64 : sidebarWidth); };
  const moveResize = (event: ReactPointerEvent<HTMLDivElement>) => { const d = drag.current; if (!d) return; const now = performance.now(); d.velocity = (event.clientX-d.lastX) / Math.max(1, now-d.lastTime); d.lastX = event.clientX; d.lastTime = now; setDragWidth(Math.max(64, Math.min(360, d.startWidth + event.clientX - d.startX))); };
  const endResize = (event: ReactPointerEvent<HTMLDivElement>) => { const d = drag.current; if (!d) return; const current = Math.max(64, Math.min(360, d.startWidth + event.clientX - d.startX)); const projected = current + d.velocity * 100; const fold = projected < 142; const width = Math.max(220, Math.min(360, current)); setCollapsed(fold); if (!fold) setSidebarWidth(width); saveSidebar(fold, fold ? sidebarWidth : width); drag.current = null; setDragWidth(null); };

  const [taskProjectFilter, setTaskProjectFilter] = useState("");
  const [documentProject, setDocumentProject] = useState<Project | undefined>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | ProjectStatus>("All");
  const [modal, setModal] = useState<"project" | "client" | "detail" | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | undefined>();
  const [clientDetail, setClientDetail] = useState<Client | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | undefined>();
  const [toast, setToast] = useState("");
  const [studioDraft, setStudioDraft] = useState(sampleWorkspace.studio);
  // Reading browser-only storage after hydration avoids server/client mismatches.
  /* eslint-disable react-hooks/set-state-in-effect -- local storage is browser-only and must be restored after hydration. */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) { const parsed: unknown = JSON.parse(raw); if (!isWorkspace(parsed)) throw new Error("Invalid data"); setWorkspace(parsed); setStudioDraft(parsed.studio); }
      setLoaded(true);
    } catch { setStorageError("Could not read local workspace data. Changes will not be saved. Reset the demo in Settings to start again."); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE, JSON.stringify(workspace)); setStorageError(""); }
    catch { setStorageError("Browser storage is unavailable or full. Your recent changes may not be saved."); }
  }, [workspace, loaded]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => { if (!toast) return; const t = window.setTimeout(() => setToast(""), 3500); return () => window.clearTimeout(t); }, [toast]);
  useEffect(() => {
    if (view !== "Documents" || !documentDirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [view, documentDirty]);
  const go = (v: View) => { if (view === "Documents" && v !== view && documentDirty && !window.confirm("Leave without saving your document?")) return; if (v !== view) setDocumentDirty(false); if (v !== "Documents") setDocumentProject(undefined); if (v !== "Tasks") setTaskProjectFilter(""); setView(v); setMenu(false); setSearch(""); setFilter("All"); };
  const { clients, projects, quotes } = workspace;
  const tasks = workspace.tasks ?? [];
  const findClient = (id: string) => clients.find(c => c.id === id);
  const filtered = useMemo(() => projects.filter(p => (filter === "All" || p.status === filter) && `${p.name} ${p.service} ${clients.find(c => c.id === p.clientId)?.organisation ?? ""}`.toLowerCase().includes(search.toLowerCase().trim())), [projects, clients, filter, search]);
  const visibleClients = clients.filter(c => `${c.name} ${c.organisation} ${c.email} ${c.phone}`.toLowerCase().includes(search.toLowerCase().trim()));
  const total = projects.reduce((sum, p) => sum + p.value, 0);
  const invoices = quotes.filter(q => q.kind === "invoice");
  const outstanding = invoices.reduce((sum, invoice) => sum + Math.max(0, paymentSummary(invoice.amount, invoice.payments ?? []).balance), 0);
  const active = projects.filter(p => p.status === "In progress" || p.status === "In review").length;
  const saveProject = (p: Project) => { setWorkspace(w => ({ ...w, projects: w.projects.some(x => x.id === p.id) ? w.projects.map(x => x.id === p.id ? p : x) : [p, ...w.projects] })); setModal(null); setToast("Project updated."); };
  const saveClient = (c: Client) => { setWorkspace(w => ({ ...w, clients: w.clients.some(x => x.id === c.id) ? w.clients.map(x => x.id === c.id ? c : x) : [c, ...w.clients] })); setModal(null); setToast("Client updated."); };
  const saveTask = (task: Task) => { setWorkspace(w => ({ ...w, tasks: (w.tasks ?? []).some(x => x.id === task.id) ? (w.tasks ?? []).map(x => x.id === task.id ? task : x) : [task, ...(w.tasks ?? [])] })); setToast("Task updated."); };
  const removeTask = (task: Task) => { if (window.confirm(`Delete task “${task.title}”?`)) { setWorkspace(w => ({ ...w, tasks: (w.tasks ?? []).filter(t => t.id !== task.id) })); setToast("Task deleted."); } };
  const saveQuote = (q: Quote) => setWorkspace(w => ({ ...w, quotes: w.quotes.some(x => x.id === q.id) ? w.quotes.map(x => x.id === q.id ? q : x) : [q, ...w.quotes] }));
  const deleteClient = (c: Client) => { if (projects.some(p => p.clientId === c.id) || quotes.some(q => q.clientId === c.id)) { setToast("This client has linked projects or quotations. Remove those first."); return; } if (window.confirm(`Delete ${c.organisation}?`)) { setWorkspace(w => ({ ...w, clients: w.clients.filter(x => x.id !== c.id) })); setToast("Client deleted."); } };
  const showProject = (p: Project) => { setSelectedProject(p); setModal("detail"); };
  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify({ format: "altraware-admin-backup", version: 1, workspace }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "altraware-workspace-backup.json"; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast("Backup download started. Keep this file private.");
  };
  const restoreBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setToast("Backup is too large (maximum 5 MB)."); return; }
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!data || typeof data !== "object" || !("format" in data) || data.format !== "altraware-admin-backup" || !("version" in data) || data.version !== 1 || !("workspace" in data) || !isWorkspace(data.workspace)) throw new Error("Invalid backup");
      if (!window.confirm("Restore this backup? It will replace all clients, projects, documents and settings in this browser.")) return;
      localStorage.setItem(STORAGE, JSON.stringify(data.workspace));
      setWorkspace(data.workspace); setStudioDraft(data.workspace.studio); setLoaded(true); setStorageError(""); setToast("Backup restored on this browser.");
    } catch { setToast("Could not restore backup. Check the file and browser storage."); }
  };
  if (!ready) return <div className={s.loading}>Loading workspace…</div>;
  return <MotionConfig reducedMotion="user"><div className={s.app} data-theme={workspace.theme}>
    <aside id="admin-sidebar" ref={sidebarRef} className={`${s.sidebar} ${menu ? s.sidebarOpen : ""} ${collapsed && !mobile ? s.sidebarCollapsed : ""} ${dragWidth !== null ? s.sidebarDragging : ""}`} style={{ "--sidebar-width": `${dragWidth ?? (collapsed ? 64 : sidebarWidth)}px`, "--drawer-offset": `${drawerOffset}px` } as CSSProperties} onTouchStart={event => { if (mobile && menu) { const t = event.touches[0]; touchStart.current = {x:t.clientX,y:t.clientY}; } }} onTouchMove={event => { const start = touchStart.current; if (!start) return; const t = event.touches[0]; const dx = t.clientX-start.x; if (dx < 0 && Math.abs(dx) > Math.abs(t.clientY-start.y)) setDrawerOffset(Math.max(-280, dx)); }} onTouchEnd={() => { if (drawerOffset < -70) setMenu(false); setDrawerOffset(0); touchStart.current = null; }} onTouchCancel={() => { setDrawerOffset(0); touchStart.current = null; }} inert={mobile && !menu} role={mobile && menu ? "dialog" : undefined} aria-modal={mobile && menu ? true : undefined} aria-label={mobile && menu ? "Workspace navigation" : undefined}><div className={s.brand}><img src="/altraware-logo.png" alt="" width="268" height="192"/><div><strong>altraware<span>.</span></strong><small>STUDIO WORKSPACE</small></div><button className={s.closeMenu} onClick={() => setMenu(false)} aria-label="Close menu"><X size={20}/></button></div>
      <div className={s.workspace}><span className={s.workspaceIcon}>A</span><div><strong>{workspace.studio}</strong><small>Local demo workspace</small></div><span className={s.onlineDot}/></div>
      <p className={s.navLabel}>WORKSPACE <span>01</span></p><nav aria-label="Admin navigation" className={s.nav}>{nav.map(({name, icon: Icon}) => <button key={name} type="button" aria-label={name} onClick={() => go(name)} aria-current={view === name ? "page" : undefined} className={view === name ? s.activeNav : ""}>{view === name && <motion.i aria-hidden="true" className={s.navIndicator} layoutId="admin-nav-pill" transition={reduced ? { duration: 0 } : SPRING_SNAPPY}/>}<Icon size={18}/><span>{name}</span>{name === "Projects" && <small>{projects.length}</small>}{name === "Documents" && quotes.length > 0 && <small>{quotes.length}</small>}{name === "Tasks" && tasks.length > 0 && <small>{tasks.filter(t => t.status !== "Done").length}</small>}</button>)}</nav>

      <div className={s.sidebarBottom}><div className={s.sideNote}><span>✳</span><strong>Good work starts here.</strong><p>Your studio, projects and paperwork in one thoughtful space.</p><a href="mailto:altrawaretechnology@gmail.com">Need help? <ArrowUpRight size={13}/></a></div><div className={s.mobileLinks}><Link href="/admin" onClick={event => { if (view === "Documents" && documentDirty && !window.confirm("Leave without saving your document?")) event.preventDefault(); }}>Access screen <ArrowUpRight size={15}/></Link><Link href="/admin/email-preview" onClick={event => { if (view === "Documents" && documentDirty && !window.confirm("Leave without saving your document?")) event.preventDefault(); }}>Email preview <ArrowUpRight size={15}/></Link></div><div className={s.profile}><div className={s.avatar}>AT</div><div><strong>Altraware team</strong><small>Demo workspace</small></div><button className={s.iconButton} aria-label={workspace.theme === "light" ? "Switch to dark mode" : "Switch to light mode"} onClick={() => setWorkspace(w => ({ ...w, theme: w.theme === "light" ? "dark" : "light" }))}>{workspace.theme === "light" ? <Moon size={18}/> : <Sun size={18}/>}</button></div></div><div className={s.resizeHandle} role="separator" aria-label="Resize sidebar" aria-orientation="vertical" aria-valuemin={64} aria-valuemax={360} aria-valuenow={collapsed ? 64 : sidebarWidth} tabIndex={0} onPointerDown={beginResize} onPointerMove={moveResize} onPointerUp={endResize} onPointerCancel={() => { drag.current = null; setDragWidth(null); }} onDoubleClick={toggleSidebar} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); toggleSidebar(); } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); const width = Math.max(220, Math.min(360, (collapsed ? 220 : sidebarWidth) + (event.key === "ArrowRight" ? 16 : -16))); setCollapsed(false); setSidebarWidth(width); saveSidebar(false, width); } }}/></aside>
    {menu && <button className={s.scrim} aria-label="Close navigation" onClick={() => setMenu(false)}/>}
    <div className={s.main} inert={mobile && menu}><header className={s.topbar}><div className={s.topLeft}><button ref={menuTrigger} className={s.menuButton} onClick={() => setMenu(true)} aria-label="Open navigation" aria-controls="admin-sidebar" aria-expanded={menu}><Menu size={20}/></button><button className={s.foldButton} onClick={toggleSidebar} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-controls="admin-sidebar" aria-expanded={!collapsed}>{collapsed ? <PanelLeftOpen size={20}/> : <PanelLeftClose size={20}/>}</button><span className={s.breadcrumb}>Workspace <ChevronRight size={14}/> <b>{view}</b></span></div><div className={s.topRight}><Link href="/admin" className={s.demoPill} onClick={event => { if (view === "Documents" && documentDirty && !window.confirm("Leave without saving your document?")) event.preventDefault(); }}>← ACCESS</Link><Link href="/admin/media" className={s.demoPill} onClick={event => { if (view === "Documents" && documentDirty && !window.confirm("Leave without saving your document?")) event.preventDefault(); }}>SITE MEDIA</Link><Link href="/admin/email-preview" className={s.demoPill} onClick={event => { if (view === "Documents" && documentDirty && !window.confirm("Leave without saving your document?")) event.preventDefault(); }}>EMAIL PREVIEW</Link><span className={s.demoPill}><i/> LOCAL DEMO</span><button className={s.iconButton} aria-label={workspace.theme === "light" ? "Switch to dark mode" : "Switch to light mode"} onClick={() => setWorkspace(w => ({ ...w, theme: w.theme === "light" ? "dark" : "light" }))}>{workspace.theme === "light" ? <Moon size={18}/> : <Sun size={18}/>}</button><span className={s.topAvatar}>AT</span></div></header>
      <main className={s.content}>{storageError && <div className={s.errorBar} role="alert">{storageError}</div>}
      <AnimatePresence mode="wait"><motion.div key={view} initial={reduced ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} exit={reduced ? {opacity:1} : {opacity:0,y:-5}} transition={reduced ? {duration:0} : {duration:DURATION.ui,ease:EASE_OUT}}>
      {view === "Overview" && <><div className={s.pageHead}><div><p className={s.kicker}><span>✳</span> YOUR STUDIO AT A GLANCE</p><h1>Habari, team <span>✳</span></h1><p>Here’s what’s happening in your workspace.</p></div><div className={s.headActions}><button className={s.secondary} onClick={() => exportProjects(projects, clients)}><ArrowDownToLine size={16}/> Export projects</button><button className={s.primary} onClick={() => { setSelectedProject(undefined); setModal("project"); }}><Plus size={17}/> New project</button></div></div>
        <div className={s.infoBar}><strong>Demo workspace.</strong> Sample data and changes stay in this browser only. No sign-in or team sync; do not enter sensitive client data.</div>
        <div className={s.metrics}><Metric title="Pipeline value" value={money(total)} sub={`${projects.length} projects in total`} tone="ink" icon={<BriefcaseBusiness size={18}/>} onClick={() => go("Projects")}/><Metric title="Active projects" value={String(active).padStart(2,"0")} sub="In progress or review" tone="mint" icon={<ClipboardList size={18}/>} onClick={() => go("Projects")}/><Metric title="Clients" value={String(clients.length).padStart(2,"0")} sub="In your workspace" tone="sand" icon={<Users size={18}/>} onClick={() => go("Clients")}/><Metric title="Documents" value={String(quotes.length).padStart(2,"0")} sub="Saved on this device" tone="peach" icon={<FileText size={18}/>} onClick={() => go("Documents")}/></div>
        <WorkspacePulse workspace={workspace} onTasks={() => go("Tasks")} onDocuments={() => go("Documents")} onStage={status => { go("Projects"); setFilter(status); }}/>
        <div className={s.overviewGrid}><section className={s.panel}><div className={s.panelHead}><div><span className={s.kicker}>YOUR WORK, AT A GLANCE</span><h2>Project pipeline</h2><p>Projects grouped by their current stage.</p></div><button className={s.textButton} onClick={() => go("Projects")}>View projects <ArrowRight size={15}/></button></div><div className={s.pipelineTotal}><strong>{money(total)}</strong><span>Total project value</span></div><div className={s.statusChart}>{statuses.map((status,i) => { const count = projects.filter(p => p.status === status).length; return <button key={status} onClick={() => { go("Projects"); setFilter(status); }}><span className={s.chartLabel}><span><i className={s[`dot${i}`]}/>{status}</span><strong>{count}</strong></span><span className={s.chartTrack}><motion.span initial={reduced ? false : {scaleX:0}} animate={{scaleX:projects.length ? count/projects.length : 0}} transition={reduced ? {duration:0} : {duration:DURATION.line, delay:i*STAGGER.base, ease:EASE_EXPO}} className={s[`chart${i}`]}/></span></button>; })}</div><p className={s.chartHint}>Select a stage to filter your projects.</p></section>
        <section className={s.feature}><span className={s.kicker}>READY WHEN YOU ARE</span><h2>Good work deserves<br/>a good start.</h2><p>Turn your next conversation into a clear, beautifully presented quotation.</p><div className={s.featureGraphic} aria-hidden="true"><span>✳</span></div><button onClick={() => go("Documents")}>Create a quotation <span><ArrowRight size={18}/></span></button></section></div>
        <ProjectValueChart projects={projects} onSelect={status => { go("Projects"); setFilter(status); }}/>
        <section className={`${s.panel} ${s.financeStrip}`}><div><span className={s.kicker}>SAVED INVOICES</span><strong>{money(outstanding)}</strong><small>Outstanding across {invoices.length} {invoices.length === 1 ? "invoice" : "invoices"} · based on manually recorded payments</small></div><button className={s.secondary} onClick={() => go("Documents")}>View documents <ArrowRight size={15}/></button></section><ProjectTable rows={projects.slice(0, 4)} clients={clients} onOpen={showProject} onAll={() => go("Projects")}/><section className={`${s.panel} ${s.overviewTasks}`}><div className={s.panelHead}><div><span className={s.kicker}>KEEP THINGS MOVING</span><h2>Up next</h2><p>{tasks.filter(t => t.status !== "Done").length} open tasks</p></div><button className={s.textButton} onClick={() => go("Tasks")}>All tasks <ArrowRight size={15}/></button></div><div className={s.overviewTaskList}>{tasks.filter(t => t.status !== "Done").slice(0, 3).map(task => <button key={task.id} onClick={() => go("Tasks")}><span className={s.overviewTaskDot}/><span><strong>{task.title}</strong><small>{projects.find(p => p.id === task.projectId)?.name ?? "No project"}{task.dueDate ? ` · ${task.dueDate}` : ""}</small></span><ArrowRight size={15}/></button>)}{!tasks.some(t => t.status !== "Done") && <p className={s.empty}>All caught up. Add a task when you’re ready.</p>}</div></section><div className={s.bottomLine}><span>ALTRAWARE TECHNOLOGY · DAR ES SALAAM</span><span>Mizizi ya nyumbani. Ufundi wa dunia.</span></div></>}
      {view === "Projects" && <><div className={s.pageHead}><div><p className={s.kicker}>THE WORK WE DO</p><h1>Projects<span>.</span></h1><p>Everything in motion, in one place.</p></div><div className={s.headActions}><button className={s.secondary} onClick={() => exportProjects(filtered, clients)}><ArrowDownToLine size={16}/> Export CSV</button><button className={s.primary} onClick={() => { setSelectedProject(undefined); setModal("project"); }}><Plus size={17}/> New project</button></div></div><div className={s.infoBar}>Demo data · Changes are saved locally in this browser.</div><div className={s.toolbar}><div className={s.filters} role="group" aria-label="Filter projects by status">{(["All", ...statuses] as const).map(st => <motion.button whileTap={reduced ? undefined : {scale:.97}} key={st} onClick={() => setFilter(st)} aria-pressed={filter === st} className={filter === st ? s.filterActive : ""}>{filter === st && <motion.i aria-hidden="true" layoutId="admin-project-filter" className={s.filterIndicator} transition={reduced ? {duration:0} : SPRING_SNAPPY}/>} {st} <span>{st === "All" ? projects.length : projects.filter(p => p.status === st).length}</span></motion.button>)}</div><label className={s.search}><Search size={17}/><span className={s.srOnly}>Search projects</span><input placeholder="Search projects or clients" value={search} onChange={e => setSearch(e.target.value)}/></label></div><ProjectTable rows={filtered} clients={clients} onOpen={showProject}/></>}
      {view === "Clients" && <><div className={s.pageHead}><div><p className={s.kicker}>PEOPLE BEHIND THE WORK</p><h1>Clients<span>.</span></h1><p>Keep your client relationships close.</p></div><button className={s.primary} onClick={() => { setSelectedClient(undefined); setModal("client"); }}><Plus size={17}/> Add client</button></div><div className={s.infoBar}>Demo data · Contacts are only stored on this browser. Avoid sensitive information.</div><div className={s.toolbar}><p className={s.resultCount}>{visibleClients.length} {visibleClients.length === 1 ? "client" : "clients"}</p><label className={s.search}><Search size={17}/><span className={s.srOnly}>Search clients</span><input placeholder="Search clients" value={search} onChange={e => setSearch(e.target.value)}/></label></div><div className={s.clientGrid}>{visibleClients.map((c,i) => <motion.article initial={reduced ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} transition={reduced ? {duration:0} : {duration:DURATION.ui,ease:EASE_OUT,delay:Math.min(i * 0.04, STAGGER.cap)}} className={s.clientCard} key={c.id} layoutId={reduced ? undefined : `client-card-${c.id}`}><button type="button" className={s.clientCardOpen} aria-label={`Open ${c.organisation} client details`} aria-haspopup="dialog" onClick={() => setClientDetail(c)} /><div className={s.clientTop}><span className={`${s.clientAvatar} ${s[`avatar${i%4}`]}`}>{initials(c.organisation)}</span><div className={s.clientButtons}><button className={s.iconButton} aria-label={`Edit ${c.organisation}`} onClick={() => { setSelectedClient(c); setModal("client"); }}><Pencil size={16}/></button><button className={s.iconButton} aria-label={`Delete ${c.organisation}`} onClick={() => deleteClient(c)}><Trash2 size={16}/></button></div></div><h2>{c.organisation}</h2><p>{c.name}</p><div className={s.clientDetails}><span>{c.email || "No email added"}</span><span>{c.phone || "No phone added"}</span></div><div className={s.clientFooter}><span>{projects.filter(p => p.clientId === c.id).length} projects</span><button onClick={() => { go("Projects"); setSearch(c.organisation); }}>View projects <ArrowRight size={14}/></button></div></motion.article>)}</div>{!visibleClients.length && <div className={s.panel}><p className={s.empty}>No clients found. Add one or try a different search.</p></div>}</>}
      {view === "Tasks" && <Tasks tasks={tasks} projects={projects} save={saveTask} remove={removeTask} projectFilter={taskProjectFilter} clearProjectFilter={() => setTaskProjectFilter("")}/>}
      {view === "Documents" && <Documents initialProject={documentProject} quotes={quotes} clients={clients} projects={projects} studio={workspace.studio} onDirtyChange={onDirtyChange} save={saveQuote} remove={id => setWorkspace(w => ({ ...w, quotes: w.quotes.filter(q => q.id !== id) }))}/>}
      {view === "Settings" && <><div className={s.pageHead}><div><p className={s.kicker}>MAKE IT YOURS</p><h1>Settings<span>.</span></h1><p>Personalise this workspace on your device.</p></div></div><div className={s.settingsGrid}><section className={s.panel}><div className={s.panelHead}><div><h2>Workspace details</h2><p>Shown in your workspace and quotation preview.</p></div></div><form className={s.settingsForm} onSubmit={e => { e.preventDefault(); if (!studioDraft.trim()) return; setWorkspace(w => ({ ...w, studio: studioDraft.trim() })); setToast("Workspace name updated."); }}><label>Studio name<input required maxLength={80} value={studioDraft} onChange={e => setStudioDraft(e.target.value)}/></label><button className={s.primary}>Save changes</button></form><div className={s.settingRow}><div><strong>Appearance</strong><p>Choose a comfortable look for your workspace.</p></div><button className={s.secondary} onClick={() => setWorkspace(w => ({ ...w, theme: w.theme === "light" ? "dark" : "light" }))}>{workspace.theme === "light" ? <Moon size={16}/> : <Sun size={16}/>} {workspace.theme === "light" ? "Dark mode" : "Light mode"}</button></div></section><section className={s.panel}><div className={s.panelHead}><div><h2>Demo & privacy</h2><p>This is not a secure production admin.</p></div><CircleHelp size={20}/></div><p className={s.settingsCopy}>Data is stored in this browser’s local storage, is not encrypted and is not shared across devices. There is no login, backend or access control. Do not enter sensitive client information.</p><div className={s.backupBox}><h3>Website media</h3><p>View all site images and upload replacements directly via Cloudinary.</p><Link href="/admin/media" className={s.secondary}>Manage site media <ArrowUpRight size={16}/></Link></div><div className={s.backupBox}><h3>Backup & restore</h3><p>Export a JSON copy or restore a previous backup. It contains client information in plain text; keep it private.</p><div className={s.backupActions}><button type="button" className={s.secondary} onClick={downloadBackup}><ArrowDownToLine size={16}/> Download backup</button><label className={s.backupUpload}>Restore backup<input type="file" accept=".json,application/json" onChange={restoreBackup}/></label></div></div><button className={s.dangerButton} onClick={() => { if (window.confirm("Reset this workspace? All locally saved clients, projects and quotations will be replaced by the sample data.")) { const sample = cloneSample(); try { localStorage.setItem(STORAGE, JSON.stringify(sample)); setWorkspace(sample); setStudioDraft(sample.studio); setLoaded(true); setStorageError(""); setToast("Sample workspace restored."); } catch { setStorageError("Could not reset the workspace because browser storage is unavailable."); } } }}>Reset demo data</button></section></div><AdminBackendPanel/></>}
      </motion.div></AnimatePresence></main></div>
    <AnimatePresence>{clientDetail && <ClientDetail key={clientDetail.id} client={clientDetail} projects={projects.filter(project => project.clientId === clientDetail.id)} onClose={() => setClientDetail(null)} onViewProjects={() => { const organisation = clientDetail.organisation; setClientDetail(null); go("Projects"); setSearch(organisation); }}/>}</AnimatePresence>
    {modal === "client" && <ClientForm client={selectedClient} close={() => setModal(null)} save={saveClient}/>}
    {modal === "project" && <ProjectForm project={selectedProject} clients={clients} close={() => setModal(null)} save={saveProject}/>}
    {modal === "detail" && selectedProject && <Dialog title={selectedProject.name} subtitle={findClient(selectedProject.clientId)?.organisation ?? "Unknown client"} onClose={() => setModal(null)}><div className={s.detailBody}><span className={s.statusBadge}>{selectedProject.status}</span><dl><div><dt>Service</dt><dd>{selectedProject.service}</dd></div><div><dt>Project value</dt><dd>{money(selectedProject.value)}</dd></div><div><dt>Date</dt><dd>{selectedProject.date}</dd></div><div><dt>Notes</dt><dd>{selectedProject.notes || "No notes added."}</dd></div></dl><div className={s.detailActions}><button className={s.secondary} onClick={() => { setModal(null); go("Tasks"); setTaskProjectFilter(selectedProject.id); }}><ClipboardList size={16}/> Project tasks ({tasks.filter(t => t.projectId === selectedProject.id).length})</button><button className={s.secondary} onClick={() => { setModal(null); go("Documents"); setDocumentProject(selectedProject); }}><FileText size={16}/> Create quotation</button></div><div className={s.detailActions}><button className={s.dangerButton} onClick={() => { const linked = tasks.filter(t => t.projectId === selectedProject.id).length; if (window.confirm(`Delete ${selectedProject.name}? ${linked ? `Its ${linked} linked task(s) will also be deleted. ` : ""}Saved documents will remain.`)) { setWorkspace(w => ({ ...w, projects: w.projects.filter(p => p.id !== selectedProject.id), tasks: (w.tasks ?? []).filter(t => t.projectId !== selectedProject.id) })); setModal(null); setToast("Project deleted."); } }}><Trash2 size={16}/> Delete</button><button className={s.primary} onClick={() => setModal("project")}><Pencil size={16}/> Edit project</button></div></div></Dialog>}
    <AnimatePresence>{toast && <motion.div role="status" className={s.toast} initial={reduced ? false : {opacity:0,y:16}} animate={{opacity:1,y:0}} exit={reduced ? {opacity:1} : {opacity:0,y:8}} transition={reduced ? {duration:0} : {duration:DURATION.ui,ease:EASE_OUT}}><Check size={16}/>{toast}</motion.div>}</AnimatePresence>
  </div></MotionConfig>;
}
function Metric({title,value,sub,tone,icon,onClick}:{title:string;value:string;sub:string;tone:string;icon:ReactNode;onClick:()=>void}) { return <motion.button whileHover={{y:-3}} whileTap={{scale:.97}} onClick={onClick} className={`${s.metric} ${s[tone]}`}><span className={s.metricTop}>{title}<span>{icon}</span></span><strong>{value}</strong><span className={s.metricBottom}>{sub}<ArrowUpRight size={15}/></span></motion.button>; }
function ProjectTable({rows,clients,onOpen,onAll}:{rows:Project[];clients:Client[];onOpen:(p:Project)=>void;onAll?:()=>void}) { return <section className={`${s.panel} ${s.tablePanel}`}><div className={s.panelHead}><div><span className={s.kicker}>THE WORK WE DO</span><h2>{onAll ? "Recent projects" : "All projects"}</h2><p>{rows.length} {rows.length === 1 ? "project" : "projects"} shown</p></div>{onAll && <button className={s.textButton} onClick={onAll}>View all <ArrowRight size={15}/></button>}</div><div className={s.tableScroll}><table role="table"><thead><tr><th>PROJECT / CLIENT</th><th>SERVICE</th><th>STATUS</th><th>VALUE</th><th><span className={s.srOnly}>Open</span></th></tr></thead><tbody role="rowgroup">{rows.map((p,i) => <tr role="row" key={p.id}><td role="cell"><button className={s.projectLink} onClick={() => onOpen(p)}><span className={`${s.clientAvatar} ${s[`avatar${i%4}`]}`}>{initials(clients.find(c => c.id === p.clientId)?.organisation ?? p.name)}</span><span><strong>{p.name}</strong><small>{clients.find(c => c.id === p.clientId)?.organisation ?? "Unknown client"}</small></span></button></td><td role="cell" data-label="Service">{p.service}</td><td role="cell" data-label="Status"><span className={s.statusBadge}><i/> {p.status}</span></td><td role="cell" data-label="Value" className={s.amount}>{money(p.value)}</td><td role="cell"><button className={s.iconButton} onClick={() => onOpen(p)} aria-label={`Open ${p.name}`}><ArrowUpRight size={17}/></button></td></tr>)}</tbody></table>{!rows.length && <p className={s.empty}>No projects found. Add a project or change your filters.</p>}</div></section>; }

function ProjectValueChart({ projects, onSelect }: { projects: Project[]; onSelect: (status: ProjectStatus) => void }) {
  const reduced = useReducedMotion();
  const values = projectValueByStatus(projects);
  const max = Math.max(1, ...values.map(item => item.value));
  return <section className={`${s.panel} ${s.valuePanel}`} aria-labelledby="value-chart-title">
    <div className={s.panelHead}><div><span className={s.kicker}>WORKSPACE SNAPSHOT</span><h2 id="value-chart-title">Project value by stage</h2><p>Based on project values saved in this browser, not revenue or payments.</p></div></div>
    <div className={s.valueChart}>{values.map((item, index) => <button type="button" key={item.status} onClick={() => onSelect(item.status)} aria-label={`${item.status}: ${money(item.value)}, ${item.count} projects. Filter projects.`}>
      <span className={s.valueAmount}>{money(item.value)}</span><span className={s.valueTrack}><motion.span initial={reduced ? false : {scaleY:0}} animate={{scaleY:item.value / max}} transition={reduced ? {duration:0} : {duration:DURATION.line,delay:index*STAGGER.base,ease:EASE_EXPO}} className={s[`valueBar${index}`]}/></span><strong>{item.status}</strong><small>{item.count} {item.count === 1 ? "project" : "projects"}</small>
    </button>)}</div><p className={s.chartHint}>Select a stage to open its projects. Values are estimates, not collected income.</p>
  </section>;
}
