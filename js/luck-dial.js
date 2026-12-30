// จานหล่อแกกระตุ้นโชค (ใช้ในหน้าบ้านของฉัน) · สูตรจาก js/luck-core.js
// luckDialMount(el, ch, mc, yz, kua): วาดปุ่มเรื่อง + จาน 24 ภูเขา/8 วัง + มุมมอง 3 แบบ + สรุปเมื่อแตะวัง

const LD = { el: null, ch: null, mc: 0, yz: 0, kua: 0, topic: 'money', view: 'front', head: null, shown: null, A: null };
const LD_DIR = ['เหนือ', 'อีสาน', 'ตะวันออก', 'อาคเนย์', 'ใต้', 'หรดี', 'ตะวันตก', 'พายัพ'];
const LD_TRI = ['坎', '艮', '震', '巽', '離', '坤', '兌', '乾'];
const ldNorm = (d) => ((d % 360) + 360) % 360;
function luckTopicGet() { let t = 'money'; try { t = localStorage.getItem('luopan_luck_topic') || 'money'; } catch (e) {} return LUCK_TOPICS[t] ? t : 'money'; }
function luckTopicSet(t) { try { localStorage.setItem('luopan_luck_topic', t); } catch (e) {} }

function luckDialSvg(A, ch, topic) {
    const P = (r, d) => { const a = d * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; };
    const wedge = (r0, r1, b0, b1, fill, stroke, extra) => { const [x0, y0] = P(r1, b0), [x1, y1] = P(r1, b1), [x2, y2] = P(r0, b1), [x3, y3] = P(r0, b0), L = (b1 - b0) > 180 ? 1 : 0; return `<path d="M${x0},${y0} A${r1},${r1} 0 ${L} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${L} 0 ${x3},${y3}Z" fill="${fill}" stroke="${stroke || '#334155'}" stroke-width="1" ${extra || ''}/>`; };
    const txt = (r, d, s, size, fill, w, cls) => { const [x, y] = P(r, d); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" fill="${fill}" font-weight="${w || 600}" text-anchor="middle" dominant-baseline="central" transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})" class="${cls || ''}" pointer-events="none">${s}</text>`; };
    const topP = A.top.map(r => r.p), robP = A.rob ? A.rob.pals : [];
    let h = '<circle r="198" fill="#0b1220" stroke="#a16207" stroke-width="3"/>';
    for (let i = 0; i < 24; i++) {
        const c = i * 15 - 15;
        h += wedge(150, 196, c - 7.5, c + 7.5, i === ch.f.m ? 'rgba(239,68,68,0.3)' : 'transparent', '#475569');
        h += txt(178, c, HOUSE_M24[i], 16, '#f8fafc', 700, 'cn');
        h += txt(160, c, HOUSE_M24_TH[i], 9, '#94a3b8', 500);
    }
    A.rows.forEach(r => {
        const c = r.p * 45, rank = topP.indexOf(r.p);
        const fill = rank >= 0 ? `rgba(234,179,8,${[0.75, 0.55, 0.4][rank]})` : r.warn.length ? 'rgba(190,18,60,0.45)' : 'rgba(51,65,85,0.35)';
        if (robP.includes(r.p)) h += wedge(145, 150, c - 22.5, c + 22.5, '#22d3ee', 'none');
        h += wedge(62, 145, c - 22.5, c + 22.5, fill, '#475569', `data-ldp="${r.p}" style="cursor:pointer"`);
        h += txt(128, c, LD_DIR[r.p] + ' ' + LD_TRI[r.p], 13, '#ffffff', 700);
        h += txt(100, c, rank >= 0 ? ['🥇', '🥈', '🥉'][rank] : r.warn.length ? '⛔' : '·', rank >= 0 || r.warn.length ? 20 : 14, '#e2e8f0', 400);
        if (rank >= 0) h += txt(78, c, 'กระตุ้น', 9.5, '#fde68a', 700);
    });
    h += '<circle r="60" fill="#0f172a" stroke="#475569"/>';
    const [fx, fy] = P(203, ldNorm(house.facing)); h += `<circle cx="${fx}" cy="${fy}" r="5" fill="#ef4444"/>`;
    const T = LUCK_TOPICS[topic];
    return `<svg viewBox="-205 -205 410 410" width="100%" height="100%" role="img" aria-label="จานหล่อแกกระตุ้นโชค"><g id="ldRot">${h}</g>
        <text y="-8" font-size="12" fill="#facc15" font-weight="700" text-anchor="middle" id="ldMid">▲ หน้าบ้าน</text><text y="10" font-size="11" fill="#e2e8f0" text-anchor="middle">${T.icon} ${T.l.split(' ')[0]}</text></svg>`;
}

function ldApplyRot(deg) { const g = document.getElementById('ldRot'); if (g) g.setAttribute('transform', `rotate(${(-deg).toFixed(2)})`); }
function ldSetView(v) {
    LD.view = v;
    LD.el.querySelectorAll('[data-ldv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ldv === v)));
    document.getElementById('ldNeedle').hidden = v !== 'live';
    document.getElementById('ldMid').textContent = v === 'front' ? '▲ หน้าบ้าน' : v === 'north' ? '▲ เหนือ' : '▲ ทิศที่หัวเครื่องชี้';
    const msg = document.getElementById('ldMsg');
    if (v !== 'live') { headingStop(); msg.textContent = ''; ldApplyRot(v === 'front' ? house.facing : 0); return; }
    msg.textContent = 'ถือเครื่องแนวราบ ยืนกลางบ้าน หันหัวเครื่องไปทางไหน จานจะบอกว่าทิศนั้นควรกระตุ้นไหม';
    headingStart((d) => { LD.head = d; }, (m) => { msg.textContent = m; });
    const loop = () => {
        if (LD.view !== 'live') return;
        if (LD.head !== null) { LD.shown = LD.shown === null ? LD.head : ldNorm(LD.shown + ((((LD.head - LD.shown + 540) % 360) - 180) * 0.18)); ldApplyRot(LD.shown); }
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}

function ldDetail(p) {
    const r = LD.A.rows[p], rank = LD.A.top.findIndex(x => x.p === p), box = document.getElementById('ldDetail');
    const name = `<b class="text-white text-[14px]">ทิศ${LD_DIR[p]}</b> <span class="cn text-slate-400">${LD_TRI[p]}</span>`;
    if (rank >= 0) {
        const it = luckItems(LD.topic, r);
        box.innerHTML = `${['🥇', '🥈', '🥉'][rank]} ${name} <span class="text-amber-300 text-[12px]">จุดกระตุ้น</span>
            <ul class="mt-1 text-[12.5px] space-y-0.5">${r.why.map(w => `<li>✓ ${w}</li>`).join('')}</ul>
            <div class="mt-2 text-[12px] text-slate-400">ใช้: ${it.p}</div><div class="flex flex-wrap gap-1.5 mt-1">${it.items.map(x => remedyChip(x, 24)).join('')}</div>
            <a href="luck.html" class="inline-block mt-2 text-[12px] text-sky-300 underline">ดูวันดีเริ่มวาง →</a>`;
    } else if (r.warn.length) box.innerHTML = `⛔ ${name}<div class="mt-1 text-[12.5px] text-rose-300">${r.warn.join(' · ')}</div><div class="text-[12px] text-slate-400 mt-1">ช่วงนี้ไม่ควรเริ่มวางหรือติดตั้งของใหม่ทิศนี้</div>`;
    else box.innerHTML = `${name}<div class="mt-1 text-[12.5px] text-slate-400">ช่วงนี้ไม่ใช่จุดเด่นเรื่อง${LUCK_TOPICS[LD.topic].l}${r.why.length ? ' · ' + r.why.join(' · ') : ''}</div>`;
}

function ldRender() {
    LD.A = luckAnalyze(LD.topic, LD.ch, LD.mc, LD.yz, LD.kua);
    const A = LD.A;
    headingStop();
    LD.el.innerHTML = `
        <div class="grid grid-cols-4 gap-1.5 mt-3" role="group" aria-label="เรื่องที่อยากกระตุ้น">${Object.keys(LUCK_TOPICS).map(k => `<button type="button" data-ldt="${k}" aria-pressed="${String(k === LD.topic)}" class="rounded-xl py-2 text-[11.5px] leading-tight border" style="${k === LD.topic ? 'background:#422006;border-color:#eab308;color:#fde68a;font-weight:600' : 'background:#0b1220;border-color:#1e293b;color:#cbd5e1'}"><span class="block text-xl">${LUCK_TOPICS[k].icon}</span>${LUCK_TOPICS[k].l}</button>`).join('')}</div>
        <div class="flex flex-wrap gap-1.5 justify-center mt-3 text-[12px]" role="group" aria-label="มุมมองจาน">${[['front', 'หน้าบ้านอยู่บน'], ['north', 'เหนืออยู่บน'], ['live', '🧭 หมุนตามเข็มทิศ']].map(([v, l]) => `<button type="button" data-ldv="${v}" aria-pressed="false" class="rounded-full px-3 py-1.5 border border-slate-700 bg-slate-800 text-slate-200">${l}</button>`).join('')}</div>
        <div style="position:relative;width:min(88vw,400px);aspect-ratio:1;margin:8px auto 0">${luckDialSvg(A, LD.ch, LD.topic)}
            <div id="ldNeedle" hidden style="position:absolute;left:50%;top:-4px;transform:translateX(-50%);width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-top:20px solid #ef4444"></div></div>
        <div class="flex flex-wrap justify-center gap-3 text-[11px] text-slate-400 mt-1"><span style="color:#fde047">■ จุดกระตุ้น</span><span style="color:#fb7185">■ ⛔ ห้ามเริ่มติดตั้ง</span>${A.rob ? '<span style="color:#22d3ee">■ ผัง 7 ดาวขโมยโชค</span>' : ''}</div>
        <p id="ldMsg" class="text-center text-[12px] text-amber-300 min-h-[1em]"></p>
        <div id="ldDetail" class="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-[13px] text-slate-300" aria-live="polite"></div>
        ${A.rob ? `<p class="text-[12px] text-cyan-300 mt-2">🌟 บ้านนี้เข้าผัง 7 ดาวขโมยโชค${' '}(${A.rob.pals.map(p => LD_DIR[p]).join(' · ')}) ดูวิธีจัดในหน้ากระตุ้นโชค</p>` : ''}
        <a href="luck.html" class="block text-center mt-3 text-[13px] font-semibold rounded-xl py-2.5" style="background:#a16207;color:#fff">✨ เปิดหน้ากระตุ้นโชคเต็ม →</a>`;
    LD.el.querySelectorAll('[data-ldt]').forEach(b => b.addEventListener('click', () => { LD.topic = b.dataset.ldt; luckTopicSet(LD.topic); ldRender(); if (LD.onTopic) LD.onTopic(LD.A); }));
    LD.el.querySelectorAll('[data-ldv]').forEach(b => b.addEventListener('click', () => ldSetView(b.dataset.ldv)));
    LD.el.querySelectorAll('[data-ldp]').forEach(w => w.addEventListener('click', () => ldDetail(+w.dataset.ldp)));
    ldSetView(LD.view);
    ldDetail(A.top[0] ? A.top[0].p : LD.ch.f.palace);
}

function luckDialMount(el, ch, mc, yz, kua, onTopic) {
    Object.assign(LD, { el, ch, mc, yz, kua, onTopic, topic: luckTopicGet(), view: 'front', head: null, shown: null });
    ldRender();
}
