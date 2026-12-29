// 무료 자료 페이지 공통 동작. 적은 내용은 이 기기 브라우저에만 저장되고 어디로도 보내지 않음
(function () {
  var KEY = 'oson-' + document.body.dataset.guide;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var data = load();
  // checklist
  var list = document.querySelector('.checks');
  if (list) {
    var boxes = [].slice.call(list.querySelectorAll('input')), num = document.getElementById('num'), bar = document.getElementById('bar');
    data.c = data.c || [];
    // place checklist: the result panel names how many are still empty
    var nh = document.getElementById('next-h'), np = document.getElementById('next-p'), h0 = nh.textContent, p0 = np.textContent;
    var result = function (done, left) {
      if (document.body.dataset.guide !== 'place') return;
      nh.textContent = !done ? h0 : left ? '빈칸이 ' + left + '개 남았어요. 같이 봐 드릴게요' : '7칸을 모두 채우셨네요';
      np.textContent = done && !left ? '사진과 키워드가 손님 눈에도 잘 들어오는지 무료로 한 번 더 봐 드립니다.' : p0;
    };
    var paint = function () { var n = boxes.filter(function (b) { return b.checked; }).length; num.textContent = boxes.length + '칸 중 ' + n + '칸'; bar.style.width = n / boxes.length * 100 + '%'; result(n, boxes.length - n); };
    boxes.forEach(function (b, i) { b.checked = !!data.c[i]; b.addEventListener('change', function () { data.c[i] = b.checked; save(data); paint(); }); });
    document.getElementById('clear').addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); data.c = []; save(data); paint(); });
    paint();
  }
  // fill-in rows
  var rows = document.getElementById('rows');
  if (rows) {
    var tpl = document.getElementById('row').innerHTML, kind = rows.dataset.kind, start = kind === 'menu' ? 5 : 3;
    var items = data.r && data.r.length ? data.r : [];
    if (!items.length) for (var k = 0; k < start; k++) items.push(kind === 'health' && !k ? { name: '사장님' } : {});
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var refresh = function () {
      var els = [].slice.call(rows.children);
      if (kind === 'health') els.forEach(function (el, i) {
        var out = el.querySelector('.out'), v = items[i].date; out.className = 'out';
        if (!v) { out.textContent = '만료일을 넣으면 갱신 시작일이 나와요.'; return; }
        var p = v.split('-'), end = new Date(+p[0], p[1] - 1, +p[2]), from = new Date(+p[0], p[1] - 1, +p[2] - 30), now = new Date(); now.setHours(0, 0, 0, 0);
        var txt = from.getFullYear() + '.' + two(from.getMonth() + 1) + '.' + two(from.getDate());
        if (end < now) { out.textContent = '만료일이 지났어요. 바로 검사를 받으세요.'; out.classList.add('now'); }
        else if (from <= now) { out.textContent = '지금 갱신하세요. (갱신 시작일 ' + txt + ')'; out.classList.add('now'); }
        else out.textContent = '갱신 시작일 ' + txt + ' → 달력에 알림으로 넣어 두세요.';
      });
      else {
        var score = items.map(function (it) { return it.name ? (it.a ? 1 : 0) + (it.b ? 1 : 0) + (it.c ? 1 : 0) : 0; }), max = Math.max.apply(null, score), tops = [];
        els.forEach(function (el, i) { var hot = max > 0 && score[i] === max; el.classList.toggle('hot', hot); if (hot) tops.push(items[i].name); el.querySelector('.out').textContent = '○ ' + score[i] + '개'; });
        document.getElementById('pick').textContent = !tops.length ? '메뉴 이름을 적고 해당하는 칸을 눌러 보세요.' : tops.length === 1 ? '먼저 2주 빼 볼 메뉴: ' + tops[0] : '○가 같은 메뉴: ' + tops.join(', ') + '. 이 중 가장 적게 팔린 것부터 보세요.';
      }
    };
    var add = function (it, i) {
      var el = document.createElement('div'); el.className = 'row'; el.innerHTML = tpl; rows.appendChild(el);
      [].forEach.call(el.querySelectorAll('[data-k]'), function (f) {
        var key = f.dataset.k, box = f.type === 'checkbox'; if (box) f.checked = !!it[key]; else f.value = it[key] || '';
        f.addEventListener(box ? 'change' : 'input', function () { it[key] = box ? f.checked : f.value; data.r = items; save(data); refresh(); });
      });
    };
    items.forEach(add); refresh();
    document.getElementById('add').addEventListener('click', function () { var it = {}; items.push(it); add(it); refresh(); });
    document.getElementById('wipe').addEventListener('click', function () { if (this.dataset.sure !== '1') { this.dataset.sure = '1'; this.textContent = '한 번 더 누르면 지워져요'; return; } try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); });
  }
  // copy buttons
  [].forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.dataset.copy), text = el.textContent, was = '복사하기';
      var ok = function () { b.textContent = '복사했어요'; setTimeout(function () { b.textContent = was; }, 2000); };
      var old = function () { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { if (document.execCommand('copy')) { ok(); return; } } catch (e) {} b.textContent = '글을 길게 눌러 복사하세요'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
    });
  });
})();
