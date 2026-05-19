from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def border_paragraph(paragraph, color="1597E5"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "12")
    bottom.set(qn("w:space"), "4")
    bottom.set(qn("w:color"), color)
    p_bdr.append(bottom)
    p_pr.append(p_bdr)


doc = Document()
section = doc.sections[0]
section.top_margin = Inches(0.75)
section.bottom_margin = Inches(0.75)
section.left_margin = Inches(0.85)
section.right_margin = Inches(0.85)

styles = doc.styles
styles["Normal"].font.name = "Microsoft YaHei"
styles["Normal"]._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
styles["Normal"].font.size = Pt(10.5)

for name, size, color in [
    ("Title", 22, "0B65B9"),
    ("Heading 1", 16, "0B65B9"),
    ("Heading 2", 13, "1597E5"),
]:
    style = styles[name]
    style.font.name = "Microsoft YaHei"
    style._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    style.font.size = Pt(size)
    style.font.bold = True
    style.font.color.rgb = RGBColor.from_string(color)

header = section.header.paragraphs[0]
header.text = "数智赋能·育见未来 | 高中物理磁场动态圆模型"
header.alignment = WD_ALIGN_PARAGRAPH.CENTER
header.runs[0].font.size = Pt(9)
header.runs[0].font.color.rgb = RGBColor(98, 116, 132)

title = doc.add_paragraph(style="Title")
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
title.add_run("数智化教学案例：磁场中的动态圆模型与磁聚焦")

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = subtitle.add_run("高中物理 | 参数化仿真 | AI伴学 | 山东高考与模拟题情境化改编")
run.font.size = Pt(11)
run.font.color.rgb = RGBColor(80, 96, 112)
border_paragraph(subtitle)

doc.add_heading("一、案例主题", level=1)
for text in [
    "主题：数智赋能·育见未来。",
    "课题：高中物理“带电粒子在有界匀强磁场中的运动”。",
    "核心资源：参数化仿真网站、动态圆模型动画、AI伴学追问、山东高考与模拟题情境化改编。"
]:
    doc.add_paragraph(text)

doc.add_heading("二、教学目标", level=1)
goals = [
    "物理观念：理解洛伦兹力提供向心力，掌握 r = mv / |q|B、T = 2πm / |q|B 的适用条件。",
    "科学思维：能根据题目特征选择放缩圆、旋转圆、平移圆或磁聚焦模型。",
    "科学探究：通过调节磁感应强度、粒子质量、电荷量和入射速度，发现轨迹半径和周期变化规律。",
    "科学态度：联系质谱仪、速度选择器、霍尔传感器和芯片束流控制，认识电磁技术的现代价值。"
]
for goal in goals:
    doc.add_paragraph(goal, style="List Bullet")

doc.add_heading("三、教学重难点", level=1)
doc.add_paragraph("重点：有界磁场中圆轨迹的圆心定位、半径确定、入射与出射几何关系。")
doc.add_paragraph("难点：动态圆模型的迁移应用，尤其是临界状态、极值问题和多解问题。")

doc.add_heading("四、教学过程", level=1)
steps = [
    ("课前 AI 诊断", "教师发布三类小任务：判断正负电荷偏转方向、计算轨迹半径、解释有界磁场出射点。生成式 AI 根据学生答案生成错因标签。"),
    ("课堂模型建构", "依次建构放缩圆、旋转圆、平移圆和磁聚焦。学生通过仿真观察“半径变化、圆心共线、圆的旋转、圆的平移、边界会聚”。"),
    ("数智化探究", "学生调节 B、m、q、v 和入射角，记录轨迹半径与周期，验证 r = mv / |q|B。"),
    ("考题迁移", "选取山东高考和山东模拟题中的组合场、有界磁场、磁聚焦情境进行动画拆解，训练临界圆作图。"),
    ("智能评价", "AI 汇总学生参数选择、模型选择和解释文本，给出个性化追问和改进建议。")
]
table = doc.add_table(rows=1, cols=2)
table.alignment = WD_TABLE_ALIGNMENT.CENTER
table.style = "Table Grid"
hdr = table.rows[0].cells
hdr[0].text = "环节"
hdr[1].text = "活动设计"
for cell in hdr:
    shade(cell, "1597E5")
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    for p in cell.paragraphs:
        for r in p.runs:
            r.font.color.rgb = RGBColor(255, 255, 255)
            r.font.bold = True
for name, desc in steps:
    row = table.add_row().cells
    row[0].text = name
    row[1].text = desc

doc.add_heading("五、动态圆模型归纳", level=1)
models = [
    ("放缩圆", "入射方向一定、速度大小不同，轨迹半径随速度放缩，圆心在垂直初速度方向的一条直线上。"),
    ("旋转圆", "速度大小一定、方向不同，轨迹半径不变，以入射点为定点旋转轨迹圆寻找临界。"),
    ("平移圆", "速度大小和方向一定、入射点不同，轨迹圆整体平移，常用于同源、同速、同向、异点问题。"),
    ("磁聚焦", "平行同速粒子进入圆形磁场，当轨迹圆半径等于磁场圆半径时，粒子在边界特定点会聚。")
]
for name, desc in models:
    p = doc.add_paragraph()
    p.add_run(name + "：").bold = True
    p.add_run(desc)

doc.add_heading("六、生成式 AI 融入方式", level=1)
for item in [
    "AI 追问：根据学生当前参数生成解释性问题，如“为什么电子轨迹方向反了？”",
    "AI 诊断：根据模型选择和回答文本判断学生是否遗漏圆心、半径、边界三要素。",
    "AI 生成变式：围绕同一轨迹图生成“求 B”“求 v”“求出射点”“求运动时间”等变式。",
    "AI 学习报告：汇总学生调参记录、截图和解释文本，形成个性化学习建议。"
]:
    doc.add_paragraph(item, style="List Bullet")

doc.add_heading("七、评价设计", level=1)
eval_table = doc.add_table(rows=1, cols=3)
eval_table.style = "Table Grid"
heads = eval_table.rows[0].cells
for i, text in enumerate(["评价维度", "评价证据", "工具支持"]):
    heads[i].text = text
    shade(heads[i], "1597E5")
for row in [
    ("物理观念", "能解释洛伦兹力方向、半径和周期公式", "参数预测、即时反馈"),
    ("科学思维", "能选择正确动态圆模型处理临界", "模型选择记录"),
    ("探究能力", "能设计变量控制实验验证公式", "仿真调参、截图提交"),
    ("创新应用", "能联系质谱仪、磁聚焦、芯片制备", "AI应用短评")
]:
    cells = eval_table.add_row().cells
    for i, text in enumerate(row):
        cells[i].text = text

doc.add_heading("八、资源入口", level=1)
doc.add_paragraph("本地网站入口：magnetic-digital-teaching/index.html。")
doc.add_paragraph("如需课堂展示，可运行 server.js 后访问 http://127.0.0.1:5178。")

doc.save("数智化教学案例-磁场动态圆模型.docx")
