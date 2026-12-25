/**
 * 集計の本体。Google のサービスを使わないので、
 * Apps Script・Node.js の試験・ブラウザの見本で同じファイルがそのまま動く。
 *
 * 約束：読んだ行は、必ず「集計に入れた」か「要確認に出した」のどちらかになる。
 * 迷う行は、数えずに理由をつけて要確認に出す。
 */

var COLUMN_NAMES = {
  date: ['日付', '売上日', '取引日', '年月日'],
  item: ['商品名', '商品', '品名', '品目'],
  amount: ['売上金額', '金額', '売上', '税込金額', '税抜金額'],
  slip: ['伝票番号', '伝票no', '伝票']
};
var COLUMN_LABELS = { date: '日付', item: '商品', amount: '金額', slip: '伝票番号' };

/** 全角と半角、前後の空白をそろえる */
function normalizeText(value) {
  if (value === null || value === undefined) return '';
  return String(value).normalize('NFKC').replace(/\s+/g, ' ').trim();
}

/** 「①」「²」のように、そろえると普通の数字に化ける文字があるか */
function hasDisguisedDigit(value) {
  return Array.from(String(value)).some(function (ch) {
    return !/[0-9０-９]/.test(ch) && /[0-9]/.test(ch.normalize('NFKC'));
  });
}

/** 「合計」「小 計」「【合計】」「10月分計」「店舗計（税込）」「TOTAL」のような、まとめの行か */
function isTotalLabel(value) {
  var text = normalizeText(value).replace(/\([^)]*\)/g, '').replace(/[\s:【】\[\]「」]/g, '');
  if (/合計|小計|総計|累計|月度計$|合算$|総額$|total/i.test(text)) return true;
  // 「計」で終わる言葉はまとめの行とみなす。時計や体重計などの品物は除く
  return /計$/.test(text) && !/(時計|体重計|体温計|温度計|湿度計|角度計|速度計|血圧計|気圧計|歩数計|流量計|線量計)$/.test(text);
}

/** 見出しの「税込」「税抜」 */
function taxKind(header) {
  var m = normalizeText(header).match(/税込|税抜/);
  return m ? m[0] : '';
}

/** 日付を {year, month, day} にする。読めない時は {error} */
function parseDate(value) {
  var text = normalizeText(value);
  if (!text) return { error: '日付が空' };
  if (hasDisguisedDigit(value)) return { error: '日付が読めない' };
  var m = text.match(/^(\d{4})\s*[\/\-.年]\s*(\d{1,2})\s*[\/\-.月]\s*(\d{1,2})\s*日?$/);
  var year;
  if (m) {
    year = Number(m[1]);
  } else {
    m = text.match(/^(?:令和|R)\s*(\d{1,2}|元)\s*[\/\-.年]\s*(\d{1,2})\s*[\/\-.月]\s*(\d{1,2})\s*日?$/i);
    if (m) {
      year = 2018 + (m[1] === '元' ? 1 : Number(m[1]));
      // 令和は2019年5月1日から
      if (year < 2019 || (year === 2019 && Number(m[2]) < 5)) return { error: '暦に無い日付' };
    }
  }
  if (!m) {
    if (/^\d{1,2}\s*[\/\-.月]\s*\d{1,2}\s*日?$/.test(text)) return { error: '日付に年がない' };
    return { error: '日付が読めない' };
  }
  var month = Number(m[2]);
  var day = Number(m[3]);
  var check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return { error: '暦に無い日付' };
  }
  return { year: year, month: month, day: day };
}

/** 金額を整数の円にする。返品は「-」「▲」「△」「(1,200)」のどれでもマイナス */
function parseAmount(value) {
  var text = normalizeText(value);
  if (!text) return { error: '金額が空' };
  // 「1200①」を12001円、「1200 300」を1200300円と読まない
  if (hasDisguisedDigit(value) || /[\d,]\s+[\d,]/.test(text)) return { error: '金額が読めない' };
  text = text.replace(/\s/g, '');
  var negative = false;
  var paren = text.match(/^\((.+)\)$/);
  if (paren) {
    negative = true;
    text = paren[1];
  }
  text = text.replace(/[−－―‐ー]/g, '-');
  var sign = text.match(/^[¥\\]?([-▲△])/);
  if (sign) {
    if (negative) return { error: '金額が読めない' };
    negative = true;
    text = text.replace(/[-▲△]/, '');
  }
  text = text.replace(/^[¥\\]/, '').replace(/円$/, '');
  if (!/^(\d+|\d{1,3}(,\d{3})+)$/.test(text)) return { error: '金額が読めない' };
  var yen = Number(text.replace(/,/g, ''));
  if (!Number.isSafeInteger(yen)) return { error: '金額が読めない' };
  return { yen: negative && yen !== 0 ? -yen : yen };
}

/**
 * 見出しの行から、日付・商品・金額・伝票番号の列の位置を探す。
 * 候補が2つある時（「金額」と「税込金額」など）は、選ばずに problem で返す。
 */
function findColumns(header) {
  var cells = header.map(function (h) {
    return normalizeText(h).toLowerCase().replace(/[\s.]/g, '').replace(/\((税込|税抜|円)\)$/, '');
  });
  var found = { problem: '' };
  var missing = [];
  var doubled = [];
  Object.keys(COLUMN_NAMES).forEach(function (key) {
    var at = [];
    cells.forEach(function (cell, i) {
      if (COLUMN_NAMES[key].indexOf(cell) >= 0) at.push(i);
    });
    found[key] = at.length ? at[0] : -1;
    // 「返金額」「金額(値引後)」のような似た列もあれば、どれを足すかは人が決める
    if (key === 'amount' && at.length) {
      cells.forEach(function (cell, i) {
        if (at.indexOf(i) < 0 && /金額|売上高|売上額/.test(cell)) at.push(i);
      });
    }
    if (at.length > 1) {
      doubled.push(COLUMN_LABELS[key] + 'の列が' + at.length + 'つある（' +
        at.map(function (i) { return normalizeText(header[i]); }).join('・') + '）');
    }
    if (!at.length && (key === 'date' || key === 'amount')) missing.push(COLUMN_LABELS[key]);
  });
  if (missing.length) doubled.unshift('見出しに' + missing.join('と') + 'の列がない');
  found.problem = doubled.join('・');
  return found;
}

function monthKey(date) {
  return date.year + '-' + (date.month < 10 ? '0' : '') + date.month;
}

function addTo(table, key, value) {
  table[key] = (Object.prototype.hasOwnProperty.call(table, key) ? table[key] : 0) + value;
}

/**
 * 表をまとめる。
 * @param {{name: string, values: any[][]}[]} sheets 1行目が見出しの表
 * @return 月ごと・店ごとの合計、商品ごとの合計、要確認の行、件数
 */
function summarize(sheets) {
  var months = Object.create(null);
  var byShop = Object.create(null);
  var items = Object.create(null);
  var issues = [];
  var counts = { rows: 0, counted: 0, issues: 0, blank: 0 };
  var total = 0;
  var allColumns = sheets.map(function (sheet) { return findColumns((sheet.values || [])[0] || []); });
  var taxes = sheets.map(function (sheet, i) {
    return allColumns[i].amount < 0 ? '' : taxKind(sheet.values[0][allColumns[i].amount]);
  });
  var isTaxMixed = taxes.indexOf('税込') >= 0 && taxes.indexOf('税抜') >= 0;

  sheets.forEach(function (sheet, sheetIndex) {
    var shop = sheet.name;
    var values = sheet.values || [];
    byShop[shop] = byShop[shop] || Object.create(null);
    var columns = allColumns[sheetIndex];
    // 小計の行を、言葉ではなく金額から見つけるための足し込み
    var all = { yen: 0, rows: 0 };
    var block = { yen: 0, rows: 0 };
    var seen = Object.create(null);

    values.slice(1).forEach(function (row, index) {
      var rowNumber = index + 2;
      var isBlank = row.every(function (cell) { return normalizeText(cell) === ''; });
      if (isBlank) {
        counts.blank += 1;
        return;
      }
      counts.rows += 1;

      var problem = function (reason) {
        counts.issues += 1;
        issues.push({ shop: shop, row: rowNumber, reason: reason, raw: row.map(normalizeText).join('｜') });
      };

      if (columns.problem) return problem(columns.problem);
      if (isTaxMixed && taxes[sheetIndex]) return problem('税込の表と税抜の表が混ざっている');
      if (row.some(isTotalLabel)) {
        block = { yen: 0, rows: 0 };
        return problem('合計の行（足すと二重になる）');
      }
      var date = parseDate(row[columns.date]);
      var amount = parseAmount(row[columns.amount]);
      var errors = [date.error, amount.error].filter(Boolean);
      if (errors.length) return problem(errors.join('・'));

      var item = columns.item < 0 ? '' : normalizeText(row[columns.item]);
      var slip = columns.slip < 0 ? '' : normalizeText(row[columns.slip]);
      if (slip) {
        var key = JSON.stringify([slip, date.year, date.month, date.day, item, amount.yen]);
        var whole = JSON.stringify(row.map(normalizeText));
        if (seen[key]) {
          return problem(seen[key].row + '行目と' + (seen[key].whole === whole
            ? '同じ内容' : '伝票・日付・商品・金額が同じ（ほかの欄か書き方は違う）'));
        }
        seen[key] = { row: rowNumber, whole: whole };
      }
      var sameAsSum = [all, block].some(function (sum) { return sum.rows >= 2 && sum.yen !== 0 && sum.yen === amount.yen; });
      if (sameAsSum) {
        block = { yen: 0, rows: 0 };
        return problem('上の行の合計と同じ金額（合計の行かもしれない）');
      }
      [all, block].forEach(function (sum) { sum.yen += amount.yen; sum.rows += 1; });

      var month = monthKey(date);
      months[month] = true;
      addTo(byShop[shop], month, amount.yen);
      addTo(items, item || '（商品名なし）', amount.yen);
      total += amount.yen;
      counts.counted += 1;
    });
  });

  return {
    months: Object.keys(months).sort(),
    shops: sheets.map(function (s) { return s.name; }).filter(function (n, i, all) { return all.indexOf(n) === i; }),
    byShop: byShop,
    items: Object.keys(items).map(function (name) { return { name: name, yen: items[name] }; })
      .sort(function (a, b) { return b.yen - a.yen || (a.name < b.name ? -1 : 1); }),
    issues: issues,
    counts: counts,
    total: total
  };
}

/** 「集計」シートに書く形（店×月の表）にする。右端は、集計に入れていない行の数 */
function toSummaryTable(result) {
  var header = ['店'].concat(result.months, ['合計', '要確認']);
  var issueCount = function (shop) {
    return result.issues.filter(function (i) { return i.shop === shop; }).length;
  };
  var body = result.shops.map(function (shop) {
    var cells = result.months.map(function (m) { return result.byShop[shop][m] || 0; });
    return [shop].concat(cells, [cells.reduce(function (a, b) { return a + b; }, 0), issueCount(shop)]);
  });
  var foot = ['合計'].concat(result.months.map(function (_, i) {
    return body.reduce(function (a, row) { return a + row[i + 1]; }, 0);
  }), [result.total, result.counts.issues]);
  return [header].concat(body, [foot]);
}

if (typeof module !== 'undefined') {
  module.exports = {
    normalizeText: normalizeText, parseDate: parseDate, parseAmount: parseAmount,
    findColumns: findColumns, summarize: summarize, toSummaryTable: toSummaryTable
  };
}
