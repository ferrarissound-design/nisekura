'use strict';

function createSaveCodec({
  SKYLAND,
  FLAT,
  RIVER = false,
  WIDE = false,
  REGIONS = false,
  SIX = false,
  NINE = false,
  TWELVE = false,
  QUEST = false,
  TRAIL = false,
  MEADOW = false,
  Atlas,
  MAX_SAVE_CHARS,
  defs,
  slots,
  NOTE,
  isSign,
  isPainting,
  PhotoAlbum,
  Roads,
  MAX_SPRINGS,
  FLOW_LIMIT,
  MAX_PLOTS,
  COUNTER,
  meals,
  BED,
  PILLOW,
}) {
  function validateSave(d) {
    const obj = (v) => v && typeof v === 'object' && !Array.isArray(v),
      bad = () => {
        throw Error('セーブ形式・内容が不正、または未対応のバージョンです');
      };
    if (
      !obj(d) ||
      d.version !== 1 ||
      !Number.isFinite(d.seed) ||
      !Array.isArray(d.changes) ||
      !obj(d.inventory)
    )
      bad();
    if (d.climate !== undefined) {
      const c = d.climate,
        valid = (v, min) => Number.isInteger(v) && v >= min && v <= 3;
      if (
        !obj(c) ||
        !valid(c.day, 0) ||
        !valid(c.season, -1) ||
        !valid(c.weather, -1) ||
        !Number.isFinite(c.elapsed) ||
        c.elapsed < 0 ||
        c.elapsed >= 120000
      )
        bad();
    }
    if ((d.star !== undefined) !== SKYLAND) throw Error('星渡りの空と他の世界は別の保存枠です');
    if (SKYLAND) {
      const a = d.star;
      if (
        !obj(a) ||
        !Number.isInteger(a.mask) ||
        a.mask < 0 ||
        a.mask > 7 ||
        !Number.isInteger(a.hp) ||
        a.hp < 0 ||
        a.hp > 6 ||
        (a.mask !== 7 && a.hp !== 6) ||
        !Number.isInteger(a.lives) ||
        a.lives < 1 ||
        a.lives > 3
      )
        bad();
    }
    if ((d.flat === true) !== FLAT)
      throw Error('通常と平坦では保存枠が違います。対応するワールドで開いてください');
    const width = WIDE ? 4096 : 2048;
    const tv = d.terrainVersion ?? 1,
      w = d.worldWidth ?? 64,
      h = d.worldHeight ?? 40;
    if (
      !Number.isInteger(tv) ||
      tv < 1 ||
      (RIVER ? tv !== 20 || w !== width || h !== 192 : WIDE ? tv !== (MEADOW ? 19 : TRAIL ? 18 : QUEST ? 17 : TWELVE ? 16 : NINE ? 15 : SIX ? 14 : REGIONS ? 13 : 12) || w !== width || h !== 192 : tv > 11) ||
      !Number.isInteger(w) ||
      w < 1 ||
      w > width ||
      !Number.isInteger(h) ||
      h < 1 ||
      h > (tv >= 4 ? 192 : 96)
    )
      bad();
    for (const e of d.changes)
      if (
        !Array.isArray(e) ||
        e.length !== 2 ||
        !Number.isSafeInteger(e[0]) ||
        e[0] < 0 ||
        e[0] >= w * w * h ||
        !Number.isInteger(e[1]) ||
        e[1] < 0 ||
        e[1] >= defs.length ||
        (e[1] && !defs[e[1]])
      )
        bad();
    const blocksByIndex = new Map(d.changes);
    if (blocksByIndex.size !== d.changes.length) bad();
    if (d.signalDoors !== undefined) {
      if (
        !Array.isArray(d.signalDoors) ||
        d.signalDoors.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= w * w * h)
      )
        bad();
    }
    if (d.restSpot != null) {
      const p = d.restSpot;
      if (
        !Array.isArray(p) ||
        p.length !== 3 ||
        !p.every(Number.isInteger) ||
        p[0] < 0 ||
        p[0] >= w ||
        p[1] < 0 ||
        p[1] >= h ||
        p[2] < 0 ||
        p[2] >= w
      )
        bad();
    }
    for (const [k, v] of Object.entries(d.inventory))
      if (!/^[1-9]\d*$/.test(k) || +k >= defs.length || !defs[+k] || !Number.isSafeInteger(v) || v < 0)
        bad();
    for (const k of ['creative', 'flying']) if (d[k] !== undefined && typeof d[k] !== 'boolean') bad();
    for (const k of ['yaw', 'pitch', 'dayTime']) if (d[k] !== undefined && !Number.isFinite(d[k])) bad();
    if (
      d.player !== undefined &&
      (!obj(d.player) ||
        !['x', 'y', 'z'].every((k) => Number.isFinite(d.player[k])) ||
        d.player.x < 0 ||
        d.player.x >= width ||
        d.player.z < 0 ||
        d.player.z >= width ||
        d.player.y < 0 ||
        d.player.y >= (tv >= 4 ? 192 : 96))
    )
      bad();
    if (d.course !== undefined) {
      const c = d.course;
      if (
        !obj(c) ||
        !Array.isArray(c.gates) ||
        c.gates.length > 14 ||
        typeof c.complete !== 'boolean' ||
        (c.complete ? c.gates.length < 2 : c.gates.length > 13) ||
        (c.best !== null && (!c.complete || !Number.isFinite(c.best) || c.best <= 0))
      )
        bad();
      for (const [i, p] of c.gates.entries()) {
        if (
          !obj(p) ||
          ![p.x, p.y, p.z].every(Number.isFinite) ||
          p.x < 0.3 ||
          p.z < 0.3 ||
          p.x > w - 0.3 ||
          p.z > w - 0.3 ||
          p.y < 1 ||
          p.y + 1.8 >= h ||
          c.gates.slice(0, i).some((q) => Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < 3)
        )
          bad();
      }
    }
    if (d.melody !== undefined) {
      const m = d.melody;
      if (
        !obj(m) ||
        !Array.isArray(m.notes) ||
        m.notes.length !== 16 ||
        !m.notes.every((n) => Number.isInteger(n) && n >= -1 && n <= 7) ||
        !Number.isInteger(m.lights) ||
        m.lights < 0 ||
        m.lights > 65535 ||
        ![80, 120, 160].includes(m.bpm) ||
        typeof m.loop !== 'boolean'
      )
        bad();
    }
    if (d.tuned !== undefined) {
      if (!Array.isArray(d.tuned) || d.tuned.length > d.changes.length) bad();
      const used = new Set();
      for (const e of d.tuned) {
        if (
          !Array.isArray(e) ||
          e.length !== 2 ||
          used.has(e[0]) ||
          blocksByIndex.get(e[0]) !== NOTE ||
          !Number.isInteger(e[1]) ||
          e[1] < 1 ||
          e[1] > 7
        )
          bad();
        used.add(e[0]);
      }
    }
    if (d.atlas !== undefined && (SKYLAND || !Atlas.valid(d.atlas,w,h))) bad();
    if (d.streets !== undefined && !Roads.valid(d.streets,w,h)) bad();
    if (d.album !== undefined && !PhotoAlbum.valid(d.album, blocksByIndex, isPainting)) bad();
    if (d.signNotes !== undefined) {
      if (!Array.isArray(d.signNotes) || d.signNotes.length > d.changes.length) bad();
      const used = new Set();
      for (const entry of d.signNotes) {
        if (
          !Array.isArray(entry) ||
          entry.length !== 2 ||
          used.has(entry[0]) ||
          !isSign(blocksByIndex.get(entry[0])) ||
          typeof entry[1] !== 'string' ||
          !entry[1] ||
          Array.from(entry[1]).length > 16
        )
          bad();
        used.add(entry[0]);
      }
    }
    if (d.buddies !== undefined) {
      if (!Array.isArray(d.buddies) || d.buddies.length > 2) bad();
      const seen = new Set();
      for (const p of d.buddies) {
        if (
          !obj(p) ||
          !['dog', 'cat'].includes(p.id) ||
          seen.has(p.id) ||
          typeof p.name !== 'string' ||
          !p.name.trim() ||
          Array.from(p.name).length > 12 ||
          typeof p.wait !== 'boolean' ||
          ![p.x, p.y, p.z].every(Number.isFinite) ||
          p.x < 0 ||
          p.x >= width ||
          p.z < 0 ||
          p.z >= width ||
          p.y < 0 ||
          p.y >= (tv >= 4 ? 192 : 96)
        )
          bad();
        seen.add(p.id);
      }
    }
    if (d.life !== undefined) {
      if (
        !obj(d.life) ||
        !['all', 'animals', 'off'].includes(d.life.mode) ||
        !Array.isArray(d.life.eggs) ||
        d.life.eggs.length > 80
      )
        bad();
      const ids =
        'cow pig sheep chicken horse deer fox rabbit wolf squirrel goat eagle songbird gull starling aji tai ayu clown tang turtle dolphin squid zombie skeleton spider slime bomb wisp crawler'.split(
          ' ',
        );
      for (const e of d.life.eggs)
        if (
          !Array.isArray(e) ||
          e.length !== 6 ||
          (!ids.includes(e[0]) && !FishEggs.ids.includes(e[0])) ||
          !e.slice(1).every(Number.isFinite) ||
          e[1] < 0 ||
          e[1] >= width ||
          e[3] < 0 ||
          e[3] >= width ||
          e[2] < 0 ||
          e[2] >= (tv >= 4 ? 192 : 96) ||
          e[5] < 0.5 ||
          e[5] > 2
        )
          bad();
    }
    if (d.settings !== undefined) {
      if (!obj(d.settings)) bad();
      for (const k of ['hudMinimal', 'hudDetails', 'lifeVoices'])
        if (typeof d.settings[k] !== 'boolean') bad();
      if (
        !['low', 'standard', 'high'].includes(d.settings.qualityName) ||
        !Number.isInteger(d.settings.selected) ||
        d.settings.selected < 0 ||
        d.settings.selected >= 8 ||
        !Number.isInteger(d.settings.eggSp) ||
        d.settings.eggSp < -1 ||
        (d.settings.eggSp >= 30 &&
          (d.settings.eggSp < FishEggs.first || d.settings.eggSp >= FishEggs.first + FishEggs.ids.length))
      )
        bad();
      if (
        d.settings.hotbar !== undefined &&
        (!Number.isInteger(d.settings.hotbar) ||
          d.settings.hotbar < 0 ||
          d.settings.hotbar >= slots.length)
      )
        bad();
    }
    // Survival (Phase 1). All optional: saves without them keep the original rules (creative or 素材集め = peaceful).
    if (d.gameMode !== undefined && !['creative', 'survival', 'peaceful'].includes(d.gameMode)) bad();
    if (d.waterFlow !== undefined) {
      if (!Array.isArray(d.waterFlow) || d.waterFlow.length > MAX_SPRINGS * FLOW_LIMIT) bad();
      const water = new Set();
      let count = 0;
      for (const pair of d.waterFlow) {
        if (
          !Array.isArray(pair) ||
          pair.length !== 2 ||
          blocksByIndex.get(pair[0]) !== 10 ||
          water.has(pair[0]) ||
          !Number.isInteger(pair[1])
        )
          bad();
        water.add(pair[0]);
        if (pair[0] === pair[1] && ++count > MAX_SPRINGS) bad();
      }
    }
    if (d.plots !== undefined) {
      if (!Array.isArray(d.plots) || d.plots.length > MAX_PLOTS) bad();
      const used = new Set();
      for (const row of d.plots) {
        if (!Array.isArray(row) || row.length !== 5 || !row.slice(0, 4).every(Number.isInteger)) bad();
        const [x, y, z, k, age] = row,
          key = x + w * (z + w * y);
        if (
          x < 0 ||
          x >= w ||
          z < 0 ||
          z >= w ||
          y < 1 ||
          y >= h - 1 ||
          k < 0 ||
          k >= 4 ||
          !Number.isFinite(age) ||
          age < 0 ||
          age > 30 ||
          used.has(key)
        )
          bad();
        used.add(key);
      }
    }
    if (d.rallyBest !== undefined) {
      if (!TRAIL || !Array.isArray(d.rallyBest) || d.rallyBest.length !== 3 ||
          !d.rallyBest.every((t,i) => Number.isFinite(t) && t >= 0 &&
            (t === 0 || d.trailFriends?.bonds?.[[1,3,8][i]] === 3))) bad();
    }
    if (d.trailFriends !== undefined) {
      const f = d.trailFriends;
      if (!TRAIL || !obj(f) || !Array.isArray(f.bonds) || f.bonds.length !== 12 ||
          !f.bonds.every(n => Number.isInteger(n) && n >= 0 && n <= 3) ||
          !Number.isInteger(f.active) || f.active < -1 || f.active >= 12 ||
          (f.active >= 0 && f.bonds[f.active] !== 3)) bad();
      if (f.training !== undefined && (!Array.isArray(f.training) || f.training.length !== 12 ||
          !f.training.every((n,i) => Number.isInteger(n) && n >= 0 && n <= 2 && (!n || f.bonds[i] === 3)))) bad();
    }
    if (d.souvenirs !== undefined) {
      if (!TRAIL || !Array.isArray(d.souvenirs) || d.souvenirs.length > 12) bad();
      const seen = new Set();
      for (const p of d.souvenirs) {
        if (!obj(p) || !Number.isInteger(p.i) || p.i < 0 || p.i >= 12 || seen.has(p.i)) bad();
        seen.add(p.i);
        if ('x' in p || 'y' in p || 'z' in p) {
          if (![p.x,p.y,p.z].every(Number.isInteger) || p.x < 0 || p.x >= w ||
              p.z < 0 || p.z >= w || p.y < 1 || p.y >= h - 1) bad();
        }
      }
    }
    if (d.royalFinds !== undefined && (!QUEST || !Number.isInteger(d.royalFinds) || d.royalFinds < 0 || d.royalFinds > 7)) bad();
    if (d.angling !== undefined && !Angling.valid(d.angling)) bad();
    if (d.insects !== undefined && !Insects.valid(d.insects)) bad();
    if (d.aquarium !== undefined && !Aquarium.valid(d.aquarium,d.angling)) bad();
    if (d.guild !== undefined && (!TWELVE || !Guild.valid(d))) bad();
    if (d.guildCharms !== undefined && (!TWELVE || !Guild.validCharms(d))) bad();
    if (d.guardianTitle !== undefined && (!TWELVE || !GuardianBook.title(d,d.guardianTitle))) bad();
    if (d.relics !== undefined) {
      if (!d.relics || d.skyCrowned !== true) bad();
      const {mask, gear} = d.relics;
      if (!Number.isInteger(mask) || mask < 1 || mask > 7 ||
          !Number.isInteger(gear) || gear < 0 || gear > 3 ||
          (gear && !(mask & (1 << (gear - 1))))) bad();
    }
    if (d.skyCrowned !== undefined && (!TWELVE || d.skyCrowned !== true || d.clearedVaults !== 4095)) bad();
    if (d.clearedVaults !== undefined && (!TWELVE || !Number.isInteger(d.clearedVaults) ||
        d.clearedVaults < 0 || d.clearedVaults > 4095 || (d.clearedVaults & ~(d.regionStamps || 0)))) bad();
    if (d.regionStamps !== undefined && (!TWELVE || !Number.isInteger(d.regionStamps) || d.regionStamps < 0 || d.regionStamps > 4095)) bad();
    if (d.zooStamps !== undefined && (!Number.isInteger(d.zooStamps) || d.zooStamps < 0 || d.zooStamps > 63)) bad();
    if (d.park !== undefined) {
      if (!Array.isArray(d.park) || d.park.length > 8) bad();
      for (const p of d.park)
        if (
          !obj(p) ||
          ![p.x, p.y, p.z, p.dir, p.type].every(Number.isInteger) ||
          p.x < 0 ||
          p.x >= w ||
          p.z < 0 ||
          p.z >= w ||
          p.y < 2 ||
          p.y >= h - 2 ||
          p.dir < 0 ||
          p.dir > 3 ||
          p.type < 0 ||
          p.type > 6 ||
          (p.theme !== undefined && (p.type < 5 || !Number.isInteger(p.theme) || p.theme < 0 || p.theme > 2)) ||
          (p.off !== undefined && (p.type !== 4 || typeof p.off !== 'boolean'))
        )
          bad();
    }
    if (d.hunt !== undefined) {
      const a = d.hunt;
      if (!obj(a) || !Number.isSafeInteger(a.found) || a.found < 0 || typeof a.guide !== 'boolean')
        bad();
      const p = a.spot;
      if (
        p !== null &&
        (!obj(p) ||
          typeof p.custom !== 'boolean' ||
          ![p.x, p.y, p.z].every(Number.isInteger) ||
          p.x < 0 ||
          p.x >= w ||
          p.z < 0 ||
          p.z >= w ||
          p.y < 2 ||
          p.y >= h - 2 ||
          blocksByIndex.get(p.x + w * (p.z + w * p.y)) !== 34)
      )
        bad();
    }
    if (d.civic !== undefined) {
      const c = d.civic;
      if (
        !obj(c) ||
        !Number.isInteger(c.peak) ||
        c.peak < 0 ||
        c.peak > 12 ||
        !Array.isArray(c.done) ||
        c.done.length !== 12 ||
        !c.done.every((n) => Number.isSafeInteger(n) && n >= 0 && n < 1e9) ||
        typeof c.outfit !== 'boolean' ||
        typeof c.wear !== 'boolean' ||
        (c.wear && !c.outfit)
      )
        bad();
    }
    if (d.diner !== undefined) {
      const a = d.diner;
      if (
        !obj(a) ||
        typeof a.starter !== 'boolean' ||
        ![a.sales, a.earned].every((n) => Number.isSafeInteger(n) && n >= 0)
      )
        bad();
      const p = a.plate;
      if (
        p !== null &&
        (!obj(p) || blocksByIndex.get(p.key) !== COUNTER || !meals.some((r) => r[0] === p.dish))
      )
        bad();
    }
    if (d.village !== undefined) {
      if (!Array.isArray(d.village) || d.village.length > 12) bad();
      const ids = new Set(),
        beds = new Set();
      for (const row of d.village) {
        if (!Array.isArray(row) || row.length !== 3 || !row.every(Number.isInteger)) bad();
        const [bed, job, id] = row;
        const block = blocksByIndex.get(bed);
        if (
          !(block >= BED && block < PILLOW) ||
          beds.has(bed) ||
          job < 0 ||
          job > 2 ||
          id < 0 ||
          id >= 12 ||
          ids.has(id)
        )
          bad();
        beds.add(bed);
        ids.add(id);
      }
    }
    if (d.health !== undefined && (!Number.isFinite(d.health) || d.health < 0 || d.health > 20)) bad();
    if (d.items !== undefined) {
      if (!obj(d.items)) bad();
      for (const [k, v] of Object.entries(d.items))
        if (!/^[a-zA-Z]\w{0,31}$/.test(k) || !Number.isSafeInteger(v) || v < 0) bad();
    }
    if (d.defeated !== undefined && (!Number.isSafeInteger(d.defeated) || d.defeated < 0)) bad();
    if (d.adventure !== undefined) {
      const a = d.adventure;
      if (!obj(a) || !obj(a.ruins) || Object.keys(a.ruins).length > 64) bad();
      for (const [id, r] of Object.entries(a.ruins)) {
        if (!/^r[0-9]{1,2}$/.test(id) || !obj(r)) bad();
        for (const k of ['discovered', 'gate', 'secret', 'defeated', 'claimed', 'cleared'])
          if (typeof r[k] !== 'boolean') bad();
        if (
          !Number.isFinite(r.hp) ||
          r.hp < 0 ||
          r.hp > 96 ||
          !Number.isInteger(r.guards) ||
          r.guards < 0 ||
          r.guards > 3
        )
          bad();
        if ((r.defeated && r.hp !== 0) || (r.claimed && !r.cleared)) bad();
      }
    }
    // v18 dragon partner (optional). Riding is only possible on a grown dragon.
    if (d.dragon !== undefined) {
      const g = d.dragon,
        num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
      if (
        !obj(g) ||
        !['none', 'egg', 'baby', 'young', 'adult'].includes(g.stage) ||
        typeof g.name !== 'string' ||
        g.name.length > 12 ||
        typeof g.follow !== 'boolean' ||
        typeof g.riding !== 'boolean'
      )
        bad();
      if (
        !num(g.warmth, 0, 1e6) ||
        !num(g.growth, 0, 1e8) ||
        !num(g.joy, 0, 100) ||
        !num(g.x, 0, width - 0.001) ||
        !num(g.z, 0, width - 0.001) ||
        !num(g.y, 0, tv >= 4 ? 192 : 96) ||
        !Number.isFinite(g.yaw) ||
        !num(g.flyDist, 0, 1e10)
      )
        bad();
      for (const k of ['fed', 'pets', 'flights', 'sense'])
        if (!Number.isSafeInteger(g[k]) || g[k] < 0) bad();
      if (g.riding && g.stage !== 'adult') bad();
    }
    if (d.expedition !== undefined && !validTrip(d.expedition,d,slots,w,h,TRAIL,blocksByIndex)) bad();
    return d;
  }
  function checksum(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }
  function decodeSave(raw) {
    if (typeof raw !== 'string' || raw.length > MAX_SAVE_CHARS) throw Error('ファイルが大きすぎます');
    const d = JSON.parse(raw);
    if (d?.integrity !== undefined) {
      const { integrity, ...payload } = d;
      if (integrity !== checksum(JSON.stringify(payload))) throw Error('セーブの整合性を確認できません');
    }
    return validateSave(d);
  }
  // Sign the exact JSON already used for unchanged-save detection.
  // Decode the final bytes before any storage write, including size and schema checks.
  function encodePayload(body) {
    const raw = body.slice(0, -1) + ',"integrity":"' + checksum(body) + '"}';
    decodeSave(raw);
    return raw;
  }
  function encodeSave(d) {
    validateSave(d);
    const { integrity, ...payload } = d;
    return encodePayload(JSON.stringify(payload));
  }
  return { validateSave, decodeSave, encodeSave, encodePayload };
}
