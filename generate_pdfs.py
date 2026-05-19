from __future__ import annotations

import html
import subprocess
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "提交文档PDF"


CSS = """
@page { size: A4; margin: 18mm 16mm 18mm 16mm; }
* { box-sizing: border-box; }
body {
  margin: 0;
  color: #172233;
  background: #ffffff;
  font-family: "Microsoft YaHei", "SimSun", Arial, sans-serif;
  font-size: 11pt;
  line-height: 1.72;
}
.cover {
  min-height: 232mm;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-top: 8px solid #0b65b9;
  border-bottom: 2px solid #9bd0f2;
}
.eyebrow {
  color: #0b65b9;
  font-weight: 700;
  letter-spacing: .08em;
  margin-bottom: 18px;
}
h1 {
  margin: 0;
  color: #0b3e71;
  font-size: 29pt;
  line-height: 1.18;
}
.subtitle {
  margin-top: 16px;
  color: #4f6478;
  font-size: 13.5pt;
}
.meta {
  margin-top: 36px;
  padding: 18px 20px;
  background: #eef7fc;
  border-left: 5px solid #1597e5;
  color: #274158;
}
.section {
  break-inside: avoid;
  margin: 0 0 18px;
}
h2 {
  margin: 18px 0 9px;
  padding-bottom: 5px;
  border-bottom: 1.5px solid #9bd0f2;
  color: #0b65b9;
  font-size: 17pt;
}
h3 {
  margin: 13px 0 6px;
  color: #1597e5;
  font-size: 13pt;
}
p { margin: 0 0 8px; }
ul, ol { margin: 5px 0 9px 1.35em; padding: 0; }
li { margin: 2px 0; }
.lead {
  margin: 14px 0 16px;
  padding: 13px 16px;
  background: #f4fbff;
  border-left: 4px solid #1597e5;
  font-size: 11.5pt;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 10px 0 14px;
}
.card {
  padding: 12px 14px;
  border: 1px solid #c9e7f7;
  background: #fbfdff;
  border-radius: 6px;
  break-inside: avoid;
}
.card strong {
  display: block;
  margin-bottom: 4px;
  color: #0b65b9;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin: 9px 0 15px;
  break-inside: avoid;
}
th {
  background: #1597e5;
  color: white;
  font-weight: 700;
}
th, td {
  border: 1px solid #b8ddee;
  padding: 8px 9px;
  vertical-align: top;
}
td:first-child { font-weight: 700; color: #0b3e71; }
.flow {
  counter-reset: step;
  margin: 10px 0 14px;
}
.step {
  position: relative;
  margin: 0 0 8px 0;
  padding: 9px 12px 9px 42px;
  background: #f8fbfd;
  border: 1px solid #d8edf8;
  border-radius: 6px;
  break-inside: avoid;
}
.step::before {
  counter-increment: step;
  content: counter(step);
  position: absolute;
  left: 12px;
  top: 10px;
  width: 21px;
  height: 21px;
  border-radius: 50%;
  background: #0b65b9;
  color: white;
  text-align: center;
  line-height: 21px;
  font-size: 9pt;
  font-weight: 700;
}
.small { color: #5f7284; font-size: 9.5pt; }
.page-break { break-before: page; }
a { color: #0b65b9; text-decoration: none; }
code { font-family: Consolas, "Microsoft YaHei", monospace; color: #0b3e71; }
"""


def esc(text: str) -> str:
    return html.escape(text, quote=True)


def list_items(items: list[str], ordered: bool = False) -> str:
    tag = "ol" if ordered else "ul"
    return f"<{tag}>" + "".join(f"<li>{item}</li>" for item in items) + f"</{tag}>"


def table(headers: list[str], rows: list[list[str]]) -> str:
    head = "".join(f"<th>{esc(h)}</th>" for h in headers)
    body = "".join(
        "<tr>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>"
        for row in rows
    )
    return f"<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>"


def page(title: str, subtitle: str, body: str) -> str:
    return f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>{esc(title)}</title>
  <style>{CSS}</style>
</head>
<body>
  <section class="cover">
    <div class="eyebrow">数智赋能 · 育见未来</div>
    <h1>{esc(title)}</h1>
    <div class="subtitle">{esc(subtitle)}</div>
    <div class="meta">
      <p><strong>适用学段：</strong>高中物理</p>
      <p><strong>课题方向：</strong>带电粒子在有界匀强磁场中的运动</p>
      <p><strong>配套资源：</strong>本地交互式教学网站、任务单、动态圆模型动画、AI 伴学与诊断模块</p>
    </div>
  </section>
  <main>{body}</main>
</body>
</html>"""


def teaching_case_html() -> str:
    process_rows = [
        ["课前 AI 诊断", "发布方向判断、半径计算、出射点解释三类小任务；AI 根据学生答案形成错因标签。", "方向判断错误、半径公式变量混淆、边界临界缺失等。"],
        ["课堂模型建构", "用放缩圆、旋转圆、平移圆、磁聚焦逐步建立几何作图方法。", "学生能说清圆心、半径、边界三要素。"],
        ["数智化探究", "调节 B、m、q、v、入射角、边界形状和磁场半径，观察轨迹变化。", "截图、参数记录、规律解释。"],
        ["考题迁移", "围绕组合场、有界磁场临界、磁聚焦应用做情境化改编与动画拆解。", "能用动态圆解释高考与模拟题中的临界过程。"],
        ["智能评价", "汇总任务完成、自测结果、解释文本和易错点，生成改进建议。", "形成学生学习记录与教师评价依据。"],
    ]
    eval_rows = [
        ["物理观念", "能解释洛伦兹力方向、轨迹半径和周期公式。", "参数预测、即时反馈、自测题。"],
        ["科学思维", "能选择正确动态圆模型处理临界、极值和多解问题。", "模型判别记录、动画解释文本。"],
        ["科学探究", "能设计变量控制实验验证 r = mv / |q|B。", "仿真调参、截图提交、学习记录。"],
        ["创新应用", "能联系质谱仪、速度选择器、霍尔传感器、芯片束流控制。", "AI 应用短评、课堂交流。"],
    ]
    body = f"""
<section class="section page-break">
  <h2>一、主题与背景</h2>
  <p class="lead">本案例面向高中物理“带电粒子在有界匀强磁场中的运动”教学，围绕学生在圆心定位、半径判定、临界边界和运动时间计算中的高频困难，建设参数化仿真网站与 AI 伴学工具，形成“模型判别—可调仿真—题型突破—智能诊断”的数智化学习路径。</p>
  <p><strong>案例主题：</strong>数智赋能 · 育见未来。</p>
  <p><strong>核心资源：</strong>参数化仿真网站、学生学习任务单、动态圆模型动画、模型判别器、AI 伴学追问、即时错因诊断、自测题与学习记录、山东高考与模拟题情境化改编。</p>
</section>
<section class="section">
  <h2>二、教学对象</h2>
  <p>对象为完成电磁学基础学习、已经接触洛伦兹力和圆周运动的高中学生，适用于高二新授课后的模型建构课、高三一轮复习专题课或竞赛拓展前的基础巩固课。</p>
  <div class="grid">
    <div class="card"><strong>已有基础</strong>理解匀速圆周运动、向心力、左手定则，能进行基本公式代入。</div>
    <div class="card"><strong>主要困难</strong>面对有界磁场时，常出现圆心找错、临界漏画、时间与弧度关系不清等问题。</div>
  </div>
</section>
<section class="section">
  <h2>三、教学目标</h2>
  {list_items([
        "物理观念：理解洛伦兹力提供向心力，掌握 <code>r = mv / |q|B</code>、<code>T = 2πm / |q|B</code> 的适用条件。",
        "科学思维：能根据题目特征选择放缩圆、旋转圆、平移圆或磁聚焦模型。",
        "科学探究：通过调节磁感应强度、粒子质量、电荷量和入射速度，发现轨迹半径和周期变化规律。",
        "科学态度：联系质谱仪、速度选择器、霍尔传感器和芯片束流控制，认识电磁技术的现代价值。"
    ])}
</section>
<section class="section">
  <h2>四、核心问题与学习任务</h2>
  <h3>核心问题</h3>
  {list_items([
        "带电粒子进入有界匀强磁场后，如何确定圆心、半径和转向？",
        "遇到速度大小、入射方向、入射点或圆形磁场变化时，应选择哪一种动态圆模型？",
        "如何用边界条件识别最长时间、最短时间、最大速度和会聚条件？"
    ])}
  <h3>学习任务</h3>
  {list_items([
        "完成模型判别：区分放缩圆、旋转圆、平移圆、磁聚焦、磁发散和最小磁场面积。",
        "完成变量探究：调节 B、m、q、v，记录半径和周期变化。",
        "完成题型突破：用动画解释一个有界磁场临界题。",
        "完成 AI 自测与反思：提交易错点、仿真发现和改进建议。"
    ], ordered=True)}
</section>
<section class="section">
  <h2>五、教学重难点</h2>
  <p><strong>重点：</strong>有界磁场中圆轨迹的圆心定位、半径确定、入射与出射几何关系。</p>
  <p><strong>难点：</strong>动态圆模型的迁移应用，尤其是临界状态、极值问题和多解问题。</p>
</section>
<section class="section">
  <h2>六、教学过程</h2>
  {table(["教学环节", "活动设计", "形成性证据"], process_rows)}
</section>
<section class="section">
  <h2>七、动态圆模型归纳</h2>
  <div class="grid">
    <div class="card"><strong>放缩圆</strong>入射方向一定、速度大小不同，轨迹半径随速度放缩，圆心在垂直初速度方向的一条直线上。</div>
    <div class="card"><strong>旋转圆</strong>速度大小一定、方向不同，轨迹半径不变，以入射点为定点旋转轨迹圆寻找临界。</div>
    <div class="card"><strong>平移圆</strong>速度大小和方向一定、入射点不同，轨迹圆整体平移，常用于同速、同向、异点问题。</div>
    <div class="card"><strong>磁聚焦</strong>平行同速粒子进入圆形磁场，当轨迹圆半径等于磁场圆半径时，粒子在边界特定点会聚。</div>
  </div>
</section>
<section class="section">
  <h2>八、生成式 AI 融入方式</h2>
  {list_items([
        "AI 追问：根据学生当前参数生成解释性问题，如“为什么电子轨迹方向反了？”",
        "AI 诊断：根据模型选择和回答文本判断学生是否遗漏圆心、半径、边界三要素。",
        "AI 生成变式：围绕同一轨迹图生成“求 B”“求 v”“求出射点”“求运动时间”等变式。",
        "AI 学习报告：汇总学生调参记录、截图和解释文本，形成个性化学习建议。"
    ])}
</section>
<section class="section">
  <h2>九、教学评价</h2>
  {table(["评价维度", "评价证据", "工具支持"], eval_rows)}
</section>
<section class="section">
  <h2>十、资源说明</h2>
  <p>本地网站入口：<code>index.html</code>。主要页面包括学习工作台、模型判别、可调仿真、题型突破、智能诊断、教学评价。</p>
  <p class="small">题例来源采用公开题目信息的教学化改编，不全文复制原题，仅保留物理模型与动画过程；详细链接见项目 <code>sources.md</code>。</p>
</section>
<section class="section">
  <h2>十一、实施条件</h2>
  {list_items([
        "教师端准备：投影设备或交互屏、本地网页文件、典型题讲义和学生任务单。",
        "学生端准备：可使用电脑、平板或教师统一演示；若设备有限，可采用小组合作记录参数和结论。",
        "课堂组织：建议先完成 5 分钟 AI 诊断，再进行 15 分钟模型建构、15 分钟仿真探究和 10 分钟题型迁移。",
        "作业提交：学生提交学习记录、关键截图和一个由本人解释的动态圆模型案例。"
    ])}
</section>
<section class="section">
  <h2>十二、题例来源与改编原则</h2>
  <p>题型突破部分参考山东高考和山东模拟题中的公开信息，重点提取“组合场分段运动、有界磁场临界、磁聚焦应用”三类物理模型。网站中的题目均作教学化改编：不全文复制原题，不保留完整原卷表述，而是围绕入射、偏转、出射、会聚、发散和包络等关键过程设计动画。</p>
  <p>优秀课程风格参考了 B 站相关高中物理专题中“先模型后计算、一题多圆、颜色区分、临界点标注”的讲解方式，并将其转化为本案例的模型判别器、彩色轨迹组、动画进度条和即时错因诊断。</p>
</section>
"""
    return page("案例设计材料：磁场中的动态圆模型与磁聚焦", "主题与背景、教学对象、教学目标、核心问题与任务、教学过程、教学评价", body)


def tech_doc_html() -> str:
    module_rows = [
        ["学习工作台", "<code>index.html</code>、<code>styles.css</code>", "任务单、公式提示、学习路径、打卡进度。"],
        ["模型判别器", "<code>app.js</code> 中 <code>judgeCases</code>", "根据关键词切换情境，帮助学生选择动态圆模型。"],
        ["可调仿真", "<code>canvas</code>、参数控件、绘图函数", "支持 B、v、m、q、入射角、边界和磁场半径调节。"],
        ["题型突破", "<code>examText</code>、<code>examCanvas</code>", "将山东高考与模拟题情境化改编并动画化展示。"],
        ["智能诊断", "<code>diagnoses</code>、自测与学习记录", "提供错因解释、AI 追问脚手架和学生反思输出。"],
        ["本地服务", "<code>server.js</code>", "使用 Node.js 在 <code>127.0.0.1:5178</code> 启动静态网站。"],
    ]
    tool_rows = [
        ["文本生成与结构设计", "生成式 AI", "梳理案例主题、教学目标、任务链、评价维度和技术说明初稿。", "教师复核物理表述、删改不适合课堂的措辞。"],
        ["前端代码辅助", "AI 编程助手", "协助实现参数控件、Canvas 绘图、题型数据结构和交互逻辑。", "人工运行页面，检查公式、轨迹方向和边界裁剪。"],
        ["题例改编", "AI 摘要与重写", "把公开题目信息转化为不全文复制的教学化情境。", "保留物理模型，避免照搬原题和答案文本。"],
        ["学习诊断", "规则库 + AI 追问", "把常见错因组织为方向、圆心、模型、时间四类反馈。", "课堂中由教师结合学生答案作最终判断。"],
    ]
    body = f"""
<section class="section page-break">
  <h2>一、文档目的</h2>
  <p class="lead">本说明文档用于解释“磁场中的动态圆模型与磁聚焦”数智化教学资源的技术构成、运行方式、AI 工具使用流程和课堂应用边界，便于评审了解该教学案例如何从内容设计落地为可交互的网站资源。</p>
</section>
<section class="section">
  <h2>二、系统概述</h2>
  <p>资源采用轻量级本地网页实现，由 HTML、CSS、JavaScript 和 Node.js 静态服务组成。核心交互通过 Canvas 绘制磁场边界、入射速度、轨迹圆、圆心角、出射点和临界辅助线，不依赖外部数据库，适合课堂离线展示与学生本地练习。</p>
  <div class="grid">
    <div class="card"><strong>运行方式</strong>直接打开 <code>index.html</code>，或运行 <code>node server.js</code> 后访问 <code>http://127.0.0.1:5178</code>。</div>
    <div class="card"><strong>数据保存</strong>学生任务打卡、自测与学习记录主要保存在浏览器本地，便于课堂即时提交与课后复盘。</div>
  </div>
</section>
<section class="section">
  <h2>三、功能模块与文件对应</h2>
  {table(["模块", "主要文件/对象", "功能说明"], module_rows)}
</section>
<section class="section">
  <h2>四、技术实现要点</h2>
  {list_items([
        "物理模型计算：根据 <code>r = mv / |q|B</code> 和 <code>T = 2πm / |q|B</code> 计算半径与周期，并把真实物理量映射到屏幕尺度。",
        "轨迹绘制：使用 Canvas 绘制磁场区域、速度箭头、辅助圆、运动弧线、圆心角与关键点标注。",
        "动态圆策略：放缩圆突出半径变化，旋转圆突出方向变化，平移圆突出入射点变化，磁聚焦突出 <code>r = R</code> 的会聚条件。",
        "题型动画：将例题拆分为题干、选项、解题提示和动画过程，学生可通过进度条暂停在关键步骤。",
        "学习记录：通过复选框、单选自测、文本框和本地存储形成学生可提交的学习证据。"
    ])}
</section>
<section class="section">
  <h2>五、AI 工具使用流程</h2>
  <div class="flow">
    <div class="step"><strong>明确教学问题：</strong>先确定学生在有界磁场中的真实困难，包括圆心定位、动态圆选择、临界状态和圆心角求时间。</div>
    <div class="step"><strong>生成案例框架：</strong>使用生成式 AI 产出“主题背景—教学目标—核心任务—教学过程—评价设计”的初稿，再由教师按课程标准校正。</div>
    <div class="step"><strong>拆解模型语言：</strong>让 AI 将放缩圆、旋转圆、平移圆、磁聚焦整理为学生可读的判别规则和课堂提示语。</div>
    <div class="step"><strong>辅助编写交互代码：</strong>用 AI 编程助手生成或修改 Canvas 绘图、参数控件、题型切换和学习记录逻辑。</div>
    <div class="step"><strong>生成追问与诊断语料：</strong>围绕方向判断、圆心定位、模型选择、时间计算四类错因设计追问脚手架。</div>
    <div class="step"><strong>人工审核与课堂试用：</strong>教师逐条检查物理公式、轨迹方向、题例表述和评价证据，确保 AI 输出服务于教学而非替代教学判断。</div>
  </div>
</section>
<section class="section">
  <h2>六、AI 工具应用说明</h2>
  {table(["应用环节", "使用工具", "具体用途", "人工把关"], tool_rows)}
</section>
<section class="section">
  <h2>七、课堂使用建议</h2>
  {list_items([
        "课前：教师发布三道诊断题，收集学生在方向、半径和边界方面的错误。",
        "课中：学生按“模型判别—可调仿真—题型突破”顺序操作，教师引导学生把动画观察转化为几何作图语言。",
        "课后：学生填写易错点和仿真发现，一键生成学习记录；教师据此布置变式题或个别辅导。"
    ], ordered=True)}
</section>
<section class="section">
  <h2>八、数据、版权与安全说明</h2>
  {list_items([
        "本项目不采集云端个人信息，学习记录以浏览器本地保存和课堂提交为主。",
        "高考与模拟题页面采用公开题目信息的教学化改编，不全文复制原题，只保留物理模型和动画过程。",
        "AI 生成内容必须经过教师审核，尤其是公式、结论、选项答案和实验条件。",
        "课堂部署建议使用本地局域网或教师电脑演示，避免学生把未审核的 AI 答案直接作为标准答案。"
    ])}
</section>
<section class="section">
  <h2>九、后续优化方向</h2>
  {list_items([
        "增加学生端参数记录导出功能，形成更完整的过程性评价证据。",
        "为典型题加入更多可拖拽关键点，让学生亲自构造临界圆。",
        "接入可控的教师审核式 AI 问答，限定回答范围，避免生成无关或错误解释。",
        "增加移动端适配与课堂大屏模式，提升不同场景下的可用性。"
    ])}
</section>
"""
    return page("技术应用说明文档：磁场动态圆教学辅助平台", "含技术架构、功能模块、AI 工具使用流程与课堂应用说明", body)


def browser_path() -> Path:
    candidates = [
        Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return candidate
    raise FileNotFoundError("未找到 Chrome 或 Edge，无法使用浏览器打印 PDF。")


def print_pdf(browser: Path, html_path: Path, pdf_path: Path) -> None:
    with tempfile.TemporaryDirectory(prefix="pdf-profile-") as profile:
        cmd = [
            str(browser),
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            f"--user-data-dir={profile}",
            "--no-pdf-header-footer",
            f"--print-to-pdf={pdf_path}",
            html_path.as_uri(),
        ]
        result = subprocess.run(
            cmd,
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=90,
        )
    if result.returncode != 0:
        raise RuntimeError(result.stderr or result.stdout)
    if not pdf_path.exists() or pdf_path.stat().st_size < 10_000:
        raise RuntimeError(f"PDF 生成失败或文件过小：{pdf_path}")


def main() -> int:
    OUT.mkdir(exist_ok=True)
    docs = [
        ("案例设计材料-磁场动态圆模型与磁聚焦", teaching_case_html()),
        ("技术应用说明文档-磁场动态圆教学辅助平台", tech_doc_html()),
    ]
    browser = browser_path()
    for stem, content in docs:
        html_path = OUT / f"{stem}.html"
        pdf_path = OUT / f"{stem}.pdf"
        html_path.write_text(content, encoding="utf-8")
        print_pdf(browser, html_path, pdf_path)
        print(pdf_path)
    return 0


if __name__ == "__main__":
    sys.exit(main())
