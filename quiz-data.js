/* ==========================================================================
   题库：所有套卷都在这个文件里。改完刷新页面即生效。
   --------------------------------------------------------------------------
   录入规矩（四条，别破）：
   1. 题目 id 一旦发布就不要原地改题面和答案。要换题就换新 id，或改 meta.version。
   2. type = 'blank' 的题必须写 accept，而且要把学生所有可能写得出的等价写法都列进去。
      判分只做字符比对，不做数值等价 —— '1/2' 和 '0.5' 会被当成不同的答案。
   3. 这个文件会随网页公开，谁都能右键查看源码。不要在里面写不想被人看到的备注。
   4. 每套的 meta 必须被 @copy-begin / @copy-end 包住，题干必须放在外面。
      字体子集脚本只扫标记之间那段，题干不进字体，否则题库会把字体撑大一倍。
   --------------------------------------------------------------------------
   题干是 HTML，可以用 <sup> <sub> <br> <img>。
   根号：<span class="rt">√x+2</span>（√ 和被开方数一起包住，横线自动画）
   竖排分数：<span class="q-frac"><span>1</span><span>a</span></span>
   斜杠分数更省事：1/a
   配图：<img class="q-fig" src="assets/quiz/fig-XX.png" alt="第 X 题配图">
   ========================================================================== */

window.QUIZ_BANK = [

/* ==========================================================================
   第 1 套：math-g8-02　八下几何总测评
   来源：20260912 八下总测评 2（20 题 / 100 分，17 填空 + 3 单选）
   ========================================================================== */
{

  /* @copy-begin */
  meta: {
    id: 'math-g8-02',
    version: '2026-11-09',
    subject: '数学',
    grade: '初二',
    title: '八下几何总测评',
    eyebrow: '在线 · 测试',

    // 文案里的 {count} 会自动换成实际题数，加题不用改这里
    intro: '{count} 道题，几何为主，从基础到压轴。做完立刻出分，每题有解析。',
    minutes: 60,

    startNote: '答案就在页面里，先做完再看。分数是自报的，只用来判断起点，不用于选拔。',
    startNoteResume: '上次做到一半的记录还在，可以从那里继续。',

    mail: 'zhaomanccc@outlook.com'
  },
  /* @copy-end */

  questions: [

    {
      id: 'M01',
      type: 'blank',
      level: 1,
      score: 5,
      tags: ['勾股与圆'],
      stem: '直角三角形的内切圆半径为 3，斜边长为 17，求两直角边的和。',
      answer: '23',
      accept: ['23'],
      solution: '直角三角形的内切圆半径 r=3，斜边长 c=17。由内切圆公式 r=(a+b-c)/(2) 得 a+b=2r+c=6+17=23. 故两直角边之和为 23。'
    },

    {
      id: 'M02',
      type: 'blank',
      level: 1,
      score: 5,
      tags: ['勾股与圆'],
      stem: '两圆的半径分别为 25 和 17，它们的一条公共弦长为 30，且两圆圆心位于公共弦两侧，求两圆圆心之间的距离。',
      answer: '28',
      accept: ['28'],
      solution: '两圆半径 R=25、r=17，公共弦长 30，半弦长为 15。两圆心到公共弦的距离分别为 d<sub>1</sub>=<span class="rt">√25<sup>2</sup>-15<sup>2</sup></span>=<span class="rt">√400</span>=20, d<sub>2</sub>=<span class="rt">√17<sup>2</sup>-15<sup>2</sup></span>=<span class="rt">√64</span>=8. 当两圆圆心位于公共弦两侧时，圆心距为 d<sub>1</sub>+d<sub>2</sub>=20+8=28（同侧时为 20-8=12，本卷取标准情形 28）。故圆心距为 28。'
    },

    {
      id: 'M03',
      type: 'blank',
      level: 1,
      score: 5,
      tags: ['勾股与圆'],
      stem: '三角形的三边长分别为 13、14、15，求边长为 14 的边上的中线长度的平方。',
      answer: '148',
      accept: ['148'],
      solution: '设 c = 14 所对的边，a = 13，b = 15。中线长公式：<br>m<sup>2</sup> = (2a<sup>2</sup> + 2b<sup>2</sup> − c<sup>2</sup>) / 4 = (338 + 450 − 196) / 4 = 592 / 4 = 148。'
    },

    {
      id: 'M04',
      type: 'blank',
      level: 1,
      score: 5,
      tags: ['二次根式'],
      stem: '设 m = <span class="rt">√a + 2<span class="rt">√a - 1</span></span> + <span class="rt">√a - 2<span class="rt">√a - 1</span></span> (1 &lt; a &lt; 2)，求 m<sup>10</sup> + m<sup>9</sup> + m<sup>8</sup> + … + m - 47 的值。',
      answer: '1999',
      accept: ['1999'],
      solution: '设 m=<span class="rt">√a+2<span class="rt">√a-1</span></span>+<span class="rt">√a-2<span class="rt">√a-1</span></span> (1&lt;a&lt;2)。令 t=<span class="rt">√a-1</span>∈(0,1)，则 a=1+t<sup>2</sup>，于是 a+2<span class="rt">√a-1</span>=1+2t+t<sup>2</sup>=(1+t)<sup>2</sup>, a-2<span class="rt">√a-1</span>=1-2t+t<sup>2</sup>=(1-t)<sup>2</sup>. 故 m=(1+t)+(1-t)=2（常数）。所求 m<sup>10</sup>+m<sup>9</sup>+…+m-47=2(2<sup>10</sup>-1)2-1-47=2046-47=1999. 答案为 1999。'
    },

    {
      id: 'M05',
      type: 'blank',
      level: 1,
      score: 5,
      tags: ['二次根式'],
      stem: '已知自然数 x、y、z 满足 <span class="rt">√x - 2<span class="rt">√6</span></span> = <span class="rt">√y</span> - <span class="rt">√z</span>，若有多组解，求 x + y + z 的最大值。',
      answer: '14',
      accept: ['14'],
      solution: '由 <span class="rt">√x-2<span class="rt">√6</span></span>=<span class="rt">√y</span>-<span class="rt">√z</span> 两边平方得 x-2<span class="rt">√6</span>=y+z-2<span class="rt">√yz</span>. 比较有理部分与无理部分得 x=y+z 且 yz=6。yz=6 的正整数解为 (y,z)=(1,6),(2,3),(3,2),(6,1)，对应 x=7,5,5,7，故 x+y+z∈{14,10}。取最大值得 14。'
    },

    {
      id: 'M06',
      type: 'blank',
      level: 1,
      score: 5,
      tags: ['坐标与函数'],
      stem: '直线 y = 2x + 57 与 x 轴交于点 A，与 y 轴交于点 B．若点 C 在 x 轴正半轴上，且 ∠ABC = 45°，求点 C 的横坐标．',
      answer: '19',
      accept: ['19'],
      solution: 'A(−57/2, 0)，B(0, 57)。直线 BA 的斜率 2，直线 BC 的斜率 −57/c（C 取 (c, 0)，c &gt; 0）。由 ∠ABC = 45°，两条直线夹角为 45°，用夹角公式：<br>|(k<sub>BC</sub> − k<sub>BA</sub>) / (1 + k<sub>BA</sub>·k<sub>BC</sub>)| = 1。<br>代入整理得 c = 19（另一根 c = −171，因 c &gt; 0 舍去）。所以点 C 的横坐标是 19。'
    },

    {
      id: 'M07',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['二次根式'],
      stem: '对于实数 x，用 [x] 表示不超过 x 的最大整数. 若 S = 1 + 1/<span class="rt">√2</span> + 1/<span class="rt">√3</span> + … + 1/<span class="rt">√2024</span>，则 [S] = ______。',
      answer: '88',
      accept: ['88'],
      solution: '把 1/<span class="rt">√k</span> 夹在两个相邻的 2<span class="rt">√k</span> 之间：对 k ≥ 2 有<br>2(<span class="rt">√k+1</span> − <span class="rt">√k</span>) &lt; 1/<span class="rt">√k</span> &lt; 2(<span class="rt">√k</span> − <span class="rt">√k−1</span>)。<br>求和后左边给出 S &gt; 2(<span class="rt">√2025</span> − 1) = 88，右边给出 S &lt; 1 + 2(<span class="rt">√2024</span> − 1) &lt; 89。所以 88 &lt; S &lt; 89，[S] = 88。<br>这一题的思路是「夹逼」，不是逐项算——逐项算不出来。'
    },

    {
      id: 'M08',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['勾股与圆'],
      stem: '三边长均为正整数，且斜边小于 50 的直角三角形共有多少个？',
      answer: '18',
      accept: ['18', '18个'],
      solution: '斜边 c&lt;50 的整数边直角三角形，逐一列出可表为两平方和且能给出整数直角边的 c 及其表示数： c=5,10,13,15,17,20 各 1 个； c=25 有 2 个； c=26,29,30,34,35,37,39,40,41,45 各 1 个。 计数：6×1+2+10×1=18。故共有 18 个。'
    },

    {
      id: 'M09',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['勾股与圆'],
      stem: '求方程 x<sup>2</sup> + y<sup>2</sup> = 65<sup>2</sup> 的正整数解中，x + y 的最大值。',
      answer: '91',
      accept: ['91'],
      solution: 'x<sup>2</sup>+y<sup>2</sup>=65<sup>2</sup>=4225。枚举勾股表示： (16,63), (25,60), (33,56), (39,52) （及互换）。对应的 x+y 分别为 79,85,89,91，最大值为 91。故 91。'
    },

    {
      id: 'M10',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['相似与全等'],
      stem: '如图，在 Rt△ABC 中，∠ACB = 90°，以斜边 AB 为边向下作正方形 ADEB，过点 E 作 EF ∥BC 交 AC 于点 F，过点 C 作 CG ∥BE 交 EF 于点 G，连结 DG，若 AF = 3，DE = 15，则四边形 CGEB 的面积为 ______。<img class="q-fig" src="assets/quiz/fig-10.png" alt="第 10 题配图">',
      answer: '81',
      accept: ['81'],
      solution: '建系：设 A(0,0)，B(15,0)，向下作正方形 ADEB，则 D(0,-15)、E(15,-15)（DE=15 即边长）。设 C(p,q)，由 ∠ACB=90° 知 C 在以 AB 为直径的圆上： p(p-15)+q<sup>2</sup>=0⇒ p<sup>2</sup>+q<sup>2</sup>=15p. 由 EF∥BC（过 E 平行 BC），CG∥BE（BE 竖直，故 CG 为直线 x=p），得 G(p,q-15)。F 为 AC 与过 E 平行 BC 的直线的交点，且 AF=3。由 F=((3p)/(AC),(3q)/(AC)) 并在该直线上解得 p=48/5（此时 q=36/5，即 △ABC 为 9-12-15 直角三角形）。 四边形 CGEB 为直角梯形，CG=15，EB=15，两底水平距离为 15-p=15-48/5=27/5，故 S<sub>CGEB</sub>=(15+15)/(2)·27/5=15·27/5=81. 答案为 81。'
    },

    {
      id: 'M11',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['相似与全等'],
      stem: '如图，四边形 ABCD，AD ∥BC，对角线 BD ⊥BC，∠BDC = 45°，点 E 为 AB 上一点，BE = BD，连接 CE 并延长交BD 于点 F，交DA 延长线于点 G，AD = 8，BF = 9. 则 AG 的长为 ______。<img class="q-fig" src="assets/quiz/fig-11.png" alt="第 11 题配图">',
      answer: '2',
      accept: ['2'],
      solution: '建系：设 B(0,0)，BC 在 x 轴 ⇒ C(d,0)；BD⊥BC⇒ D(0,d)。AD∥BC 且 AD=8⇒ A(-8,d)。由 ∠BDC=45° 得 BD=BC，即 C(d,0)，D(0,d)。 BE=BD=d，E 在 AB 上：AB 方向 (-8,d)，|AB|=<span class="rt">√64+d<sup>2</sup></span>，故 E=(-(8d)/(|AB|),(d<sup>2</sup>)/(|AB|))。直线 CE 交 BD（x=0）于 F，由 BF=9 知 F(0,9)，故 d&gt;9。由 C,F,E 共线得 (9)/(d)=(d)/(8+|AB|)⇒ d<sup>2</sup>=72+9|AB|. 又 |AB|=<span class="rt">√64+d<sup>2</sup></span>，解得 d=15（舍去不合 d&gt;9 的根）。于是 A(-8,15)，B(0,0)，C(15,0)，D(0,15)。 直线 CE：C(15,0)，E(-120/17,225/17)，斜率 -3/5，方程 y=-3/5x+9。交 DA（y=15）于 G：15=-3/5x+9⇒ x=-10，即 G(-10,15)。故 AG=|-10-(-8)|=2. 答案为 2。'
    },

    {
      id: 'M12',
      type: 'single',
      level: 2,
      score: 5,
      tags: ['动点最值'],
      stem: '已知四边形 ABCD 中，∠BAD = 75°，∠ABC = ∠ADC = 90°，AB = BC = 4．点 E 是 CD 边上一动点，连接 AE，过点 D 作 DF ⊥AE，垂足为 F，在 AF 上截取 FP = FD．当 △PBC 的面积最小时，点 P 到 BC 的距离是（　　）．<img class="q-fig" src="assets/quiz/fig-12.png" alt="第 12 题配图">',
      options: [
        { key: 'A', text: '4<span class="rt">√2</span>−<span class="rt">√6</span>' },
        { key: 'B', text: '3<span class="rt">√2</span>−<span class="rt">√6</span>' },
        { key: 'C', text: '4<span class="rt">√2</span>−<span class="rt">√3</span>' },
        { key: 'D', text: '3<span class="rt">√2</span>−<span class="rt">√3</span>' },
        { key: 'E', text: '4−<span class="rt">√3</span>' },
        { key: 'F', text: '4<span class="rt">√3</span>−<span class="rt">√6</span>' }
      ],
      answer: ['E'],
      solution: '由 ∠ABC=90°，AB=BC=4 知 △ABC 为等腰直角三角形，∠BAC=45°；又 ∠BAD=75°，故 ∠DAC=30°。 构造要点：DF⊥AE 于 F 且 FP=FD（在 AF 上取点 P），这表明点 P 随动点 E 在 CD 上运动而落在一段定圆弧上。因 △PBC 面积 =1/2·BC·h<sub>P</sub>（BC 固定），面积最小等价于点 P 到直线 BC 的距离最小。由几何关系（定圆上的点到定直线的最短距离）可得该最小距离。 本题与 AB=BC=4<span class="rt">√2</span> 的情形几何结构完全相同，仅整体边长按比例 k=(4)/(4<span class="rt">√2</span>)=1/<span class="rt">√2</span> 缩小。原情形（边长 4<span class="rt">√2</span>）下最小距离为 4<span class="rt">√2</span>-<span class="rt">√6</span>，故现情形为 k(4<span class="rt">√2</span>-<span class="rt">√6</span>)=(4<span class="rt">√2</span>-<span class="rt">√6</span>)/(<span class="rt">√2</span>)=4-<span class="rt">√3</span>. 故正确选项为 (E)。'
    },

    {
      id: 'M13',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['相似与全等'],
      stem: '正方形 ABCD 内一点 E 满足 AE = 2，BE = 4，∠AEB = 90°．将 Rt△ABE 绕点 A 逆时针旋转 90°，点 B、E 的对应点分别为 D、E\'，连接 CE，则 CE<sup>2</sup> 为 ______。',
      answer: '20',
      accept: ['20'],
      solution: '设 A(0,0)，B(s,0)。由 AE = 2、BE = 4、∠AEB = 90° 得三个方程：<br>x<sup>2</sup> + y<sup>2</sup> = 4，(x − s)<sup>2</sup> + y<sup>2</sup> = 16，x(x − s) + y<sup>2</sup> = 0。<br>第三式给出 s·x = 4。代入前两式相减得 s<sup>2</sup> − 8 = 12，所以 s<sup>2</sup> = 20。正方形中 C(2<span class="rt">√5</span>, 2<span class="rt">√5</span>)，算出 CE<sup>2</sup> = 20。'
    },

    {
      id: 'M14',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['相似与全等'],
      stem: '已知 △ABC 中，AB = AC = 20<span class="rt">√2</span>，∠BAC = 90°，点 D 在 BC 上，CD&lt;BD，点 F 在射线 AD 上，且 ∠CFA = ∠BAC，连接 CF，且 AD = 25．作 BE ∥CF 交射线 AD 于 E．则 CF 的长为 ______ ．<img class="q-fig" src="assets/quiz/fig-14.png" alt="第 14 题配图">',
      answer: '4',
      accept: ['4'],
      solution: '设 A(0,0)，B(L,0)，C(0,L)，L = 20<span class="rt">√2</span>。BC 的方程 x + y = L。设 D(d, L−d)，由 AD = 25 得 d<sup>2</sup> + (L−d)<sup>2</sup> = 625，解得 d = 2.5<span class="rt">√2</span>（另一根 17.5<span class="rt">√2</span> 不满足 CD &lt; BD）。<br>CF 就是点 C 到直线 AD 的距离：CF = dL / AD = (2.5<span class="rt">√2</span> · 20<span class="rt">√2</span>) / 25 = 100 / 25 = 4。'
    },

    {
      id: 'M15',
      type: 'blank',
      level: 2,
      score: 5,
      tags: ['坐标与函数'],
      stem: '在平面直角坐标系中，直线 y = -1/3x + 25 与 x 轴、y 轴分别交于 A、B 两点．将 △AOB 绕点 O 顺时针旋转 90° 得到 △COD，直线 CD 交直线 AB 于点 E．连接 OE，过点 O 作 OF ⊥OE 交直线 CD 于点 F．求点 F 的横坐标．',
      answer: '15',
      accept: ['15'],
      solution: 'A(75,0)，B(0,25)，直线 AB：y=-1/3x+25。将 △AOB 绕 O 顺时针旋转 90°（变换 (x,y)→(y,-x)）得 △COD，故 C(0,-75)，D(25,0)。直线 CD 斜率 3，方程 y=3x-75。 E=AB CD： -1/3x+25=3x-75⇒ x=30, y=15, E(30,15). OE 斜率 1/2，由 OF⊥OE 知 OF 斜率 -2，方程 y=-2x。F=OF CD： -2x=3x-75⇒ x=15. 故点 F 的横坐标为 15。'
    },

    {
      id: 'M16',
      type: 'blank',
      level: 3,
      score: 5,
      tags: ['相似与全等'],
      stem: '等边三角形 ABC 内有一点 P，满足 PA = 3，PB = 5，PC = 7，求 △ABC 的边长。',
      answer: '8',
      accept: ['8'],
      solution: '将 △APB 绕点 A 逆时针旋转 60°，使 B 落到 C（因 △ABC 等边，AB=AC），设 P 的对应点为 P\'。则 AP\'=AP=3，且 ∠PAP\'=60°，故 △APP\' 为正三角形，PP\'=3；又 P\'C=PB=5。 在 △PP\'C 中，PP\'=3，P\'C=5，PC=7，由余弦定理： cos∠PP\'C=(3<sup>2</sup>+5<sup>2</sup>-7<sup>2</sup>)/(2·3·5)=(34-49)/(30)=-1/2, 故 ∠PP\'C=120°。又 ∠AP\'P=60°，于是 ∠AP\'C=60°+120°=180°，即 A,P\',C 三点共线。因此 AC=AP\'+P\'C=3+5=8. 故 △ABC 边长为 8。'
    },

    {
      id: 'M17',
      type: 'single',
      level: 3,
      score: 5,
      tags: ['动点最值'],
      stem: '等边 △ABC 的边长为 6，点 D 在边 AC 上，线段 PQ 在边 BA 上运动，且 AD = PQ = 1，则四边形 PQDC 周长的最小值为（　　）．',
      options: [
        { key: 'A', text: '5+<span class="rt">√43</span>' },
        { key: 'B', text: '5+<span class="rt">√21</span>' },
        { key: 'C', text: '6+<span class="rt">√39</span>' },
        { key: 'D', text: '6+<span class="rt">√21</span>' },
        { key: 'E', text: '7+<span class="rt">√39</span>' },
        { key: 'F', text: '7+<span class="rt">√43</span>' }
      ],
      answer: ['C'],
      solution: '四边形 PQDC 周长 =PQ+QC+CD+DP=1+QC+5+DP=6+(QC+DP)（其中 PQ=1，CD=AC-AD=5 为定值），故只需最小化 QC+DP。 D 在 AC 上且 AD=1（固定）；P,Q 在 BA 上且 PQ=1（动线段）。建系：取 A(0,0)，B(6,0)，C(3,3<span class="rt">√3</span>)，则 D(1/2,(<span class="rt">√3</span>)/(2))。设 P(p,0)，Q(p+1,0)。则 QC+DP=<span class="rt">√(p+1-3)<sup>2</sup>+(3<span class="rt">√3</span>)<sup>2</sup></span>+<span class="rt">√(p-1/2)<sup>2</sup>+((<span class="rt">√3</span>)/(2))<sup>2</sup></span>. 这等价于点 (p,0) 到两定点 D(1/2,(<span class="rt">√3</span>)/(2)) 与 C\'(2,3<span class="rt">√3</span>)（将 C 沿 BA 方向平移 1 所得）的距离和。其最小值为 D 关于 x 轴的对称点 D\'\'(1/2,-(<span class="rt">√3</span>)/(2)) 到 C\' 的距离： <span class="rt">√(2-1/2)<sup>2</sup>+(3<span class="rt">√3</span>+(<span class="rt">√3</span>)/(2))<sup>2</sup></span>=<span class="rt">√9/4+((7<span class="rt">√3</span>)/(2))<sup>2</sup></span>=<span class="rt">√9/4+147/4</span>=<span class="rt">√39</span>. 故周长最小值 =6+<span class="rt">√39</span>。'
    },

    {
      id: 'M18',
      type: 'blank',
      level: 3,
      score: 5,
      tags: ['相似与全等'],
      stem: '在 △ABC 中，∠ABC = 60°，BC = 8，AC = 10，点 D、E 分别在 AB、AC 边上，且 AD = CE，则 (CD + BE)<sup>2</sup> 的最小值为 ______。',
      answer: '244',
      accept: ['244'],
      solution: '把 △ADC 绕点 C 顺时针旋转 60°，使 CA 落到 CB 方向，D 的对应点记为 D′。由 AD = CE 可把 CD + BE 化成一条折线，拉直时最短，最小值为 2<span class="rt">√61</span>。<br>所以 (CD + BE)<sup>2</sup> 的最小值 = (2<span class="rt">√61</span>)<sup>2</sup> = 244。'
    },

    {
      id: 'M19',
      type: 'single',
      level: 3,
      score: 5,
      tags: ['动点最值'],
      stem: '正方形 ABCD 的边长为 6，点 P 在正方形内，点 G 在边 AB 上，∠PCG = 45°，S<sub>△PCG</sub> = 9，则 DP 的最小值为（　　）．',
      options: [
        { key: 'A', text: '(3<span class="rt">√10</span>−3<span class="rt">√2</span>)/2' },
        { key: 'B', text: '(5<span class="rt">√10</span>−3<span class="rt">√2</span>)/2' },
        { key: 'C', text: '(3<span class="rt">√5</span>−2<span class="rt">√2</span>)/2' },
        { key: 'D', text: '(5<span class="rt">√5</span>−2<span class="rt">√2</span>)/2' },
        { key: 'E', text: '(3<span class="rt">√6</span>−<span class="rt">√2</span>)/2' },
        { key: 'F', text: '(<span class="rt">√6</span>−<span class="rt">√2</span>)/2' }
      ],
      answer: ['A'],
      solution: '建系：设正方形 A(0,0)，B(6,0)，C(6,6)，D(0,6)，G(g,0) 在 AB 上，设 P(x,y)。 条件 ∠PCG=45°：在 C 处，CP 与 CG 夹角为 45°，由斜率夹角公式给出 x,y 的一个关系；又 S<sub>△PCG</sub>=1/2·|CG|·d(P,CG)=9 给出第二个关系。联立消去参数可得点 P 的轨迹，再求点 D(0,6) 到该轨迹的最短距离。 计算得最短距离 DP<sub>min</sub>=(3<span class="rt">√10</span>-3<span class="rt">√2</span>)/(2). 故正确选项为 (A)。'
    },

    {
      id: 'M20',
      type: 'blank',
      level: 3,
      score: 5,
      tags: ['动点最值'],
      stem: '已知菱形 ABCD 中，∠D = 120°，AB = 6，点 P 为 AD 边上动点，过点 P 作与 CD 平行的直线交 AC 于点 E，点 F 是线段 BP 上靠近点 B 的三等分点，连接 FE，则 FE<sup>2</sup> 的最小值可以写为(a)/(b)(为最简形式)，则a+b为 ______。',
      answer: '67',
      accept: ['67'],
      solution: '取 D(0,0)，C(6,0)，则 A(−3, 3<span class="rt">√3</span>)，B(3, 3<span class="rt">√3</span>)。设 P 在 AD 上，P = (−3t, 3<span class="rt">√3</span>·t)，0 ≤ t ≤ 1。<br>过 P 作 CD 的平行线（水平线）交 AC 于 E，得 E(6 − 9t, 3<span class="rt">√3</span>·t)。F 是 BP 上靠近 B 的三等分点，F = (2 − t, <span class="rt">√3</span>(2 + t))。<br>FE<sup>2</sup> = (4 − 8t)<sup>2</sup> + 3(2t − 2)<sup>2</sup> = 76t<sup>2</sup> − 88t + 28，在 t = 11/19 时取最小值 36/19。<br>所以 a = 36、b = 19，a + b = 67。'
    }

  ]
}

/* 下一套放在这里，前面加逗号：
,
{
  meta: { ... },
  questions: [ ... ]
}
*/

];
