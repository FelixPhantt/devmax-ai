const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const { gray, accent, t, second, hero, quiet, round, root } = system({ ground: { light: "#2A2A2D", dark: "#1C1C1E" }, well: { light: "#3A3A3D", dark: "#2C2C2E" }, ink: "#FFFFFF", gray: "#FFFFFFA6", accent: "#30D158", muted: "#FFFFFF8C" });
// The icons of the Devmax admin panel (Frosted UI, MIT): payments, ratings, emails. x and y from 0 to 1.
const FUI = {"p":[["M",1,0.688],["C",1,0.791,0.916,0.875,0.812,0.875],["L",0.188,0.875],["C",0.084,0.875,0,0.791,0,0.688],["L",0,0.4],["L",1,0.4],["L",1,0.688],["Z"],["M",0.206,0.6],["C",0.185,0.6,0.168,0.617,0.168,0.638],["C",0.168,0.658,0.185,0.675,0.206,0.675],["L",0.402,0.675],["C",0.423,0.675,0.439,0.658,0.439,0.638],["C",0.439,0.617,0.423,0.6,0.402,0.6],["L",0.206,0.6],["Z"],["M",0.813,0.125],["C",0.916,0.125,1,0.209,1,0.313],["L",1,0.325],["L",0,0.325],["L",0,0.313],["C",0,0.209,0.084,0.125,0.188,0.125],["L",0.812,0.125],["Z"]],"r":[["M",0.413,0.069],["C",0.438,0.015,0.509,0.014,0.537,0.064],["L",0.539,0.069],["L",0.646,0.3],["L",0.892,0.333],["C",0.949,0.341,0.974,0.416,0.93,0.459],["L",0.751,0.635],["L",0.796,0.886],["C",0.807,0.948,0.745,0.992,0.694,0.964],["L",0.476,0.842],["L",0.258,0.964],["C",0.208,0.992,0.145,0.948,0.156,0.886],["L",0.201,0.635],["L",0.022,0.459],["C",-0.021,0.416,0.003,0.341,0.061,0.333],["L",0.307,0.3],["L",0.413,0.069],["Z"]],"m":[["M",0.95,0.663],["C",0.95,0.794,0.844,0.9,0.712,0.9],["L",0.288,0.9],["C",0.156,0.9,0.05,0.794,0.05,0.663],["L",0.05,0.39],["L",0.454,0.548],["C",0.483,0.56,0.517,0.56,0.546,0.548],["L",0.95,0.39],["L",0.95,0.663],["Z"],["M",0.712,0.1],["C",0.835,0.1,0.935,0.192,0.948,0.311],["L",0.519,0.479],["C",0.507,0.483,0.493,0.483,0.481,0.479],["L",0.052,0.311],["C",0.065,0.192,0.166,0.1,0.288,0.1],["L",0.712,0.1],["Z"]]};
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const ADMIN = "https://www.devmax.dev/admin?tab=", tabOf = k => (k === "p" ? "payments" : k === "r" ? "ratings" : "emails");   // each row opens its page of the admin panel
const EVERY = 30, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const num = v => (typeof v === "number" && isFinite(v) ? v : 0), str = v => (typeof v === "string" ? v : "");
const group = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",");
const money = v => (v >= 10000 ? "$" + (v / 1000).toFixed(1) + "K" : v >= 100 ? "$" + group(v) : "$" + v.toFixed(2));   // 4 digits at most
const ms = v => { const x = Date.parse(str(v)); return isNaN(x) ? 0 : x; };
const read = async (ctx, tool, input) => { const s = ctx.state; if (s.byTap && !ctx.isTap) return null; if (s.tapUntil > ctx.now) input = s.tapInput; try { const r = await connector.call(tool, input); s.tapUntil = 0; return s.byTap && !r.text && !r.data ? null : r; } catch (e) { if (e.confirm) { s.tapUntil = ctx.now + 20000; s.tapInput = input; } else if (!e.message.endsWith("only in an action, after a tap")) throw e; s.byTap = true; return null; } };
const list = v => (Array.isArray(v) ? v.filter(x => x && typeof x === "object") : []);

widget = {
  layout: 2,
  initialState: { at: 0, stats: null, feed: [], byTap: false, tapUntil: 0, tapInput: null },
  refreshMinutes: EVERY,
  async load(ctx) {
    const r = await read(ctx, "devmax_admin", { limit: 6 });
    if (!r) return;
    const d = r.data, st = d && d.stats;
    if (!st || typeof st !== "object") throw new Error("devmax_admin gave another shape");
    ctx.state.stats = { rev: num(st.revenueUsd24h), buys: num(st.purchases24h), signups: num(st.signups24h), active: num(st.activeUsers24h), prompts: num(st.prompts24h), mail: num(st.unreadEmails), cases: num(st.openCases), appeals: num(st.pendingAppeals), unseen: num(st.unseenRatings), users: num(st.totalUsers), revAll: num(st.revenueUsdAllTime), costAll: num(st.costUsdAllTime) };
    const feed = [
      ...list(d.purchases).map(p => ({ k: "p", who: str(p.user), meta: "", val: "$" + (num(p.amountCents) / 100).toFixed(2), at: ms(p.at) })),
      ...list(d.ratings).map(x => ({ k: "r", who: str(x.user), meta: str(x.reason) || str(x.mode), val: num(x.score) + "/10", at: ms(x.at) })),
      ...list(d.emails).map(m => ({ k: "m", who: str(m.from).replace(/\s*<.*$/, "").replace(/@.*$/, ""), meta: str(m.subject), val: "", at: ms(m.at) })),
    ];
    ctx.state.feed = feed.sort((a, b) => b.at - a.at).slice(0, 18).map((x, i) => ({ ...x, id: x.k + i, who: x.who.slice(0, 60), meta: x.meta.slice(0, 90) }));
    ctx.state.at = ctx.now;
  },
  timeline(ctx) { const u = ctx.state.tapUntil; return u > ctx.now ? [{ at: u, state: {} }] : []; },
  actions: {
    async refresh(ctx) { ctx.isTap = true; return widget.load(ctx); },
  },
  render(ctx) {
    const s = ctx.state, f = ctx.family, small = f === "small", tall = f === "large" || f === "extraLarge", st = s.stats;
    const armed = s.tapUntil > ctx.now, wordy = armed || (s.byTap && !s.at);
    const btn = armed ? quiet("Tap again", "refresh", null, { font: 13 }) : s.byTap && !s.at ? quiet("Load", "refresh", null, { font: 13 }) : round("arrow-clockwise", "Refresh", "refresh", null, { frameAlign: "topTrailing" });
    const mid = round("arrow-clockwise", "Refresh", "refresh", null, { frameAlign: "trailing" });
    const top = title => HStack({ height: 32, spacing: 0, ...LEFT }, wordy && !tall ? null : title, Spacer({ minLength: 0 }), btn);
    if (!st) {
      const [note, big, icon] = ctx.loadError ? ["Not loaded", "No data now", "cloud-slash"] : s.byTap ? ["Devmax admin", "Ready", "chart-bar"] : ["One moment", "Opening", "chart-bar"];
      return VStack({ ...root, align: "leading", spacing: 0 }, top(Icon(icon, { font: 28, style: "duotone", color: accent, fill: "#FFFFFF" })), Spacer({ minLength: 0 }), hero(note, big, small ? 17 : 28));
    }
    const showAge = s.byTap || ctx.now - s.at > 2 * EVERY * 60000;
    const age = Text({ date: s.at, style: "relative" }, { font: 13, color: gray, lineLimit: 1, height: 16, ...LEFT });
    const line = words => second(words, 13, { height: 16, ...LEFT });
    const today = formatOf(ctx.locale, { dateStyle: "short", timeZone: ctx.timeZone });
    const when = at => (!at ? "" : today.format(at) === today.format(ctx.now) ? formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", timeZone: ctx.timeZone }).format(at) : formatOf(ctx.locale, { weekday: "short", timeZone: ctx.timeZone }).format(at));
    const metaOf = x => (x.k === "p" ? x.val + " · " + when(x.at) : x.k === "r" ? x.val + " · " + x.meta : x.meta || when(x.at));
    const kindOf = x => (x.k === "p" ? "Purchase " + x.val : x.k === "r" ? "Rating " + x.val : "Email");
    const mark = x => Path({ d: FUI[x.k] || FUI.m, fill: accent, width: 18, height: 17, margin: { horizontal: 1 }, label: x.k === "p" ? "Purchase" : x.k === "r" ? "Rating" : "Email" });
    const kind = x => (x.k === "p" ? "Purchase · " + x.val : x.k === "r" ? "Rating " + x.val + (x.meta ? " · " + x.meta : "") : x.meta || "Email");
    const rows = rh => s.feed.map(x => HStack({ spacing: 0, height: rh, ...LEFT }, Link(ADMIN + tabOf(x.k), small
      ? VStack({ align: "leading", spacing: 4, height: rh, ...LEFT }, t(x.who, 13, "semibold", { privacy: true, lineLimit: 2, textAlign: "leading", ...LEFT }), second(kindOf(x), 13, { privacy: true, ...LEFT }))
      : tall ? HStack({ spacing: 10, height: rh, ...LEFT }, mark(x), VStack({ align: "leading", spacing: 4, ...LEFT }, HStack({ spacing: 8, ...LEFT }, t(x.who, 13, "semibold", { privacy: true, ...LEFT }), second(when(x.at), 13, { fixedSize: true })), second(kind(x), 13, { privacy: true, ...LEFT })))
      : HStack({ spacing: 8, height: rh, ...LEFT }, mark(x), VStack({ align: "leading", spacing: 4, ...LEFT }, t(x.who, 13, "semibold", { privacy: true, ...LEFT }), second(metaOf(x), 13, { privacy: true, ...LEFT }))))));
    const none = VStack({ align: "leading", spacing: 4, ...FULL, frameAlign: "leading" }, Icon("check", { font: 17, color: gray }), line("Nothing new"));
    const feed = (rh, head) => (s.feed.length ? List({ id: "feed", spacing: 0 }, head, rows(rh)) : none);
    const plain = (font, o = {}) => t(money(st.rev), font, "bold", { privacy: true, accentable: true, contentTransition: "numericText", ...o }), big = (font, o) => Link(ADMIN + "payments", plain(font, o));
    const aged = font => Text({ date: s.at, style: "relative" }, { font, color: gray, lineLimit: 1, ...LEFT });
    if (small) return VStack({ ...root, align: "leading", spacing: 4 },
      HStack({ height: 34, spacing: 0, ...LEFT }, wordy ? null : plain(28, { minScale: 0.6, ...LEFT }), Spacer({ minLength: 0 }), btn),
      feed(60, Header({ height: 24 }, showAge ? aged(13) : second("Revenue", 13, LEFT))));
    if (!tall) return HStack({ ...root, align: "top", spacing: 12 },
      s.feed.length ? feed(45, Header({ height: 32 }, t("Newest", 15, "semibold", LEFT))) : none,
      VStack({ align: "leading", spacing: 4, width: 110 }, HStack({ height: 32, spacing: 0, ...LEFT }, wordy ? null : second("Revenue", 15), Spacer({ minLength: 0 }), wordy ? btn : mid), big(28, { minScale: 0.6, height: 34, ...LEFT }), showAge ? aged(15) : second(count(st.buys, "sale"), 15, LEFT)));
    const cell = (n, label) => t(group(n) + " " + label, 15, "semibold", { contentTransition: "numericText", ...LEFT });
    const grid = (a, b, c, d, margin) => VStack({ align: "leading", spacing: 6, height: 42, margin, ...LEFT }, HStack({ spacing: 8, ...LEFT }, a, b), HStack({ spacing: 8, ...LEFT }, c, d));
    const xl = f === "extraLarge", room = ctx.height - 40 - (xl ? 193 : 100) - 24, n = Math.max(1, Math.floor(room / 48)), rh = Math.floor(room / n);
    return VStack({ ...root, align: "leading", spacing: 0 },
      HStack({ align: "top", spacing: 0, height: xl ? 61 : 54, ...LEFT },
        VStack({ align: "leading", spacing: 2, ...LEFT }, HStack({ spacing: 4, height: 18, ...LEFT }, second("Revenue 24 h", 15), showAge ? Text({ date: s.at, style: "relative" }, { font: 15, color: gray, lineLimit: 1, fixedSize: true }) : null), big(xl ? 34 : 28, LEFT)), btn),
      grid(cell(st.buys, "sales"), cell(st.signups, "signups"), cell(st.prompts, "prompts"), cell(st.mail, "unread emails"), xl ? { vertical: 8 } : { top: 4 }),
      xl ? grid(cell(st.active, "active users"), cell(st.users, "users in all"), cell(st.cases, "open cases"), cell(st.appeals, "appeals"), { bottom: 8 }) : null,
      xl ? second("All time: " + money(st.revAll) + " in, " + money(st.costAll) + " cost", 13, { privacy: true, height: 16, margin: { bottom: 8 }, ...LEFT }) : null,
      feed(rh, null));
  },
};
