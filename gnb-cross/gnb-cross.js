/**
 * 크래프트박스 <-> 피카플레이 공통 사이트 전환 GNB
 *
 * 사용법:
 *   <script src="(이 파일의 URL)" data-site="picaplay"></script>   (피카플레이 페이지)
 *   <script src="(이 파일의 URL)" data-site="craftbox"></script>   (크래프트박스 페이지)
 *
 * 이 파일과 같은 위치에 ico-craftbox.png, ico-picaplay.png 가 함께 있어야 합니다.
 * 실서버에 올릴 때는 이 폴더(gnb-cross.js + 아이콘 2개)를 통째로 CDN이나 한쪽 도메인에 올리고,
 * 양쪽 사이트 템플릿에서 위 script 태그로 불러오면 이후 수정은 이 파일 하나만 고치면 됩니다.
 */
(function () {
	var currentScript = document.currentScript;
	if (!currentScript) return;

	var site = currentScript.getAttribute('data-site'); // 'picaplay' | 'craftbox'
	var base = currentScript.src.replace(/[^/]*$/, '');

	// 폰트 (Noto Sans KR) 없으면 로드 — 양쪽 사이트 어디서 불러도 동일하게 보이도록
	if (!document.getElementById('gnb-cross-font')) {
		var pre1 = document.createElement('link');
		pre1.rel = 'preconnect';
		pre1.href = 'https://fonts.googleapis.com';
		var pre2 = document.createElement('link');
		pre2.rel = 'preconnect';
		pre2.href = 'https://fonts.gstatic.com';
		pre2.crossOrigin = 'anonymous';
		var font = document.createElement('link');
		font.id = 'gnb-cross-font';
		font.rel = 'stylesheet';
		font.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap';
		document.head.appendChild(pre1);
		document.head.appendChild(pre2);
		document.head.appendChild(font);
	}

	var style = document.createElement('style');
	style.textContent =
		'.gnb-cross{position:sticky;top:0;left:0;z-index:1000;display:flex;align-items:center;justify-content:center;gap:20px;height:60px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.04);font-family:"Noto Sans KR",sans-serif;transition:background-color .2s ease}' +
		'.gnb-cross.gnb-cross-scrolled{background:rgba(255,255,255,.82);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}' +
		'.gnb-cross a{display:flex;align-items:center;gap:10px;text-decoration:none;padding:4px 8px}' +
		'.gnb-cross-txt{text-align:left;line-height:1.3}' +
		'.gnb-cross-tag{display:block;font-size:12px;color:#888}' +
		'.gnb-cross-name{display:block;font-size:17px;font-weight:700;color:#222}' +
		'.gnb-cross a.gnb-cross-picaplay .gnb-cross-name{color:#ff8a00}' +
		'.gnb-cross a.gnb-cross-craftbox .gnb-cross-name{color:#1450c9}' +
		'.gnb-cross-ic{width:36px;height:36px;border-radius:9px}' +
		'.gnb-cross-divider{width:1px;height:26px;background:#ddd}' +
		'@media (max-width:1099px){' +
		'.gnb-cross{height:48px;gap:10px}' +
		'.gnb-cross a{gap:8px}' +
		'.gnb-cross-tag{display:none}' +
		'.gnb-cross-name{font-size:14px}' +
		'.gnb-cross-ic{width:26px;height:26px}' +
		'.gnb-cross-divider{height:20px}' +
		'}';
	document.head.appendChild(style);

	var craftboxOn = site === 'craftbox';

	function segment(cls, on, icon, alt, tag, name, href) {
		return (
			'<a class="' + cls + ' ' + (on ? 'on' : 'off') + '" href="' + href + '">' +
			'<img class="gnb-cross-ic" src="' + base + icon + '" alt="' + alt + '">' +
			'<span class="gnb-cross-txt"><span class="gnb-cross-tag">' + tag + '</span><span class="gnb-cross-name">' + name + '</span></span>' +
			'</a>'
		);
	}

	var bar = document.createElement('div');
	bar.className = 'gnb-cross';
	bar.innerHTML =
		segment('gnb-cross-craftbox', craftboxOn, 'ico-craftbox.png', '크래프트박스', '게임 리워드 플랫폼', '크래프트박스', 'https://www.craftbox.co.kr/') +
		'<span class="gnb-cross-divider"></span>' +
		segment('gnb-cross-picaplay', !craftboxOn, 'ico-picaplay.png', '피카플레이', '게이머 월렛 플랫폼', '피카플레이', 'https://www.picaplay.com/');

	document.body.insertBefore(bar, document.body.firstChild);

	function updateScrolled() {
		if (window.scrollY > 0) {
			bar.classList.add('gnb-cross-scrolled');
		} else {
			bar.classList.remove('gnb-cross-scrolled');
		}
	}
	updateScrolled();
	window.addEventListener('scroll', updateScrolled, { passive: true });
})();
