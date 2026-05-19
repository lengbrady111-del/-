const $ = (id) => document.getElementById(id);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const examCanvas = $("examCanvas");
const ectx = examCanvas.getContext("2d");

const state = {
  running: true,
  t: 0,
  mode: "single",
  examCase: "semiLongest",
  examOption: "A",
  particle: "proton",
  B: 0.8,
  speed: 2.0e6,
  angle: 0,
  mass: 1.673e-27,
  charge: 1.602e-19,
  manualProgress: false,
  boundary: "rect",
  fieldR: 150,
  judgeIndex: 0,
  entryY: 305,
  draggingEntry: false,
  examRunning: true,
  examManualProgress: false,
  examT: 0
};

const particles = {
  proton: { mass: 1.673, charge: 1, label: "质子 p+" },
  electron: { mass: 0.000911, charge: -1, label: "电子 e-" },
  alpha: { mass: 6.644, charge: 2, label: "α 粒子" }
};

const examText = {
  semiLongest: {
    title: "例1 半圆形磁场最长时间",
    body: "第 I、IV 象限内有圆心为 O、半径为 R 的右半圆形匀强磁场，粒子从 y 轴左侧平行 x 轴正方向射入，B = mv0/(2qR)。求最长时间。",
    question: "如图，在 xOy 平面的第 I、IV 象限内有圆心为 O、半径为 R 的半圆形匀强磁场，磁场垂直纸面向里。线状粒子源从 y 轴左侧沿 +x 方向不断射出质量 m、电荷量 q、速度 v0 的正粒子。已知 B = mv0/(2qR)，不计重力。所有粒子中，在磁场中运动的时间最长为多少？A. πR/6v0　B. πR/4v0　C. πR/3v0　D. πR/2v0",
    answer: ["由 qv0B = mv0²/r 得 r = 2R。", "运动时间 t = θ/2π · 2πr/v0 = θr/v0。", "圆心角最大时弦长最大，最大圆心角 αm = π/6。", "tmax = (π/6)·2R/v0 = πR/3v0，答案 C。"],
    model: "最长时间题：找最大圆心角，图中显示 αm = π/6。"
  },
  squareMulti: {
    title: "例2 正方形边界多选",
    body: "正方形 ABCD 为匀强磁场边界，AB 中点 O 附近有水平向右正粒子进入，速度范围 v0≤v≤2v0，考查出射边界与最长、最短时间。",
    question: "如图，正方形 ABCD 是匀强磁场的理想边界，边长 L，O 是 AB 的中点。AO 间有水平向右的大量正粒子进入磁场，速度 v0≤v≤2v0，q/m=2v0/(BL)。不计重力。下列说法正确的是：A. 所有粒子全部从 BC 边射出；B. 速度较大的粒子可能从 CD 间射出；C. 最长时间是 πL/v0；D. 最短时间是 πL/(6v0)。",
    answer: ["由 r=mv/qB，结合 q/m=2v0/(BL) 得 L/2≤r≤L。", "边缘轨迹可判定所有粒子从 BC 边出，A 正确，B 错。", "从 A 点进、从 B 点出时圆心角最大为 180°，tmax=T/2=πL/(2v0)，C 错。", "从 O 点进入且 r=L 时圆心角最小为 60°，tmin=πL/(6v0)，D 正确。答案 AD。"],
    model: "放缩圆 + 边界裁剪；本题要显示 180° 和 60° 两个圆心角。"
  },
  boardHit: {
    title: "例3 挡板打点范围",
    body: "x 轴上方有匀强磁场，x 轴上放置无限长挡板，P 点粒子源向各方向发射正粒子，研究打到挡板的比例和线段长度。",
    question: "x 轴上方存在垂直纸面向里的匀强磁场，x 轴上放置无限长挡板，M、N 坐标分别为(-l/2,0)、(l/2,0)，P 点坐标为(0,√3l/2)。P 点粒子源向各方向均匀发射速率 v、比荷 q/m 的正粒子。判断：A. 粒子顺时针运动；B. 若 v=√3qBl/(2m)，打到挡板上的粒子数占总数 1/2；C. 同条件下挡板上有粒子打到的线段长度为(3+√3)l/2；D. 若 v=qBl/(2m)，撤去挡板后 M、N 间各处均有粒子通过。",
    answer: ["正粒子在 B 向里时逆时针偏转，A 错。", "v=√3qBl/(2m) 时 r=√3l/2，能打板的方向角范围为 180°，占总数 1/2，B 对。", "打点两临界给出长度 √3l/2 + 3l/2 = (3+√3)l/2，C 对。", "v=qBl/(2m) 时 r=l/2，QN 段无粒子通过，D 错。答案 BC。"],
    model: "旋转圆 + 打板范围；选项 B、C、D 都可用动画查看覆盖区域。"
  },
  triangleField: {
    title: "例4 三角形磁场",
    body: "等边三角形内有匀强磁场，负粒子从 AB 中点 D 平行 BC 射入，考查是否可过点、出射边与时间。",
    question: "边长为 L 的等边三角形 ABC 内存在垂直纸面向里的匀强磁场，D 为 AB 中点。质量 m、电荷量 -q 的粒子从 D 点以速度 v 平行 BC 射入，不计重力。下列说法正确的是：A. 粒子可能从 B 点射出；B. 若垂直 BC 边射出，半径为√3L/2；C. 若从 C 点射出，运动时间为πm/(3qB0)；D. 若从 AB 边射出，速度越大时间越短。",
    answer: ["负粒子向下偏转，受 BC 限制不能到 B，A 错。", "垂直 BC 射出时半径为 D 到 BC 的距离，即 √3L/4，B 错。", "从 C 点射出时几何关系得圆心角 60°，t=(60°/360°)T=πm/(3qB0)，C 对。", "从 AB 边射出时圆心角相同，时间相同，D 错。答案 C。"],
    model: "三角边界 + 临界圆；C 项显示 60° 圆心角。"
  },
  quadrantExit: {
    title: "例5 第一象限出射",
    body: "第一象限有匀强磁场，x 轴上粒子源 P 以 30° 方向发射不同速率粒子，研究出射位置和最长时间。",
    question: "仅在 x>0、y>0 区域存在垂直纸面向里的匀强磁场。x 轴上 P 点到 O 距离 L，正粒子从 P 点沿与 x 轴成 30° 方向以不同速率射入。判断：A. x 轴出射位置可能为(2L/3,0)；B. 可能为(L/6,0)；C. 最长时间为5πm/(3Bq)；D. 最长时间为7πm/(3Bq)。",
    answer: ["画临界圆，x 轴出射位置满足 1/3L < x < L，A 对，B 错。", "圆心角最大为 300°，最长时间 tmax=(300°/360°)T=5πm/(3Bq)，C 对，D 错。答案 AC。"],
    model: "旋转/放缩结合；显示 300° 圆心角。"
  },
  semiBoundary: {
    title: "例6 半圆边界速度范围",
    body: "半圆边界与直线边界组合，粒子从 c 点垂直 ac 入射，考查最大速率和最短时间。",
    question: "匀强磁场边界如图，ab 为半圆直径，ac、bd 与 ab 共线，a、c 距离等于半径 R。带负电粒子从 c 点垂直 ac 以不同速率射入磁场。判断：A. 过半圆边界的最大速率为 3qBR/(2m)；B. 过半圆边界的最大速率为 3qBR/(2m)；C. 最短时间对应速度 qBR/(2m)；D. 最短时间为 2πm/(3qB)。",
    answer: ["能过边界的最大轨迹半径为 3R/2，因此 vmax=3qBR/(2m)，B 对。", "最短时间对应圆弧与半圆边界相切，圆心角为 120°。", "tmin=(120°/360°)T=2πm/(3qB)，D 对。答案 BD。"],
    model: "放缩圆过边界；显示 r=3R/2 与 θ=120°。"
  },
  sweptSameSpeed: {
    title: "例7 同速粒子扫过区域",
    body: "水平平板 MN 上方有匀强磁场，大量正粒子从小孔 O 沿 0° 到 180° 各方向以相同速率射入，判断阴影扫过区域。",
    question: "水平放置的平板 MN 上方有垂直纸面向里的匀强磁场，大量相同正粒子以相同速率从小孔 O 沿纸面内各个方向射入磁场区域。下列阴影表示粒子可能经过区域，正确的是哪一项？",
    answer: ["同速意味着轨迹半径 R 相同。", "从右侧 0° 到左侧 180° 调节方向时，轨迹圆心绕 O 旋转。", "只统计平板上方的磁场内轨迹，平板下方属于磁场外，用虚线提示。", "符合题意的是 A。"],
    model: "旋转圆扫过区域；A 项显示 0° 到 180° 的磁场内包络。"
  },
  sweptQuarter: {
    title: "例8 y轴粒子源出射距离与时间",
    body: "第一象限内有匀强磁场，y 轴上 S 点粒子源向右侧各方向发射相同速率负粒子，研究速度、出射距离和最长最短时间。",
    question: "如图，在直角坐标系 xOy 的第一象限内存在磁感应强度大小为 B、方向垂直纸面向里的匀强磁场，其中 y 轴位置有磁场，x 轴位置无磁场。在 y 轴上 S 处有一粒子源，它可向右侧纸面内各个方向射出速率相等、质量均为 m、电荷量均为 q 的同种带电粒子。所有粒子射出磁场时离 S 最远的位置是 x 轴上的 P 点，已知 OP=√3OS=√3d，粒子带负电，不计重力及粒子间相互作用。判断：A. 粒子的速度大小为 qBd/m；B. 沿平行 x 轴正方向射入的粒子离开磁场时的位置到 O 点的距离为 3d/2；C. 从 x 轴上射出磁场的粒子在磁场中运动的最长时间为 3πm/(2qB)；D. 从 x 轴上射出磁场的粒子在磁场中运动的最短时间为 πm/(3qB)。",
    answer: ["由答案图可知，所有粒子射出磁场时离 S 最远的位置满足 2r=SP=√(SO²+OP²)=2d，所以 r=d。", "由 qvB=mv²/r 得 v=qBd/m，A 正确。", "沿 +x 方向射入时轨迹圆圆心在 O 点，离开磁场位置到 O 点距离为 r=d，B 错误。", "从 x 轴射出磁场时，最长圆心角 α=3π/2，最短圆心角 θ=π/3，所以 C、D 正确。答案 ACD。"],
    model: "旋转圆 + 完整轨迹圆；虚线显示完整圆，红实线显示磁场内轨迹，并标注圆心角。"
  },
  circleMaxTime: {
    title: "例9 圆形磁场最长时间",
    body: "圆形磁场边界 O 点发射同速正粒子，求最长时间。核心是找最大圆心角。",
    question: "半径为 r 的圆形磁场区域内有垂直纸面向里的匀强磁场，边界 O 点有粒子源，向磁场发射各种方向、速率相同的正粒子。已知速度 v=2Bqr/m。粒子在磁场中最长时间为多少？A. πm/4Bq　B. πm/3Bq　C. πm/2Bq　D. πm/Bq",
    answer: ["由 qvB=mv²/R 得轨迹半径 R=mv/qB=2r。", "轨迹圆与磁场圆相交弦最大为磁场圆直径 2r。", "最大圆心角为 60°，t=(60°/360°)·2πm/qB=πm/(3qB)。答案 B。"],
    model: "圆形磁场最长时间；图中显示 θmax=60°。"
  },
  axisSource: {
    title: "例10 线段与半圆组合边界",
    body: "由两条水平线段和一个半圆组成边界 CDEFG，带负粒子从 C 点以与 CD 成 60° 的方向射入，研究运动时间和最大速率。",
    question: "如图所示，由两个线段和一个半圆组成的边界 CDEFG，E 为圆弧边界最低点，其余四个点与圆心在同一直线上，边界及边界上方存在垂直于纸面向里的匀强磁场，磁感应强度大小为 B。C 处有一个粒子源，能在纸面内发射速度方向与边界 CD 成 60° 角的各种速率的带负粒子，圆弧半径及 CD 距离均为 R，粒子比荷为 k。不计粒子重力及粒子间相互作用，下列说法正确的是？A. 粒子的速度越大，则粒子在磁场中运动的时间越短；B. 粒子若从 E 点飞出磁场，则粒子在磁场中运动的时间最长；C. 粒子在磁场中运动的最长时间为 π/kB；D. 粒子能从圆弧边界射出的最大速率为 √3kRB。",
    answer: ["带电粒子在磁场中圆周运动，周期 T=2π/kB 与速率无关，A 错误。", "最长时间对应轨迹圆与 CP 处边界相切，圆心角最大为 180°，不是从 E 点飞出最长，B 错误。", "最长时间 tmax=T/2=π/kB，C 正确。", "能从圆弧边界射出的最大速率对应从 F 点射出，几何关系得轨迹半径 r=√3R，所以 vmax=kBr=√3kRB，D 正确。答案 CD。"],
    model: "组合边界临界圆；与例6一样，虚线显示完整圆，红实线只显示磁场内轨迹，并标注圆心角。"
  },
  thinPlate: {
    title: "例11 探测薄板接收范围",
    body: "第二象限薄板 MN 接收粒子，O 点粒子源向上方发射，研究上下表面接收长度和最短时间。",
    question: "第二象限内放置足够长探测薄板 MN，MN 到 x 轴距离为 d，上、下表面均能接收粒子。O 点粒子源沿 x 轴上方各方向发射正粒子，速度 qBd/m。判断：A. 半径为 2d；B. 上表面接收区域长度为(√3-1)d；C. 下表面接收区域长度为√3d；D. 最短时间为πm/(6qB)。",
    answer: ["由 r=mv/qB=d，A 错。", "上表面接收范围从 d 到 √3d，长度(√3-1)d，B 对。", "下表面接收长度为 d，C 错。", "最短圆心角 60°，t=πm/(3qB)，D 错。答案 B。"],
    model: "旋转圆打板范围；B 项用动画显示上表面区域。"
  },
  semiSpeed: {
    title: "例12 半圆边界速度与最短时间",
    body: "半圆边界 ab 与直线共线，负粒子从 c 点垂直 ac 入射，考查速度范围和最短时间。",
    question: "匀强磁场边界如图，ab 为半圆直径，ac、bd 与 ab 共线，a、c 距离为 R。带负电粒子从 c 点垂直 ac 以不同速率射入磁场。判断：A. 过半圆边界最大速率为3qBR/(2m)；B. 最小速率为qBR/m；C. 最短时间粒子速率为qBR/(2m)；D. 最短时间为2πm/(3qB)。",
    answer: ["能过半圆边界时，最大半径为 3R/2，所以 A 对。", "最小速率对应半径 R/2，B 错。", "最短时间对应圆心角最小，不是 v=qBR/(2m)，C 错。", "最短圆心角 120°，D 对。答案 AD。"],
    model: "放缩圆过半圆；显示速度改变、半径改变和 θ=120°。"
  }
};

const examOrder = [
  "semiLongest",
  "squareMulti",
  "boardHit",
  "triangleField",
  "quadrantExit",
  "semiBoundary",
  "sweptSameSpeed",
  "sweptQuarter",
  "circleMaxTime",
  "axisSource",
  "thinPlate"
];

const examImages = {
  semiLongest: "assets/exams/exam1.png",
  squareMulti: "assets/exams/exam2.jpg",
  boardHit: "assets/exams/exam3.png",
  triangleField: "assets/exams/exam4.png",
  quadrantExit: "assets/exams/exam5.png",
  semiBoundary: "assets/exams/exam6.png",
  sweptSameSpeed: "assets/exams/exam7.jpg",
  sweptQuarter: "assets/exams/exam8.png",
  circleMaxTime: "assets/exams/exam9.png",
  axisSource: "assets/exams/exam10.png",
  thinPlate: "assets/exams/exam11.png"
};

const examAnswerImages = {
  sweptQuarter: "assets/exams/exam8-answer.jpg",
  axisSource: "assets/exams/exam10-answer.png",
  thinPlate: "assets/exams/exam11-answer.jpg"
};

const judgeCases = [
  { text: "同一入射点、方向不变、速度范围变化", answer: "推荐模型：放缩圆。抓住半径变，圆心沿垂线移动。" },
  { text: "同一入射点、速度大小相同、入射方向连续变化", answer: "推荐模型：旋转圆。抓住半径定，圆心绕入射点转。" },
  { text: "一束平行粒子同速同向进入同一磁场", answer: "推荐模型：平移圆。抓住圆形不变，整体随入射点平移。" },
  { text: "圆形磁场中平行粒子在边界附近会聚", answer: "推荐模型：磁聚焦。重点检查 r 是否等于磁场圆半径 R。" },
  { text: "只要求某段轨迹处有磁场，问磁场面积最小", answer: "推荐模型：最小磁场面积。画轨迹包络，不铺完整圆盘。" }
];

const diagnoses = {
  direction: "先判断电荷正负，再用左手定则判断洛伦兹力方向；电子等负电荷方向与正电荷相反。建议在仿真中切换质子和电子对比。",
  center: "圆心一定在入射速度的垂线上，且在洛伦兹力指向的一侧。先画速度箭头，再画垂线，不要凭感觉找圆心。",
  model: "看“三个量”：入射点变不变、速度大小变不变、速度方向变不变。速度大小变多为放缩圆，方向变多为旋转圆，入射点变多为平移圆。",
  time: "时间由圆心角决定：t = θ/2π · T，其中 T = 2πm/|q|B。先找半径连线夹角 θ，再转成弧度计算。"
};

function syncInputs() {
  $("Bv").textContent = Number($("B").value).toFixed(2);
  $("speedv").textContent = Number($("speed").value).toFixed(2);
  $("anglev").textContent = $("angle").value;
  $("progressv").textContent = state.manualProgress ? `${$("progress").value}%` : "自动";
  $("fieldRv").textContent = $("fieldR").value;
  state.mode = $("mode").value;
  state.boundary = $("boundary").value;
  state.B = Number($("B").value);
  state.speed = Number($("speed").value) * 1e6;
  state.angle = Number($("angle").value) * Math.PI / 180;
  state.mass = Number($("mass").value) * 1e-27;
  state.charge = Number($("charge").value) * 1.602e-19;
  state.fieldR = Number($("fieldR").value);
}

function setParticle(name) {
  state.particle = name;
  if (name !== "custom") {
    $("mass").value = particles[name].mass;
    $("charge").value = particles[name].charge;
  }
  syncInputs();
}

document.querySelectorAll(".nav").forEach((button) => {
  button.addEventListener("click", () => {
    showSection(button.dataset.section);
  });
});

function showSection(section) {
  document.querySelectorAll(".nav,.panel").forEach((el) => el.classList.remove("active"));
  document.querySelector(`.nav[data-section="${section}"]`)?.classList.add("active");
  $(section).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showSection(button.dataset.go));
});

document.querySelectorAll("input,select").forEach((input) => input.addEventListener("input", syncInputs));
$("particle").addEventListener("change", (event) => setParticle(event.target.value));
$("mode").addEventListener("change", syncInputs);
$("boundary").addEventListener("change", syncInputs);
$("progress").addEventListener("input", () => {
  state.manualProgress = true;
  state.running = false;
  $("play").textContent = "播放";
  syncInputs();
});
$("play").addEventListener("click", () => {
  state.running = !state.running;
  $("play").textContent = state.running ? "暂停" : "播放";
  if (state.running) state.manualProgress = false;
});
$("reset").addEventListener("click", () => {
  state.t = 0;
  state.manualProgress = false;
  $("progress").value = 0;
});
$("examProgress").addEventListener("input", () => {
  state.examManualProgress = true;
  state.examRunning = false;
  $("examPlay").textContent = "播放动画";
});
$("examPlay").addEventListener("click", () => {
  state.examRunning = !state.examRunning;
  if (state.examRunning) state.examManualProgress = false;
  $("examPlay").textContent = state.examRunning ? "暂停动画" : "播放动画";
});
$("examSpeed").addEventListener("input", () => {
  $("examSpeedv").textContent = Number($("examSpeed").value).toFixed(2);
});
$("examAngle").addEventListener("input", () => {
  $("examAnglev").textContent = $("examAngle").value;
});
document.querySelectorAll(".option-btn").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".option-btn").forEach((el) => el.classList.remove("active"));
    button.classList.add("active");
    state.examOption = button.dataset.option;
  });
});

function setExamByOffset(offset) {
  const current = examOrder.indexOf(state.examCase);
  const next = (current + offset + examOrder.length) % examOrder.length;
  state.examCase = examOrder[next];
  state.examOption = "A";
  state.examT = 0;
  state.examManualProgress = false;
  $("examProgress").value = 0;
  document.querySelectorAll(".option-btn").forEach((el) => el.classList.toggle("active", el.dataset.option === "A"));
  renderExamCopy();
}

$("prevExam").addEventListener("click", () => {
  setExamByOffset(-1);
});

$("nextExam").addEventListener("click", () => {
  setExamByOffset(1);
});

const prompts = [
  "把粒子改成电子后，轨迹方向为什么反了？请用洛伦兹力方向解释。",
  "若要让半径变为原来的 1/2，可以调哪些量？请给出两种方案。",
  "在旋转圆中，为什么圆心都落在以入射点为圆心的同一圆上？",
  "平移圆适合解决哪类边界题？请用“同速、同向、异点”三个词回答。",
  "磁聚焦中，若轨迹半径不等于磁场圆半径，出射方向会发生什么变化？"
];
$("newPrompt").addEventListener("click", () => {
  $("aiPrompt").textContent = prompts[Math.floor(Math.random() * prompts.length)];
});
$("mistake").addEventListener("change", (event) => {
  $("diagnosisText").textContent = diagnoses[event.target.value];
});
$("judgeBtn").addEventListener("click", () => {
  state.judgeIndex = (state.judgeIndex + 1) % judgeCases.length;
  $("judgeText").textContent = judgeCases[state.judgeIndex].text;
  $("judgeAnswer").textContent = judgeCases[state.judgeIndex].answer;
  $("judgeAnswer").classList.add("hidden");
});
$("showJudgeAnswer").addEventListener("click", () => {
  $("judgeAnswer").classList.remove("hidden");
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  const e = entryPoint();
  if ((p.x - e.x) ** 2 + (p.y - e.y) ** 2 < 26 ** 2) {
    state.draggingEntry = true;
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (!state.draggingEntry) return;
  state.entryY = canvasPoint(event).y;
  clampEntryY();
});

canvas.addEventListener("pointerup", (event) => {
  state.draggingEntry = false;
  try { canvas.releasePointerCapture(event.pointerId); } catch (error) {}
});

function updateTaskProgress() {
  const tasks = Array.from(document.querySelectorAll(".task-check"));
  const done = tasks.filter((task) => task.checked).length;
  $("taskProgress").textContent = `${done}/${tasks.length}`;
  localStorage.setItem("magneticTasks", JSON.stringify(tasks.map((task) => task.checked)));
}

function restoreTaskProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem("magneticTasks") || "[]");
    document.querySelectorAll(".task-check").forEach((task, index) => {
      task.checked = Boolean(saved[index]);
    });
  } catch (error) {
    localStorage.removeItem("magneticTasks");
  }
  updateTaskProgress();
}

document.querySelectorAll(".task-check").forEach((task) => {
  task.addEventListener("change", updateTaskProgress);
});

$("checkQuiz").addEventListener("click", () => {
  let score = 0;
  const items = Array.from(document.querySelectorAll(".quiz-item"));
  items.forEach((item, index) => {
    const selected = document.querySelector(`input[name="q${index + 1}"]:checked`);
    const ok = selected && selected.value === item.dataset.answer;
    item.classList.toggle("correct", Boolean(ok));
    item.classList.toggle("wrong", Boolean(selected && !ok));
    if (ok) score += 1;
  });
  const tips = score === items.length
    ? "很好，可以进入题型突破做迁移题。"
    : "先回到模型判别器，再用可调仿真观察对应模型。";
  $("quizResult").textContent = `${score}/${items.length}　${tips}`;
});

$("makeReport").addEventListener("click", () => {
  const finished = Array.from(document.querySelectorAll(".task-check"))
    .filter((task) => task.checked)
    .map((task) => `- ${task.value}`)
    .join("\n") || "- 暂未勾选任务";
  const quiz = $("quizResult").textContent;
  const mistake = $("studentMistake").value.trim() || "未填写";
  const finding = $("studentFinding").value.trim() || "未填写";
  $("studentReport").textContent = [
    "磁场动态圆模型学习记录",
    "",
    "已完成任务：",
    finished,
    "",
    `自测结果：${quiz}`,
    `易错点：${mistake}`,
    `仿真发现：${finding}`,
    "",
    "下一步建议：若模型选择仍不稳定，回到“模型判别”连续练习 5 个情境；若计算困难，重点复习 r = mv/|q|B 与 t = θ/2π·T。"
  ].join("\n");
});

function renderExamCopy() {
  const item = examText[state.examCase];
  const index = examOrder.indexOf(state.examCase) + 1;
  $("examCounter").textContent = `第 ${index} / ${examOrder.length} 题`;
  $("examCopy").innerHTML = `<h3>${item.title}</h3><p>${item.body}</p>`;
  $("originalExamImage").src = examImages[state.examCase];
  $("originalExamImage").alt = `${item.title} 原题题目图`;
  const answerImage = examAnswerImages[state.examCase]
    ? `<img class="answer-image" src="${examAnswerImages[state.examCase]}" alt="${item.title} 答案图">`
    : "";
  $("solutionBox").innerHTML = `
    <h3>${item.question}</h3>
    <ol>${item.answer.map((line) => `<li>${line}</li>`).join("")}</ol>
    ${answerImage}
    <p><b>模型选择：</b>${item.model}</p>
  `;
  $("examSimHint").textContent = `${item.title}：用本题保留的参数观察轨迹、扫过区域和实时圆心角。`;
  configureExamControls();
  configureExamOptionButtons();
}

function configureExamOptionButtons() {
  const allowed = state.examCase === "axisSource" ? ["A"] : ["A", "B", "C", "D"];
  if (!allowed.includes(state.examOption)) state.examOption = allowed[0];
  document.querySelectorAll(".option-btn").forEach((button) => {
    const enabled = allowed.includes(button.dataset.option);
    button.hidden = !enabled;
    button.classList.toggle("active", enabled && button.dataset.option === state.examOption);
  });
}

function setRange(id, min, max, step, value) {
  const el = $(id);
  el.min = min;
  el.max = max;
  el.step = step;
  el.value = value;
}

function configureExamControls() {
  const speedWrap = $("examSpeedWrap");
  const angleWrap = $("examAngleWrap");
  speedWrap.classList.remove("hidden");
  angleWrap.classList.remove("hidden");
  $("examSpeedLabel").textContent = "本题速度倍率";
  $("examAngleLabel").textContent = "本题入射角 / °";
  setRange("examSpeed", 0.5, 2.5, 0.05, 1);
  setRange("examAngle", -90, 90, 1, 0);

  const config = {
    semiLongest: { speed: false, angleLabel: "左侧入射位置 / R", angle: [-0.95, 0.95, 0.01, -0.5] },
    squareMulti: { speedLabel: "速度 v / v0", speed: [1, 2, 0.01, 2], angleLabel: "AO 入射位置", angle: [0, 1, 0.01, 0] },
    boardHit: { speed: false, angleLabel: "发射方向 / °", angle: [-180, 180, 1, 25] },
    triangleField: { speed: false, angleLabel: "BC 出射位置", angle: [0.28, 1, 0.01, 0.62] },
    quadrantExit: { speedLabel: "速率倍率", speed: [0.55, 2.2, 0.01, 1], angle: false },
    semiBoundary: { speedLabel: "速度倍率", speed: [0.5, 3.4, 0.01, 1.5], angle: false },
    sweptSameSpeed: { speed: false, angleLabel: "发射方向 / °", angle: [0, 180, 1, 90] },
    sweptQuarter: { speed: false, angleLabel: "发射方向 / °", angle: [-90, 90, 1, 0] },
    circleMaxTime: { speed: false, angleLabel: "发射方向 / °", angle: [-90, 90, 1, 0] },
    axisSource: { speedLabel: "轨迹半径 r / R", speed: [0.65, 2.5, 0.01, 1.2], angle: false },
    thinPlate: { speed: false, angleLabel: "发射方向 / °（向右0°，向左180°）", angle: [0, 180, 1, 90] },
    semiSpeed: { speedLabel: "速度倍率", speed: [0.5, 1.5, 0.01, 1.5], angle: false }
  }[state.examCase] || {};

  if (config.speed === false) {
    speedWrap.classList.add("hidden");
  } else if (config.speed) {
    $("examSpeedLabel").textContent = config.speedLabel || "本题速度倍率";
    setRange("examSpeed", ...config.speed);
  } else if (config.speedLabel) {
    $("examSpeedLabel").textContent = config.speedLabel;
  }

  if (config.angle === false) {
    angleWrap.classList.add("hidden");
  } else if (config.angle) {
    $("examAngleLabel").textContent = config.angleLabel || "本题入射角 / °";
    setRange("examAngle", ...config.angle);
  } else if (config.angleLabel) {
    $("examAngleLabel").textContent = config.angleLabel;
  }

  $("examSpeedv").textContent = Number($("examSpeed").value).toFixed(2);
  $("examAnglev").textContent = $("examAngle").value;
}

function progress() {
  if (state.manualProgress) return Number($("progress").value) / 100;
  return (state.t * 0.006) % 1;
}

function setHint(text) {
  $("stepHint").textContent = text;
}

function setMethod(step, formula = "当前公式：r = mv / |q|B") {
  $("currentStep").textContent = step;
  $("formulaCard").textContent = formula;
}

function fieldBox() {
  const h = Math.max(210, Math.min(470, state.fieldR * 2.15));
  const w = state.boundary === "rect"
    ? Math.max(300, Math.min(650, state.fieldR * 3.15))
    : h;
  const x = 270;
  const y = 84 + (430 - h) / 2;
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

function clampEntryY() {
  const box = fieldBox();
  const spread = beamSpread();
  const min = state.boundary === "circle"
    ? Math.max(20, box.cy - box.h / 2 + spread / 2 + 12)
    : box.y;
  const max = state.boundary === "circle"
    ? Math.min(canvas.height - 30, box.cy + box.h / 2 - spread / 2 - 12)
    : box.y + box.h;
  state.entryY = Math.max(min, Math.min(max, state.entryY));
}

function beamSpread() {
  const box = fieldBox();
  return Math.max(45, Math.min(145, box.h - 58));
}

function entryPoint() {
  clampEntryY();
  const box = fieldBox();
  if (state.boundary === "circle") {
    const dy = state.entryY - box.cy;
    const R = box.h / 2;
    return { x: box.cx - Math.sqrt(Math.max(0, R ** 2 - dy ** 2)), y: state.entryY };
  }
  if (state.boundary === "triangle") return { x: box.x, y: state.entryY };
  return { x: box.x, y: state.entryY };
}

function selectedFieldPath() {
  const box = fieldBox();
  ctx.beginPath();
  if (state.boundary === "circle") {
    ctx.arc(box.cx, box.cy, box.h / 2, 0, Math.PI * 2);
  } else if (state.boundary === "triangle") {
    ctx.moveTo(box.x, box.y);
    ctx.lineTo(box.x + box.w, box.y + box.h / 2);
    ctx.lineTo(box.x, box.y + box.h);
    ctx.closePath();
  } else {
    ctx.rect(box.x, box.y, box.w, box.h);
  }
}

function drawSelectedField() {
  const box = fieldBox();
  if (state.boundary === "circle") drawFieldCircle(box.cx, box.cy, box.h / 2, 1);
  else if (state.boundary === "triangle") drawFieldTriangle(box.x, box.y, box.h, 1);
  else drawFieldRect(box.x, box.y, box.w, box.h, 1);
}

function clipToSelectedField(drawFn) {
  ctx.save();
  selectedFieldPath();
  ctx.clip();
  drawFn();
  ctx.restore();
}

function pointInSelectedField(pt) {
  const box = fieldBox();
  if (state.boundary === "circle") {
    return (pt.x - box.cx) ** 2 + (pt.y - box.cy) ** 2 <= (box.h / 2) ** 2 + 1;
  }
  if (state.boundary === "triangle") {
    const x1 = box.x, y1 = box.y;
    const x2 = box.x + box.w, y2 = box.y + box.h / 2;
    const x3 = box.x, y3 = box.y + box.h;
    const den = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
    const a = ((y2 - y3) * (pt.x - x3) + (x3 - x2) * (pt.y - y3)) / den;
    const b = ((y3 - y1) * (pt.x - x3) + (x1 - x3) * (pt.y - y3)) / den;
    const c = 1 - a - b;
    return a >= -0.001 && b >= -0.001 && c >= -0.001;
  }
  return pt.x >= box.x - 1 && pt.x <= box.x + box.w + 1 && pt.y >= box.y - 1 && pt.y <= box.y + box.h + 1;
}

function firstExitSweep(cx, cy, r, startAngle, dir, maxSweep = Math.PI * 2.2) {
  const step = 0.01;
  let lastInside = true;
  for (let sweep = step; sweep <= maxSweep; sweep += step) {
    const a = startAngle + dir * sweep;
    const pt = { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
    const inside = pointInSelectedField(pt);
    if (lastInside && !inside) return Math.max(step, sweep - step);
    lastInside = inside;
  }
  return maxSweep;
}

function drawEntryHandle() {
  const p = entryPoint();
  ctx.save();
  ctx.fillStyle = "#0b65b9";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#16334d";
  ctx.font = "16px Microsoft YaHei";
  ctx.fillText("拖动入射点", p.x + 14, p.y - 12);
  ctx.restore();
}

function radiusMeters(speed = state.speed) {
  return state.mass * speed / Math.max(Math.abs(state.charge) * state.B, 1e-30);
}

function displayRadius(speed = state.speed) {
  const massScale = Math.pow(Math.max(state.mass / 1.673e-27, 0.001), 0.14);
  const chargeScale = Math.pow(Math.max(Math.abs(state.charge) / 1.602e-19, 0.05), -0.35);
  const speedScale = speed / 2.0e6;
  const bScale = 0.8 / Math.max(state.B, 0.05);
  return Math.max(48, Math.min(270, 115 * speedScale * bScale * massScale * chargeScale));
}

function drawFieldRect(x, y, w, h, direction = 1) {
  ctx.save();
  ctx.fillStyle = "#f2fbff";
  ctx.strokeStyle = "#55aee7";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#1f5d87";
  ctx.font = "18px Microsoft YaHei";
  for (let yy = y + 28; yy < y + h; yy += 34) {
    for (let xx = x + 28; xx < x + w; xx += 34) {
      ctx.fillText(direction > 0 ? "×" : "•", xx, yy);
    }
  }
  ctx.restore();
}

function drawFieldCircle(cx, cy, R, direction = 1) {
  ctx.save();
  ctx.fillStyle = "#f2fbff";
  ctx.strokeStyle = "#55aee7";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#1f5d87";
  ctx.font = "18px Microsoft YaHei";
  for (let y = cy - R + 24; y < cy + R; y += 32) {
    for (let x = cx - R + 24; x < cx + R; x += 32) {
      if ((x - cx) ** 2 + (y - cy) ** 2 < (R - 12) ** 2) ctx.fillText(direction > 0 ? "×" : "•", x, y);
    }
  }
  ctx.restore();
}

function drawFieldTriangle(x, y, size, direction = 1) {
  ctx.save();
  ctx.fillStyle = "#f2fbff";
  ctx.strokeStyle = "#55aee7";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + size, y + size * .5);
  ctx.lineTo(x, y + size);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#1f5d87";
  ctx.font = "18px Microsoft YaHei";
  for (let yy = y + 36; yy < y + size - 12; yy += 34) {
    const width = size - Math.abs(yy - (y + size / 2)) * 2;
    for (let xx = x + 30; xx < x + width; xx += 34) ctx.fillText(direction > 0 ? "×" : "•", xx, yy);
  }
  ctx.restore();
}

function drawArrow(x1, y1, x2, y2, color = "#0d63b0") {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 12 * Math.cos(a - .45), y2 - 12 * Math.sin(a - .45));
  ctx.lineTo(x2 - 12 * Math.cos(a + .45), y2 - 12 * Math.sin(a + .45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawArc(cx, cy, r, start, end, color = "#f05b43", width = 4, counterclockwise = false) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(cx, cy, r, start, end, counterclockwise);
  ctx.stroke();
  ctx.restore();
}

function drawParticle(x, y, color = "#f05b43") {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function eClear(title) {
  ectx.clearRect(0, 0, examCanvas.width, examCanvas.height);
  ectx.fillStyle = "#fff";
  ectx.fillRect(0, 0, examCanvas.width, examCanvas.height);
  ectx.fillStyle = "#0b65b9";
  ectx.font = "700 22px Microsoft YaHei";
  ectx.fillText(title, 24, 34);
}

function eArrow(x1, y1, x2, y2, color = "#1684d8") {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ectx.save();
  ectx.strokeStyle = color;
  ectx.fillStyle = color;
  ectx.lineWidth = 3;
  ectx.beginPath();
  ectx.moveTo(x1, y1);
  ectx.lineTo(x2, y2);
  ectx.stroke();
  ectx.beginPath();
  ectx.moveTo(x2, y2);
  ectx.lineTo(x2 - 11 * Math.cos(a - .45), y2 - 11 * Math.sin(a - .45));
  ectx.lineTo(x2 - 11 * Math.cos(a + .45), y2 - 11 * Math.sin(a + .45));
  ectx.closePath();
  ectx.fill();
  ectx.restore();
}

function eArc(cx, cy, r, start, end, color = "#ef5b49", width = 4, ccw = false) {
  ectx.save();
  ectx.strokeStyle = color;
  ectx.lineWidth = width;
  ectx.beginPath();
  ectx.arc(cx, cy, r, start, end, ccw);
  ectx.stroke();
  ectx.restore();
}

function eParticle(x, y, color = "#ef5b49") {
  ectx.save();
  ectx.fillStyle = color;
  ectx.strokeStyle = "#fff";
  ectx.lineWidth = 3;
  ectx.beginPath();
  ectx.arc(x, y, 7, 0, Math.PI * 2);
  ectx.fill();
  ectx.stroke();
  ectx.restore();
}

function eFieldRect(x, y, w, h) {
  ectx.save();
  ectx.fillStyle = "#f2fbff";
  ectx.strokeStyle = "#55aee7";
  ectx.lineWidth = 2;
  ectx.setLineDash([8, 6]);
  ectx.fillRect(x, y, w, h);
  ectx.strokeRect(x, y, w, h);
  ectx.setLineDash([]);
  ectx.fillStyle = "#1f5d87";
  ectx.font = "16px Microsoft YaHei";
  for (let yy = y + 26; yy < y + h; yy += 32) {
    for (let xx = x + 24; xx < x + w; xx += 32) ectx.fillText("×", xx, yy);
  }
  ectx.restore();
}

function eFieldCircle(cx, cy, r) {
  ectx.save();
  ectx.fillStyle = "#f2fbff";
  ectx.strokeStyle = "#55aee7";
  ectx.lineWidth = 2;
  ectx.setLineDash([8, 6]);
  ectx.beginPath();
  ectx.arc(cx, cy, r, 0, Math.PI * 2);
  ectx.fill();
  ectx.stroke();
  ectx.setLineDash([]);
  ectx.fillStyle = "#1f5d87";
  ectx.font = "16px Microsoft YaHei";
  for (let y = cy - r + 24; y < cy + r; y += 32) {
    for (let x = cx - r + 24; x < cx + r; x += 32) {
      if ((x - cx) ** 2 + (y - cy) ** 2 < (r - 10) ** 2) ectx.fillText("×", x, y);
    }
  }
  ectx.restore();
}

function eLabel(text, x, y, color = "#24475f") {
  ectx.save();
  ectx.fillStyle = color;
  ectx.font = "18px Microsoft YaHei";
  ectx.fillText(text, x, y);
  ectx.restore();
}

function clear(title) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0b65b9";
  ctx.font = "700 26px Microsoft YaHei";
  ctx.fillText(title, 28, 42);
}

function single() {
  clear("单粒子偏转：调 B、m、q、v 观察半径与方向");
  drawSelectedField();
  const r = displayRadius();
  const sign = Math.sign(state.charge) || 1;
  const enter = entryPoint();
  const velocity = { x: Math.cos(state.angle), y: Math.sin(state.angle) };
  const lead = 180;
  const start = { x: enter.x - velocity.x * lead, y: enter.y - velocity.y * lead };
  drawArrow(start.x, start.y, enter.x - 2 * velocity.x, enter.y - 2 * velocity.y, "#1684d8");
  const dir = sign > 0 ? 1 : -1;
  const cx = enter.x - dir * r * velocity.y;
  const cy = enter.y + dir * r * velocity.x;
  const p = progress();
  const theta0 = Math.atan2(enter.y - cy, enter.x - cx);
  const theta = theta0 + dir * Math.min(1.55 * Math.PI, p * 2.2 * Math.PI);
  clipToSelectedField(() => {
  drawArc(cx, cy, r, theta0, theta, "#ef5b49", 4, dir < 0);
  const particleTheta = theta;
  drawParticle(cx + r * Math.cos(particleTheta), cy + r * Math.sin(particleTheta));
  });
  drawEntryHandle();
  setHint("单粒子：蓝色点可拖到边界；入射角会同步改变箭头、圆心和红色轨迹。");
  setMethod("观察粒子从左侧入射，圆心在洛伦兹力指向的一侧。");
}

function scaleModel() {
  clear("放缩圆：方向一定、速度不同，半径随速度放缩");
  drawSelectedField();
  const sign = Math.sign(state.charge) || 1;
  const dir = sign > 0 ? 1 : -1;
  const r = displayRadius();
  const enter = entryPoint();
  const velocity = { x: Math.cos(state.angle), y: Math.sin(state.angle) };
  const lead = 180;
  const startPt = { x: enter.x - velocity.x * lead, y: enter.y - velocity.y * lead };
  drawArrow(startPt.x, startPt.y, enter.x - 2 * velocity.x, enter.y - 2 * velocity.y, "#1684d8");
  const cx = enter.x - dir * r * velocity.y;
  const cy = enter.y + dir * r * velocity.x;
  const start = Math.atan2(enter.y - cy, enter.x - cx);
  const sweep = firstExitSweep(cx, cy, r, start, dir);
  const shownSweep = sweep * Math.max(.08, progress());
  const current = start + dir * shownSweep;
  clipToSelectedField(() => {
    drawArc(cx, cy, r, start, start + dir * sweep, "#ef5b49", 4, dir < 0);
  });
  const particle = { x: cx + r * Math.cos(current), y: cy + r * Math.sin(current) };
  if (pointInSelectedField(particle)) drawParticle(particle.x, particle.y, "#ef5b49");
  ctx.save();
  ctx.strokeStyle = "#84c7ef";
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawEntryHandle();
  ctx.fillStyle = "#24475f";
  ctx.font = "18px Microsoft YaHei";
  ctx.fillText("当前速度对应一条轨迹：红线画到第一次出射磁场", 500, 548);
  setHint("放缩圆：这里只显示当前参数的一条轨迹；改变速度 v 或 B 时，半径随之放缩。");
  setMethod("比较不同速度对应的半径，找临界圆与边界的切点或交点。");
}

function rotateModel() {
  clear("旋转圆：速度大小一定、方向不同，半径不变");
  drawSelectedField();
  const enter = entryPoint();
  const r = displayRadius();
  const sign = Math.sign(state.charge) || 1;
  const dir = sign > 0 ? 1 : -1;
  const velocity = { x: Math.cos(state.angle), y: Math.sin(state.angle) };
  const lead = 180;
  const startPt = { x: enter.x - velocity.x * lead, y: enter.y - velocity.y * lead };
  const cx = enter.x - dir * r * velocity.y;
  const cy = enter.y + dir * r * velocity.x;
  const startAngle = Math.atan2(enter.y - cy, enter.x - cx);
  const sweep = firstExitSweep(cx, cy, r, startAngle, dir);
  const shownSweep = sweep * Math.max(.08, progress());
  const current = startAngle + dir * shownSweep;

  ctx.strokeStyle = "#84c7ef";
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  drawArrow(startPt.x, startPt.y, enter.x - 2 * velocity.x, enter.y - 2 * velocity.y, "#1684d8");
  clipToSelectedField(() => {
    drawArc(cx, cy, r, startAngle, startAngle + dir * sweep, "#ef5b49", 4, dir < 0);
  });
  const particle = { x: cx + r * Math.cos(current), y: cy + r * Math.sin(current) };
  if (pointInSelectedField(particle)) drawParticle(particle.x, particle.y, "#ef5b49");
  drawEntryHandle();
  setHint("旋转圆：这里只显示当前入射角的一条轨迹；改变入射角时，圆心绕入射点旋转。");
  setMethod("先画圆心辅助圆，再找边界上的两个极限打点。");
}

function translateModel() {
  clear("平移圆：同速、同向、异点，轨迹圆整体平移");
  drawSelectedField();
  const r = displayRadius();
  const sign = Math.sign(state.charge) || 1;
  const dir = sign > 0 ? 1 : -1;
  const enter = entryPoint();
  const velocity = { x: Math.cos(state.angle), y: Math.sin(state.angle) };
  const lead = 180;
  const startPt = { x: enter.x - velocity.x * lead, y: enter.y - velocity.y * lead };
  const cx = enter.x - dir * r * velocity.y;
  const cy = enter.y + dir * r * velocity.x;
  const start = Math.atan2(enter.y - cy, enter.x - cx);
  const sweep = firstExitSweep(cx, cy, r, start, dir);
  const shownSweep = sweep * Math.max(.08, progress());
  const current = start + dir * shownSweep;

  drawArrow(startPt.x, startPt.y, enter.x - 2 * velocity.x, enter.y - 2 * velocity.y, "#1684d8");
  ctx.save();
  ctx.strokeStyle = "#84c7ef";
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  clipToSelectedField(() => {
    drawArc(cx, cy, r, start, start + dir * sweep, "#ef5b49", 4, dir < 0);
  });
  const particle = { x: cx + r * Math.cos(current), y: cy + r * Math.sin(current) };
  if (pointInSelectedField(particle)) drawParticle(particle.x, particle.y, "#ef5b49");
  drawEntryHandle();
  setHint("平移圆：这里只显示左边界上当前入射点的一条轨迹；拖动蓝点可沿左边界平移入射点。");
  setMethod("入射方向和速度不变，改变左边界入射点时，轨迹圆整体平移。");
}

function focusModel() {
  clear("磁聚焦：轨迹圆半径等于磁场圆半径时形成会聚");
  const R = state.fieldR;
  const O = { x: 520, y: 300 };
  drawFieldCircle(O.x, O.y, R, 1);
  const focus = { x: O.x, y: O.y + R };
  [-95, -55, -20, 20].forEach((dy, i) => {
    const enter = { x: O.x - Math.sqrt(R * R - dy * dy), y: O.y + dy };
    drawArrow(130, enter.y, enter.x, enter.y, "#1684d8");
    const cx = enter.x;
    const cy = enter.y + R;
    const a0 = -Math.PI / 2;
    const a1 = Math.atan2(focus.y - cy, focus.x - cx);
    drawArc(cx, cy, R, a0, a0 + (a1 - a0) * Math.max(.12, progress()), ["#2e9adf", "#1bb7a5", "#efad2f", "#ef5b49"][i], 3);
  });
  drawParticle(focus.x, focus.y, "#0b65b9");
  ctx.fillStyle = "#24475f";
  ctx.font = "18px Microsoft YaHei";
  ctx.fillText("会聚点", focus.x + 16, focus.y + 6);
  setHint("磁聚焦：当轨迹半径 r 等于磁场圆半径 R，平行入射粒子会在边界附近会聚。");
  setMethod("检查 r = R 是否成立；成立时聚焦最清晰。", "聚焦条件：mv/|q|B = R");
}

function divergeModel() {
  clear("磁发散：r 与 R 不匹配时，出射方向展开");
  const R = state.fieldR;
  const O = { x: 520, y: 300 };
  drawFieldCircle(O.x, O.y, R, 1);
  const trackR = Math.max(70, Math.min(230, displayRadius() * .82));
  const spread = Math.max(45, Math.min(140, R * 1.15));
  [-spread / 2, -spread / 4, 0, spread / 4, spread / 2].forEach((dy, i) => {
    const enter = { x: O.x - Math.sqrt(Math.max(0, R * R - dy * dy)), y: O.y + dy };
    drawArrow(130, enter.y, enter.x, enter.y, "#1684d8");
    const cx = enter.x;
    const cy = enter.y + trackR;
    const end = -Math.PI / 2 + Math.PI * (.25 + progress() * .52);
    drawArc(cx, cy, trackR, -Math.PI / 2, end, ["#2e9adf", "#1bb7a5", "#efad2f", "#ef5b49", "#7a68cc"][i], 3);
    const px = cx + trackR * Math.cos(end);
    const py = cy + trackR * Math.sin(end);
    drawParticle(px, py, "#7a68cc");
  });
  setHint("磁发散：调 B 或 R，让 r 偏离 R；这里只保留磁场内轨迹，不画出射后的直线。");
  setMethod("比较 r 与 R：r<R 转弯过急，r>R 转弯不足，都会削弱聚焦。", "发散判断：mv/|q|B ≠ R");
}

function minAreaModel() {
  clear("最小磁场面积：只保留轨迹实际扫过的包络区域");
  const p = { x: 300, y: 330 };
  const r = displayRadius();
  ctx.save();
  ctx.fillStyle = "rgba(241, 185, 78, .22)";
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  for (let deg = -55; deg <= 55; deg += 5) {
    const a = deg * Math.PI / 180;
    const cx = p.x - r * Math.sin(a);
    const cy = p.y + r * Math.cos(a);
    const end = -Math.PI / 2 - a + Math.PI * (.35 + progress() * .38);
    ctx.lineTo(cx + r * Math.cos(end), cy + r * Math.sin(end));
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  [-55, -25, 0, 25, 55].forEach((deg, i) => {
    const a = deg * Math.PI / 180;
    const cx = p.x - r * Math.sin(a);
    const cy = p.y + r * Math.cos(a);
    drawArrow(160, p.y - Math.tan(a) * 140, p.x, p.y, "#1684d8");
    drawArc(cx, cy, r, -Math.PI / 2 - a, -Math.PI / 2 - a + Math.PI * (.35 + progress() * .38), ["#2e9adf", "#1bb7a5", "#efad2f", "#ef5b49", "#7a68cc"][i], 3);
  });
  drawParticle(p.x, p.y, "#0b65b9");
  ctx.fillStyle = "#24475f";
  ctx.font = "18px Microsoft YaHei";
  ctx.fillText("阴影为必要磁场区域：轨迹扫过才需要磁场", 405, 548);
  setHint("最小面积：不要铺满整个圆，只保留所有可能轨迹共同扫过的包络区域。");
  setMethod("先画极限轨迹，再用包络线围出最小磁场区域。");
}

function boundaryModel() {
  clear("边界临界实验：比较轨迹先碰哪条边");
  const r = displayRadius();
  drawSelectedField();
  const base = entryPoint();
  [state.entryY - 50, state.entryY, state.entryY + 50].forEach((y, i) => {
    drawArrow(135, y, base.x, y, "#1684d8");
    clipToSelectedField(() => {
      drawArc(base.x, y + r * (0.72 + i * .18), r * (0.72 + i * .18), -Math.PI / 2, -Math.PI / 2 + Math.PI * (.2 + progress() * (.48 + i * .1)), ["#1bb7a5", "#efad2f", "#ef5b49"][i], 4);
    });
  });
  drawEntryHandle();
  setHint("边界临界：切换矩形、圆形、三角形边界，看同一圆弧先撞到哪条边。");
  setMethod("边界题的核心不是先算，而是先比较相切、过角点、过边界的临界圆。");
}

function choiceLorentzModel() {
  clear("选择题动画：正负电荷方向相反，速度越大半径越大");
  drawSelectedField();
  const enter = entryPoint();
  const r1 = displayRadius(state.speed);
  const r2 = displayRadius(state.speed * 2);
  drawArrow(130, enter.y - 44, enter.x, enter.y - 44, "#1684d8");
  drawArrow(130, enter.y + 44, enter.x, enter.y + 44, "#1684d8");
  clipToSelectedField(() => {
    drawArc(enter.x, enter.y - 44 + r1, r1, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.2 + progress() * .55), "#ef5b49", 4);
    drawArc(enter.x, enter.y + 44 - r2, r2, Math.PI / 2, Math.PI / 2 - Math.PI * (.2 + progress() * .55), "#2e9adf", 4, true);
  });
  drawEntryHandle();
  setHint("选择题：正负电荷方向相反；同 m、|q|、B 时，速度越大半径越大。");
  setMethod("先判方向，再比较 r 和 T。", "r = mv/|q|B；T = 2πm/|q|B");
}

function massSpecModel() {
  clear("选择题动画：同电压加速后，半径与 √m 成正比");
  drawSelectedField();
  const enter = entryPoint();
  const r1 = 105;
  const r2 = 210;
  drawArrow(130, enter.y - 28, enter.x, enter.y - 28, "#1684d8");
  drawArrow(130, enter.y + 28, enter.x, enter.y + 28, "#1684d8");
  clipToSelectedField(() => {
    drawArc(enter.x, enter.y - 28 + r1, r1, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.25 + progress() * .55), "#1bb7a5", 4);
    drawArc(enter.x, enter.y + 28 + r2, r2, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.25 + progress() * .55), "#efad2f", 4);
  });
  drawEntryHandle();
  setHint("质谱仪：同电压加速的一价离子，r = √(2mU/q)/B，质量越大半径越大。");
  setMethod("由 qU = 1/2mv² 先求速度关系，再比较半径。", "r = √(2mU/q)/B");
}

function examP() {
  if (state.examManualProgress) return Number($("examProgress").value) / 100;
  return (state.examT * .008) % 1;
}

function examSpeedScale() {
  return Number($("examSpeed").value);
}

function examAngleRad(defaultDeg = 0) {
  return (defaultDeg + Number($("examAngle").value)) * Math.PI / 180;
}

function eAxes(ox, oy, w = 260, h = 210) {
  eArrow(ox - 20, oy, ox + w, oy, "#222");
  eArrow(ox, oy + 110, ox, oy - h, "#222");
  eLabel("O", ox - 22, oy + 22, "#222");
  eLabel("x", ox + w + 8, oy + 4, "#222");
  eLabel("y", ox + 6, oy - h - 8, "#222");
}

function eOptionNote(text) {
  eOptionNoteAt(text, 560, 62, 320, 112);
}

function eOptionNoteAt(text, x, y, w = 320, h = 112) {
  ectx.save();
  ectx.fillStyle = "#fff8e7";
  ectx.strokeStyle = "#f2d491";
  ectx.lineWidth = 1.5;
  ectx.fillRect(x, y, w, h);
  ectx.strokeRect(x, y, w, h);
  ectx.fillStyle = "#24475f";
  ectx.font = "17px Microsoft YaHei";
  text.split("\n").forEach((line, i) => ectx.fillText(line, x + 16, y + 33 + i * 28));
  ectx.restore();
}

function eAngleMark(cx, cy, r, a1, a2, label) {
  ectx.save();
  ectx.strokeStyle = "#7a68cc";
  ectx.fillStyle = "#7a68cc";
  ectx.lineWidth = 2;
  ectx.beginPath();
  ectx.moveTo(cx, cy);
  ectx.lineTo(cx + r * Math.cos(a1), cy + r * Math.sin(a1));
  ectx.moveTo(cx, cy);
  ectx.lineTo(cx + r * Math.cos(a2), cy + r * Math.sin(a2));
  ectx.stroke();
  ectx.beginPath();
  ectx.arc(cx, cy, r * .42, a1, a2, a2 < a1);
  ectx.stroke();
  ectx.font = "18px Microsoft YaHei";
  ectx.fillText(label, cx + r * .46 * Math.cos((a1 + a2) / 2), cy + r * .46 * Math.sin((a1 + a2) / 2));
  ectx.restore();
}

function drawSemiLongestExam(p, opt) {
  eClear("例1：半圆形磁场最长时间");
  const O = { x: 430, y: 220 };
  const R = 135;
  eAxes(O.x, O.y, 230, 150);
  ectx.save();
  ectx.strokeStyle = "#55aee7";
  ectx.fillStyle = "#f2fbff";
  ectx.setLineDash([7, 6]);
  ectx.beginPath();
  ectx.arc(O.x, O.y, R, -Math.PI / 2, Math.PI / 2);
  ectx.closePath();
  ectx.fill();
  ectx.stroke();
  ectx.setLineDash([]);
  ectx.fillStyle = "#1f5d87";
  ectx.font = "16px Microsoft YaHei";
  for (let y = O.y - R + 25; y < O.y + R; y += 32) {
    for (let x = O.x + 25; x < O.x + R; x += 32) {
      if ((x - O.x) ** 2 + (y - O.y) ** 2 < R * R) ectx.fillText("×", x, y);
    }
  }
  ectx.restore();
  const yIn = opt === "A" ? O.y - 95 : opt === "B" ? O.y - 55 : opt === "C" ? O.y - 70 : O.y;
  const r = 2 * R;
  eArrow(115, yIn, O.x, yIn);
  const cx = O.x;
  const cy = yIn + r;
  const theta = opt === "C" ? Math.PI / 6 : opt === "D" ? Math.PI / 4 : opt === "B" ? Math.PI / 8 : Math.PI / 12;
  eArc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + theta * Math.max(.15, p), "#ef5b49", 4);
  eAngleMark(cx, cy, 70, -Math.PI / 2, -Math.PI / 2 + theta, `θ=${Math.round(theta * 180 / Math.PI)}°`);
  eOptionNote(`${opt} 项演示\n最长应取最大圆心角\n本题 θmax=30°`);
}

function drawSquareMultiExam(p, opt) {
  eClear("例2：正方形边界与最长/最短时间");
  const x = 330, y = 80, L = 250;
  eFieldRect(x, y, L, L);
  ["A", "D", "C", "B"].forEach((t, i) => eLabel(t, [x - 18, x + L + 8, x + L + 8, x - 18][i], [y - 8, y - 8, y + L + 20, y + L + 20][i], "#222"));
  const O = { x, y: y + L / 2 };
  eLabel("O", O.x - 26, O.y + 6, "#222");
  const r = opt === "D" ? L : opt === "C" ? L / 2 : L * .82;
  const startY = opt === "D" ? O.y : y + 24;
  eArrow(120, startY, x, startY);
  const theta = opt === "D" ? Math.PI / 3 : opt === "C" ? Math.PI : Math.PI * .78;
  eArc(x, startY + r, r, -Math.PI / 2, -Math.PI / 2 + theta * Math.max(.14, p), "#ef5b49", 4);
  eAngleMark(x, startY + r, 58, -Math.PI / 2, -Math.PI / 2 + theta, `θ=${Math.round(theta * 180 / Math.PI)}°`);
  eOptionNote(opt === "A" ? "A 项：看边界裁剪\n粒子从 BC 边射出" : opt === "D" ? "D 项：最短时间\nθ=60°，t=πL/6v0" : opt === "C" ? "C 项：最长不是 πL/v0\n最大为半周" : "B 项：速度大也不从 CD 出");
}

function drawBoardHitExam(p, opt) {
  eClear("例3：挡板打点范围与扫过线段");
  const O = { x: 455, y: 285 };
  const l = 240;
  eAxes(O.x, O.y, 290, 210);
  ectx.strokeStyle = "#222";
  ectx.lineWidth = 4;
  ectx.beginPath();
  ectx.moveTo(O.x - l / 2, O.y);
  ectx.lineTo(O.x + l / 2, O.y);
  ectx.stroke();
  eLabel("M", O.x - l / 2 - 24, O.y + 22, "#222");
  eLabel("N", O.x + l / 2 + 8, O.y + 22, "#222");
  const P = { x: O.x, y: O.y - Math.sqrt(3) * l / 2 };
  eParticle(P.x, P.y, "#0b65b9");
  eLabel("P", P.x + 10, P.y - 8, "#222");
  const r = opt === "D" ? l / 2 : Math.sqrt(3) * l / 2;
  const startAngles = opt === "B" ? [-Math.PI, 0] : opt === "C" ? [-2.5, -.65] : [-2.7, .4];
  for (let a = startAngles[0]; a <= startAngles[1]; a += .28) {
    const cx = P.x - r * Math.sin(a);
    const cy = P.y + r * Math.cos(a);
    eArc(cx, cy, r, -Math.PI / 2 - a, -Math.PI / 2 - a + Math.PI * .55 * p, "rgba(46,154,223,.55)", 2);
  }
  if (opt === "C") {
    ectx.strokeStyle = "#ef5b49";
    ectx.lineWidth = 5;
    ectx.beginPath();
    ectx.moveTo(O.x - 120, O.y);
    ectx.lineTo(O.x + 240, O.y);
    ectx.stroke();
  }
  eOptionNote(opt === "B" ? "B 项：可打板方向占 180°\n粒子数占总数 1/2" : opt === "C" ? "C 项：红线为打点范围\n长度=(3+√3)l/2" : opt === "D" ? "D 项：r=l/2\nMN 间有空白" : "A 项：正粒子逆时针\nA 错");
}

function drawTriangleExam(p, opt) {
  eClear("例4：等边三角形边界");
  const B = { x: 330, y: 320 }, C = { x: 610, y: 320 }, A = { x: 470, y: 78 };
  ectx.strokeStyle = "#222";
  ectx.lineWidth = 2;
  ectx.beginPath();
  ectx.moveTo(A.x, A.y); ectx.lineTo(B.x, B.y); ectx.lineTo(C.x, C.y); ectx.closePath(); ectx.stroke();
  [A, B, C].forEach((pt, i) => eLabel(["A", "B", "C"][i], pt.x + (i === 1 ? -22 : 8), pt.y + (i === 0 ? -8 : 24), "#222"));
  const D = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  eParticle(D.x, D.y, "#0b65b9"); eLabel("D", D.x - 24, D.y + 4, "#222");
  eArrow(D.x, D.y, D.x + 120, D.y);
  const r = opt === "B" ? 105 : opt === "C" ? 242 : 78;
  const theta = opt === "C" ? Math.PI / 3 : opt === "D" ? Math.PI / 2 : Math.PI * .42;
  eArc(D.x, D.y + r, r, -Math.PI / 2, -Math.PI / 2 + theta * p, "#ef5b49", 4);
  eAngleMark(D.x, D.y + r, 55, -Math.PI / 2, -Math.PI / 2 + theta, `θ=${Math.round(theta * 180 / Math.PI)}°`);
  eOptionNote(opt === "C" ? "C 项：从 C 出射\nθ=60°，t=πm/3qB" : opt === "D" ? "D 项：同出 AB 时\n圆心角相同，时间不变" : "拖动进度看边界限制");
}

function drawQuadrantExam(p, opt) {
  eClear("例5：第一象限出射位置与最长时间");
  const O = { x: 250, y: 320 };
  eAxes(O.x, O.y, 520, 250);
  eFieldRect(O.x, 70, 470, 250);
  const P = { x: O.x + 180, y: O.y };
  eParticle(P.x, P.y, "#0b65b9"); eLabel("P", P.x - 4, P.y + 24, "#222");
  const angle = examAngleRad(30);
  const r = 90 * examSpeedScale();
  eArrow(P.x, P.y, P.x + 110 * Math.cos(angle), P.y - 110 * Math.sin(angle));
  const theta = opt === "C" ? 5 * Math.PI / 3 : opt === "D" ? 7 * Math.PI / 3 : Math.PI * .8;
  eArc(P.x - r * Math.sin(angle), P.y - r * Math.cos(angle), r, angle + Math.PI / 2, angle + Math.PI / 2 + theta * p, "#ef5b49", 4);
  eAngleMark(P.x - r * Math.sin(angle), P.y - r * Math.cos(angle), 55, angle + Math.PI / 2, angle + Math.PI / 2 + Math.min(theta, 2 * Math.PI), opt === "C" ? "300°" : "θ");
  eOptionNote(opt === "A" ? "A 项：出射点可在 2L/3" : opt === "C" ? "C 项：最长圆心角 300°\nt=5πm/3Bq" : "调入射角看出射点变化");
}

function drawSweptExam(p, type) {
  eClear(type === "same" ? "例7：同速旋转圆扫过区域" : "例8：90°发射扫过区域");
  const O = { x: 430, y: 305 };
  ectx.strokeStyle = "#222"; ectx.lineWidth = 3;
  ectx.beginPath(); ectx.moveTo(210, O.y); ectx.lineTo(700, O.y); ectx.stroke();
  eFieldRect(260, 70, 390, 235);
  const r = 115 * examSpeedScale();
  ectx.fillStyle = type === "same" ? "rgba(74,187,66,.2)" : "rgba(239,173,47,.24)";
  ectx.beginPath();
  ectx.moveTo(O.x, O.y);
  for (let a = 0; a <= Math.PI / 2; a += .04) {
    const cx = O.x - r * Math.sin(a);
    const cy = O.y + r * Math.cos(a);
    const end = -Math.PI / 2 - a + Math.PI * .55;
    ectx.lineTo(cx + r * Math.cos(end), cy + r * Math.sin(end));
  }
  ectx.closePath(); ectx.fill();
  for (let a = 0; a <= Math.PI / 2; a += Math.PI / 10) {
    const cx = O.x - r * Math.sin(a);
    const cy = O.y + r * Math.cos(a);
    eArc(cx, cy, r, -Math.PI / 2 - a, -Math.PI / 2 - a + Math.PI * .72 * p, "#2e9adf", 2);
    eArrow(O.x, O.y, O.x + 70 * Math.cos(a), O.y - 70 * Math.sin(a), "#7a68cc");
  }
  eOptionNote(type === "same" ? "答案 A：旋转圆包络\n扫过区域不是完整圆盘" : "答案 B：内侧有空白\n由圆弧包络决定");
}

function drawCircleMaxTimeExam(p, opt) {
  eClear("例9：圆形磁场最长时间");
  const O = { x: 455, y: 225 }, R = 135;
  eFieldCircle(O.x, O.y, R);
  const start = { x: O.x, y: O.y + R };
  eParticle(start.x, start.y, "#0b65b9"); eLabel("O点", start.x + 8, start.y + 20, "#222");
  const r = 2 * R;
  const theta = opt === "B" ? Math.PI / 3 : opt === "C" ? Math.PI / 2 : Math.PI / 4;
  eArc(start.x, start.y - r, r, Math.PI / 2, Math.PI / 2 - theta * p, "#ef5b49", 4, true);
  eAngleMark(start.x, start.y - r, 60, Math.PI / 2, Math.PI / 2 - theta, `θ=${Math.round(theta * 180 / Math.PI)}°`);
  eOptionNote("最长时间看最大圆心角\n本题 θmax=60°\n答案 B");
}

function drawAxisSourceExam(p, opt) {
  eClear("例10：y轴粒子源与出射时间");
  const O = { x: 290, y: 315 };
  eAxes(O.x, O.y, 500, 245);
  eFieldRect(O.x, 70, 410, 245);
  const S = { x: O.x, y: O.y - 170 };
  eParticle(S.x, S.y, "#0b65b9"); eLabel("S", S.x - 28, S.y + 6, "#222");
  const r = 115 * examSpeedScale();
  const angle = examAngleRad(0);
  eArrow(S.x, S.y, S.x + 80 * Math.cos(angle), S.y - 80 * Math.sin(angle), "#1684d8");
  const theta = opt === "C" ? 3 * Math.PI / 2 : opt === "D" ? Math.PI / 3 : Math.PI * .75;
  eArc(S.x - r * Math.sin(angle), S.y + r * Math.cos(angle), r, -Math.PI / 2 - angle, -Math.PI / 2 - angle + theta * p, "#ef5b49", 4);
  eAngleMark(S.x - r * Math.sin(angle), S.y + r * Math.cos(angle), 52, -Math.PI / 2 - angle, -Math.PI / 2 - angle + Math.min(theta, 2 * Math.PI), opt === "C" ? "270°" : opt === "D" ? "60°" : "θ");
  eOptionNote(opt === "A" ? "A 项：最近点给 r=d\nv=qBd/m" : opt === "C" ? "C 项：最长 270°" : opt === "D" ? "D 项：最短 60°" : "B 项距离判断错误");
}

function drawThinPlateExam(p, opt) {
  eClear("例11：探测薄板接收范围");
  const O = { x: 440, y: 315 };
  eAxes(O.x, O.y, 360, 245);
  ectx.strokeStyle = "#222"; ectx.lineWidth = 4;
  ectx.beginPath(); ectx.moveTo(O.x - 250, O.y - 105); ectx.lineTo(O.x, O.y - 105); ectx.stroke();
  eLabel("M", O.x - 258, O.y - 82, "#222"); eLabel("N", O.x - 8, O.y - 82, "#222");
  eFieldRect(O.x - 250, 70, 470, 245);
  const r = 95 * examSpeedScale();
  for (let a = -Math.PI / 2; a <= 0; a += .22) {
    const cx = O.x - r * Math.sin(a);
    const cy = O.y + r * Math.cos(a);
    eArc(cx, cy, r, -Math.PI / 2 - a, -Math.PI / 2 - a + Math.PI * .62 * p, "rgba(46,154,223,.55)", 2);
  }
  if (opt === "B") {
    ectx.strokeStyle = "#ef5b49"; ectx.lineWidth = 5;
    ectx.beginPath(); ectx.moveTo(O.x - 210, O.y - 105); ectx.lineTo(O.x - 92, O.y - 105); ectx.stroke();
  }
  eOptionNote(opt === "B" ? "B 项：上表面接收长度\n(√3-1)d" : opt === "D" ? "最短角为 60°\n但时间为 πm/3qB" : "调角度看上下表面打点");
}

function drawSemiSpeedExam(p, opt) {
  eClear("例12：半圆边界速度与最短时间");
  const y = 275, c = 220, a = 350, b = 610, d = 740, R = 130;
  eFieldRect(c, 70, d - c, y - 70);
  ectx.strokeStyle = "#55aee7"; ectx.setLineDash([7, 6]);
  ectx.beginPath(); ectx.arc((a + b) / 2, y, R, Math.PI, 0); ectx.stroke(); ectx.setLineDash([]);
  [["c", c], ["a", a], ["b", b], ["d", d]].forEach(([t, x]) => eLabel(t, x - 4, y + 24, "#222"));
  const speed = examSpeedScale();
  const r = opt === "A" ? 1.5 * R : opt === "B" ? .5 * R : R * speed;
  eArrow(c, y, c, y - 95);
  const theta = opt === "D" ? 2 * Math.PI / 3 : Math.PI * .5;
  eArc(c + r, y, r, Math.PI, Math.PI + theta * p, "#ef5b49", 4);
  eAngleMark(c + r, y, 55, Math.PI, Math.PI + theta, opt === "D" ? "120°" : "θ");
  eOptionNote(opt === "A" ? "A 项：最大半径 3R/2\nvmax=3qBR/2m" : opt === "D" ? "D 项：θ=120°\nt=2πm/3qB" : "调速度看半径变化");
}

function drawNewExamSimulation(item, p) {
  const opt = state.examOption;
  if (item === "semiLongest") return drawSemiLongestExam(p, opt);
  if (item === "squareMulti") return drawSquareMultiExam(p, opt);
  if (item === "boardHit") return drawBoardHitExam(p, opt);
  if (item === "triangleField") return drawTriangleExam(p, opt);
  if (item === "quadrantExit") return drawQuadrantExam(p, opt);
  if (item === "semiBoundary") return drawSemiSpeedExam(p, opt);
  if (item === "sweptSameSpeed") return drawSweptExam(p, "same");
  if (item === "sweptQuarter") return drawAxisSourceExam(p, opt, "例8：y轴粒子源");
  if (item === "circleMaxTime") return drawCircleMaxTimeExam(p, opt);
  if (item === "axisSource") return drawCurvedBoundaryExam(p, opt);
  if (item === "thinPlate") return drawThinPlateExam(p, opt);
  if (item === "semiSpeed") return drawSemiSpeedExam(p, opt);
  return false;
}

function eDash(x1, y1, x2, y2, color = "#4f5d75") {
  ectx.save();
  ectx.strokeStyle = color;
  ectx.lineWidth = 1.8;
  ectx.setLineDash([6, 6]);
  ectx.beginPath();
  ectx.moveTo(x1, y1);
  ectx.lineTo(x2, y2);
  ectx.stroke();
  ectx.restore();
}

function eDashedCircle(cx, cy, r, color = "#78bfe8") {
  ectx.save();
  ectx.strokeStyle = color;
  ectx.lineWidth = 1.8;
  ectx.setLineDash([6, 6]);
  ectx.beginPath();
  ectx.arc(cx, cy, r, 0, Math.PI * 2);
  ectx.stroke();
  ectx.restore();
}

function eClip(drawPath, drawFn) {
  ectx.save();
  ectx.beginPath();
  drawPath();
  ectx.clip();
  drawFn();
  ectx.restore();
}

function eClipRect(x, y, w, h, drawFn) {
  eClip(() => ectx.rect(x, y, w, h), drawFn);
}

function eClipCircle(cx, cy, r, drawFn) {
  eClip(() => ectx.arc(cx, cy, r, 0, Math.PI * 2), drawFn);
}

function eClipRightSemi(cx, cy, r, drawFn) {
  eClip(() => {
    ectx.moveTo(cx, cy - r);
    ectx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
    ectx.closePath();
  }, drawFn);
}

function eClipTriangle(A, B, C, drawFn) {
  eClip(() => {
    ectx.moveTo(A.x, A.y);
    ectx.lineTo(B.x, B.y);
    ectx.lineTo(C.x, C.y);
    ectx.closePath();
  }, drawFn);
}

function eAngleMark(cx, cy, r, a1, a2, label) {
  const span = Math.abs(a2 - a1);
  const mid = (a1 + a2) / 2;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy + r * Math.sin(a2);
  eDash(cx, cy, x1, y1, "#7a68cc");
  eDash(cx, cy, x2, y2, "#7a68cc");
  ectx.save();
  ectx.strokeStyle = "#7a68cc";
  ectx.fillStyle = "#7a68cc";
  ectx.lineWidth = 2.4;
  ectx.beginPath();
  ectx.arc(cx, cy, Math.max(26, r * .22), a1, a2, a2 < a1);
  ectx.stroke();
  ectx.font = "700 18px Microsoft YaHei";
  ectx.fillText(label || `θ=${(span * 180 / Math.PI).toFixed(2)}°`, cx + Math.max(34, r * .28) * Math.cos(mid), cy + Math.max(34, r * .28) * Math.sin(mid));
  ectx.restore();
}

function angleDeg(a1, a2) {
  let d = Math.abs(a2 - a1) % (Math.PI * 2);
  if (d > Math.PI * 2) d %= Math.PI * 2;
  return d * 180 / Math.PI;
}

function eAngleMarkPoints(cx, cy, startPt, endPt, label, arcRadius = 44) {
  const a1 = Math.atan2(startPt.y - cy, startPt.x - cx);
  const a2 = Math.atan2(endPt.y - cy, endPt.x - cx);
  const mid = (a1 + a2) / 2;
  eDash(cx, cy, startPt.x, startPt.y, "#7a68cc");
  eDash(cx, cy, endPt.x, endPt.y, "#7a68cc");
  ectx.save();
  ectx.strokeStyle = "#7a68cc";
  ectx.fillStyle = "#7a68cc";
  ectx.lineWidth = 2.4;
  ectx.beginPath();
  ectx.arc(cx, cy, arcRadius, a1, a2, a2 < a1);
  ectx.stroke();
  ectx.font = "700 18px Microsoft YaHei";
  ectx.fillText(label || `θ=${angleDeg(a1, a2).toFixed(2)}°`, cx + (arcRadius + 16) * Math.cos(mid), cy + (arcRadius + 16) * Math.sin(mid));
  ectx.restore();
}

function eTriangleField(A, B, C) {
  ectx.save();
  ectx.fillStyle = "#f2fbff";
  ectx.strokeStyle = "#222";
  ectx.lineWidth = 2;
  ectx.beginPath();
  ectx.moveTo(A.x, A.y);
  ectx.lineTo(B.x, B.y);
  ectx.lineTo(C.x, C.y);
  ectx.closePath();
  ectx.fill();
  ectx.stroke();
  ectx.fillStyle = "#1f5d87";
  ectx.font = "16px Microsoft YaHei";
  for (let yy = 100; yy < 330; yy += 34) {
    for (let xx = 320; xx < 620; xx += 34) {
      ectx.beginPath();
      ectx.moveTo(A.x, A.y);
      ectx.lineTo(B.x, B.y);
      ectx.lineTo(C.x, C.y);
      ectx.closePath();
      if (ectx.isPointInPath(xx, yy)) ectx.fillText("×", xx, yy);
    }
  }
  ectx.restore();
}

function drawSemiLongestExam(p, opt) {
  eClear("例1：半圆磁场最长时间");
  const O = { x: 380, y: 250 };
  const R = 115;
  const pos = Number($("examAngle").value);
  const yMath = pos * R;
  const yIn = O.y - yMath;
  const r = 2 * R;
  const chord = Math.sqrt(Math.max(0, R * R - yMath * yMath));
  const theta = Math.asin(Math.min(1, chord / r));
  const C = { x: O.x, y: yIn - r };
  eAxes(O.x, O.y, 250, 160);
  eClipRightSemi(O.x, O.y, R, () => eFieldCircle(O.x, O.y, R));
  ectx.save();
  ectx.strokeStyle = "#55aee7";
  ectx.setLineDash([8, 6]);
  ectx.beginPath();
  ectx.arc(O.x, O.y, R, -Math.PI / 2, Math.PI / 2);
  ectx.stroke();
  ectx.restore();
  eArrow(110, yIn, O.x, yIn);
  eParticle(O.x, yIn, "#0b65b9");
  const exit = {
    x: C.x + r * Math.cos(Math.PI / 2 - theta),
    y: C.y + r * Math.sin(Math.PI / 2 - theta)
  };
  eClipRightSemi(O.x, O.y, R, () => {
    eArc(C.x, C.y, r, Math.PI / 2, Math.PI / 2 - theta * Math.max(.08, p), "#ef5b49", 4, true);
  });
  eParticle(exit.x, exit.y, "#ef5b49");
  eAngleMarkPoints(C.x, C.y, { x: O.x, y: yIn }, exit, `θ=${(theta * 180 / Math.PI).toFixed(2)}°`, 62);
  eOptionNote(`拖动“入射位置”\n最长在 y=0 附近\nθmax=30.00°，答案 C`);
}

function drawSquareMultiExam(p, opt) {
  eClear("例2：正方形边界多选");
  const x = 330, y = 66, L = 270;
  const pos = Number($("examAngle").value);
  const speed = Number($("examSpeed").value);
  const startY = y + pos * L / 2;
  const r = L * speed / 2;
  eFieldRect(x, y, L, L);
  [["A", x - 20, y - 8], ["D", x + L + 8, y - 8], ["C", x + L + 8, y + L + 20], ["B", x - 20, y + L + 20], ["O", x - 28, y + L / 2 + 6]].forEach(([t, tx, ty]) => eLabel(t, tx, ty, "#222"));
  eArrow(120, startY, x, startY);
  const theta = opt === "D" ? Math.PI / 3 : opt === "C" ? Math.PI : Math.min(Math.PI, Math.acos(Math.max(-1, Math.min(1, (r - (L - startY + y)) / r))) || Math.PI * .72);
  const Cc = { x, y: startY + r };
  const startPt = { x, y: startY };
  const endPt = {
    x: Cc.x + r * Math.cos(-Math.PI / 2 + theta),
    y: Cc.y + r * Math.sin(-Math.PI / 2 + theta)
  };
  eClipRect(x, y, L, L, () => {
    eArc(Cc.x, Cc.y, r, -Math.PI / 2, -Math.PI / 2 + theta * Math.max(.08, p), "#ef5b49", 4);
  });
  eAngleMarkPoints(Cc.x, Cc.y, startPt, endPt, `θ=${(theta * 180 / Math.PI).toFixed(2)}°`, 58);
  eOptionNote(opt === "D" ? "D 项：O 点、r=L\nθ=60°，最短时间" : opt === "C" ? "C 项：最长为半周\n不是 πL/v0" : "拖动 AO 位置和速度\n观察先碰哪条边");
}

function drawBoardHitExam(p, opt) {
  eClear("例3：挡板打点范围");
  const O = { x: 460, y: 306 };
  const l = 170;
  const P = { x: O.x, y: O.y - Math.sqrt(3) * l / 2 };
  const r = Math.sqrt(3) * l / 2;
  const phi = Number($("examAngle").value) * Math.PI / 180;
  eAxes(O.x, O.y, 320, 235);
  ectx.save();
  ectx.strokeStyle = "#222";
  ectx.lineWidth = 4;
  ectx.beginPath();
  ectx.moveTo(O.x - 260, O.y);
  ectx.lineTo(O.x + 330, O.y);
  ectx.stroke();
  ectx.restore();
  eLabel("M(-l/2,0)", O.x - l / 2 - 76, O.y + 24, "#222");
  eLabel("N(l/2,0)", O.x + l / 2 + 10, O.y + 24, "#222");
  eParticle(P.x, P.y, "#0b65b9");
  eLabel("P(0,√3l/2)", P.x + 12, P.y - 10, "#222");

  const center = { x: P.x - r * Math.sin(phi), y: P.y - r * Math.cos(phi) };
  const startA = Math.atan2(P.y - center.y, P.x - center.x);
  const dy = O.y - center.y;
  const hitsBottom = Math.abs(dy) <= r;
  const dx = hitsBottom ? Math.sqrt(Math.max(0, r * r - dy * dy)) : 0;
  const bottomHits = hitsBottom ? [
    { x: center.x - dx, y: O.y },
    { x: center.x + dx, y: O.y }
  ] : [];
  const end = bottomHits
    .filter((pt) => Math.hypot(pt.x - P.x, pt.y - P.y) > 5)
    .map((pt) => ({ ...pt, a: Math.atan2(pt.y - center.y, pt.x - center.x) }))
    .map((pt) => ({ ...pt, sweep: (startA - pt.a + Math.PI * 2) % (Math.PI * 2) }))
    .filter((pt) => pt.sweep > .02)
    .sort((a, b) => a.sweep - b.sweep)[0];
  const theta = end ? end.sweep : Math.PI * 2;
  const movingA = startA - theta * Math.max(.08, p);
  const moving = { x: center.x + r * Math.cos(movingA), y: center.y + r * Math.sin(movingA) };
  const boardMin = O.x - l / 2;
  const boardMax = O.x + l / 2;
  const hitsMN = end && end.x >= boardMin - 1 && end.x <= boardMax + 1;
  eDashedCircle(center.x, center.y, r);
  eArrow(P.x, P.y, P.x + 68 * Math.cos(phi), P.y - 68 * Math.sin(phi), "#1684d8");
  eClipRect(35, 10, 850, O.y - 10, () => {
    eArc(center.x, center.y, r, startA, startA - theta, "#ef5b49", 4, true);
  });
  if (end) {
    eParticle(moving.x, moving.y, "#ef5b49");
    eParticle(end.x, end.y, "#ef5b49");
    eLabel(hitsMN ? "打板点" : "先碰底边", end.x + 8, end.y - 8, "#ef5b49");
    eAngleMarkPoints(center.x, center.y, P, end, `θ=${(theta * 180 / Math.PI).toFixed(2)}°`, 62);
  } else {
    eParticle(moving.x, moving.y, "#ef5b49");
  }
  if (opt === "C") {
    ectx.save();
    ectx.strokeStyle = "#ef5b49";
    ectx.lineWidth = 5;
    ectx.beginPath();
    ectx.moveTo(O.x - Math.sqrt(3) * l / 2, O.y);
    ectx.lineTo(O.x + 1.5 * l, O.y);
    ectx.stroke();
    ectx.restore();
  }
  eOptionNoteAt(
    !end ? `发射方向=${(phi * 180 / Math.PI).toFixed(0)}°\n未碰到底边，显示圆弧` : opt === "B" ? "B 项：调方向看打板比例\n轨迹到首次触底即停止" : opt === "C" ? "C 项：红线为打点范围\n长度=(3+√3)l/2" : opt === "D" ? "D 项：r=l/2 时\nQN 段无粒子通过" : `发射方向=${(phi * 180 / Math.PI).toFixed(0)}°\n${hitsMN ? "打到 MN" : "先碰到底边"}，后续轨迹不显示`,
    600,
    344,
    260,
    72
  );
}

function drawTriangleExam(p, opt) {
  eClear("例4：三角形磁场");
  const B = { x: 318, y: 336 }, C = { x: 612, y: 336 }, A = { x: 465, y: 82 };
  const D = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  eTriangleField(A, B, C);
  [["A", A.x + 8, A.y - 8], ["B", B.x - 22, B.y + 24], ["C", C.x + 8, C.y + 24], ["D", D.x - 28, D.y + 4]].forEach(([t, x, y]) => eLabel(t, x, y, "#222"));
  eParticle(D.x, D.y, "#0b65b9");
  eArrow(D.x, D.y, D.x + 125, D.y);
  const bcT = Number($("examAngle").value);
  const bcPoint = { x: B.x + (C.x - B.x) * bcT, y: C.y };
  const dx = bcPoint.x - D.x;
  const dy = bcPoint.y - D.y;
  const r = (dx * dx + dy * dy) / (2 * dy);
  const endAngle = Math.atan2(bcPoint.y - (D.y + r), bcPoint.x - D.x);
  const center = { x: D.x, y: D.y + r };
  const startAngle = -Math.PI / 2;
  const sweep = endAngle - startAngle;
  const movingAngle = startAngle + sweep * Math.max(.08, p);
  eClipTriangle(A, B, C, () => {
    eArc(center.x, center.y, r, startAngle, endAngle, "rgba(239,91,73,.35)", 3);
    eArc(center.x, center.y, r, startAngle, movingAngle, "#ef5b49", 4);
  });
  const endPt = { x: center.x + r * Math.cos(endAngle), y: center.y + r * Math.sin(endAngle) };
  const movingPt = { x: center.x + r * Math.cos(movingAngle), y: center.y + r * Math.sin(movingAngle) };
  eParticle(movingPt.x, movingPt.y, "#ef5b49");
  eParticle(endPt.x, endPt.y, "#0b65b9");
  eLabel(opt === "C" ? "出射点 C" : "BC边出射点", endPt.x + 8, endPt.y - 8, "#ef5b49");
  eAngleMarkPoints(center.x, center.y, D, endPt, `θ=${((endAngle + Math.PI / 2) * 180 / Math.PI).toFixed(2)}°`, 62);
  eOptionNote(opt === "C" ? "C 项：拖到 C 点附近\nθ=60.00°，答案 C" : opt === "B" ? "B 项：调出射点位置\n观察垂直底边情形" : opt === "D" ? "D 项：BC 边内调节\n观察圆心角变化" : "拖动 BC 出射位置\n红弧完整显示到边界");
}

function drawQuadrantExam(p, opt) {
  eClear("例5：第一象限出射");
  const O = { x: 242, y: 330 };
  const L = 190;
  const P = { x: O.x + L, y: O.y };
  const r = L * Number($("examSpeed").value);
  const angle = Math.PI / 6;
  const center = { x: P.x - r * Math.sin(angle), y: P.y - r * Math.cos(angle) };
  const start = Math.PI / 2 - angle;
  const field = { x: O.x, y: 58, w: 520, h: O.y - 58 };
  const edgeHits = [];
  const addHit = (x, y) => {
    if (x < field.x - .5 || x > field.x + field.w + .5 || y < field.y - .5 || y > field.y + field.h + .5) return;
    const a = Math.atan2(y - center.y, x - center.x);
    const sweep = (start - a + Math.PI * 2) % (Math.PI * 2);
    if (sweep > .02) edgeHits.push({ x, y, a, sweep });
  };
  [field.x, field.x + field.w].forEach((x) => {
    const dx = x - center.x;
    const d = r * r - dx * dx;
    if (d >= 0) {
      const root = Math.sqrt(d);
      addHit(x, center.y - root);
      addHit(x, center.y + root);
    }
  });
  [field.y, field.y + field.h].forEach((y) => {
    const dy = y - center.y;
    const d = r * r - dy * dy;
    if (d >= 0) {
      const root = Math.sqrt(d);
      addHit(center.x - root, y);
      addHit(center.x + root, y);
    }
  });
  const hit = edgeHits.sort((a, b) => a.sweep - b.sweep)[0];
  const finalTheta = hit ? hit.sweep : Math.PI;
  const endAngle = start - finalTheta;
  const exit = hit || { x: center.x + r * Math.cos(endAngle), y: center.y + r * Math.sin(endAngle) };
  eAxes(O.x, O.y, 560, 265);
  eFieldRect(field.x, field.y, field.w, field.h);
  eLabel("P(L,0)", P.x - 30, P.y + 28, "#222");
  eLabel("(2L/3,0)", O.x + 2 * L / 3 - 38, O.y + 48, "#0b65b9");
  eArrow(P.x, P.y, P.x + 95 * Math.cos(angle), P.y - 95 * Math.sin(angle));
  eClipRect(field.x, field.y, field.w, field.h, () => {
    eArc(center.x, center.y, r, start, start - finalTheta * p, "#ef5b49", 4, true);
  });
  eParticle(exit.x, exit.y, "#ef5b49");
  const exitText = Math.abs(exit.y - O.y) < 1
    ? `出射(${((exit.x - O.x) / L).toFixed(2)}L,0)`
    : `出射(${((exit.x - O.x) / L).toFixed(2)}L,${((O.y - exit.y) / L).toFixed(2)}L)`;
  eLabel(exitText, exit.x - 52, exit.y - 16, "#ef5b49");
  eAngleMarkPoints(center.x, center.y, P, exit, `θ=${(finalTheta * 180 / Math.PI).toFixed(2)}°`, 58);
  eOptionNote(opt === "C" ? "C/D 演示：只画磁场内红弧\n离开后不再延长" : opt === "D" ? "D 项：红点为离开磁场位置\n坐标实时显示" : "统一使用 C/D 截断动画\n红弧到边界即停");
}

function drawSemiSpeedExam(p, opt) {
  eClear(state.examCase === "semiBoundary" ? "例6：半圆边界速度范围" : "例12：半圆边界速度与时间");
  const y = 310, c = 140, a = 350, b = 610, d = 1020, R = 130;
  ectx.strokeStyle = "#222";
  ectx.lineWidth = 3;
  ectx.beginPath();
  ectx.moveTo(c - 20, y);
  ectx.lineTo(a, y);
  ectx.moveTo(b, y);
  ectx.lineTo(d + 20, y);
  ectx.stroke();
  ectx.save();
  ectx.fillStyle = "#f2fbff";
  ectx.fillRect(c, 70, d - c, y - 70);
  ectx.globalCompositeOperation = "destination-out";
  ectx.beginPath();
  ectx.moveTo(a, y);
  ectx.arc((a + b) / 2, y, R, Math.PI, 0, false);
  ectx.lineTo(b, y);
  ectx.closePath();
  ectx.fill();
  ectx.restore();
  for (let yy = 92; yy < y - 16; yy += 32) {
    for (let xx = c + 28; xx < d - 16; xx += 32) {
      if (xx >= a && xx <= b) {
        const h = Math.sqrt(Math.max(0, R * R - (xx - (a + b) / 2) ** 2));
        if (yy > y - h) continue;
      }
      ectx.strokeStyle = "#4b87ad";
      ectx.lineWidth = 1.8;
      ectx.beginPath();
      ectx.moveTo(xx - 4, yy - 4);
      ectx.lineTo(xx + 4, yy + 4);
      ectx.moveTo(xx + 4, yy - 4);
      ectx.lineTo(xx - 4, yy + 4);
      ectx.stroke();
    }
  }
  ectx.save();
  ectx.strokeStyle = "#55aee7";
  ectx.lineWidth = 2.4;
  ectx.setLineDash([8, 6]);
  ectx.beginPath();
  ectx.moveTo(c, 70);
  ectx.lineTo(c, y);
  ectx.lineTo(a, y);
  ectx.arc((a + b) / 2, y, R, Math.PI, 0, false);
  ectx.lineTo(d, y);
  ectx.lineTo(d, 70);
  ectx.stroke();
  ectx.restore();
  [["c", c], ["a", a], ["b", b], ["d", d]].forEach(([t, x]) => eLabel(t, x - 4, y + 24, "#222"));
  const r = Number($("examSpeed").value) * R;
  const center = { x: c + r, y };
  const theta = Math.PI;
  eArrow(c, y, c, y - 100);
  eDashedCircle(center.x, center.y, r);
  const mid = (a + b) / 2;
  const boundaryY = (x) => {
    if (x >= a && x <= b) return y - Math.sqrt(Math.max(0, R * R - (x - mid) ** 2));
    return y;
  };
  const inField = (pt) => pt.x >= c && pt.x <= d && pt.y <= boundaryY(pt.x) + 1;
  const pointOnTrack = (ratio) => {
    const ang = Math.PI + Math.PI * ratio;
    return { x: center.x + r * Math.cos(ang), y: center.y + r * Math.sin(ang) };
  };
  let finalRatio = 1;
  for (let i = 1; i <= 600; i += 1) {
    const ratio = i / 600;
    if (!inField(pointOnTrack(ratio))) {
      finalRatio = Math.max(0, (i - 1) / 600);
      break;
    }
  }
  const exit = pointOnTrack(finalRatio);
  ectx.save();
  ectx.strokeStyle = "#ef5b49";
  ectx.lineWidth = 4;
  ectx.lineCap = "round";
  ectx.beginPath();
  for (let i = 0; i <= 180; i += 1) {
    const pt = pointOnTrack(finalRatio * i / 180);
    if (i === 0) ectx.moveTo(pt.x, pt.y);
    else ectx.lineTo(pt.x, pt.y);
  }
  ectx.stroke();
  ectx.restore();
  const moving = pointOnTrack(finalRatio * Math.max(0, Math.min(1, p)));
  if (inField(moving)) eParticle(moving.x, moving.y, "#ef5b49");
  eParticle(exit.x, exit.y, "#ef5b49");
  eLabel(exit.x >= a && exit.x <= b ? "半圆弧出射点" : "底线出射点", exit.x - 48, exit.y - 14, "#ef5b49");
  eAngleMarkPoints(center.x, center.y, { x: c, y }, exit, `θ=${(theta * finalRatio * 180 / Math.PI).toFixed(2)}°`, 58);
  if (state.examCase === "semiBoundary") {
    eOptionNoteAt(opt === "A" ? "ab 是半圆弧边界\n红实线为磁场内轨迹" : opt === "D" ? "拖动速度看半径\n红实线只画在磁场内" : "虚线显示完整圆\n红实线显示磁场内部分", 610, 335, 270, 72);
  } else {
    eOptionNote("虚线显示完整圆\n红弧为磁场内轨迹");
  }
}

function drawSweptExam(p, type) {
  eClear(type === "same" ? "例7：同速旋转圆扫过区域" : "例8：90°发射扫过区域");
  const O = { x: 440, y: 315 };
  const r = 125;
  const field = { x: 170, y: 58, w: 565, h: O.y - 58 };

  ectx.strokeStyle = "#222";
  ectx.lineWidth = 3;
  ectx.beginPath();
  ectx.moveTo(190, O.y);
  ectx.lineTo(720, O.y);
  ectx.stroke();

  eFieldRect(field.x, field.y, field.w, field.h);
  eLabel("M", O.x - 260, O.y + 24, "#222");
  eLabel("O", O.x - 8, O.y + 28, "#222");
  eLabel("N", O.x + 252, O.y + 24, "#222");

  if (type !== "same") {
    const deg = Number($("examAngle").value);
    const a = deg * Math.PI / 180;
    const center = {
      x: O.x - r * Math.sin(a),
      y: O.y - r * Math.cos(a)
    };
    const startPt = { x: O.x, y: O.y };
    const endPt = {
      x: O.x - 2 * r * Math.sin(a),
      y: O.y
    };
    const startAngle = Math.atan2(startPt.y - center.y, startPt.x - center.x);
    const endAngle = Math.atan2(endPt.y - center.y, endPt.x - center.x);

    ectx.save();
    ectx.fillStyle = "rgba(74,187,66,.16)";
    ectx.beginPath();
    ectx.moveTo(O.x, O.y);
    for (let t = 0; t <= Math.PI; t += .035) {
      const cx = O.x - r * Math.sin(t);
      const cy = O.y - r * Math.cos(t);
      ectx.lineTo(cx + r * Math.cos(Math.PI / 2 + t), cy + r * Math.sin(Math.PI / 2 + t));
    }
    ectx.closePath();
    ectx.fill();
    ectx.restore();

    ectx.save();
    ectx.strokeStyle = "#78bfe8";
    ectx.lineWidth = 2.2;
    ectx.setLineDash([7, 7]);
    ectx.beginPath();
    ectx.arc(center.x, center.y, r, 0, Math.PI * 2);
    ectx.stroke();
    ectx.restore();

    eClipRect(field.x, field.y, field.w, field.h, () => {
      eArc(center.x, center.y, r, 0, Math.PI * 2, "#ef5b49", 4);
    });

    eArrow(O.x, O.y, O.x + 78 * Math.cos(a), O.y - 78 * Math.sin(a), "#7a68cc");
    eParticle(O.x, O.y, "#0b65b9");
    if (Math.abs(endPt.x - O.x) > 6) {
      eParticle(endPt.x, endPt.y, "#ef5b49");
      eLabel("另一交点", endPt.x - 36, endPt.y - 14, "#ef5b49");
    }
    const fieldTheta = deg <= 90 ? 2 * deg : 360 - 2 * deg;
    eAngleMarkPoints(center.x, center.y, startPt, endPt, `θ=${fieldTheta.toFixed(2)}°`, 58);
    eOptionNoteAt(
      `发射方向=${deg.toFixed(0)}°\n虚线为完整圆\n红实线为磁场内轨迹`,
      570,
      52,
      300,
      100
    );
    return;
  }

  const maxDeg = Number($("examAngle").value);
  const maxA = maxDeg * Math.PI / 180;
  const sampleStep = Math.PI / 90;

  ectx.save();
  eClipRect(field.x, field.y, field.w, field.h, () => {
    ectx.save();
    ectx.globalAlpha = .12;
    ectx.strokeStyle = "#4abb42";
    ectx.lineWidth = 9;
    ectx.lineCap = "round";
    for (let a = 0; a <= maxA + 1e-6; a += sampleStep) {
      const cx = O.x - r * Math.sin(a);
      const cy = O.y - r * Math.cos(a);
      ectx.beginPath();
      ectx.arc(cx, cy, r, 0, Math.PI * 2);
      ectx.stroke();
    }
    ectx.restore();
  });
  ectx.restore();

  for (let a = 0; a <= Math.PI; a += Math.PI / 6) {
    const cx = O.x - r * Math.sin(a);
    const cy = O.y - r * Math.cos(a);
    ectx.save();
    ectx.strokeStyle = "rgba(46,154,223,.28)";
    ectx.lineWidth = 1.6;
    ectx.setLineDash([6, 6]);
    ectx.beginPath();
    ectx.arc(cx, cy, r, 0, Math.PI * 2);
    ectx.stroke();
    ectx.restore();
    eClipRect(field.x, field.y, field.w, field.h, () => {
      eArc(cx, cy, r, 0, Math.PI * 2, "rgba(46,154,223,.38)", 1.8);
    });
  }

  const selectedCenter = {
    x: O.x - r * Math.sin(maxA),
    y: O.y - r * Math.cos(maxA)
  };

  ectx.save();
  ectx.strokeStyle = "#78bfe8";
  ectx.lineWidth = 2.2;
  ectx.setLineDash([7, 7]);
  ectx.beginPath();
  ectx.arc(selectedCenter.x, selectedCenter.y, r, 0, Math.PI * 2);
  ectx.stroke();
  ectx.restore();

  eClipRect(field.x, field.y, field.w, field.h, () => {
    eArc(selectedCenter.x, selectedCenter.y, r, 0, Math.PI * 2, "#ef5b49", 4);
  });

  eArrow(O.x, O.y, O.x + 76 * Math.cos(maxA), O.y - 76 * Math.sin(maxA), "#7a68cc");
  eParticle(O.x, O.y, "#0b65b9");
  eLabel(`${maxDeg.toFixed(0)}°`, O.x + 86 * Math.cos(maxA) + 8, O.y - 86 * Math.sin(maxA) + 4, "#7a68cc");
  eOptionNoteAt(
    `发射方向：0° → ${maxDeg.toFixed(0)}°\n绿色阴影为磁场内扫过区域\n下方虚线为磁场外部分`,
    570,
    52,
    300,
    100
  );
}

function drawCircleMaxTimeExam(p, opt) {
  eClear("例9：圆形磁场最长时间");
  const M = { x: 455, y: 218 }, R = 130;
  const start = { x: M.x, y: M.y + R };
  const r = 2 * R;
  const launch = Number($("examAngle").value) * Math.PI / 180;
  const dir = -1;
  const center = {
    x: start.x - r * Math.cos(launch),
    y: start.y - r * Math.sin(launch)
  };
  const a1 = Math.atan2(start.y - center.y, start.x - center.x);
  const firstCircleExitTheta = () => {
    const step = 0.006;
    for (let sweep = step; sweep <= Math.PI * 2; sweep += step) {
      const t = a1 + dir * sweep;
      const pt = { x: center.x + r * Math.cos(t), y: center.y + r * Math.sin(t) };
      if ((pt.x - M.x) ** 2 + (pt.y - M.y) ** 2 > R ** 2 + 1) return Math.max(step, sweep - step);
    }
    return Math.PI * 2;
  };
  const theta = firstCircleExitTheta();
  const endAngle = a1 + dir * theta;
  const drawTrackArc = (from, to, color, width, ccw) => {
    ectx.save();
    ectx.strokeStyle = color;
    ectx.lineWidth = width;
    ectx.lineCap = "round";
    ectx.lineJoin = "round";
    ectx.beginPath();
    ectx.arc(center.x, center.y, r, from, to, ccw);
    ectx.stroke();
    ectx.restore();
  };
  eFieldCircle(M.x, M.y, R);
  eParticle(start.x, start.y, "#0b65b9");
  eArrow(start.x, start.y, start.x + 72 * Math.sin(launch), start.y - 72 * Math.cos(launch), "#1684d8");
  eDashedCircle(center.x, center.y, r, "#8ab9d8");
  drawTrackArc(a1, endAngle, "#ef5b49", 4.5, true);
  const endPt = { x: center.x + r * Math.cos(endAngle), y: center.y + r * Math.sin(endAngle) };
  const movingA = a1 + dir * theta * Math.max(.08, p);
  const moving = { x: center.x + r * Math.cos(movingA), y: center.y + r * Math.sin(movingA) };
  if ((moving.x - M.x) ** 2 + (moving.y - M.y) ** 2 <= R ** 2 + 1) {
    eParticle(moving.x, moving.y, "#ef5b49");
  }
  eDash(center.x, center.y, start.x, start.y, "#7a68cc");
  eDash(center.x, center.y, endPt.x, endPt.y, "#7a68cc");
  ectx.save();
  ectx.strokeStyle = "#7a68cc";
  ectx.fillStyle = "#7a68cc";
  ectx.lineWidth = 2.4;
  ectx.beginPath();
  ectx.arc(center.x, center.y, 66, a1, endAngle, true);
  ectx.stroke();
  const mid = a1 + dir * theta / 2;
  ectx.font = "700 18px Microsoft YaHei";
  ectx.fillText(`θ=${(theta * 180 / Math.PI).toFixed(2)}°`, center.x + 84 * Math.cos(mid), center.y + 84 * Math.sin(mid));
  ectx.restore();
  eOptionNote("拖动发射方向\n虚线完整圆\n红实线为磁场内轨迹");
}

function drawCurvedBoundaryExam(p, opt) {
  eClear("例10：线段与半圆组合边界");
  const y = 280;
  const boundaryR = 130;
  const C = { x: 260, y };
  const D = { x: C.x + boundaryR, y };
  const F = { x: D.x + 2 * boundaryR, y };
  const G = { x: F.x + 150, y };
  const arcO = { x: (D.x + F.x) / 2, y };
  const E = { x: arcO.x, y: y + boundaryR };
  const fieldTop = 56;
  const fieldLeft = 40;
  const fieldRight = 820;

  const isInsideField = (pt) => {
    if (pt.x < fieldLeft - 1 || pt.x > fieldRight + 1 || pt.y < fieldTop - 1) return false;
    if (pt.x >= D.x && pt.x <= F.x) {
      const bottom = arcO.y + Math.sqrt(Math.max(0, boundaryR ** 2 - (pt.x - arcO.x) ** 2));
      return pt.y <= bottom + 1;
    }
    return pt.y <= y + 1;
  };

  const firstBoundarySweep = (cx, cy, radius, startAngle, maxSweep = Math.PI * 2) => {
    const step = 0.006;
    for (let sweep = step; sweep <= maxSweep; sweep += step) {
      const a = startAngle + sweep;
      const pt = { x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) };
      if (!isInsideField(pt)) return Math.max(step, sweep - step);
    }
    return maxSweep;
  };

  const fieldPath = () => {
    ectx.moveTo(fieldLeft, fieldTop);
    ectx.lineTo(fieldRight, fieldTop);
    ectx.lineTo(fieldRight, y);
    ectx.lineTo(G.x, y);
    ectx.lineTo(F.x, y);
    ectx.arc(arcO.x, arcO.y, boundaryR, 0, Math.PI, false);
    ectx.lineTo(C.x, y);
    ectx.lineTo(fieldLeft, y);
    ectx.closePath();
  };

  ectx.save();
  ectx.fillStyle = "#f2fbff";
  ectx.beginPath();
  fieldPath();
  ectx.fill();
  ectx.restore();

  ectx.save();
  ectx.strokeStyle = "#222";
  ectx.lineWidth = 3;
  ectx.beginPath();
  ectx.moveTo(fieldLeft, y);
  ectx.lineTo(D.x, y);
  ectx.arc(arcO.x, arcO.y, boundaryR, Math.PI, 0, true);
  ectx.lineTo(G.x + 18, y);
  ectx.stroke();
  ectx.restore();

  ectx.save();
  ectx.strokeStyle = "#55aee7";
  ectx.lineWidth = 1.8;
  ectx.setLineDash([8, 6]);
  ectx.beginPath();
  fieldPath();
  ectx.stroke();
  ectx.restore();

  for (let yy = fieldTop + 28; yy < E.y - 12; yy += 36) {
    for (let xx = fieldLeft + 28; xx < fieldRight - 20; xx += 42) {
      if (xx > D.x && xx < F.x) {
        const h = Math.sqrt(Math.max(0, boundaryR ** 2 - (xx - arcO.x) ** 2));
        if (yy > arcO.y + h) continue;
      }
      ectx.strokeStyle = "#4b87ad";
      ectx.lineWidth = 1.8;
      ectx.beginPath();
      ectx.moveTo(xx - 4, yy - 4);
      ectx.lineTo(xx + 4, yy + 4);
      ectx.moveTo(xx + 4, yy - 4);
      ectx.lineTo(xx - 4, yy + 4);
      ectx.stroke();
    }
  }

  [["C", C.x - 12, y + 25], ["D", D.x - 5, y - 18], ["E", E.x - 6, E.y + 26], ["F", F.x - 5, y - 18], ["G", G.x + 8, y + 25], ["O", arcO.x + 8, y - 8]].forEach(([t, x, yy]) => eLabel(t, x, yy, "#222"));

  const launch = Math.PI / 3;
  let trackR = boundaryR * Number($("examSpeed").value);
  let theta = null;
  let note = "拖动半径观察边界裁剪\n虚线完整圆，红实线在磁场内";
  if (opt === "C") {
    trackR = boundaryR;
    theta = Math.PI;
    note = "C 项：最长圆心角 180°\ntmax=π/kB";
  } else if (opt === "D") {
    trackR = Math.sqrt(3) * boundaryR;
    theta = Math.PI / 3;
    note = "D 项：从 F 点临界射出\nr=√3R，vmax=√3kRB";
  } else if (opt === "B") {
    trackR = boundaryR * .85;
    theta = Math.PI * .92;
    note = "B 项：从 E 点射出\n不是最长时间";
  }

  const center = {
    x: C.x + trackR * Math.sin(launch),
    y: C.y + trackR * Math.cos(launch)
  };
  const startA = Math.atan2(C.y - center.y, C.x - center.x);
  const boundarySweep = firstBoundarySweep(center.x, center.y, trackR, startA);
  theta = theta === null ? boundarySweep : Math.min(theta, boundarySweep);
  const endA = startA + theta;
  const movingA = startA + theta * Math.max(.08, p);
  const endPt = { x: center.x + trackR * Math.cos(endA), y: center.y + trackR * Math.sin(endA) };
  const moving = { x: center.x + trackR * Math.cos(movingA), y: center.y + trackR * Math.sin(movingA) };

  eArrow(C.x, C.y, C.x + 92 * Math.cos(launch), C.y - 92 * Math.sin(launch), "#1684d8");
  eDashedCircle(center.x, center.y, trackR, "#8ab9d8");
  eArc(center.x, center.y, trackR, startA, endA, "#ef5b49", 4);
  if (isInsideField(moving)) {
    eParticle(moving.x, moving.y, "#ef5b49");
  }
  eParticle(C.x, C.y, "#0b65b9");
  eAngleMarkPoints(center.x, center.y, C, endPt, `θ=${(theta * 180 / Math.PI).toFixed(2)}°`, 58);
  eOptionNoteAt(note, 585, 330, 285, 76);
}

function drawAxisSourceExam(p, opt, title = "例10：y轴粒子源") {
  eClear(title);
  const O = { x: 262, y: 330 }, d = 145, S = { x: 262, y: 185 };
  const r = d;
  const deg = opt === "C" ? 90 : opt === "D" ? -30 : Number($("examAngle").value);
  const a = deg * Math.PI / 180;
  const center = { x: S.x + r * Math.sin(a), y: S.y + r * Math.cos(a) };
  const start = -Math.PI / 2 - a;
  const field = { x: O.x, y: 58, w: 520, h: O.y - 58 };
  const firstExitTheta = () => {
    const step = 0.006;
    for (let sweep = step; sweep <= Math.PI * 2; sweep += step) {
      const t = start + sweep;
      const pt = { x: center.x + r * Math.cos(t), y: center.y + r * Math.sin(t) };
      if (pt.x < field.x - 1 || pt.x > field.x + field.w + 1 || pt.y < field.y - 1 || pt.y > field.y + field.h + 1) {
        return Math.max(step, sweep - step);
      }
    }
    return Math.PI * 2;
  };
  const theta = opt === "C" ? 3 * Math.PI / 2 : opt === "D" ? Math.PI / 3 : firstExitTheta();
  const currentTheta = theta * Math.max(.08, p);
  eAxes(O.x, O.y, 550, 260);
  eFieldRect(field.x, field.y, field.w, field.h);
  eParticle(S.x, S.y, "#0b65b9");
  eLabel("S(0,d)", S.x - 62, S.y + 4, "#222");
  eLabel("P(√3d,0)", O.x + Math.sqrt(3) * d - 46, O.y + 36, "#222");
  eArrow(S.x, S.y, S.x + 95 * Math.cos(a), S.y - 95 * Math.sin(a));
  eDashedCircle(center.x, center.y, r, "#8ab9d8");
  eClipRect(field.x, field.y, field.w, field.h, () => eArc(center.x, center.y, r, start, start + currentTheta, "#ef5b49", 4));
  const endAngle = start + Math.min(theta, Math.PI * 2);
  const endPt = { x: center.x + r * Math.cos(endAngle), y: center.y + r * Math.sin(endAngle) };
  const moving = {
    x: center.x + r * Math.cos(start + currentTheta),
    y: center.y + r * Math.sin(start + currentTheta)
  };
  if (moving.x >= O.x && moving.y <= O.y) eParticle(moving.x, moving.y, "#ef5b49");
  eAngleMarkPoints(center.x, center.y, S, endPt, opt === "C" ? "α=270.00°" : opt === "D" ? "θ=60.00°" : `θ=${(theta * 180 / Math.PI).toFixed(2)}°`, 54);
  eOptionNote(
    opt === "A" ? "最近点给 2r=SP\nr=d，v=qBd/m"
      : opt === "C" ? "最长：α=3π/2\n红实线为磁场内轨迹"
        : opt === "D" ? "最短：θ=π/3\n红实线为磁场内轨迹"
          : "虚线显示完整圆\n红实线显示磁场内部分"
  );
}

function drawThinPlateExam(p, opt) {
  eClear("例11：探测薄板接收范围");
  const O = { x: 500, y: 325 }, d = 90, r = 90;
  eAxes(O.x, O.y, 330, 255);
  const field = { x: O.x - 300, y: 70, w: 520, h: O.y - 70 };
  eFieldRect(field.x, field.y, field.w, field.h);
  ectx.save();
  ectx.strokeStyle = "#222";
  ectx.lineWidth = 5;
  ectx.beginPath();
  ectx.moveTo(O.x - 285, O.y - d);
  ectx.lineTo(O.x, O.y - d);
  ectx.stroke();
  ectx.restore();
  eLabel("M", O.x - 292, O.y - d + 28, "#222");
  eLabel("N", O.x - 16, O.y - d + 28, "#222");

  const deg = Number($("examAngle").value);
  const a = deg * Math.PI / 180;
  const center = { x: O.x - r * Math.sin(a), y: O.y - r * Math.cos(a) };
  const startA = Math.atan2(O.y - center.y, O.x - center.x);
  const plateTop = O.y - d;
  const plateBottom = O.y;
  const plateMinX = O.x - 285;
  const plateMaxX = O.x;
  const bottomY = O.y;
  const candidates = [];
  const addHorizontalHits = (y, label) => {
    const dy = y - center.y;
    if (Math.abs(dy) > r) return;
    const dx = Math.sqrt(Math.max(0, r ** 2 - dy ** 2));
    [center.x - dx, center.x + dx].forEach((x) => {
      if (Math.hypot(x - O.x, y - O.y) < 4) return;
      if (label === "plate" && (x < plateMinX - 1 || x > plateMaxX + 1)) return;
      if (label === "bottom" && y !== bottomY) return;
      const hitA = Math.atan2(y - center.y, x - center.x);
      const sweep = (startA - hitA + Math.PI * 2) % (Math.PI * 2);
      if (sweep > .02) candidates.push({ x, y, sweep, label });
    });
  };
  addHorizontalHits(plateTop, "plate");
  addHorizontalHits(plateBottom, "plate");
  addHorizontalHits(bottomY, "bottom");
  const hit = candidates.sort((m, n) => m.sweep - n.sweep)[0];
  const theta = hit ? hit.sweep : Math.PI;
  const movingA = startA - theta * Math.max(.08, p);
  const moving = { x: center.x + r * Math.cos(movingA), y: center.y + r * Math.sin(movingA) };
  const endPt = hit || { x: center.x + r * Math.cos(startA - theta), y: center.y + r * Math.sin(startA - theta) };

  eDashedCircle(center.x, center.y, r, "#8ab9d8");
  eArrow(O.x, O.y, O.x + 82 * Math.cos(a), O.y - 82 * Math.sin(a), "#1684d8");
  eClipRect(field.x, field.y, field.w, field.h, () => {
    eArc(center.x, center.y, r, startA, startA - theta, "#ef5b49", 4, true);
  });
  if (moving.y <= O.y && moving.x >= field.x && moving.x <= field.x + field.w) eParticle(moving.x, moving.y, "#ef5b49");
  if (hit) {
    eParticle(hit.x, hit.y, "#ef5b49");
    eLabel(hit.label === "plate" ? "打板点" : "底边出射", hit.x + 8, hit.y - 10, "#ef5b49");
  }
  if (opt === "B") {
    ectx.save();
    ectx.strokeStyle = "#ef5b49";
    ectx.lineWidth = 5;
    ectx.beginPath();
    ectx.moveTo(O.x - Math.sqrt(3) * d, O.y - d);
    ectx.lineTo(O.x - d, O.y - d);
    ectx.stroke();
    ectx.restore();
  }
  eAngleMarkPoints(center.x, center.y, O, endPt, `θ=${(theta * 180 / Math.PI).toFixed(2)}°`, 48);
  eOptionNote(
    opt === "B" ? "B 项：上表面接收长度\n(√3-1)d"
      : opt === "C" ? "C 项：下表面长度为 d\n不是 √3d"
        : opt === "D" ? "D 项：最小圆心角 60°\nt=πm/3qB"
          : "打到薄板或底边出射后\n后续轨迹不再显示"
  );
}

function drawExamSimulation() {
  const p = examP();
  if (!state.examManualProgress) $("examProgress").value = Math.round(p * 100);
  const item = state.examCase;
  if (drawNewExamSimulation(item, p) !== false) {
    if (state.examRunning) state.examT += 1;
    return;
  }

  if (item === "choiceLorentz") {
    eClear("本题图示：正负电荷偏转方向与半径比较");
    eFieldRect(300, 70, 440, 280);
    eArrow(120, 175, 300, 175);
    eArrow(120, 245, 300, 245);
    eLabel("甲：+q，v", 130, 160, "#ef5b49");
    eLabel("乙：-q，2v", 130, 270, "#2e9adf");
    eArc(300, 175 + 90, 90, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.18 + p * .64), "#ef5b49", 4);
    eArc(300, 245 - 180, 180, Math.PI / 2, Math.PI / 2 - Math.PI * (.18 + p * .54), "#2e9adf", 4, true);
    eLabel("结论：方向相反，r乙 = 2r甲，T 相同", 360, 385);
  } else if (item === "choiceMassSpec") {
    eClear("本题图示：质谱仪中半径与质量关系");
    eFieldRect(310, 70, 420, 285);
    eArrow(125, 190, 310, 190);
    eLabel("P：m", 150, 174, "#1bb7a5");
    eLabel("Q：4m", 150, 224, "#efad2f");
    eArc(310, 190 + 90, 90, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.22 + p * .58), "#1bb7a5", 4);
    eArc(310, 218 + 180, 180, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.22 + p * .48), "#efad2f", 4);
    eLabel("同电压加速：r 与 √m 成正比，所以 rQ = 2rP", 330, 385);
  } else if (item === "sd2024") {
    eClear("本题图示：电场加速 - 磁场偏转 - 接收");
    ectx.fillStyle = "#e9f7ff";
    ectx.fillRect(100, 160, 150, 90);
    ectx.strokeStyle = "#55aee7";
    ectx.strokeRect(100, 160, 150, 90);
    eLabel("加速电场 U", 118, 145);
    eFieldRect(330, 95, 190, 240);
    eFieldRect(575, 95, 230, 240);
    eArrow(50, 205, 100, 205);
    eArrow(250, 205, 330, 205);
    eArc(420, 205, 70, Math.PI, Math.PI - Math.PI * p, "#ef5b49", 4, true);
    eArc(690, 205, 115, Math.PI, Math.PI - Math.PI * p, "#ef5b49", 4, true);
    eLabel("先由 qU = 1/2mv² 求 v，再由 r = mv/qB 定圆", 285, 385);
  } else if (item === "jinan") {
    eClear("本题图示：正方形边界中的放缩圆");
    eFieldRect(365, 70, 260, 260);
    [155, 205, 255].forEach((y, i) => {
      const r = 95 + i * 42;
      eArrow(125, y, 365, y);
      eArc(365, y + r, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.18 + p * (.45 + i * .12)), ["#1bb7a5", "#efad2f", "#ef5b49"][i], 4);
    });
    eLabel("半径小先碰下边界，半径大可能从右边界出", 300, 385);
  } else if (item === "rotateBoard") {
    eClear("本题图示：旋转圆确定打板范围");
    eFieldRect(305, 75, 420, 260);
    ectx.strokeStyle = "#84c7ef";
    ectx.setLineDash([7, 7]);
    ectx.beginPath();
    ectx.arc(305, 210, 120, 0, Math.PI * 2);
    ectx.stroke();
    ectx.setLineDash([]);
    [-48, -20, 8, 36].forEach((deg, i) => {
      const a = deg * Math.PI / 180;
      const cx = 305 - 120 * Math.sin(a);
      const cy = 210 + 120 * Math.cos(a);
      eArrow(140, 210 - Math.tan(a) * 120, 305, 210);
      eArc(cx, cy, 120, -Math.PI / 2 - a, -Math.PI / 2 - a + Math.PI * (.18 + p * .58), ["#2e9adf", "#1bb7a5", "#efad2f", "#ef5b49"][i], 4);
    });
    ectx.strokeStyle = "#24384f";
    ectx.lineWidth = 3;
    ectx.beginPath();
    ectx.moveTo(690, 100);
    ectx.lineTo(690, 320);
    ectx.stroke();
    eLabel("右侧接收板", 705, 120);
  } else if (item === "parallelBeam") {
    eClear("本题图示：平移圆确定粒子束打屏范围");
    eFieldRect(315, 75, 430, 260);
    [145, 180, 215, 250, 285].forEach((y, i) => {
      eArrow(120, y, 315, y);
      eArc(315, y + 120, 120, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.18 + p * .65), ["#2e9adf", "#1bb7a5", "#efad2f", "#ef5b49", "#7a68cc"][i], 3);
    });
    eLabel("只需看上下边缘粒子，其余落点夹在中间", 330, 385);
  } else if (item === "focusCase") {
    eClear("本题图示：圆形磁场中的磁聚焦");
    eFieldCircle(515, 205, 125);
    const focus = { x: 515, y: 330 };
    [-72, -36, 0, 36].forEach((dy, i) => {
      const enter = { x: 515 - Math.sqrt(125 * 125 - dy * dy), y: 205 + dy };
      eArrow(120, enter.y, enter.x, enter.y);
      const cx = enter.x;
      const cy = enter.y + 125;
      const a1 = Math.atan2(focus.y - cy, focus.x - cx);
      eArc(cx, cy, 125, -Math.PI / 2, -Math.PI / 2 + (a1 + Math.PI / 2) * Math.max(.12, p), ["#2e9adf", "#1bb7a5", "#efad2f", "#ef5b49"][i], 4);
    });
    eParticle(focus.x, focus.y, "#0b65b9");
    eLabel("r = R 时出现会聚", 545, 335);
  } else if (item === "minAreaCase") {
    eClear("本题图示：最小磁场面积看轨迹包络");
    ectx.fillStyle = "rgba(241, 185, 78, .24)";
    ectx.beginPath();
    ectx.moveTo(275, 230);
    for (let deg = -55; deg <= 55; deg += 5) {
      const a = deg * Math.PI / 180;
      const r = 135;
      const cx = 275 - r * Math.sin(a);
      const cy = 230 + r * Math.cos(a);
      const end = -Math.PI / 2 - a + Math.PI * (.35 + p * .36);
      ectx.lineTo(cx + r * Math.cos(end), cy + r * Math.sin(end));
    }
    ectx.closePath();
    ectx.fill();
    [-55, -25, 5, 35].forEach((deg, i) => {
      const a = deg * Math.PI / 180;
      const r = 135;
      const cx = 275 - r * Math.sin(a);
      const cy = 230 + r * Math.cos(a);
      eArrow(115, 230 - Math.tan(a) * 115, 275, 230);
      eArc(cx, cy, r, -Math.PI / 2 - a, -Math.PI / 2 - a + Math.PI * (.35 + p * .36), ["#2e9adf", "#1bb7a5", "#efad2f", "#ef5b49"][i], 4);
    });
    eLabel("黄色区域是必要磁场区域，不是完整圆盘", 410, 385);
  }

  if (state.examRunning) state.examT += 1;
}

function examModel() {
  if (state.examCase === "choiceLorentz") return choiceLorentzModel();
  if (state.examCase === "choiceMassSpec") return massSpecModel();
  if (state.examCase === "rotateBoard") return rotateModel();
  if (state.examCase === "parallelBeam") return translateModel();
  if (state.examCase === "minAreaCase") return minAreaModel();
  if (state.examCase === "focusCase") return focusModel();
  clear(examText[state.examCase].title);
  if (state.examCase === "jinan") {
    drawFieldRect(360, 110, 330, 330, 1);
    const r = 165;
    [210, 260, 310].forEach((y, i) => {
      drawArrow(130, y, 360, y, "#1684d8");
      drawArc(360, y + r, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * (.15 + progress() * (0.4 + i * .18)), ["#1bb7a5", "#efad2f", "#ef5b49"][i], 4);
    });
    ctx.fillStyle = "#24475f";
    ctx.font = "18px Microsoft YaHei";
    ctx.fillText("观察：速度越大，可能从右边界或下边界射出", 295, 520);
    setHint("考题动画：正方形边界题先找圆心，再比较圆弧先碰到哪条边。");
  } else {
    drawFieldRect(350, 100, 210, 360, 1);
    drawFieldRect(560, 100, 260, 360, 1);
    ctx.fillStyle = "#e9f7ff";
    ctx.fillRect(180, 220, 160, 120);
    ctx.strokeStyle = "#55aee7";
    ctx.strokeRect(180, 220, 160, 120);
    drawArrow(110, 280, 180, 280, "#1684d8");
    drawArrow(180, 280, 340, 280, "#1684d8");
    drawArc(430, 280, 80, Math.PI, Math.PI - Math.PI * progress(), "#ef5b49", 4, true);
    drawArc(690, 280, 130, Math.PI, Math.PI - Math.PI * progress(), "#ef5b49", 4, true);
    ctx.fillStyle = "#24475f";
    ctx.font = "18px Microsoft YaHei";
    ctx.fillText("电场加速 → 速度选择 → 磁场偏转 → 屏幕接收", 250, 520);
    setHint("考题动画：组合场要分段求解，电场给速度，磁场给圆弧，屏幕由切线确定。");
  }
}

function draw() {
  syncInputs();
  const modes = {
    single, scale: scaleModel, rotate: rotateModel,
    translate: translateModel, focus: focusModel,
    diverge: divergeModel, minArea: minAreaModel, boundary: boundaryModel,
    exam: examModel
  };
  modes[state.mode]();
  const r = radiusMeters();
  const T = 2 * Math.PI * state.mass / Math.max(Math.abs(state.charge) * state.B, 1e-30);
  $("readout").innerHTML = `粒子：${$("particle").selectedOptions[0].text}　实际半径 r ≈ ${r.toExponential(2)} m　周期 T ≈ ${T.toExponential(2)} s　方向由 qv×B 判定`;
  if (!state.manualProgress) $("progress").value = Math.round(progress() * 100);
  if (state.running) state.t += 1;
  drawExamSimulation();
  requestAnimationFrame(draw);
}

renderExamCopy();
setParticle("proton");
restoreTaskProgress();
const initialSection = window.location.hash.replace("#", "");
if (initialSection && document.querySelector(`.nav[data-section="${initialSection}"]`)) {
  showSection(initialSection);
}
draw();
