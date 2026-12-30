// หน้ากระตุ้นโชค (luck.html) · สูตรใน js/luck-core.js

const $ = (id) => document.getElementById(id);
const cn = (s) => s ? ` <span class="cn text-slate-400" style="font-size:.85em">${s}</span>` : '';
const DIR = ['เหนือ', 'ตะวันออกเฉียงเหนือ', 'ตะวันออก', 'ตะวันออกเฉียงใต้', 'ใต้', 'ตะวันตกเฉียงใต้', 'ตะวันตก', 'ตะวันตกเฉียงเหนือ'];
const DIR_S = ['เหนือ', 'อีสาน', 'ตะวันออก', 'อาคเนย์', 'ใต้', 'หรดี', 'ตะวันตก', 'พายัพ'];
const TRI = ['坎', '艮', '震', '巽', '離', '坤', '兌', '乾'];
const TH_MONTH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const TH_DAY = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสฯ', 'ศุกร์', 'เสาร์'];
const RING = [1, 2, 5, 8, 7, 6, 3, 0];   // ช่องตาราง 3×3 ตามเข็มนาฬิกา เริ่มจากด้านบน (หน้าบ้าน)
let TOPIC = 'money';
try { TOPIC = localStorage.getItem('luopan_luck_topic') || 'money'; } catch (e) {}
if (!LUCK_TOPICS[TOPIC]) TOPIC = 'money';
if (APP_MODE === 'pro') document.querySelector('a[data-back]').href = 'index.html';

let CH = null, MC = 0, YZ = 0, KUA = 0;
if (house) {
    const px = getExactPillars(new Date()), y = px.solarYear;
    CH = houseChart(house.facing, housePeriod(), wrap9((2000 - y) % 9), houseCurrentPeriod(y));
    MC = houseMonthStar(px.year, px.month); YZ = ((y - 4) % 12 + 12) % 12; KUA = simpleOwnerKua();
}

function renderTopics() {
    $('topics').innerHTML = Object.keys(LUCK_TOPICS).map(k => {
        const t = LUCK_TOPICS[k];
        return `<button type="button" class="topic" data-t="${k}" aria-pressed="${String(k === TOPIC)}"><span>${t.icon}</span><span class="text-center leading-tight">${t.l}</span></button>`;
    }).join('');
}
$('topics').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    TOPIC = b.dataset.t; try { localStorage.setItem('luopan_luck_topic', TOPIC); } catch (er) {}
    renderTopics(); render();
});

// จานหล่อแก: วงนอก 24 ภูเขา · วงใน 8 วังระบายสีตามเรื่องที่เลือก
function dialSvg(A) {
    const P = (r, d) => { const a = d * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; };
    const wedge = (r0, r1, b0, b1, fill, stroke, extra) => { const [x0, y0] = P(r1, b0), [x1, y1] = P(r1, b1), [x2, y2] = P(r0, b1), [x3, y3] = P(r0, b0), L = (b1 - b0) > 180 ? 1 : 0; return `<path d="M${x0},${y0} A${r1},${r1} 0 ${L} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${L} 0 ${x3},${y3}Z" fill="${fill}" stroke="${stroke || '#334155'}" stroke-width="1" ${extra || ''}/>`; };
    const txt = (r, d, s, size, fill, w, cls) => { const [x, y] = P(r, d); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" fill="${fill}" font-weight="${w || 600}" text-anchor="middle" dominant-baseline="central" transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})" class="${cls || ''}" pointer-events="none">${s}</text>`; };
    const topP = A.top.map(r => r.p), robP = A.rob ? A.rob.pals : [];
    let h = '<circle r="198" fill="#0b1220" stroke="#a16207" stroke-width="3"/>';
    for (let i = 0; i < 24; i++) {
        const c = i * 15 - 15;
        h += wedge(150, 196, c - 7.5, c + 7.5, i === CH.f.m ? 'rgba(239,68,68,0.3)' : 'transparent', '#475569');
        h += txt(178, c, HOUSE_M24[i], 16, '#f8fafc', 700, 'cn');
        h += txt(160, c, HOUSE_M24_TH[i], 9, '#94a3b8', 500);
    }
    A.rows.forEach(r => {
        const c = r.p * 45, rank = topP.indexOf(r.p);
        const fill = rank >= 0 ? `rgba(234,179,8,${[0.75, 0.55, 0.4][rank]})` : r.warn.length ? 'rgba(190,18,60,0.45)' : 'rgba(51,65,85,0.35)';
        if (robP.includes(r.p)) h += wedge(145, 150, c - 22.5, c + 22.5, '#22d3ee', 'none');
        h += wedge(62, 145, c - 22.5, c + 22.5, fill, '#475569', `data-p="${r.p}"`);
        h += txt(128, c, DIR_S[r.p] + ' ' + TRI[r.p], 13, '#ffffff', 700);
        h += txt(100, c, rank >= 0 ? ['🥇', '🥈', '🥉'][rank] : r.warn.length ? '⛔' : '·', rank >= 0 || r.warn.length ? 20 : 14, '#e2e8f0', 400);
        if (rank >= 0) h += txt(78, c, 'กระตุ้น', 9.5, '#fde68a', 700);
    });
    h += '<circle r="60" fill="#0f172a" stroke="#475569"/>';
    const [fx, fy] = P(203, ((house.facing % 360) + 360) % 360); h += `<circle cx="${fx}" cy="${fy}" r="5" fill="#ef4444"/>`;
    return `<svg viewBox="-205 -205 410 410" width="100%" height="100%" role="img" aria-label="จานหล่อแกกระตุ้นโชค"><g id="rot">${h}</g>
        <text y="-8" font-size="12" fill="#facc15" font-weight="700" text-anchor="middle" id="midT">▲ หน้าบ้าน</text><text y="10" font-size="11" fill="#e2e8f0" text-anchor="middle">${LUCK_TOPICS[TOPIC].icon} ${LUCK_TOPICS[TOPIC].l.split(' ')[0]}</text></svg>`;
}
let VIEW = 'front', HEAD = null, SHOWN = null;
const norm = (d) => ((d % 360) + 360) % 360;
function applyRot(deg) { const g = document.getElementById('rot'); if (g) g.setAttribute('transform', `rotate(${(-deg).toFixed(2)})`); }
function setView(v) {
    VIEW = v;
    document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    $('needle').hidden = v !== 'live';
    $('midT').textContent = v === 'front' ? '▲ หน้าบ้าน' : v === 'north' ? '▲ เหนือ' : '▲ ทิศที่หัวเครื่องชี้';
    if (v !== 'live') { headingStop(); $('liveMsg').textContent = ''; applyRot(v === 'front' ? house.facing : 0); return; }
    $('liveMsg').textContent = 'ถือเครื่องแนวราบ ยืนกลางบ้าน หันหัวเครื่องไปทางไหน จานจะบอกว่าทิศนั้นควรกระตุ้นไหม';
    headingStart((d) => { HEAD = d; }, (m) => { $('liveMsg').textContent = m; });
    const loop = () => {
        if (VIEW !== 'live') return;
        if (HEAD !== null) { SHOWN = SHOWN === null ? HEAD : norm(SHOWN + ((((HEAD - SHOWN + 540) % 360) - 180) * 0.18)); applyRot(SHOWN); }
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}
function dialSection(A) {
    return `<section class="card p-3">
        <div class="seg flex flex-wrap gap-1.5 justify-center" role="group" aria-label="มุมมองจาน">
            <button type="button" data-v="front" aria-pressed="true">หน้าบ้านอยู่บน</button>
            <button type="button" data-v="north" aria-pressed="false">เหนืออยู่บน</button>
            <button type="button" data-v="live" aria-pressed="false">🧭 หมุนตามเข็มทิศ</button>
        </div>
        <div id="dialWrap" class="mt-2">${dialSvg(A)}<div id="needle" hidden></div></div>
        <div class="flex flex-wrap justify-center gap-3 text-[11px] text-slate-400 mt-1"><span style="color:#fde047">■ จุดกระตุ้น 🥇🥈🥉</span><span style="color:#fb7185">■ ⛔ ห้ามเริ่มติดตั้งช่วงนี้</span>${A.rob ? '<span style="color:#22d3ee">■ ผัง 7 ดาวขโมยโชค</span>' : ''}<span style="color:#f87171">● หน้าบ้าน</span></div>
        <p id="liveMsg" class="text-center text-[12px] text-amber-300 min-h-[1em]"></p>
        <p class="text-center text-[11px] text-slate-500">แตะวังบนจานเพื่อดูรายละเอียด</p></section>`;
}

function dayList(r) {
    const L = luckDays(TOPIC, r.p, CH.C, 60);
    if (!L.length) return `<div class="text-[12px] text-slate-400">ไม่พบวันที่เหมาะใน 60 วันข้างหน้า เลือกวันที่สะดวกได้ แต่เลี่ยงวันที่ดาวจรวันในทิศนี้เป็น 5 หรือ 2</div>`;
    return `<ul class="space-y-1 text-[12.5px]">${L.map(x => `<li class="flex flex-wrap gap-x-2"><b class="text-white">${TH_DAY[x.d.getDay()]} ${x.d.getDate()} ${TH_MONTH[x.d.getMonth()]} ${x.d.getFullYear() + 543}</b>
        <span class="text-slate-400">${x.yi.map(y => (LUCK_YI_TH[y] || y) + cn(y)).join(' · ')}</span>${x.good ? '<span class="text-amber-300">⭐ ดาวเดือนหนุน</span>' : ''}</li>`).join('')}</ul>`;
}

function render() {
    if (!CH) {
        $('content').innerHTML = `<section class="card p-5 text-center text-[14px]">ยังไม่ได้บันทึกทิศบ้าน<br><a href="home.html#setup" class="inline-block mt-3 text-sky-300 underline">ใส่ข้อมูลบ้าน</a></section>`;
        return;
    }
    const A = luckAnalyze(TOPIC, CH, MC, YZ, KUA), T = LUCK_TOPICS[TOPIC];
    let h = '';
    // ผัง 7 ดาวขโมยโชค (เฉพาะบ้านที่เข้าเกณฑ์)
    if (A.rob) {
        const g = A.rob.pals;
        h += `<section class="card p-4 text-[13px]" style="border-color:#0e7490;background:linear-gradient(135deg,#082f49,#0f172a)">
            <h2 class="font-bold text-cyan-300 text-[15px]">🌟 บ้านนี้เข้าผัง 7 ดาวขโมยโชค${cn('七星打劫')}</h2>
            <p class="mt-1 text-slate-300">ผังพิเศษที่ดึงโชคได้ต่อเนื่องข้ามยุค ใช้ได้กับบ้านที่ดาวดีคู่อยู่หน้าบ้าน และหน้าบ้านอยู่ในกลุ่มทิศนี้</p>
            <div class="mt-2 rounded-xl bg-slate-950/60 border border-slate-800 p-2.5">
                <div class="font-semibold text-white">${g.map(p => `${DIR_S[p]}${cn(TRI[p])}`).join(' · ')}</div>
                <div class="text-[12px] text-slate-400 mt-0.5">ดาวน้ำ ${A.rob.water.join('-')} (ชุดเดียวกัน)</div>
            </div>
            <ol class="list-decimal pl-5 mt-2 space-y-0.5 text-slate-200">
                <li>ทำให้ 3 ทิศนี้โล่ง เดินถึงกันได้ ไม่มีผนังทึบหรือของกองขวาง</li>
                <li>ตั้งน้ำ (น้ำพุหรือตู้ปลา) ที่ทิศหน้าบ้าน ${DIR_S[CH.f.palace]} ซึ่งมีดาวน้ำประจำยุค</li>
                <li>ประตูหรือทางเข้าหลักควรอยู่ในกลุ่มทิศนี้</li>
            </ol>${A.rows[CH.f.palace].warn.length ? `<p class="mt-2 text-[12px] text-amber-300">⚠️ ปีนี้ทิศ${DIR_S[CH.f.palace]}มี: ${A.rows[CH.f.palace].warn.join(' · ')} ทำทางให้โล่งได้ แต่เลื่อนการตั้งน้ำหรือติดตั้งของใหม่ไปหลังเปลี่ยนปีฮวงจุ้ย (立春)</p>` : ''}</section>`;
    }
    h = dialSection(A) + h;
    if (!A.top.length) h += `<section class="card p-4 text-[13px] text-amber-200">ช่วงนี้ยังไม่มีจุดที่ดาวหนุนเรื่อง${T.l}ชัดเจน ลองเลือกเรื่องอื่น หรือกลับมาดูเดือนหน้า เพราะดาวจรเดือนเปลี่ยนทุกเดือน</section>`;
    A.top.forEach((r, i) => {
        const it = luckItems(TOPIC, r);
        h += `<section class="card p-4 text-[13px] space-y-2.5" id="pal${r.p}">
            <div class="flex items-center gap-2"><span class="text-2xl">${['🥇', '🥈', '🥉'][i]}</span>
                <h2 class="font-bold text-yellow-300 text-[16px] flex-1">ทิศ${DIR[r.p]}${cn(TRI[r.p])}</h2></div>
            <ul class="text-[12.5px] text-slate-300 space-y-0.5">${r.why.map(w => `<li>✓ ${w}</li>`).join('')}</ul>
            <div><div class="font-semibold text-white mb-1">ใช้อะไร <span class="text-[12px] text-slate-400 font-normal">${it.p}</span></div>
                <div class="flex flex-wrap gap-1.5">${it.items.map(x => remedyChip(x, 26)).join('')}</div></div>
            <div><div class="font-semibold text-white mb-1">วันดีเริ่มวาง</div>${dayList(r)}</div>
        </section>`;
    });
    const bad = A.rows.filter(r => r.warn.length);
    if (bad.length) h += `<section class="card p-4 text-[13px]" id="palBad"><h2 class="font-semibold text-rose-300 mb-1.5">⛔ ทิศที่ไม่ควรเริ่มวางของใหม่ช่วงนี้</h2>
        <ul class="space-y-1">${bad.map(r => `<li><b class="text-white">${DIR_S[r.p]}</b> <span class="text-slate-400">${r.warn.join(' · ')}</span></li>`).join('')}</ul></section>`;
    if (!KUA) h += `<p class="text-[12px] text-slate-400 px-1">ใส่วันเกิดเจ้าของบ้านที่ <a href="home.html#setup" class="underline text-sky-300">ข้อมูลบ้าน</a> เพื่อให้แอปนับทิศดีส่วนตัว (${T.person}) ด้วย</p>`;
    const keep = VIEW;
    headingStop(); $('content').innerHTML = h; setView(keep);
    document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => setView(b.dataset.v)));
    $('dialWrap').addEventListener('click', (e) => {
        const w = e.target.closest('[data-p]'); if (!w) return;
        const el = $('pal' + w.dataset.p) || (A.rows[+w.dataset.p].warn.length ? $('palBad') : null);
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.style.boxShadow = '0 0 0 3px #facc15'; setTimeout(() => { el.style.boxShadow = ''; }, 1500); }
    });
}
renderTopics(); render();
