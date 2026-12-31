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
    const px = getExactPillars(new Date()), y = annualYearOf(new Date());
    CH = houseChart(house.facing, housePeriod(), wrap9((2000 - y) % 9), houseCurrentPeriod(px.solarYear));
    MC = houseMonthStar(px.year, px.month); YZ = ((y - 4) % 12 + 12) % 12; KUA = simpleOwnerKua();
}

function renderTopics() {
    $('topics').innerHTML = Object.keys(LUCK_TOPICS).map(k => {
        const t = LUCK_TOPICS[k];
        return `<button type="button" class="topic" data-t="${k}" aria-pressed="${String(k === TOPIC)}"><span>${t.icon}</span><span class="text-center leading-tight">${luckTopicLabel(k)}</span></button>`;
    }).join('');
}
$('topics').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    TOPIC = b.dataset.t; try { localStorage.setItem('luopan_luck_topic', TOPIC); } catch (er) {}
    renderTopics(); render();
});

const ST_BG = { top: 'background:#422006;border-color:#eab308', ok: 'border-color:#16a34a', fix: 'background:#431407;border-color:#c2410c', ban: 'background:#3f0d16;border-color:#9f1239', norm: '' };
function gridHtml(A) {
    const f = CH.f.palace, cells = Array(9).fill('');
    for (let k = 0; k < 8; k++) {
        const p = (f + k) % 8, d = luckDirAdvice(TOPIC, A, p, CH.C);
        cells[RING[k]] = `<button type="button" data-gp="${p}" class="cell w-full" style="${ST_BG[d.st]}"><div class="font-semibold">${DIR_S[p]}<span class="cn text-slate-500"> ${TRI[p]}</span></div>${p % 2 ? `<div class="text-[10px] leading-tight text-slate-400">${DIR[p]}</div>` : ''}
            <div class="text-[18px] leading-tight">${d.icon}</div></button>`;
    }
    cells[4] = `<div class="cell flex items-center justify-center text-slate-500">กลางบ้าน</div>`;
    return `<div class="text-center text-[11px] text-slate-400">▲ หน้าบ้าน</div><div class="grid grid-cols-3 gap-1.5 mt-1">${cells.join('')}</div>
        <div class="text-[11px] text-slate-400 mt-1.5">🥇🥈🥉 จุดกระตุ้น · ✅ กระตุ้นได้ · 🛡️ ควรแก้ · ⛔ ช่วงนี้ห้ามเริ่มติดตั้ง · ◽ ปกติ · แตะช่องเพื่อดูคำแนะนำ</div>`;
}
// การ์ด "กระตุ้นได้ทุกทิศ" เรียงตามเข็มนาฬิกาจากหน้าบ้าน
function allDirsHtml(A) {
    const f = CH.f.palace, rows = [];
    for (let k = 0; k < 8; k++) {
        const p = (f + k) % 8, d = luckDirAdvice(TOPIC, A, p, CH.C);
        rows.push(`<li id="dir${p}" class="rounded-xl bg-slate-950/60 border border-slate-800 p-2.5 transition-shadow">
            <div class="flex items-center gap-2"><span class="text-lg">${d.icon}</span><b class="text-white">${DIR[p]}</b><span class="cn text-slate-500">${TRI[p]}</span>
                <span class="ml-auto text-[11.5px]" style="color:${d.color}">${d.label}</span></div>
            <div class="text-[12px] text-slate-400 mt-0.5">ภูเขา ${d.r.m} · น้ำ ${d.r.w} · จรปี ${d.r.a} — ${d.text}</div>
            ${d.items ? `<div class="flex flex-wrap gap-1.5 mt-1.5">${d.items.items.map(x => remedyChip(x, 22)).join('')}</div>` : ''}</li>`);
    }
    return `<section class="card p-4 text-[13px]"><h2 class="font-bold text-sky-300 mb-1">📋 กระตุ้นได้ทุกทิศ</h2>
        <p class="text-[11.5px] text-slate-500 mb-2">เรียงจากหน้าบ้านตามเข็มนาฬิกา · ขึ้นกับดาวในทิศนั้นของบ้านหลังนี้</p><ul class="space-y-1.5">${rows.join('')}</ul></section>`;
}

function dayList(r) {
    const L = luckDays(TOPIC, r.p, CH.C, 60);
    if (!L.length) return `<div class="text-[12px] text-slate-400">ไม่พบวันที่เหมาะใน 60 วันข้างหน้า เลือกวันที่สะดวกได้ แต่เลี่ยงวันที่ดาวจรวันในทิศนี้เป็น 5 หรือ 2</div>`;
    const li = (x) => `<li class="flex flex-wrap gap-x-2"><b class="text-white">${TH_DAY[x.d.getDay()]} ${x.d.getDate()} ${TH_MONTH[x.d.getMonth()]} ${x.d.getFullYear() + 543}</b>
        <span class="text-slate-400">${x.yi.map(y => (LUCK_YI_TH[y] || y) + cn(y)).join(' · ')}</span>${x.good ? '<span class="text-amber-300">⭐ ดาวเดือนหนุน</span>' : ''}</li>`;
    // แสดง 2 วันใกล้สุด ที่เหลือพับไว้
    const ul = (a) => `<ul class="space-y-1 text-[12.5px]">${a.map(li).join('')}</ul>`, more = L.slice(2);
    return ul(L.slice(0, 2)) + (more.length ? `<details class="mt-1"><summary class="cursor-pointer text-[12.5px] text-sky-300 py-1.5">ดูอีก ${more.length} วัน${more.some(x => x.good) ? ' (มีวัน ⭐ ดาวเดือนหนุน)' : ''}</summary>${ul(more)}</details>` : '');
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
            <h2 class="font-bold text-cyan-300 text-[15px]">🌟 บ้านนี้เข้าผัง 7 ดาวขโมยโชค แบบดาวเหิน${cn('七星打劫')}</h2>
            <p class="mt-1 text-slate-300">ผังพิเศษที่ดึงโชคได้ต่อเนื่องข้ามยุค ใช้ได้กับบ้านที่ดาวดีคู่อยู่หน้าบ้าน และหน้าบ้านอยู่ในกลุ่มทิศนี้</p>
            <div class="mt-2 rounded-xl bg-slate-950/60 border border-slate-800 p-2.5">
                <div class="font-semibold text-white">${g.map(p => `${DIR[p]}${cn(TRI[p])}`).join(' · ')}</div>
                <div class="text-[12px] text-slate-400 mt-0.5">ดาวน้ำ ${A.rob.water.join('-')} (ชุดเดียวกัน)</div>
            </div>
            <ol class="list-decimal pl-5 mt-2 space-y-0.5 text-slate-200">
                <li>ทำให้ 3 ทิศนี้โล่ง เดินถึงกันได้ ไม่มีผนังทึบหรือของกองขวาง</li>
                <li>ตั้งน้ำ (น้ำพุหรือตู้ปลา) ที่ทิศหน้าบ้าน (${DIR[CH.f.palace]}) ซึ่งมีดาวน้ำประจำยุค</li>
                <li>ประตูหรือทางเข้าหลักควรอยู่ในกลุ่มทิศนี้</li>
            </ol>${A.rows[CH.f.palace].warn.length ? `<p class="mt-2 text-[12px] text-amber-300">⚠️ ปีนี้ทิศ${DIR[CH.f.palace]}มี: ${A.rows[CH.f.palace].warn.join(' · ')} ทำทางให้โล่งได้ แต่เลื่อนการตั้งน้ำหรือติดตั้งของใหม่ไปหลังเปลี่ยนปีฮวงจุ้ย (立春)</p>` : ''}</section>`;
    }
    h += `<section class="card p-4">${gridHtml(A)}</section>`;
    if (!A.top.length) h += `<section class="card p-4 text-[13px] text-amber-200">ช่วงนี้ยังไม่มีจุดที่ดาวหนุนเรื่อง${T.l}ชัดเจน ลองเลือกเรื่องอื่น หรือกลับมาดูเดือนหน้า เพราะดาวจรเดือนเปลี่ยนทุกเดือน</section>`;
    A.top.forEach((r, i) => {
        const it = luckItems(TOPIC, r);
        h += `<section class="card p-4 text-[13px] space-y-2.5">
            <div class="flex items-center gap-2"><span class="text-2xl">${['🥇', '🥈', '🥉'][i]}</span>
                <h2 class="font-bold text-yellow-300 text-[16px] flex-1">ทิศ${DIR[r.p]}${cn(TRI[r.p])}</h2></div>
            <ul class="text-[12.5px] text-slate-300 space-y-0.5">${r.why.map(w => `<li>✓ ${w}</li>`).join('')}</ul>
            <div><div class="font-semibold text-white mb-1">ใช้อะไร <span class="text-[12px] text-slate-400 font-normal">${it.p}</span></div>
                <div class="flex flex-wrap gap-1.5">${it.items.map(x => remedyChip(x, 26)).join('')}</div></div>
            <div><div class="font-semibold text-white mb-1">วันดีเริ่มวาง</div>${dayList(r)}</div>
        </section>`;
    });
    h += allDirsHtml(A);
    const bad = A.rows.filter(r => r.warn.length);
    if (bad.length) h += `<section class="card p-4 text-[13px]"><h2 class="font-semibold text-rose-300 mb-1.5">⛔ ทิศที่ไม่ควรเริ่มวางของใหม่ช่วงนี้</h2>
        <ul class="space-y-1">${bad.map(r => `<li><b class="text-white">${DIR[r.p]}</b> <span class="text-slate-400">${r.warn.join(' · ')}</span></li>`).join('')}</ul></section>`;
    if (!KUA) h += `<p class="text-[12px] text-slate-400 px-1">ใส่วันเกิดเจ้าของบ้านที่ <a href="home.html#setup" class="underline text-sky-300">ข้อมูลบ้าน</a> เพื่อให้แอปนับทิศดีส่วนตัว (${T.person}) ด้วย</p>`;
    $('content').innerHTML = h;
    document.querySelectorAll('[data-gp]').forEach(b => b.addEventListener('click', () => {
        const el = $('dir' + b.dataset.gp); if (!el) return;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.boxShadow = '0 0 0 3px #facc15'; setTimeout(() => { el.style.boxShadow = ''; }, 1500);
    }));
}
renderTopics(); render();
