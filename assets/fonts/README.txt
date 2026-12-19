字体来源与许可（均为 SIL Open Font License 1.1，可自托管、可子集化）
=========================================================

noto-serif-sc-400.woff2 / noto-serif-sc-600.woff2
  Noto Serif SC（思源宋体）
  许可：SIL OFL 1.1
  来源：https://fonts.google.com/noto/specimen/Noto+Serif+SC
  说明：按本站实际用字子集化，只保留页面出现过的汉字与符号。
        由 tools/build-font-subset.py 生成，改文案后需要重跑。

math-sqrt.woff2
  IBM Plex Math，只保留 U+221A（√）一个字。
  许可：SIL OFL 1.1
  来源：https://github.com/IBM/plex （Plex Math 随 TeX Live 分发，路径
        texmf-dist/fonts/opentype/ibm/plex/IBMPlexMath-Regular.otf）
  说明：系统自带的 √ 在苹方、微软雅黑里又小又短，接不上根号的上划线，
        所以自带一个，保证在 Mac / Windows / 安卓上长得一样。

OFL 全文：https://openfontlicense.org/

---- 首页横幅版（index.html）专用，其他页面不引用 ----

banner/noto-serif-sc-400.woff2 / banner/noto-serif-sc-600.woff2
  Noto Serif SC（思源宋体），覆盖首页文案的新增字符（含「孩子」等）。
  用途：横幅版标题回退字体（Windows 上标题优先用系统字体华文中宋 STZhongsong）。
  说明：按 index.html 2026-12-19 新版文案子集化（647 字），约 103–104KB × 2；与主字体分开存放。

home/noto-sans-sc-home.woff2（可变字重 100–900，约 139KB）
  Noto Sans SC（思源黑体），首页「字体方案 E」的界面与正文用字。
  许可：SIL OFL 1.1
  来源：Windows 自带 NotoSansSC-VF.ttf（同 fonts.google.com/noto/specimen/Noto+Sans+SC）
  说明：按 index.html 实际用字（2026-12-19 为 651 字）子集化；只在首页 @font-face 中引用。

注意：华文中宋（STZhongsong）是 Windows 系统字体，未嵌入网页；Mac / iOS / 安卓
      会按 font-family 顺序回退到 Noto Serif SC Banner（思源宋体）。

