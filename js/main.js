/* =========================================================
   피카플레이 2.0 이벤트 페이지 — main.js (의존성 없음)
   ========================================================= */
(function () {
  'use strict';

  var PLAY = 'https://play.google.com/store/apps/details?id=com.mediaweb.picaplay&hl=ko';
  var APP = 'https://apps.apple.com/kr/app/%ED%94%BC%EC%B9%B4%ED%94%8C%EB%A0%88%EC%9D%B4/id1434266163';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var W = function () { return window.innerWidth; };
  var isMobile = function () { return W() < 768; };
  var heroPinned = function () { return W() >= 1024; };
  var stickTop = function () { return (W() < 768 ? 60 : 72) + (W() < 1100 ? 48 : 60); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cl = function (v) { return Math.min(1, Math.max(0, v)); };
  var ss = function (v) { return v * v * (3 - 2 * v); };

  /* ---------- 1. 움직이는 그라데이션 배경 ---------- */
  if (window.Grainient) {
    window.Grainient($('#heroBg'), {
      colors: ['#181818', '#181818', '#181818', '#181818', '#181818', '#2a1509', '#7a2a0c', '#e8600f'],
      angle: 180, flow: 0.8, speed: 1.2, silk: 0.35, grainAmount: 0.03, grainSize: 1
    });
  }

  /* ---------- 2. 히어로 스크롤 연출 (PC ≥1024)
     인트로 문구 사이에 주황 박스 → 세로로 길어짐 → 화면 전체로 커짐(문구는 좌우로 밀려나며 사라짐)
     → 박스 안(메인 히어로)에서 폰이 커지다 우측 이동 → 좌측에서 타이틀·카피·버튼 등장 ---------- */
  var heroStage = $('#heroStage'), heroSec = $('#hero');
  var title = $('#heroTitle'), phone = $('#heroPhone'), hint = $('#heroHint'), intro = $('#heroIntro');
  var box = $('#heroBox'), boxTint = $('#heroBoxTint'), neon = $('#heroNeon');
  var feat = $('#heroFeat'), featItems = $$('#heroFeat .hf-item'), heroCopy = $('.hero-copy'), pop = $('#heroPop'), pop2 = $('#heroPop2'), pop3 = $('#heroPop3'), mates = $$('#heroMates .hmt'), coins = $$('#heroCoins .hcn'), mileScr = $('#heroMileScreen'), mateScr = $('#heroMateScreen'), qrScr = $('#heroQrScreen'), qrScan = $('#heroPop2 .hq-scan'), wallet = document.getElementById('heroWallet'), popIn = document.querySelector('.hero-pop-in'), tiltDim = $('#heroTiltDim'), featIdx = -1;
  var FEAT_VH = 3.2;   // 기능 소개 4개 섹션에 쓰는 스크롤 길이(화면 높이 배수) — CSS .hero 높이 620vh와 짝
  // 섹션 4 코인: 박스(677x827) 좌표의 도착 위치(x,y), 시작/도착 회전, 튀어나오는 시점(k)
  // 섹션 3 메이트 프로필: 도착 위치(x,y), 튀어나오는 시점(k) — 섹션 끝(2.3~)에 다시 화면 속으로 들어감
  var HERO_MATES = [{ x: 40, y: 250, t: 1.92 }, { x: 640, y: 520, t: 2.0 }, { x: 70, y: 650, t: 2.08 }];
  var HERO_COINS = [{ x: 70, y: 230, r0: -160, r: 6, t: 2.76 }, { x: 640, y: 360, r0: 150, r: 10, t: 2.84 }, { x: 60, y: 640, r0: -200, r: -10, t: 2.68 }];
  function backOut(t) { var s = 1.6; t -= 1; return t * t * ((s + 1) * t + s) + 1; }
  var tilt = $('#heroTilt'), tiltBox = $('#heroTiltBox'), heroScr = $('#heroScreen');
  var heroWingHide = true;
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  function rel(el, root) {
    var x = 0, y = 0, n = el;
    while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  }

  // 토스 기준 기울기값 (게임카드 화면에 그대로 적용)
  var TOSS = { rx: 21, ry: -2, rz: 11.5, sy: 1.03 };

  // 두께감 있는 폰 (토스 구조): 677×827 기준 박스를 정면 폰 마지막 크기에 맞게 줄이고 같은 자리에 놓음
  var tiltKey = '', TG = { f: 1, x: 0, y: 0 };   // TG: 두께감 폰 박스 배율·위치 (정면 폰이 마지막에 맞춰 들어갈 목표)
  function tiltLayout() {
    var sw = heroScr.offsetWidth, sh = heroScr.offsetHeight, hv = tilt.parentNode, key = sw + 'x' + sh + 'x' + hv.clientWidth;
    if (key === tiltKey) return;   // 크기가 같으면 다시 계산하지 않음
    tiltKey = key;
    var fw = 0.86 * sh / 1.4603 * 1938 / 1429;          // 정면 폰 마지막 크기에 맞춘 폰 이미지 전체 폭
    var f = fw / (827 * 1938 / 2379);                     // 토스 기준 박스 → 페이지 크기 배율
    var fh = fw * 2379 / 1938;
    tilt.style.width = 677 * f + 'px'; tilt.style.height = 827 * f + 'px';
    TG.f = f; TG.x = hv.clientWidth / 2 - 0.504 * fw; TG.y = hv.clientHeight / 2 - 0.472 * fh;
    tilt.style.left = TG.x + 'px';   // 폰 화면 중심이 정면 폰 자리에 오도록
    tilt.style.top = TG.y + 'px';
    tiltBox.style.transform = 'scale(' + f + ')';
  }

  function heroApply() {
    if (!heroPinned()) {
      [title, phone].forEach(function (el) { el.style.transform = ''; el.style.opacity = ''; el.style.filter = ''; });
      box.style.clipPath = ''; boxTint.style.opacity = ''; tilt.style.opacity = ''; neon.style.cssText = '';
      $$('[data-iline]').forEach(function (el) { el.style.transform = ''; el.style.opacity = ''; el.style.filter = ''; });
      $$('[data-hfade]').forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; el.style.filter = ''; el.style.pointerEvents = ''; });
      $$('.hdecor').forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; });
      $$('#heroScreen .hs-card').forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; });
      heroCopy.style.transform = ''; feat.style.cssText = ''; pop.style.cssText = ''; pop2.style.cssText = ''; pop3.style.cssText = ''; coins.forEach(function (el) { el.style.cssText = ''; }); mates.forEach(function (el) { el.style.cssText = ''; $('.hmt-b', el).style.transform = ''; }); mileScr.style.cssText = ''; mateScr.style.cssText = ''; qrScr.style.cssText = ''; wallet.style.transform = ''; wallet.style.opacity = ''; wallet.style.filter = ''; popIn.style.clipPath = ''; qrScan.style.opacity = ''; tiltDim.style.opacity = '';
      heroWingHide = false;
      return;
    }
    var st = stickTop(), r = heroSec.getBoundingClientRect(), D = r.height - (window.innerHeight - st);
    // 페이지 맨 위에서는 항상 0에서 시작 (상단 바 높이가 달라도)
    var vh = window.innerHeight, scrolled = Math.min(st, r.top + window.scrollY) - r.top, DI = D - FEAT_VH * vh;
    var p = DI > 0 ? cl(scrolled / DI) : 0;              // 메인 히어로 연출 진행도
    var k = Math.max(0, (scrolled - DI) / vh);         // 기능 소개 진행도 (화면 높이 단위, 0 ~ 3.2)
    var eo = ss(cl(k / 0.18)),                         // 첫 스크롤: 서브·버튼 먼저 사라지고
        e = ss(cl((k - 0.12) / 0.3));                  // 이어서 기능 목록 나타남
    var tall = ss(cl((p - 0.02) / 0.16)),  // 박스 세로로 길어짐
        g = ss(cl((p - 0.18) / 0.3)),      // 박스 화면 전체로 커짐
        po = ss(cl((p - 0.1) / 0.05)),     // 박스 안 폰 나타남
        m = ss(cl((p - 0.5) / 0.2)),       // 폰 우측 이동
        d = cl((p - 0.04) / 0.3);          // 꾸밈 요소 흩어짐
    var Wd = heroStage.clientWidth, H = heroStage.clientHeight;

    // 박스: 첫 화면엔 없음 → 스크롤하면 문구 사이 틈에서 나와 세로로 긴 박스 → 화면 전체 (가운데도 화면 정중앙으로 이동)
    var ils = $$('[data-iline]', intro), l0 = rel(ils[0], heroStage), l1 = rel(ils[1], heroStage);
    var gx = (l0.x + l0.w + l1.x) / 2, gy = l0.y + l0.h / 2, gap = (l1.x - l0.x - l0.w) / 2;
    var cx = lerp(gx, Wd / 2, g), cy = lerp(gy, H / 2, g);
    var bw = lerp(lerp(0, H * 0.26, tall), Wd, g),
        bh = lerp(lerp(l0.h * 0.82, H * 0.72, tall), H, g),
        br = Math.min(bw / 2, 40) * (1 - g);
    var bt = cy - bh / 2, bl = cx - bw / 2;
    box.style.clipPath = 'inset(' + bt + 'px ' + (Wd - bl - bw) + 'px ' + (H - bt - bh) + 'px ' + bl + 'px round ' + br + 'px)';
    boxTint.style.opacity = '1'; // 박스 안 배경(PC방 사진)은 끝까지 유지 = 메인 히어로 배경
    // 네온: 박스와 같은 자리·크기로 테두리에 붙음. 스크롤 시작하면 켜지고, 박스가 화면을 채워갈수록 사라짐
    neon.style.transform = 'translate(' + bl + 'px,' + bt + 'px)';
    neon.style.width = bw + 'px'; neon.style.height = bh + 'px'; neon.style.borderRadius = br + 'px';
    neon.style.opacity = p > 0.002 ? String(1 - ss(cl((g - 0.35) / 0.45))) : '0';

    // 인트로 문구: 박스가 넓어지는 만큼 좌우로 밀려나며 사라짐
    var off = Math.max(0, bw / 2 + 24 - gap), io = 1 - ss(cl((g - 0.25) / 0.45));
    ils.forEach(function (ln, i) {
      ln.style.transform = 'translateX(' + (i ? off + (cx - gx) : -off + (cx - gx)) + 'px)';
      ln.style.opacity = String(io);
      ln.style.filter = 'blur(' + ((1 - io) * 8) + 'px)';
    });

    // 폰: 처음엔 대각선으로 눕혀진 채 확대돼 일부만 보임 → 스크롤하며 진해지면서 정면으로 일어섬 → 제자리(우측)로
    var pb = rel(phone, heroStage), sBig = Math.min(1.35, (H * 0.86) / pb.h);
    var sIn = Math.min(sBig, (bh * 0.78) / pb.h, (bw * 0.78) / pb.w);
    var u = ss(cl((p - 0.1) / 0.36));               // 눕힘 → 정면 (박스가 다 커질 즈음 완료)
    var ps = lerp(sIn * lerp(1.9, 1, u), 1, m);     // 확대 상태에서 점점 원래 크기로
    var ptx = cx - (pb.x + pb.w / 2), pty = cy - (pb.y + pb.h / 2) + (1 - u) * bh * 0.08;
    var q = ss(cl((p - 0.56) / 0.3));               // 마지막: 정면 → 비스듬히 기울어짐
    var tx = ptx * (1 - m), ty = pty * (1 - m);
    // 정면 폰: 마지막에 두께감 폰 화면과 똑같은 자리·크기·기울기(토스값, 원근 없음)로 맞춰 들어감 → 그 상태에서 두께감 폰으로 바뀜
    tiltLayout();
    var pw = phone.offsetWidth, ph = phone.offsetHeight;
    var dx = TG.x + 329.3 * TG.f - (phone.offsetLeft + pw / 2),   // 두께감 폰 화면 중심(토스 박스 기준 329.3, 426)까지 거리
        dy = TG.y + 426 * TG.f - (phone.offsetTop + ph / 2);
    var kx = 332 * TG.f / (0.92 * pw), ky = 745 * TG.f / (0.9623 * ph);   // 정면 폰 화면 → 두께감 폰 화면 크기 비율
    var persp = pb.h * 2.3 / Math.max(1 - q, 0.002);   // 기울수록 원근이 사라져 토스처럼 평평하게
    phone.style.transform = 'translate(' + (tx + dx * q) + 'px,' + (ty + dy * q) + 'px) perspective(' + persp + 'px)' +
      ' rotateX(' + (TOSS.rx * q) + 'deg) rotateY(' + (TOSS.ry * q) + 'deg) rotateZ(' + (TOSS.rz * q) + 'deg) scaleY(' + (1 + (TOSS.sy - 1) * q) + ')' +
      ' rotateX(' + (58 * (1 - u)) + 'deg) rotateZ(' + (-38 * (1 - u)) + 'deg) scale(' + (ps * lerp(1, kx, q)) + ',' + (ps * lerp(1, ky, q)) + ')';   // 처음 눕힘 → 정면 → 두께감 폰 화면에 맞춤
    // 기울어지는 도중에 두께감 있는 폰으로 자연스럽게 바뀜
    var tq = ss(cl((q - 0.8) / 0.2));   // 정면 폰이 두께감 폰 화면에 거의 맞춰진 뒤 바뀜
    phone.style.opacity = String(po * lerp(0.35, 1, ss(cl((p - 0.1) / 0.3))) * (1 - tq));
    tilt.style.opacity = String(tq);

    // 폰 화면 속 월렛 카드: 폰이 일어서는 동안 아래에서 한 장씩 올라와 쌓임
    $$('#heroScreen .hs-card').forEach(function (el, i) {
      var k = ss(cl((p - 0.18 - i * 0.03) / 0.14));
      el.style.transform = 'translateY(' + ((1 - k) * 160) + '%)';
      el.style.opacity = String(k);
    });

    // 좌측 카피: 왼쪽에서 순서대로 떠오름 (슬로건 → 타이틀 → 서브 → 버튼)
    function fromLeft(el, start) {
      var t = ss(cl((p - start) / 0.18));
      el.style.transform = 'translateX(' + ((1 - t) * -80) + 'px)';
      el.style.opacity = String(t);
      el.style.filter = 'blur(' + ((1 - t) * 6) + 'px)';
      return t;
    }
    fromLeft(title, 0.68);
    var f = 0;
    $$('[data-hfade]').forEach(function (el, i) {
      f = fromLeft(el, [0.64, 0.72, 0.76][i] || 0.76);
      el.style.opacity = String(f * (1 - eo));
      el.style.pointerEvents = f * (1 - eo) < 0.5 ? 'none' : '';
    });
    $$('.hdecor').forEach(function (el) {
      var dx = Number(el.getAttribute('data-dx')), dy = Number(el.getAttribute('data-dy'));
      el.style.opacity = String(1 - d);
      el.style.transform = 'translate(' + (dx * d * Wd * 0.18) + 'px,' + (dy * d * H * 0.25) + 'px) scale(' + (1 - 0.25 * d) + ')';
    });
    // ▼ 기능 소개 (타이틀·두께감 폰은 그대로, 아래 목록과 폰 화면 내용만 바뀜)
    var ttl = title.offsetTop + title.offsetHeight;
    feat.style.top = (ttl + 40) + 'px';
    feat.style.opacity = String(e);
    feat.style.transform = 'translateY(' + ((1 - e) * 24) + 'px)';
    feat.style.pointerEvents = e > 0.5 ? 'auto' : 'none';
    // 타이틀+목록 묶음이 화면 세로 가운데 오도록 위로 올림
    var shift = (ttl + 40 + feat.offsetHeight - heroCopy.offsetHeight) / 2;
    heroCopy.style.transform = 'translateY(' + (-Math.max(0, shift) * ss(cl(k / 0.42))) + 'px)';
    var idx = k < 0.9 ? 0 : k < 1.7 ? 1 : k < 2.5 ? 2 : 3;
    // 펼쳐진 항목 아래 진행 바: 그 섹션 안에서 얼마나 스크롤했는지
    var secA = [0.3, 0.9, 1.7, 2.5][idx], secB = [0.9, 1.7, 2.5, 3.2][idx];
    featItems[idx].style.setProperty('--hfp', cl((k - secA) / (secB - secA)).toFixed(3));
    if (idx !== featIdx) { featIdx = idx; featItems.forEach(function (li, i) { li.classList.toggle('is-on', i === idx); }); }
    // 섹션 1: 폰 화면에서 게임카드가 공중으로 떠오름 (화면 가운데, 그림자), 섹션 2로 넘어가며 들어감
    var c1 = ss(cl((k - 0.05) / 0.45)) * (1 - ss(cl((k - 0.7) / 0.18)));
    pop.style.opacity = String(cl(c1 * 1.6));
    pop.style.transform = 'translate(-50%,-50%) translate(' + (-4 * c1) + '%,' + (-3 * c1) + '%) scale(' + lerp(0.86, 1.06, c1) + ')';
    pop.style.filter = 'drop-shadow(' + (-10 * c1) + 'px ' + (34 * c1) + 'px ' + (40 * c1) + 'px rgba(0,0,0,' + (0.55 * c1) + '))';
    // 화면 전환: 목록처럼 위로 — 지금 화면은 위로 밀려 나가고 다음 화면이 아래에서 밀고 올라옴
    var a2 = ss(cl((k - 0.9) / 0.18)), a3 = ss(cl((k - 1.7) / 0.18)), a4 = ss(cl((k - 2.5) / 0.18));
    var y2 = (1 - a2) * 100 - a3 * 100, y3 = (1 - a3) * 100 - a4 * 100, y4 = (1 - a4) * 100;   // 화면 높이 대비 %
    // 나가는 화면은 어둡고 희미하게 (다음 화면에 시선이 가도록)
    var outO = function (t) { return String(1 - 0.7 * t); }, outF = function (t) { return t > 0.001 ? 'brightness(' + (1 - 0.55 * t) + ')' : ''; };
    wallet.style.transform = 'translateY(' + (-a2 * 100) + '%)';
    wallet.style.opacity = outO(a2); wallet.style.filter = outF(a2);
    qrScr.style.filter = outF(a3); mateScr.style.filter = outF(a4);
    qrScr.style.opacity = a2 > 0 && a3 < 1 ? outO(a3) : '0';   qrScr.style.transform = 'translateY(' + y2 + '%)';
    mateScr.style.opacity = a3 > 0 && a4 < 1 ? outO(a4) : '0'; mateScr.style.transform = 'translateY(' + y3 + '%)';
    mileScr.style.opacity = a4 > 0 ? '1' : '0';           mileScr.style.transform = 'translateY(' + y4 + '%)';
    // 섹션 2: 화면 속 QR이 그대로 떠올라 가운데로 (스캔 라인)
    var c2 = ss(cl((k - 1.08) / 0.3)) * (1 - ss(cl((k - 1.48) / 0.16)));
    pop2.style.opacity = a2 > 0 && a3 < 1 ? outO(a3) : '0';
    pop2.style.top = (lerp(27.3, 45, c2) + y2) + '%';
    pop2.style.width = lerp(48.8, 72, c2) + '%';
    pop2.style.filter = c2 > 0.001 ? 'drop-shadow(' + (-10 * c2) + 'px ' + (34 * c2) + 'px ' + (40 * c2) + 'px rgba(0,0,0,' + (0.55 * c2) + '))' : outF(a3);
    qrScan.style.opacity = String(ss(cl((c2 - 0.6) / 0.4)));
    // 섹션 3: 첫 번째 초대 카드가 그 자리에서 떠오름
    var c3 = ss(cl((k - 1.9) / 0.3)) * (1 - ss(cl((k - 2.28) / 0.16)));
    var c4 = ss(cl((k - 2.68) / 0.34));    // 코인 튀어나오는 동안 화면 살짝 어둡게
    pop3.style.opacity = a3 > 0 && a4 < 1 ? outO(a4) : '0';
    pop3.style.top = (lerp(40.25, 38.5, c3) + y3) + '%';
    pop3.style.width = lerp(91.05, 106, c3) + '%';
    pop3.style.filter = c3 > 0.001 ? 'drop-shadow(' + (-10 * c3) + 'px ' + (30 * c3) + 'px ' + (36 * c3) + 'px rgba(0,0,0,' + (0.5 * c3) + '))' : outF(a4);
    // 떠오른 게 없을 때(화면 전환 중)는 팝업 레이어를 화면 모양으로 잘라 화면 밖으로 안 보이게
    popIn.style.clipPath = (c1 < 0.005 && c2 < 0.005 && c3 < 0.005) ? 'inset(0 round 48px)' : 'none';
    // 섹션 4: 화면 속에서 마일리지 코인이 하나씩 튀어나옴
    HERO_COINS.forEach(function (cn, i) {
      var t = cl((k - cn.t) / 0.32), b = backOut(t), el = coins[i];
      el.style.opacity = String(ss(cl(t * 3)));
      el.style.transform = 'translate(' + lerp(329, cn.x, b) + 'px,' + lerp(440, cn.y, b) + 'px) translate(-50%,-50%) rotate(' + lerp(cn.r0, cn.r, b) + 'deg) scale(' + lerp(0.2, 1, b) + ')';
      el.style.filter = 'drop-shadow(' + (-8 * t) + 'px ' + (26 * t) + 'px ' + (24 * t) + 'px rgba(0,0,0,' + (0.45 * t) + '))';
    });
    // 섹션 3 꾸밈: 메이트 프로필이 화면에서 하나씩 튀어나오고, 이어서 리액션 말풍선이 톡
    var mBack = ss(cl((k - 2.3) / 0.14));
    HERO_MATES.forEach(function (mt, i) {
      var t = cl((k - mt.t) / 0.3), b = lerp(backOut(t), 0, mBack), el = mates[i];
      el.style.opacity = String(ss(cl(t * 3)) * (1 - mBack));
      el.style.transform = 'translate(' + lerp(329, mt.x, b) + 'px,' + lerp(430, mt.y, b) + 'px) translate(-50%,-50%) scale(' + lerp(0.2, 1, b) + ')';
      el.style.filter = 'drop-shadow(' + (-6 * b) + 'px ' + (20 * b) + 'px ' + (22 * b) + 'px rgba(0,0,0,' + (0.4 * cl(b)) + '))';
      $('.hmt-b', el).style.transform = 'scale(' + Math.max(0, backOut(cl((t - 0.5) / 0.35))) + ')';
    });
    tiltDim.style.opacity = String(Math.max(c1, c2 * 0.8, c3 * 0.6));   // 섹션 4(동전)는 화면 어둡게 하지 않음

    hint.style.opacity = String(Math.max(0, 1 - p * 5));
    heroWingHide = p < 0.5;   // 인트로(문구 사이에서 박스가 열려 화면을 채우기 전)에만 윙배너 숨김
  }

  // 기능 목록 항목 클릭 → 그 섹션 스크롤 위치로 이동
  featItems.forEach(function (li, i) {
    $('.hf-btn', li).addEventListener('click', function () {
      if (!heroPinned()) return;
      var st = stickTop(), top = heroSec.getBoundingClientRect().top + window.scrollY, vh = window.innerHeight;
      var DI = heroSec.offsetHeight - (vh - st) - FEAT_VH * vh;
      var k = [0.5, 1.3, 2.1, 2.9][i];
      window.scrollTo({ top: DI + k * vh + top - Math.min(st, top), behavior: 'smooth' });
    });
  });

  /* ---------- 3. 서비스 카드 기울기 (마우스 기기) ---------- */
  if (!reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.svc-card').forEach(function (card) {
      var inner = $('.svc-in', card);
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        inner.style.setProperty('--ry', ((x - 0.5) * 10) + 'deg');
        inner.style.setProperty('--rx', ((0.5 - y) * 8) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        inner.style.setProperty('--rx', '0deg');
        inner.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- 4. GNB 활성 메뉴 / 윙배너 ---------- */
  var gnb = $('#gnb'), wing = $('#wing');
  var menuLinks = $$('.gnb-nav a');
  function gnbApply() {
    var active = '';
    menuLinks.forEach(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.getBoundingClientRect().top < 160) active = a.getAttribute('href');
    });
    menuLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === active); });
    gnb.classList.toggle('scrolled', window.scrollY > 60);
    var hide = heroPinned() && heroWingHide;
    wing.classList.toggle('hide', hide);
  }

  /* ---------- 4-1. 가로 이동 섹션 (PC 1024 이상, 섹션1·2) ----------
     섹션 높이 = 고정 화면 높이 + 카드 줄 이동 거리 → 섹션 안에서 스크롤한 만큼 카드 줄을 왼쪽으로 이동 */
  var hsMq = window.matchMedia('(min-width:1024px)');
  var hsList = $$('.svc.is-hs').map(function (sec) {
    return { sec: sec, pin: $('.svc-pin', sec), grid: $('.svc-grid', sec), bar: $('.svc-prog i', sec), h: '' };
  });
  function hsApply() {
    hsList.forEach(function (o) {
      if (!hsMq.matches) {
        if (o.h) { o.sec.style.height = ''; o.grid.style.transform = ''; o.h = ''; }
        return;
      }
      var wrap = o.grid.parentElement, cs = getComputedStyle(wrap);
      var inner = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var travel = Math.max(0, o.grid.scrollWidth - inner);
      var hh = (o.pin.offsetHeight + travel) + 'px';
      if (hh !== o.h) { o.sec.style.height = hh; o.h = hh; }
      var pr = travel ? cl((stickTop() - o.sec.getBoundingClientRect().top) / travel) : 0;
      o.grid.style.transform = 'translate3d(' + (-pr * travel) + 'px,0,0)';
      o.bar.style.transform = 'scaleX(' + pr + ')';
    });
  }

  /* ---------- 4-2. PC방 이용: 폰 고정 + STEP 세로 목록 (PC 1024 이상) ----------
     화면 가운데(고정 헤더 아래 영역 기준)에 가장 가까운 STEP을 활성(.on) → 폰 화면도 같은 번호로 교체 */
  var flowSteps = $$('.flow-step'), flowScr = $$('.flow-scr'), flowCur = 0;
  function flowApply() {
    if (!flowSteps.length || !hsMq.matches) return;
    var st = stickTop(), mid = st + (window.innerHeight - st) / 2, best = 0, bd = Infinity;
    flowSteps.forEach(function (li, i) {
      var r = li.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    if (best === flowCur) return;
    flowScr.forEach(function (im, i) { im.classList.toggle('prev', i === flowCur); im.classList.toggle('on', i === best); });
    flowSteps.forEach(function (li, i) { li.classList.toggle('on', i === best); });
    flowCur = best;
  }

  var raf = 0;
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; heroApply(); hsApply(); flowApply(); gnbApply(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  onScroll();

  /* ---------- 5. 스크롤 진입 모션 ---------- */
  // 텍스트 블러 → 선명
  var rvio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rvio.unobserve(e.target); } });
  }, { threshold: 0.05, rootMargin: '0px 0px -2% 0px' });
  $$('[data-reveal]').forEach(function (el) { rvio.observe(el); });

  // 화면에 들어오면 .in 추가, 나가면 제거 (다시 보면 재생)
  function inOut(el, ratio, onIn, onOut) {
    if (!el) return;
    if (reduce) { onIn(); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.intersectionRatio >= ratio) onIn();
        else if (!e.isIntersecting) onOut();
      });
    }, { threshold: [0, ratio] }).observe(el);
  }

  /* ---------- 6. 메뉴 스크롤 이동 (GNB 높이만큼 보정) ---------- */
  function scrollToId(id) {
    var el = document.getElementById(id); if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - stickTop() + 1, behavior: 'smooth' });
  }
  $$('[data-scroll]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); scrollToId(a.getAttribute('href').slice(1)); });
  });

  /* ---------- 7. 앱 다운로드 / QR 팝업 ---------- */
  var modal = $('#qrModal');
  function setQr(open) { modal.classList.toggle('open', open); document.body.style.overflow = open ? 'hidden' : ''; }
  function download() {
    if (!isMobile()) return setQr(true); // PC: QR 팝업
    var ua = navigator.userAgent || '';
    if (/android/i.test(ua)) window.open(PLAY, '_blank');
    else if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) window.open(APP, '_blank');
    else scrollToId('download');
  }
  $$('[data-download]').forEach(function (b) { b.addEventListener('click', download); });
  $$('[data-qr-open]').forEach(function (b) { b.addEventListener('click', function () { setQr(true); }); });
  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-qr-close')) setQr(false); });
  $('.modal-close').addEventListener('click', function () { setQr(false); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') setQr(false); });
})();
