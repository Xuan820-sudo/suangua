(function () {
  const trigramMap = {
    "111": { name: "乾", symbol: "☰" },
    "000": { name: "坤", symbol: "☷" },
    "100": { name: "震", symbol: "☳" },
    "011": { name: "巽", symbol: "☴" },
    "010": { name: "坎", symbol: "☵" },
    "101": { name: "离", symbol: "☲" },
    "001": { name: "艮", symbol: "☶" },
    "110": { name: "兑", symbol: "☱" }
  };

  const palaceTexts = ["乾宫", "坤宫", "震宫", "巽宫", "坎宫", "离宫", "艮宫", "兑宫"];

  const typeAdvice = {
    综合: "整体运势与心境相连，心正则运开，心躁则机乱。此卦更多是在提醒你顺势、守心、择时而行。",
    事业: "事业上宜审时度势，主动与稳健并行，切忌急躁冒进。先理清主次，再定行动路线。",
    财运: "财运讲究开源节流，近期宜稳，不宜贪快逐利。若涉及投资合作，务必先看风险后看收益。",
    感情: "感情贵在真诚沟通，若有误会应尽快化解。比起猜测，更重要的是把真实想法说清楚。",
    学业: "学业宜静心专注，按部就班，自见成效。不要贪多，先把最关键的知识点吃透。",
    健康: "健康重在作息规律与情绪调养，不可过劳。很多状态问题并非大病，而是长期耗损。"
  };

  const stickFortunes = [
    "上上签：云开月明，所求渐顺。",
    "上签：贵人将近，宜把握良机。",
    "中上签：先难后易，守心待时。",
    "中签：平稳为上，不可强求。",
    "中下签：宜静不宜动，谨言慎行。",
    "下签：多有反复，需修心养性。"
  ];

  const el = {
    name: document.getElementById("name"),
    type: document.getElementById("type"),
    question: document.getElementById("question"),
    birth: document.getElementById("birth"),
    guaName: document.getElementById("guaName"),
    guaSymbol: document.getElementById("guaSymbol"),
    meta: document.getElementById("meta"),
    lines: document.getElementById("lines"),
    resultBox: document.getElementById("resultBox"),
    coinWrap: document.getElementById("coinWrap"),
    coinText: document.getElementById("coinText"),
    tube: document.getElementById("tube"),
    stickText: document.getElementById("stickText"),
    secretLayer: document.getElementById("secretLayer"),
    musicBtn: document.getElementById("musicBtn"),
    bgMusic: document.getElementById("bgMusic"),
    btnAuto: document.getElementById("btnAuto"),
    btnCoin: document.getElementById("btnCoin"),
    btnStick: document.getElementById("btnStick"),
    btnSecret: document.getElementById("btnSecret")
  };

  function buildLines(bits) {
    el.lines.innerHTML = "";
    bits.split("").forEach(bit => {
      const line = document.createElement("div");
      line.className = "line " + (bit === "1" ? "yang" : "yin");
      if (bit === "1") {
        line.innerHTML = "<span></span>";
      } else {
        line.innerHTML = "<span></span><span></span>";
      }
      el.lines.appendChild(line);
    });
  }

  function getSeedFromText(text) {
    let seed = 0;
    for (let i = 0; i < text.length; i++) {
      seed = (seed * 31 + text.charCodeAt(i)) % 1000000007;
    }
    return seed;
  }

  function seededBits(seed, len = 6) {
    let bits = "";
    for (let i = 0; i < len; i++) {
      seed = (seed * 9301 + 49297) % 233280;
      bits += (seed / 233280 > 0.5 ? "1" : "0");
    }
    return bits;
  }

  function getFallbackName(bits) {
    const lower = bits.slice(0, 3);
    const upper = bits.slice(3, 6);
    const lowerTri = trigramMap[lower] || { name: "未知", symbol: "?" };
    const upperTri = trigramMap[upper] || { name: "未知", symbol: "?" };
    return {
      name: `${upperTri.name}${lowerTri.name}卦`,
      symbol: `${upperTri.symbol} ${lowerTri.symbol}`,
      upperTri,
      lowerTri
    };
  }

  function getGuaInfo(bits) {
    const data = window.GUA64_DATA && window.GUA64_DATA[bits];
    if (data) {
      return {
        ...data,
        upperTri: trigramMap[bits.slice(3, 6)],
        lowerTri: trigramMap[bits.slice(0, 3)]
      };
    }
    return getFallbackName(bits);
  }

  function getAdviceByType(info, type) {
    if (!info) return typeAdvice[type] || typeAdvice["综合"];
    if (type === "事业") return info.career || typeAdvice[type];
    if (type === "财运") return info.wealth || typeAdvice[type];
    if (type === "感情") return info.love || typeAdvice[type];
    if (type === "学业") return info.study || typeAdvice[type];
    if (type === "健康") return info.health || typeAdvice[type];
    return info.overall || typeAdvice["综合"];
  }

  function renderResult(bits, method) {
    const name = el.name.value.trim() || "有缘人";
    const type = el.type.value;
    const question = el.question.value.trim();
    const birth = el.birth.value.trim();

    const info = getGuaInfo(bits);
    const palace = palaceTexts[(bits.match(/1/g) || []).length % palaceTexts.length];
    const advice = getAdviceByType(info, type);

    el.guaName.textContent = info.name || "未知卦";
    el.guaSymbol.textContent = info.symbol || "☯";

    el.meta.innerHTML = `
      <span class="badge">${method}</span>
      <span class="badge">${palace}</span>
      <span class="badge">上卦：${(info.upperTri && info.upperTri.name) || info.upper || "未知"}</span>
      <span class="badge">下卦：${(info.lowerTri && info.lowerTri.name) || info.lower || "未知"}</span>
      <br>
      ${name} · 所问：${type}
      ${question ? " · 心念：" + escapeHtml(question) : ""}
      ${birth ? " · 生辰：" + escapeHtml(birth) : ""}
    `;

    buildLines(bits);

    el.resultBox.innerHTML = `
      <p><strong>卦象：</strong>${escapeHtml(info.name || "未知卦")}</p>
      <p><strong>卦辞：</strong>${escapeHtml(info.guaci || "天机流转，万象未定。")}</p>
      <p><strong>象辞：</strong>${escapeHtml(info.xiang || "观其势，明其理，守其中。")}</p>
      <p><strong>卦意：</strong>${escapeHtml(info.overall || "此卦寓意变化之中见机缘，宜明势、守心、慎行。")}</p>
      <p><strong>${type}解读：</strong>${escapeHtml(advice)}</p>
      <p><strong>天机点化：</strong>凡占得此象，重在顺势而为。若心浮，则象乱；若心定，则机明。眼前之事不必尽问吉凶，更应反观自身取舍与时运配合。</p>
      <p><strong>建议：</strong>可先定一事为先，减少分神；若遇阻滞，不妨缓行三日，再观局势。</p>
    `;
  }

  function autoDivine() {
    const now = new Date();
    const text = [
      el.name.value.trim(),
      el.type.value,
      el.question.value.trim(),
      el.birth.value.trim(),
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      now.getHours(),
      now.getMinutes()
    ].join("|");

    const seed = getSeedFromText(text);
    const bits = seededBits(seed, 6);
    renderResult(bits, "当前时辰起卦");
  }

  function coinDivine() {
    const coins = el.coinWrap.querySelectorAll(".coin");
    coins.forEach(c => {
      c.classList.remove("flip");
      void c.offsetWidth;
      c.classList.add("flip");
    });

    const lineValue = [];
    const textInfo = [];

    setTimeout(() => {
      for (let i = 0; i < 6; i++) {
        let sum = 0;
        const detail = [];
        for (let j = 0; j < 3; j++) {
          const v = Math.random() > 0.5 ? 3 : 2;
          sum += v;
          detail.push(v === 3 ? "正" : "反");
        }
        const bit = (sum === 7 || sum === 9) ? "1" : "0";
        lineValue.push(bit);
        textInfo.push(`第${i + 1}爻：${detail.join(" / ")} → ${bit === "1" ? "阳" : "阴"}`);
      }

      const bits = lineValue.join("");
      el.coinText.textContent = textInfo.join("；");
      renderResult(bits, "铜钱起卦");
    }, 850);
  }

  function drawStick() {
    el.tube.classList.remove("tube-anim", "shake");
    void el.tube.offsetWidth;
    el.tube.classList.add("tube-anim", "shake");

    setTimeout(() => {
      const signNo = Math.floor(Math.random() * 100) + 1;
      const fortune = stickFortunes[Math.floor(Math.random() * stickFortunes.length)];
      el.stickText.textContent = `第 ${signNo} 签 · ${fortune}`;

      const seed = getSeedFromText(fortune + signNo + (el.question.value || ""));
      const bits = seededBits(seed, 6);
      renderResult(bits, "灵签演卦");
    }, 1200);
  }

  function showSecret() {
    el.secretLayer.classList.add("show");
  }

  function hideSecret() {
    el.secretLayer.classList.remove("show");
  }

  function toggleMusic() {
    const audio = el.bgMusic;
    const btn = el.musicBtn;

    if (!audio.querySelector("source").getAttribute("src")) {
      alert("没有检测到音频文件。你可以把古琴音乐放到 assets/audio/guqin.mp3");
      return;
    }

    if (audio.paused) {
      audio.play()
        .then(() => {
          btn.textContent = "❚❚";
        })
        .catch(() => {
          alert("浏览器阻止了自动播放，请再点击一次音乐按钮。");
        });
    } else {
      audio.pause();
      btn.textContent = "♫";
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (m) {
      return ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[m];
    });
  }

  function bindEvents() {
    el.btnAuto.addEventListener("click", autoDivine);
    el.btnCoin.addEventListener("click", coinDivine);
    el.btnStick.addEventListener("click", drawStick);
    el.btnSecret.addEventListener("click", showSecret);
    el.secretLayer.addEventListener("click", hideSecret);
    el.musicBtn.addEventListener("click", toggleMusic);
  }

  function init() {
    bindEvents();
    autoDivine();
  }

  document.addEventListener("DOMContentLoaded", init);
})();