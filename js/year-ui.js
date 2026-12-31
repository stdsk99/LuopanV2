// ตัวเลือก "เริ่มปีใหม่ที่" (ลิบชุง/ตังจี่) และป้ายเตือนช่วงที่สองแบบนับปีไม่ตรงกัน
// สูตรอยู่ใน js/calc.js (annualYearOf) · ใส่ตัวเลือกในหน้าใดก็ได้ด้วย <div data-year-start></div>
// ป้ายเตือนแทรกบนสุดของ <main> ให้เอง · โหลดต่อจาก fs-core.js เสมอ
(function initYearUI() {
    const esc2 = (y) => `${y + 543} (${y})`;
    const OPT = [['lichun', 'ลิบชุง', '立春', 'ราว 4 ก.พ.'], ['dongzhi', 'ตังจี่', '冬至', 'ราว 22 ธ.ค.']];
    const name = (m) => OPT.find(o => o[0] === m)[1];
    function noteHtml() {
        const now = new Date(), a = annualYearOf(now, 'lichun'), b = annualYearOf(now, 'dongzhi');
        if (a === b) return '';
        const five = (y) => { const p = houseFly(wrap9((2000 - y) % 9), true).g.indexOf(5); return p < 0 ? 'กลางบ้าน' : 'ทิศ' + HOUSE_PALACE_TH[p]; };
        return `<b>ช่วงนี้นับปีไม่ตรงกัน</b> · ลิบชุง = ปี ${esc2(a)} · ตังจี่ = ปี ${esc2(b)} · กำลังใช้: <b>${name(yearStart())}</b><br>`
            + `ถ้าจะเจาะ ทุบ หรือซ่อม ควรเลี่ยงทิศต้องห้ามของทั้งสองแบบ เช่น ดาว 5: ${five(a)} (ลิบชุง) และ${five(b)} (ตังจี่)`;
    }
    function paint() {
        const cur = yearStart(), note = noteHtml();
        document.querySelectorAll('[data-year-start]').forEach(box => {
            box.innerHTML = `<div class="font-semibold text-slate-200 text-[13px] mb-1.5">🗓️ เริ่มปีใหม่ที่</div>
                <div class="grid grid-cols-2 gap-1.5">${OPT.map(o => `<button type="button" data-ys="${o[0]}" aria-pressed="${cur === o[0]}" class="text-[12px] py-2 rounded-lg border ${cur === o[0] ? 'bg-teal-600 border-teal-400 text-white' : 'bg-slate-900 border-slate-600 text-slate-200'}">${cur === o[0] ? '✓ ' : ''}${o[1]} <span lang="zh">${o[2]}</span><br><span class="text-[11px]">${o[3]}</span></button>`).join('')}</div>
                <p class="text-[11px] text-slate-400 leading-relaxed mt-2"><b>ลิบชุง:</b> นับปีใหม่เมื่อเริ่มฤดูใบไม้ผลิ ตรงกับปฏิทินจีนส่วนใหญ่<br><b>ตังจี่:</b> นับปีใหม่เมื่อพลังหยางเริ่มกลับมา ใช้ในบางสำนัก<br>ผลต่างกันเฉพาะช่วงราว 22 ธ.ค. ถึง 4 ก.พ. เลือกตามแนวที่เรียนมา และใช้แบบเดียวกันตลอด · มีผลกับดาวปี ไท้ส่วย ทิศแตก และทิศอสูร</p>
                ${note && !document.querySelector('main') ? `<p class="text-[11px] text-amber-200 leading-relaxed mt-2">${note}</p>` : ''}`;
        });
        const main = document.querySelector('main');
        if (!main) return;
        let el = document.getElementById('yearNote');
        if (!note) { if (el) el.remove(); return; }
        if (!el) {
            el = document.createElement('p'); el.id = 'yearNote'; el.setAttribute('role', 'note');
            el.className = 'text-[12px] text-amber-200 leading-relaxed rounded-xl px-3 py-2';
            el.style.cssText = 'grid-column:1/-1;background:#2a1c05;border:1px solid #92600a';
            main.prepend(el);
        }
        el.innerHTML = note + (document.querySelector('[data-year-start]') ? '' : ' · <a class="text-sky-300 underline" href="home.html#year">เปลี่ยนแบบที่ใช้</a>');
    }
    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ys]'); if (!b || b.dataset.ys === yearStart()) return;
        yearStartSet(b.dataset.ys); paint();
        const again = document.querySelector(`[data-ys="${b.dataset.ys}"]`); if (again) again.focus();
        if (typeof window.onYearStart === 'function') window.onYearStart(); else location.reload();
    });
    paint();
    if (location.hash === '#year') {
        const box = document.querySelector('[data-year-start]'), d = box && box.closest('details');
        if (d) d.open = true;
        if (box) setTimeout(() => box.scrollIntoView({ block: 'center' }), 300);
    }
})();
