// 홈페이지 인트로 (첨부 master1_intro_1.html 동작 이관)
// 원본은 다른 주소로 이동했지만, 여기서는 같은 페이지 안에서 인트로를 닫고 홈페이지를 보여줌.
// - 기본은 매번 인트로를 보여줌. 방문자가 '다음 방문부터 인트로 생략'을 직접 체크하고 입장해야 다음부터 생략
// - 주소에 ?intro=1 이 있으면 생략 기록을 지우고 다시 보여줌 (푸터의 '인트로 다시 보기')
// - 영상은 인트로가 보일 때만 불러오고, 화면 밖이거나 닫히면 멈춤
(() => {
  const root = document.documentElement, box = document.getElementById('m1i');
  if (!box) return;
  const KEY = 'master1.intro.skip.v1';
  const remember = box.querySelector('#m1i-remember');
  const params = new URLSearchParams(location.search);
  if (params.get('intro') === '1' || params.get('resetIntro') === '1') {
    try { localStorage.removeItem(KEY); } catch (e) {}
    root.classList.remove('m1i-off');
    history.replaceState(null, '', location.pathname + location.hash);
  }
  const videos = [...box.querySelectorAll('video')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enter = (hash) => {
    try { if (remember.checked) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {}
    videos.forEach((v) => v.pause());
    root.classList.add('m1i-off');
    const t = hash && document.querySelector(hash);
    if (t) t.scrollIntoView({ behavior: 'auto' }); else window.scrollTo(0, 0);
    window.dispatchEvent(new Event('scroll'));  // 방화문 인트로 위치 다시 계산
    const h = document.querySelector('.hd .logo, .hd a'); if (h && !t) h.focus({ preventScroll: true });
  };
  box.querySelectorAll('[data-enter]').forEach((a) => a.addEventListener('click', (e) => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#') || a.tagName === 'BUTTON') { e.preventDefault(); enter(href.length > 1 ? href : ''); }
    else { try { if (remember.checked) localStorage.setItem(KEY, '1'); } catch (er) {} }  // 다른 페이지로 이동
  }));
  if (root.classList.contains('m1i-off')) return;  // 인트로를 안 그리면 영상도 불러오지 않음
  // 영상: 보일 때만 src 연결·재생
  videos.forEach((v, i) => {
    const btn = v.parentElement.querySelector('.play');
    const icon = () => {
      btn.innerHTML = v.paused ? '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>' : '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
      btn.setAttribute('aria-label', '영상 ' + (i + 1) + (v.paused ? ' 재생' : ' 일시정지'));
    };
    v.addEventListener('play', icon); v.addEventListener('pause', icon);
    v.addEventListener('error', () => { v.style.display = 'none'; btn.disabled = true; });
    btn.addEventListener('click', () => { v.dataset.user = v.paused ? '' : 'paused'; if (v.paused) { load(v); v.play().catch(icon); } else v.pause(); });
    icon();
  });
  const load = (v) => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting && !v.dataset.user) { load(v); v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.25 });
    videos.forEach((v) => io.observe(v));
  }
})();
// 인트로가 화면에 있는 동안은 모바일 하단 고정 버튼(전화·카톡·견적)을 숨김
(() => {
  const box = document.getElementById('m1i'), root = document.documentElement;
  if (!box || root.classList.contains('m1i-off') || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([en]) => root.classList.toggle('m1i-view', en.isIntersecting && !root.classList.contains('m1i-off')),
    { threshold: 0.15 }).observe(box);
})();
