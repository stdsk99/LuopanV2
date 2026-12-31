// สูตรหน้ากระตุ้นโชค (luck.html): หาจุดกระตุ้นตามเรื่อง ของที่ใช้ และวันเริ่มวาง
// คะแนนรวมเป็นเกณฑ์ที่แอปกำหนดเอง (ดาวบ้าน + ดาวจรปี/เดือน + ทิศดีของเจ้าของบ้าน)
// ดาว 7 ขโมยโชคแบบดาวเหิน แบบที่ 1: ผังดาวดีคู่อยู่หน้าบ้าน และหน้าบ้านอยู่ในกลุ่มทิศ ใต้·ตะวันออก·พายัพ หรือ เหนือ·อาคเนย์·ตะวันตก

const LUCK_TOPICS = {
    money:  { icon: '💰', l: 'เงิน โชคลาภ', cn: '財', person: '生氣', yi: ['纳财', '开市', '交易', '立券'] },
    career: { icon: '💼', l: 'การงาน ตำแหน่ง', cn: '官', person: '伏位', stars: [1, 6], yi: ['开市', '祈福', '出行'] },
    health: { icon: '🩺', l: 'สุขภาพ', cn: '丁', person: '天醫', yi: ['祈福', '求医', '治病'] },
    love:   { icon: '💗', l: 'ความรัก การเรียน', cn: '桃花·文昌', person: '延年', stars: [4, 1], yi: ['祈福', '纳采', '嫁娶', '入学'] }
};
// เรื่องที่เลือก (จำร่วมทุกหน้า)
function luckTopicGet() { let t = 'money'; try { t = localStorage.getItem('luopan_luck_topic') || 'money'; } catch (e) {} return LUCK_TOPICS[t] ? t : 'money'; }
// ชื่อเรื่องที่ตัดบรรทัดได้เฉพาะระหว่างคำ
function luckTopicLabel(k) { return LUCK_TOPICS[k].l.split(' ').map(w => `<span style="white-space:nowrap">${w}</span>`).join(' '); }
function luckTopicSet(t) { try { localStorage.setItem('luopan_luck_topic', t); } catch (e) {} }
// คำ 宜 ที่ใช้ในหน้านี้ (แปลสรุปเอง)
const LUCK_YI_TH = { '纳财': 'รับทรัพย์', '开市': 'เปิดกิจการ', '交易': 'ซื้อขาย', '立券': 'ทำสัญญา', '祈福': 'ขอพร', '出行': 'เดินทาง', '求医': 'หาหมอ', '治病': 'รักษาโรค', '纳采': 'สู่ขอ', '嫁娶': 'แต่งงาน', '入学': 'เข้าเรียน' };
const LUCK_TL = { wang: 4, sheng: 3, tui: 0, shuai: -1, sha: -3 };
const LUCK_ROB_GROUPS = [[4, 2, 7], [0, 3, 6]];   // วัง ใต้·ตะวันออก·พายัพ / เหนือ·อาคเนย์·ตะวันตก

// ทิศต้องห้ามของปี: ไท้ส่วย (太歲) ทิศแตก (歲破) ทิศอสูร (三煞) จากกิ่งปี 0–11
function luckYearBlocks(yz) {
    const ss = [[8, 0, 4, 4], [5, 9, 1, 2], [2, 6, 10, 0], [11, 3, 7, 6]].find(r => r.slice(0, 3).includes(yz))[3];
    return { tai: SIMPLE_ZHI_PAL[yz], po: SIMPLE_ZHI_PAL[(yz + 6) % 12], sha: ss };
}

// ผัง 7 ดาวขโมยโชคแบบดาวเหิน แบบที่ 1 (ใช้ยุคของบ้าน) → { pals: [3 วัง] } หรือ null
function luckRobbery(ch) {
    const f = ch.f.palace, P = ch.P;
    if (ch.mt.g[f] !== P || ch.ft.g[f] !== P) return null;
    const g = LUCK_ROB_GROUPS.find(x => x.includes(f));
    return g ? { pals: g, water: g.map(p => ch.ft.g[p]) } : null;
}

// คะแนนรายวัง: ch = ผังบ้าน (มีดาวจรปีใน ch.an), mc = ดาวกลางเดือนนี้, yz = กิ่งปี, kua = เลข Kua เจ้าของ
function luckAnalyze(topic, ch, mc, yz, kua) {
    const T = LUCK_TOPICS[topic], C = ch.C, mo = houseFly(mc, true), B = luckYearBlocks(yz);
    const tl = (n) => houseTimeliness(n, C).k;
    const rows = [0, 1, 2, 3, 4, 5, 6, 7].map(p => {
        const m = ch.mt.g[p], w = ch.ft.g[p], a = ch.an.g[p], o = mo.g[p], why = [], warn = [];
        let s = 0, star = null;
        if (topic === 'money') { s += LUCK_TL[tl(w)]; star = w; why.push(`ดาวน้ำ ${w} ${houseTimeliness(w, C).th}`); }
        else if (topic === 'health') { s += LUCK_TL[tl(m)]; star = m; why.push(`ดาวภูเขา ${m} ${houseTimeliness(m, C).th}`); }
        else {
            const hit = [m, w].filter(n => T.stars.includes(n));
            if (hit.length) { s += 3 + (hit.length > 1 ? 1 : 0); star = hit[0]; why.push(`มีดาว ${hit.join(' และ ')} ${HOUSE_STAR_MEAN[hit[0]]}`); }
            s += Math.max(LUCK_TL[tl(m)], LUCK_TL[tl(w)]) * 0.5;
        }
        const ta = tl(a), to = tl(o);
        if (ta === 'wang' || ta === 'sheng' || (T.stars && T.stars.includes(a))) { s += 2; why.push(`ปีนี้ดาวจร ${a} หนุน`); }
        if (to === 'wang' || to === 'sheng' || (T.stars && T.stars.includes(o))) { s += 1; why.push(`เดือนนี้ดาวจร ${o} หนุน`); }
        if (o === 5 || o === 2) s -= 1;
        const e8 = kua ? personStarOf(HOUSE_PALACES[p], kua) : null;
        if (e8 && e8.c === T.person) { s += 2; why.push(`ทิศ ${e8.c} ของเจ้าของบ้าน (${e8.th})`); }
        else if (e8 && e8.rank >= 7) s -= 1;
        // ทิศที่ห้ามเริ่มติดตั้งของใหม่
        if (a === 5) warn.push('ปีนี้ดาวจร 5 ห้ามเจาะ ห้ามเริ่มติดตั้ง');
        if (a === 2 && topic === 'health') warn.push('ปีนี้ดาวจร 2 (ป่วย)');
        if (p === B.tai) warn.push('ทิศไท้ส่วย 太歲 ปีนี้');
        if (p === B.po) warn.push('ทิศแตก 歲破 ปีนี้');
        if (p === B.sha) warn.push('ทิศอสูร 三煞 ปีนี้');
        if ((topic === 'money' && w === 5) || (topic === 'health' && m === 5)) warn.push('ดาวบ้าน 5 ไม่ควรกระตุ้น');
        return { p, m, w, a, o, s, star, why, warn, e8 };
    });
    const top = rows.filter(r => !r.warn.length && r.s >= 3).sort((x, y) => y.s - x.s).slice(0, 3);
    return { rows, top, blocks: B, rob: luckRobbery(ch) };
}

// ของที่ใช้กระตุ้นในวังนั้น
function luckItems(topic, r) {
    if (topic === 'health') return SIMPLE_MOUNTAIN_BOOST;
    if (topic === 'money') return { p: 'เสริมโชคลาภด้วยน้ำเคลื่อนไหว', items: REMEDY[1].items };
    if (topic === 'career') return REMEDY[r.star === 6 ? 6 : 1];
    return REMEDY[4];
}

// วันดีเริ่มวางของในวัง p ภายใน days วันข้างหน้า: ปฏิทินบอกว่าเหมาะ และดาวจรวันในวังนั้นไม่ใช่ 5/2
function luckDays(topic, p, C, days) {
    if (typeof Solar === 'undefined') return [];
    const T = LUCK_TOPICS[topic], out = [], d0 = new Date(); d0.setHours(12, 0, 0, 0);
    for (let k = 1; k <= (days || 60) && out.length < 12; k++) {
        const d = new Date(d0.getTime() + k * 864e5);
        const l = Solar.fromYmdHms(d.getFullYear(), d.getMonth() + 1, d.getDate(), 12, 0, 0).getLunar();
        const yi = l.getDayYi().filter(x => T.yi.includes(x));
        if (!yi.length) continue;
        const ds = houseFly(houseDayStar(d).star, true).g[p];
        if (ds === 5 || ds === 2) continue;
        const px = getExactPillars(d), mo = houseFly(houseMonthStar(px.year, px.month), true).g[p], tk = houseTimeliness(mo, C).k;
        out.push({ d, yi, ds, mo, good: tk === 'wang' || tk === 'sheng' });
    }
    return out.sort((a, b) => (b.good - a.good) || (a.d - b.d)).slice(0, 5).sort((a, b) => a.d - b.d);
}

// คำแนะนำรายทิศ (ใช้ร่วม: หน้ากระตุ้นโชค จานในหน้าบ้านของฉัน และหล่อแก 3 มิติ)
// st: top = จุดเด่น · ok = กระตุ้นได้ · fix = ควรแก้ · ban = ห้ามเริ่มติดตั้งช่วงนี้ · norm = ปกติ
const LUCK_ST = {
    top: { i: '🥇', l: 'จุดกระตุ้น', c: '#fde047' }, ok: { i: '✅', l: 'กระตุ้นได้', c: '#86efac' },
    fix: { i: '🛡️', l: 'ควรแก้', c: '#fdba74' }, ban: { i: '⛔', l: 'ห้ามเริ่มติดตั้งช่วงนี้', c: '#fda4af' }, norm: { i: '◽', l: 'ปกติ ไม่ต้องทำ', c: '#cbd5e1' }
};
function luckDirAdvice(topic, A, p, C) {
    const r = A.rows[p], rank = A.top.findIndex(x => x.p === p);
    const badOf = (n) => n === 5 || ([2, 3, 7].includes(n) && !['wang', 'sheng'].includes(houseTimeliness(n, C).k));
    const worst = [5, 2, 3, 7].find(n => (n === r.w || n === r.m) && badOf(n));
    let st, text, items = null, star = null;
    if (rank >= 0) { st = 'top'; items = luckItems(topic, r); text = r.why.join(' · '); }
    else if (r.warn.some(w => !w.startsWith('ดาวบ้าน'))) { st = 'ban'; text = r.warn.filter(w => !w.startsWith('ดาวบ้าน')).join(' · ') + ' · ช่วงนี้อย่าเริ่มวางหรือติดตั้งของใหม่'; }
    else if (worst) { st = 'fix'; star = worst; items = REMEDY[worst]; text = `ดาว ${worst} ${HOUSE_STAR_MEAN[worst]} อยู่${worst === r.w ? 'ดาวน้ำ' : 'ดาวภูเขา'} ไม่ควรกระตุ้น ใช้ของแก้แทน`; }
    else if (r.s >= 1) { st = 'ok'; items = luckItems(topic, r); text = r.why.join(' · ') || 'ดาวพอหนุนได้'; }
    else { st = 'norm'; text = r.why.length ? r.why.join(' · ') : `ช่วงนี้ไม่ใช่จุดเด่นเรื่อง${LUCK_TOPICS[topic].l}`; }
    const S = LUCK_ST[st];
    return { st, icon: rank >= 0 ? ['🥇', '🥈', '🥉'][rank] : S.i, label: S.l, color: S.c, text, items, star, r };
}
