// 무료 진단 신청 창. 적은 내용은 아래 주소(구글 Apps Script)로 보내지고, 시트 저장과 메일 알림은 그쪽에서 처리
(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbxCmTMzJ97qOcWTkO8MPyVLCS3vYvWdUxkRWpQwbjI8MKfbHCV76XCV8ylvATai_0T-pw/exec';
  var form = document.getElementById('diag-form'); if (!form) return;
  var msg = form.querySelector('.d-msg'), btn = form.querySelector('button[type=submit]'), done = document.getElementById('diag-done'), opened = Date.now();
  var F = { shop: '가게 이름과 동네를 적어 주세요.', tel: '문자를 받으실 휴대폰 번호를 확인해 주세요. 예) 010-1234-5678', agree: '개인정보 수집·이용에 동의해 주세요.' };
  function bad(el, text) { msg.textContent = text; msg.hidden = false; el.setAttribute('aria-invalid', 'true'); el.focus(); }
  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); msg.hidden = true; });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (btn.disabled) return;
    var f = form.elements, shop = f.shop.value.trim(), num = f.tel.value.replace(/[^0-9]/g, '');
    if (shop.length < 2) return bad(f.shop, F.shop);
    if (!/^01\d{8,9}$/.test(num)) return bad(f.tel, F.tel);
    if (!f.agree.checked) return bad(f.agree, F.agree);
    btn.disabled = true; btn.textContent = '보내는 중입니다'; msg.hidden = true;
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
    fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: stop ? stop.signal : undefined,
      body: JSON.stringify({ shop: shop, tel: f.tel.value.trim(), memo: f.memo.value.trim(), worry: [].map.call(form.querySelectorAll('[name=worry]:checked'), function (c) { return c.value; }).join(', '), agree: true, page: form.dataset.page, trap: f.website.value, sec: Math.round((Date.now() - opened) / 1000) }) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (!r || !r.ok) throw new Error('fail'); form.reset(); form.hidden = true; done.hidden = false; done.focus(); })
      .catch(function () { msg.innerHTML = '신청이 접수됐는지 확인하지 못했습니다. 잠시 뒤 다시 누르시거나 <a href="tel:01023952736">010-2395-2736</a>으로 알려 주세요.'; msg.hidden = false; })
      .then(function () { clearTimeout(timer); btn.disabled = false; btn.textContent = '무료 진단서 신청하기'; });
  });
  // the fixed buttons step aside while the form is on screen
  var bar = document.querySelector('.floatbar'), box = document.getElementById('diag');
  if (bar && window.IntersectionObserver) new IntersectionObserver(function (e) { bar.style.visibility = e[0].isIntersecting ? 'hidden' : ''; }, { rootMargin: '0px 0px -80px 0px' }).observe(box);
})();
