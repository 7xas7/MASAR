// Network model and simplified router CLI. No DOM code here.
// Topology: PC1,PC2 - SW1 - R1 g0/0 | R1 g0/1 === g0/1 R2 | R2 g0/0 - SW2 - PC3,PC4
const NetSim = (() => {
  const PCS = { PC1: "R1", PC2: "R1", PC3: "R2", PC4: "R2" };
  const router = (hostname) => ({ hostname, ifs: { "g0/0": { ip: "", mask: "", up: false }, "g0/1": { ip: "", mask: "", up: false } }, routes: [], pools: {}, excluded: [], saved: "" });
  const create = () => ({ routers: { R1: router("R1"), R2: router("R2") }, pcs: Object.fromEntries(Object.keys(PCS).map((n) => [n, { mode: "static", ip: "", mask: "", gw: "" }])) });

  const num = (ip) => /^(\d{1,3}\.){3}\d{1,3}$/.test(ip) && ip.split(".").every((p) => Number(p) <= 255) ? ip.split(".").reduce((t, p) => t * 256 + Number(p), 0) : null;
  const str = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join(".");
  const bits = (mask) => { const n = num(mask); if (n === null) return null; const b = n.toString(2).padStart(32, "0"); return /^1*0*$/.test(b) ? b.indexOf("0") === -1 ? 32 : b.indexOf("0") : null; };
  const netOf = (ip, mask) => Math.floor(num(ip) / 2 ** (32 - bits(mask))) * 2 ** (32 - bits(mask));
  const same = (a, b, mask) => num(a) !== null && num(b) !== null && bits(mask) !== null && netOf(a, mask) === netOf(b, mask);
  const usable = (ip, mask) => { const b = bits(mask); if (num(ip) === null || b === null || b < 8 || b > 30) return false; const offset = num(ip) - netOf(ip, mask); return offset > 0 && offset < 2 ** (32 - b) - 1; };

  // What each PC is really using (DHCP leases are worked out from the router settings)
  function hosts(state) {
    const taken = new Set(Object.values(state.pcs).filter((p) => p.mode === "static").map((p) => p.ip));
    Object.values(state.routers).forEach((r) => Object.values(r.ifs).forEach((i) => taken.add(i.ip)));
    return Object.fromEntries(Object.entries(state.pcs).map(([name, pc]) => {
      if (pc.mode === "static") return [name, pc];
      const r = state.routers[PCS[name]], lan = r.ifs["g0/0"];
      const pool = Object.values(r.pools).find((p) => lan.up && p.network && same(p.network, lan.ip, p.mask) && p.mask === lan.mask);
      const lease = { mode: "dhcp", ip: "", mask: "", gw: "" };
      if (!pool) return [name, lease];
      const size = 2 ** (32 - bits(pool.mask)), base = netOf(pool.network, pool.mask);
      for (let n = base + 1; n < base + Math.min(size - 1, 1000); n++) {
        const ip = str(n);
        if (taken.has(ip) || r.excluded.some(([a, b]) => n >= num(a) && n <= num(b))) continue;
        taken.add(ip);
        return [name, { mode: "dhcp", ip, mask: pool.mask, gw: pool.gateway || "" }];
      }
      return [name, lease];
    }));
  }

  const linkUp = (state) => state.routers.R1.ifs["g0/1"].up && state.routers.R2.ifs["g0/1"].up;
  const activeIfs = (state, name) => Object.entries(state.routers[name].ifs).filter(([port, i]) => i.up && i.ip && (port === "g0/0" || linkUp(state)));

  // Follow a packet from a device to an address. Returns { ok, at, why }
  function send(state, from, dst, ttl = 8) {
    const pcs = hosts(state);
    const fail = (why) => ({ ok: false, why });
    const pcOn = (lan) => Object.keys(PCS).find((n) => PCS[n] === lan && pcs[n].ip === dst);
    if (ttl === 0) return fail("The packet is looping between routers. Check the route next hops.");
    if (PCS[from]) {
      const pc = pcs[from], r = PCS[from], lan = state.routers[r].ifs["g0/0"];
      if (!usable(pc.ip, pc.mask)) return fail(`${from} has no valid IP address.`);
      if (pc.ip === dst) return { ok: true, at: from };
      if (same(pc.ip, dst, pc.mask)) {
        const other = pcOn(r) || (lan.up && lan.ip === dst && r);
        return other ? { ok: true, at: other } : fail(`Nothing on this LAN answers for ${dst}.`);
      }
      if (!pc.gw) return fail(`${from} has no default gateway.`);
      if (!lan.up || lan.ip !== pc.gw || !same(pc.ip, pc.gw, pc.mask)) return fail(`${from} cannot reach its default gateway ${pc.gw}.`);
      return send(state, r, dst, ttl - 1);
    }
    const r = state.routers[from], ifs = activeIfs(state, from);
    if (ifs.some(([, i]) => i.ip === dst)) return { ok: true, at: from };
    const peer = from === "R1" ? "R2" : "R1", peerIp = state.routers[peer].ifs["g0/1"].ip;
    const direct = ifs.find(([, i]) => same(i.ip, dst, i.mask));
    if (direct) {
      if (direct[0] === "g0/0") { const pc = pcOn(from); return pc ? { ok: true, at: pc } : fail(`${from} finds no host ${dst} on its LAN.`); }
      return peerIp === dst ? { ok: true, at: peer } : fail(`No device on the router link uses ${dst}.`);
    }
    const route = r.routes.filter((x) => same(x.net, dst, x.mask)).sort((a, b) => bits(b.mask) - bits(a.mask))[0];
    if (!route) return fail(`${from} has no route to ${dst}.`);
    const viaLink = ifs.find(([port]) => port === "g0/1");
    const goesToPeer = viaLink && (route.next === "g0/1" || (route.next === peerIp && same(viaLink[1].ip, peerIp, viaLink[1].mask)));
    return goesToPeer ? send(state, peer, dst, ttl - 1) : fail(`${from} cannot reach the next hop of its route (${route.next}). Check the link and the address.`);
  }

  // A ping succeeds only if the reply can come back
  function ping(state, from, dst) {
    if (num(dst) === null) return { ok: false, why: "Enter a valid IPv4 address." };
    let source;
    if (PCS[from]) source = hosts(state)[from].ip;
    else {
      const ifs = activeIfs(state, from);
      const lanSide = from === "R1" ? "192.168.20." : "192.168.10.";
      const exit = ifs.find(([, i]) => same(i.ip, dst, i.mask)) || ifs.find(([port]) => port === (dst.startsWith(lanSide) ? "g0/1" : "g0/0")) || ifs[0];
      if (!exit) return { ok: false, why: `${from} has no active interface.` };
      source = exit[1].ip;
    }
    const there = send(state, from, dst);
    if (!there.ok) return there;
    const back = send(state, there.at, source);
    return back.ok ? { ok: true } : { ok: false, why: `The request arrived, but the reply failed: ${back.why}` };
  }

  const runningConfig = (r) => [`hostname ${r.hostname}`,
    ...r.excluded.map(([a, b]) => `ip dhcp excluded-address ${a}${a === b ? "" : ` ${b}`}`),
    ...Object.entries(r.pools).flatMap(([n, p]) => [`ip dhcp pool ${n}`, p.network && ` network ${p.network} ${p.mask}`, p.gateway && ` default-router ${p.gateway}`]),
    ...Object.entries(r.ifs).flatMap(([n, i]) => [`interface ${n}`, i.ip ? ` ip address ${i.ip} ${i.mask}` : " no ip address", i.up ? " no shutdown" : " shutdown"]),
    ...r.routes.map((x) => `ip route ${x.net} ${x.mask} ${x.next}`)].filter(Boolean).join("\n");

  // ---------- CLI ----------
  const PROMPTS = { user: ">", priv: "#", config: "(config)#", if: "(config-if)#", dhcp: "(dhcp-config)#" };
  const port = (words) => words.join("").toLowerCase().match(/^g[a-z]*0\/([01])$/)?.[1];
  // "int g0/0" matches "interface *": each word may be shortened; * takes a value
  function match(words, pattern) {
    const parts = pattern.split(" "), args = [];
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === "+") return words.length > i ? [...args, ...words.slice(i)] : null;
      if (words[i] === undefined) return null;
      if (parts[i] === "*") args.push(words[i]);
      else if (!parts[i].startsWith(words[i].toLowerCase())) return null;
    }
    return words.length === parts.length ? args : null;
  }

  function commands(state, name, session) {
    const r = state.routers[name];
    const go = (mode) => () => { session.mode = mode; return ""; };
    const setIf = (words) => { const p = port(words); if (p === undefined) return "% Unknown interface. This router has g0/0 and g0/1."; session.mode = "if"; session.port = `g0/${p}`; return ""; };
    const show = {
      "show ip interface brief": () => "Interface   IP-Address        Status                 Protocol\n" + Object.entries(r.ifs).map(([n, i]) => {
        const protocol = i.up && (n === "g0/0" || linkUp(state)) ? "up" : "down";
        return `${n.padEnd(12)}${(i.ip || "unassigned").padEnd(18)}${(i.up ? "up" : "administratively down").padEnd(23)}${protocol}`;
      }).join("\n"),
      "show ip route": () => [...activeIfs(state, name).map(([n, i]) => `C  ${str(netOf(i.ip, i.mask))}/${bits(i.mask)} is directly connected, ${n}`), ...r.routes.map((x) => `S  ${x.net}/${bits(x.mask)} via ${x.next}`)].join("\n") || "No routes yet.",
      "show running-config": () => runningConfig(r),
      "ping *": ([ip]) => { const result = ping(state, name, ip); return result.ok ? "!!!!!\nSuccess rate is 100 percent (5/5)" : `.....\nSuccess rate is 0 percent (0/5)\nHint: ${result.why}`; }
    };
    const save = () => { r.saved = runningConfig(r); return "Building configuration...\n[OK] (saved in the simulation)"; };
    const common = { exit: go({ if: "config", dhcp: "config", config: "priv", priv: "user", user: "user" }[session.mode]) };
    const config = { ...common, end: go("priv"), "interface +": setIf };
    return {
      user: { ...common, enable: go("priv"), ...show, "show running-config": undefined },
      priv: { ...common, disable: go("user"), "configure terminal": () => { session.mode = "config"; return "Enter configuration commands, one per line."; }, ...show, "write memory": save, write: save, "copy running-config startup-config": save },
      config: {
        ...config,
        "hostname *": ([h]) => { r.hostname = h.slice(0, 20); return ""; },
        "ip route * * +": ([net, mask, ...next]) => {
          if (num(net) === null || bits(mask) === null) return "% Invalid network or mask.";
          if (netOf(net, mask) !== num(net)) return "% Inconsistent address and mask: use the network address.";
          const hop = port(next) !== undefined ? `g0/${port(next)}` : next.join("");
          if (hop !== "g0/1" && hop !== "g0/0" && num(hop) === null) return "% Invalid next hop.";
          if (!r.routes.some((x) => x.net === net && x.mask === mask && x.next === hop)) r.routes.push({ net, mask, next: hop });
          return "";
        },
        "no ip route * * +": ([net, mask]) => { r.routes = r.routes.filter((x) => !(x.net === net && x.mask === mask)); return ""; },
        "ip dhcp excluded-address +": ([a, b = a]) => { if (num(a) === null || num(b) === null || num(b) < num(a)) return "% Invalid address range."; r.excluded.push([a, b]); return ""; },
        "no ip dhcp excluded-address +": ([a]) => { r.excluded = r.excluded.filter(([x]) => x !== a); return ""; },
        "ip dhcp pool *": ([n]) => { r.pools[n] = r.pools[n] || { network: "", mask: "", gateway: "" }; session.mode = "dhcp"; session.pool = n; return ""; },
        "no ip dhcp pool *": ([n]) => { delete r.pools[n]; return ""; }
      },
      if: {
        ...config,
        "ip address * *": ([ip, mask]) => {
          if (!usable(ip, mask)) return "% Invalid address or mask (network and broadcast addresses cannot be used).";
          const clash = Object.entries(r.ifs).find(([n, i]) => n !== session.port && i.ip && (same(i.ip, ip, mask) || same(i.ip, ip, i.mask)));
          if (clash) return `% ${ip} overlaps with ${clash[0]}.`;
          Object.assign(r.ifs[session.port], { ip, mask }); return "";
        },
        "no ip address": () => { Object.assign(r.ifs[session.port], { ip: "", mask: "" }); return ""; },
        shutdown: () => { r.ifs[session.port].up = false; return `${session.port} changed state to administratively down`; },
        "no shutdown": () => { r.ifs[session.port].up = true; return `${session.port} changed state to up`; }
      },
      dhcp: {
        ...common, end: go("priv"),
        "network * *": ([network, mask]) => { if (bits(mask) === null || num(network) === null || netOf(network, mask) !== num(network)) return "% Use a network address and a valid mask."; Object.assign(r.pools[session.pool], { network, mask }); return ""; },
        "default-router *": ([ip]) => { if (num(ip) === null) return "% Invalid address."; r.pools[session.pool].gateway = ip; return ""; },
        "dns-server *": () => ""
      }
    }[session.mode];
  }

  function run(state, name, session, line) {
    let words = line.trim().split(/\s+/);
    if (!words[0]) return "";
    let table = commands(state, name, session);
    if (words[0] === "?" || words[0] === "help") return "Commands here:\n" + Object.keys(table).filter((k) => table[k]).map((k) => `  ${k.replace(/[*+]/g, "<value>")}`).join("\n");
    if (words[0].toLowerCase() === "do" && !["user", "priv"].includes(session.mode)) { words = words.slice(1); table = commands(state, name, { mode: "priv" }); }
    for (const [pattern, action] of Object.entries(table)) {
      const args = action && match(words, pattern);
      if (args) return action(args);
    }
    return "% Invalid or incomplete command. Type ? for the list.";
  }
  const prompt = (state, name, session) => state.routers[name].hostname + PROMPTS[session.mode];

  // ---------- Assessment: judged by how the network behaves ----------
  function assess(state) {
    const { R1, R2 } = state.routers, pcs = hosts(state);
    const lanA = R1.ifs["g0/0"], lanB = R2.ifs["g0/0"], a = R1.ifs["g0/1"], b = R2.ifs["g0/1"];
    const inNet = (i, net, mask) => i.up && i.mask === mask && usable(i.ip, mask) && same(i.ip, net, mask);
    const interfaces = [inNet(lanA, "192.168.10.0", "255.255.255.0"), inNet(lanB, "192.168.20.0", "255.255.255.0"), inNet(a, "10.0.0.0", "255.255.255.252"), inNet(b, "10.0.0.0", "255.255.255.252") && a.ip !== b.ip];
    const good = (n, net, gw, mode) => { const p = pcs[n]; return p.mode === mode && p.mask === "255.255.255.0" && same(p.ip, net, p.mask) && !!gw && p.gw === gw && p.ip !== gw && Object.values(pcs).filter((o) => o.ip === p.ip).length === 1; };
    const statics = ["PC1", "PC2"].filter((n) => good(n, "192.168.10.0", lanA.ip, "static"));
    const leases = ["PC3", "PC4"].filter((n) => good(n, "192.168.20.0", lanB.ip, "dhcp"));
    const excluded = !!lanB.ip && R2.excluded.some(([x, y]) => num(lanB.ip) >= num(x) && num(lanB.ip) <= num(y));
    const routes = [R1.routes.length && lanB.ip && ping(state, "R1", lanB.ip).ok, R2.routes.length && lanA.ip && ping(state, "R2", lanA.ip).ok];
    const tests = [["PC1", "PC3"], ["PC2", "PC4"], ["PC3", "PC1"]].filter(([x, y]) => pcs[y].ip && ping(state, x, pcs[y].ip).ok);
    const saved = [R1, R2].every((r) => r.saved && r.saved === runningConfig(r));
    return { interfaces, statics, leases, excluded, routes, tests, saved };
  }

  // The first thing that is wrong, with a hint but not the answer
  function diagnose(state) {
    const x = assess(state);
    const names = ["R1 LAN interface", "R2 LAN interface", "R1 side of the router link", "R2 side of the router link"];
    const bad = x.interfaces.indexOf(false);
    if (bad > -1) return `Check the ${names[bad]}: its address, mask and whether it is shut down. Try "show ip interface brief".`;
    if (x.statics.length < 2) return "PC1 or PC2 is not set correctly. Compare address, mask and gateway with the plan. Each address must be unique.";
    if (x.leases.length < 2) return "PC3 and PC4 need DHCP mode and a lease with the right gateway. Check the pool's network and default-router on R2.";
    if (!x.excluded) return "DHCP works, but the router's own address is not excluded from the pool.";
    const route = x.routes.findIndex((ok) => !ok);
    if (route > -1) return `R${route + 1} cannot reach the other LAN. Look at "show ip route" on both routers: replies need a way back.`;
    if (x.tests.length < 3) return "Some PCs still cannot talk. Ping between them and read the message.";
    return x.saved ? "Everything works and is saved." : "The network works. Save the configuration on both routers.";
  }

  return { PCS, create, hosts, linkUp, ping, run, prompt, assess, diagnose, runningConfig };
})();
