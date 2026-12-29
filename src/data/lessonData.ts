// =====================================================================
// GÓI NỘI DUNG SONG NGỮ – TOÁN 10 (KNTT, TẬP 2) – BÀI 21: ĐƯỜNG TRÒN TRONG MẶT PHẲNG TOẠ ĐỘ
// Chương VII – SGK trang 43–47. Mọi chuỗi có dạng { vi, en }; công thức LaTeX trong $...$ hoặc $$...$$.
// File là mã TypeScript lưu đuôi .txt: chép nguyên văn vào src/data/lessonData.ts
// =====================================================================
export type Bi = { vi: string; en: string };
const r = String.raw;
const T = (vi: string, en: string): Bi => ({ vi, en });
const S = (s: string): Bi => ({ vi: s, en: s });

export type Level = 'basic' | 'standard' | 'advanced';
export type Circle = { cx: number; cy: number; r: number; label?: string; arc?: [number, number] }; // arc: góc (độ) ngược chiều kim đồng hồ từ Ox+
export type Line = { a: number; b: number; c: number; label?: string }; // ax + by + c = 0
export type PlotPoint = { x: number; y: number; label?: string };
export type Plot = { title: Bi; xRange: [number, number]; yRange: [number, number]; circles?: Circle[]; lines?: Line[]; points?: PlotPoint[] };

export const LESSON_META = {
  id: 'toan10-bai21-duong-tron',
  title: T('Bài 21: Đường tròn trong mặt phẳng toạ độ', 'Lesson 21: Circles in the Coordinate Plane'),
  chapter: T('Chương VII. Phương pháp toạ độ trong mặt phẳng', 'Chapter VII. Coordinate Geometry in the Plane'),
  book: T('Toán 10 (tập hai) – Kết nối tri thức với cuộc sống · Trang 43–47', 'Grade 10 Mathematics (Volume 2) – Knowledge Connects with Life · Pages 43–47'),
  pageRange: [43, 47] as [number, number],
  terms: [T('Đường tròn', 'Circle'), T('Tâm', 'Center'), T('Bán kính', 'Radius'), T('Phương trình đường tròn', 'Equation of a circle'), T('Phương trình tiếp tuyến', 'Equation of a tangent line')],
  skills: [
    T('Lập phương trình đường tròn khi biết tâm và bán kính hoặc biết ba điểm thuộc đường tròn.', 'Write the equation of a circle from its center and radius, or from three points on it.'),
    T('Xác định tâm và bán kính của đường tròn khi biết phương trình.', 'Find the center and radius of a circle from its equation.'),
    T('Lập phương trình tiếp tuyến khi biết toạ độ tiếp điểm.', 'Write the equation of a tangent line at a given point.'),
    T('Vận dụng phương trình đường tròn vào bài toán thực tiễn.', 'Apply circle equations to real-life problems.'),
  ],
  openingQuestion: T('Làm thế nào để mô tả một đường tròn bằng đại số, và chuyển các yếu tố hình học của nó sang toạ độ?', 'How can we describe a circle with algebra and turn its geometric features into coordinates?'),
};

export const UI_STRINGS: Record<string, Bi> = {
  appTitle: T('Trợ lý học Toán 10 – Đường tròn', 'Grade 10 Math Assistant – Circles'),
  tab1: T('Lý thuyết', 'Theory'), tab2: T('Phòng thí nghiệm', 'Circle Lab'), tab3: T('SGK tương tác', 'Interactive Textbook'), tab4: T('Luyện tập', 'Practice'), tab5: T('Gia sư AI', 'AI Tutor'),
  formulaSheet: T('Công thức cần nhớ', 'Key Formulas'), glossary: T('Bảng tra từ vựng', 'Glossary'),
  hint: T('Gợi ý từng bước', 'Step-by-step hint'), nextHint: T('Gợi ý tiếp', 'Next hint'), solution: T('Lời giải chi tiết', 'Full solution'),
  listenProblem: T('Nghe đề', 'Listen to problem'), listenSolution: T('Nghe lời giải', 'Listen to solution'), stop: T('Dừng', 'Stop'),
  readToCheck: T('Đọc để kiểm tra', 'Read to check'), listen: T('Nghe', 'Listen'), submit: T('Chấm điểm', 'Check answers'), retry: T('Làm lại', 'Try again'),
  correct: T('Chính xác!', 'Correct!'), wrong: T('Chưa đúng', 'Not quite'), true_: T('Đúng', 'True'), false_: T('Sai', 'False'), yourAnswer: T('Nhập đáp số', 'Type your answer'),
  pitfall: T('Mẹo tránh bẫy', 'Watch out'), simple: T('Hiểu nhanh', 'Quick idea'), page: T('Trang', 'Page'),
  level_basic: T('Cơ bản', 'Basic'), level_standard: T('Chuẩn', 'Standard'), level_advanced: T('Nâng cao', 'Advanced'),
  lv_nb: T('Nhận biết', 'Recall'), lv_th: T('Thông hiểu', 'Comprehension'), lv_vd: T('Vận dụng', 'Application'),
  part1: T('Phần I. Trắc nghiệm nhiều lựa chọn', 'Part I. Multiple choice'), part2: T('Phần II. Trắc nghiệm Đúng/Sai', 'Part II. True/False'), part3: T('Phần III. Trả lời ngắn', 'Part III. Short answer'),
  speechUnsupported: T('Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge.', 'This browser does not support speech recognition. Please use Chrome or Edge.'),
};

export const THEORY_SECTIONS = [
  { id: 'muc-1', pages: '43', canvas: 'circle-eq', title: T('Phương trình đường tròn', 'Equation of a circle'),
    theory: [
      T(r`Đường tròn tâm $I$, bán kính $R$ là tập hợp các điểm $M$ thoả mãn $IM = R$.`, r`The circle with center $I$ and radius $R$ is the set of points $M$ with $IM = R$.`),
      T(r`$M(x; y)$ thuộc đường tròn $(C)$ tâm $I(a; b)$, bán kính $R$ khi và chỉ khi:
$$(x-a)^2 + (y-b)^2 = R^2$$`, r`$M(x; y)$ lies on the circle $(C)$ with center $I(a; b)$ and radius $R$ if and only if:
$$(x-a)^2 + (y-b)^2 = R^2$$`),
    ],
    simple: T('Phương trình đường tròn chính là công thức khoảng cách từ M đến tâm, viết dưới dạng bình phương.', 'The equation of a circle is just the distance formula from M to the center, squared.'),
    pitfall: T(r`Đổi dấu khi đọc tâm: $(x+2)^2$ cho $a = -2$. Vế phải là $R^2$, nên $R = \sqrt{16} = 4$ chứ không phải $16$.`, r`Change the sign when reading the center: $(x+2)^2$ gives $a = -2$. The right side is $R^2$, so $R = \sqrt{16} = 4$, not $16$.`) },
  { id: 'muc-2', pages: '44', canvas: 'general-form', title: T('Dạng tổng quát và điều kiện là đường tròn', 'General form and the circle condition'),
    theory: [
      T(r`$x^2 + y^2 - 2ax - 2by + c = 0$ là phương trình đường tròn khi và chỉ khi $a^2 + b^2 - c > 0$. Khi đó tâm $I(a; b)$, $R = \sqrt{a^2+b^2-c}$.`, r`$x^2 + y^2 - 2ax - 2by + c = 0$ is the equation of a circle if and only if $a^2 + b^2 - c > 0$. Then the center is $I(a; b)$ and $R = \sqrt{a^2+b^2-c}$.`),
      T(r`Nếu $a^2+b^2-c = 0$: chỉ có một điểm $I(a; b)$. Nếu $a^2+b^2-c < 0$: tập rỗng.`, r`If $a^2+b^2-c = 0$: only the point $I(a; b)$. If $a^2+b^2-c < 0$: the empty set.`),
    ],
    simple: T('Lấy hệ số của x và y chia cho −2 để được tâm, rồi kiểm tra số dưới căn có dương không.', 'Divide the coefficients of x and y by −2 to get the center, then check that the number under the root is positive.'),
    pitfall: T(r`Hệ số của $x^2$ và $y^2$ phải bằng nhau và không được có số hạng $xy$.`, r`The coefficients of $x^2$ and $y^2$ must be equal and there must be no $xy$ term.`) },
  { id: 'muc-3', pages: '44–45', canvas: 'three-points', title: T('Đường tròn đi qua ba điểm', 'Circle through three points'),
    theory: [
      T('Cách 1: tâm I là giao điểm hai đường trung trực, R = IA.', 'Method 1: the center I is where two perpendicular bisectors meet, and R = IA.'),
      T(r`Cách 2: thay toạ độ ba điểm vào $x^2+y^2-2ax-2by+c=0$ rồi giải hệ ba ẩn $a, b, c$.`, r`Method 2: substitute the three points into $x^2+y^2-2ax-2by+c=0$ and solve for $a, b, c$.`),
    ],
    simple: T('Tâm đường tròn cách đều cả ba điểm.', 'The center is the same distance from all three points.'),
    pitfall: T('Ba điểm thẳng hàng thì không có đường tròn nào đi qua.', 'No circle passes through three collinear points.') },
  { id: 'muc-4', pages: '45', canvas: 'pool-min', title: T('Vận dụng: thiết kế bể sục', 'Application: designing hot tubs'),
    theory: [T(r`Điều kiện chu vi là một đường thẳng, tổng diện tích gắn với đường tròn tâm $O$. Diện tích nhỏ nhất khi đường tròn vừa tiếp xúc đường thẳng.`, r`The perimeter condition is a line and the total area is linked to a circle centered at $O$. The area is smallest when the circle just touches the line.`)],
    simple: T('Phóng to dần đường tròn cho đến khi vừa chạm đường thẳng.', 'Grow the circle until it first touches the line.'),
    pitfall: T('Kiểm tra điểm tiếp xúc có hoành độ và tung độ đều dương vì chúng là bán kính.', 'Check that the touching point has positive coordinates, since they are radii.') },
  { id: 'muc-5', pages: '46', canvas: 'tangent', title: T('Phương trình tiếp tuyến của đường tròn', 'Tangent line to a circle'),
    theory: [
      T(r`Cho $M(x_0; y_0)$ thuộc $(C)$ tâm $I(a; b)$. Tiếp tuyến tại $M$ có vectơ pháp tuyến $\overrightarrow{MI} = (a-x_0;\, b-y_0)$ và phương trình:
$$(a-x_0)(x-x_0) + (b-y_0)(y-y_0) = 0$$`, r`Let $M(x_0; y_0)$ be on $(C)$ with center $I(a; b)$. The tangent at $M$ has normal vector $\overrightarrow{MI} = (a-x_0;\, b-y_0)$ and equation:
$$(a-x_0)(x-x_0) + (b-y_0)(y-y_0) = 0$$`),
    ],
    simple: T('Tiếp tuyến vuông góc với bán kính tại tiếp điểm.', 'A tangent is perpendicular to the radius at the point of contact.'),
    pitfall: T('Phải kiểm tra M thuộc đường tròn trước khi dùng công thức.', 'Check that M is on the circle before using the formula.') },
];

const row = (vi: string, en: string, tex: string, nvi = '', nen = '') => ({ name: T(vi, en), tex: S(tex), note: T(nvi, nen) });
export const FORMULA_SHEET = [
  { group: T('Phương trình đường tròn', 'Circle equations'), rows: [
    row('Dạng tâm – bán kính', 'Center–radius form', r`(x-a)^2+(y-b)^2=R^2`, 'Tâm I(a; b)', 'Center I(a; b)'),
    row('Dạng tổng quát', 'General form', r`x^2+y^2-2ax-2by+c=0`, 'Cần a² + b² − c > 0', 'Requires a² + b² − c > 0'),
    row('Bán kính', 'Radius', r`R=\sqrt{a^2+b^2-c}`),
  ] },
  { group: T('Công cụ toạ độ', 'Coordinate tools'), rows: [
    row('Khoảng cách hai điểm', 'Distance between two points', r`IM=\sqrt{(x-a)^2+(y-b)^2}`),
    row('Trung điểm (tâm khi biết đường kính)', 'Midpoint (center from a diameter)', r`I\left(\dfrac{x_A+x_B}{2};\dfrac{y_A+y_B}{2}\right)`),
    row('Tiếp xúc đường thẳng Ax + By + C = 0', 'Tangent to the line Ax + By + C = 0', r`R=\dfrac{|Aa+Bb+C|}{\sqrt{A^2+B^2}}`),
  ] },
  { group: T('Tiếp tuyến', 'Tangent line'), rows: [
    row('Tiếp tuyến tại M(x₀; y₀)', 'Tangent at M(x₀; y₀)', r`(a-x_0)(x-x_0)+(b-y_0)(y-y_0)=0`),
  ] },
];

export type GlossaryEntry = { term: string; ipa: string; viRead: string; vi: string; cat: 'circle' | 'line' | 'models' | 'tasks'; example: string; exampleVi: string };
const G = (term: string, ipa: string, viRead: string, vi: string, cat: GlossaryEntry['cat'], example: string, exampleVi: string): GlossaryEntry => ({ term, ipa, viRead, vi, cat, example, exampleVi });
export const GLOSSARY: GlossaryEntry[] = [
  G('circle', '/ˈsɜːr.kəl/', 'sơ-cồ', 'đường tròn', 'circle', 'The circle has radius five.', 'Đường tròn có bán kính 5.'),
  G('center', '/ˈsen.tər/', 'xen-tờ', 'tâm', 'circle', 'Find the center of the circle.', 'Tìm tâm đường tròn.'),
  G('radius', '/ˈreɪ.di.əs/', 'rây-đi-ợt', 'bán kính', 'circle', 'The radius is four.', 'Bán kính bằng 4.'),
  G('diameter', '/daɪˈæm.ə.tər/', 'đai-am-mơ-tờ', 'đường kính', 'circle', 'AB is a diameter.', 'AB là một đường kính.'),
  G('circumference', '/sərˈkʌm.fər.əns/', 'sơ-căm-phờ-rợn', 'chu vi đường tròn', 'circle', 'Find the circumference.', 'Tìm chu vi.'),
  G('semicircle', '/ˈsem.iˌsɜːr.kəl/', 'xe-mi-sơ-cồ', 'nửa đường tròn', 'circle', 'The path is a semicircle.', 'Quỹ đạo là nửa đường tròn.'),
  G('circumscribed circle', '/ˈsɜːr.kəm.skraɪbd ˈsɜːr.kəl/', 'sơ-cơm-xcrai sơ-cồ', 'đường tròn ngoại tiếp', 'circle', 'Find the circumscribed circle of the triangle.', 'Tìm đường tròn ngoại tiếp tam giác.'),
  G('equation', '/ɪˈkweɪ.ʒən/', 'i-quây-giần', 'phương trình', 'circle', 'Write the equation of the circle.', 'Viết phương trình đường tròn.'),
  G('tangent line', '/ˈtæn.dʒənt laɪn/', 'ten-giần lai', 'tiếp tuyến', 'line', 'Write the tangent line at M.', 'Viết tiếp tuyến tại M.'),
  G('point of tangency', '/pɔɪnt əv ˈtæn.dʒən.si/', 'poi ợp ten-giần-xi', 'tiếp điểm', 'line', 'M is the point of tangency.', 'M là tiếp điểm.'),
  G('normal vector', '/ˈnɔːr.məl ˈvek.tər/', 'no-mồ véc-tờ', 'vectơ pháp tuyến', 'line', 'MI is a normal vector.', 'MI là vectơ pháp tuyến.'),
  G('perpendicular bisector', '/ˌpɜːr.pənˈdɪk.jə.lər baɪˈsek.tər/', 'pơ-pần-đích-kiu-lờ bai-xéc-tờ', 'đường trung trực', 'line', 'Draw the perpendicular bisector.', 'Vẽ đường trung trực.'),
  G('midpoint', '/ˈmɪd.pɔɪnt/', 'mít-poi', 'trung điểm', 'line', 'Find the midpoint of AB.', 'Tìm trung điểm AB.'),
  G('distance', '/ˈdɪs.təns/', 'đít-xtần', 'khoảng cách', 'line', 'Find the distance from I to the line.', 'Tìm khoảng cách từ I đến đường thẳng.'),
  G('coordinate plane', '/koʊˈɔːr.dən.ət pleɪn/', 'câu-o-đi-nợt plên', 'mặt phẳng toạ độ', 'models', 'Plot the point in the coordinate plane.', 'Biểu diễn điểm trong mặt phẳng toạ độ.'),
  G('trajectory', '/trəˈdʒek.tər.i/', 'trờ-giéc-tờ-ri', 'quỹ đạo', 'models', 'The trajectory is a circle.', 'Quỹ đạo là đường tròn.'),
  G('area', '/ˈer.i.ə/', 'e-ri-ờ', 'diện tích', 'models', 'Make the area as small as possible.', 'Làm cho diện tích nhỏ nhất.'),
  G('minimum', '/ˈmɪn.ə.məm/', 'mi-ni-mầm', 'giá trị nhỏ nhất', 'models', 'Find the minimum area.', 'Tìm diện tích nhỏ nhất.'),
  G('swimming pool', '/ˈswɪm.ɪŋ puːl/', 'xuym-minh pun', 'hồ bơi', 'models', 'The swimming pool has three hot tubs.', 'Hồ bơi có ba bể sục.'),
  G('determine', '/dɪˈtɜːr.mɪn/', 'đi-tơ-min', 'xác định', 'tasks', 'Determine the center and radius.', 'Xác định tâm và bán kính.'),
  G('prove', '/pruːv/', 'pruv', 'chứng minh', 'tasks', 'Prove that M is on the circle.', 'Chứng minh M thuộc đường tròn.'),
  G('pass through', '/pæs θruː/', 'pát thru', 'đi qua', 'tasks', 'The circle passes through A.', 'Đường tròn đi qua A.'),
  G('satisfy', '/ˈsæt.ɪs.faɪ/', 'xe-tít-phai', 'thoả mãn', 'tasks', 'The coordinates satisfy the equation.', 'Toạ độ thoả mãn phương trình.'),
];

export const FORMULA_READING = [
  { tex: r`(x-a)^2+(y-b)^2=R^2`, say: 'x minus a squared plus y minus b squared equals R squared', vi: 'phương trình đường tròn tâm (a; b)' },
  { tex: r`x^2+y^2-2ax-2by+c=0`, say: 'x squared plus y squared minus two a x minus two b y plus c equals zero', vi: 'dạng tổng quát' },
  { tex: r`R=\sqrt{a^2+b^2-c}`, say: 'R equals the square root of a squared plus b squared minus c', vi: 'bán kính' },
  { tex: r`a^2+b^2-c>0`, say: 'a squared plus b squared minus c is greater than zero', vi: 'điều kiện là đường tròn' },
  { tex: r`I(a;b)`, say: 'point I with coordinates a and b', vi: 'tâm I(a; b)' },
  { tex: r`\overrightarrow{MI}=(a-x_0;\,b-y_0)`, say: 'vector M I equals a minus x sub zero, b minus y sub zero', vi: 'vectơ MI' },
];

export type SgkItem = { id: string; page: number; sectionId: string; kind: 'hd' | 'vd' | 'lt' | 'vdung' | 'bt'; name: Bi; level: Level; problem: Bi; hint: Bi; solution: Bi; plots?: Plot[]; teacherNote?: string };
const plot = (xRange: [number, number], yRange: [number, number], o: { circles?: Circle[]; lines?: Line[]; points?: PlotPoint[] }): Plot[] => [{ title: T('Hình minh hoạ', 'Illustration'), xRange, yRange, ...o }];

export const SGK_ITEMS: SgkItem[] = [
  { id: 'hd1', page: 43, sectionId: 'muc-1', kind: 'hd', level: 'basic', name: T('HĐ1', 'Activity 1'),
    problem: T(r`Cho đường tròn $(C)$ tâm $I(a; b)$, bán kính $R$. Điểm $M(x; y)$ thuộc $(C)$ khi và chỉ khi toạ độ thoả mãn điều kiện đại số nào?`, r`Circle $(C)$ has center $I(a; b)$ and radius $R$. Which algebraic condition must $M(x; y)$ satisfy to lie on $(C)$?`),
    hint: T(r`$M \in (C) \iff IM = R$.
Viết $IM$ theo toạ độ rồi bình phương hai vế.`, r`$M \in (C) \iff IM = R$.
Write $IM$ with coordinates, then square both sides.`),
    solution: T(r`$IM = \sqrt{(x-a)^2+(y-b)^2}$.
$IM = R \iff (x-a)^2+(y-b)^2 = R^2$.`, r`$IM = \sqrt{(x-a)^2+(y-b)^2}$.
$IM = R \iff (x-a)^2+(y-b)^2 = R^2$.`) },
  { id: 'vd1', page: 43, sectionId: 'muc-1', kind: 'vd', level: 'basic', name: T('Ví dụ 1', 'Example 1'),
    problem: T(r`Tìm tâm và bán kính của $(C): (x-2)^2+(y+3)^2=16$. Viết phương trình $(C')$ có tâm $J(2; -1)$ và bán kính gấp đôi bán kính $(C)$.`, r`Find the center and radius of $(C): (x-2)^2+(y+3)^2=16$. Write the equation of $(C')$ with center $J(2; -1)$ and twice the radius of $(C)$.`),
    hint: T(r`Viết $y+3 = y-(-3)$ và $16 = 4^2$.
$(C')$ có bán kính $2R$.`, r`Write $y+3 = y-(-3)$ and $16 = 4^2$.
$(C')$ has radius $2R$.`),
    solution: T(r`$(C)$ có tâm $I(2; -3)$, $R = 4$.
$(C')$ có $R' = 8$ nên $(x-2)^2+(y+1)^2=64$.`, r`$(C)$ has center $I(2; -3)$ and $R = 4$.
$(C')$ has $R' = 8$, so $(x-2)^2+(y+1)^2=64$.`),
    plots: plot([-8, 12], [-11, 9], { circles: [{ cx: 2, cy: -3, r: 4, label: '(C)' }, { cx: 2, cy: -1, r: 8, label: "(C')" }], points: [{ x: 2, y: -3, label: 'I' }, { x: 2, y: -1, label: 'J' }] }) },
  { id: 'lt1', page: 44, sectionId: 'muc-1', kind: 'lt', level: 'basic', name: T('Luyện tập 1', 'Practice 1'),
    problem: T(r`Tìm tâm và bán kính của $(C): (x+2)^2+(y-4)^2=7$.`, r`Find the center and radius of $(C): (x+2)^2+(y-4)^2=7$.`),
    hint: T(r`$x+2 = x-(-2)$.
Vế phải là $R^2$.`, r`$x+2 = x-(-2)$.
The right side is $R^2$.`),
    solution: T(r`Tâm $I(-2; 4)$, bán kính $R=\sqrt7$.`, r`Center $I(-2; 4)$, radius $R=\sqrt7$.`) },
  { id: 'vd2', page: 44, sectionId: 'muc-2', kind: 'vd', level: 'standard', name: T('Ví dụ 2', 'Example 2'),
    problem: T(r`Cho $a, b, c$ là hằng số. Tìm tập hợp điểm $M(x; y)$ thoả mãn $x^2+y^2-2ax-2by+c=0$.`, r`Let $a, b, c$ be constants. Find the set of points $M(x; y)$ with $x^2+y^2-2ax-2by+c=0$.`),
    hint: T(r`Nhóm thành hai bình phương.
Xét dấu của $a^2+b^2-c$.`, r`Complete both squares.
Consider the sign of $a^2+b^2-c$.`),
    solution: T(r`Phương trình $\iff (x-a)^2+(y-b)^2 = a^2+b^2-c$, tức $IM^2 = a^2+b^2-c$ với $I(a; b)$.
Nếu $a^2+b^2-c>0$: đường tròn tâm $I$, bán kính $\sqrt{a^2+b^2-c}$.
Nếu $a^2+b^2-c=0$: chỉ có điểm $I$.
Nếu $a^2+b^2-c<0$: tập rỗng.`, r`The equation $\iff (x-a)^2+(y-b)^2 = a^2+b^2-c$, that is $IM^2 = a^2+b^2-c$ with $I(a; b)$.
If $a^2+b^2-c>0$: the circle with center $I$ and radius $\sqrt{a^2+b^2-c}$.
If $a^2+b^2-c=0$: only the point $I$.
If $a^2+b^2-c<0$: the empty set.`) },
  { id: 'lt2', page: 44, sectionId: 'muc-2', kind: 'lt', level: 'standard', name: T('Luyện tập 2', 'Practice 2'),
    problem: T(r`Phương trình nào là phương trình đường tròn? Tìm tâm và bán kính.
a) $x^2-y^2-2x+4y-1=0$
b) $x^2+y^2-2x+4y+6=0$
c) $x^2+y^2+6x-4y+2=0$`, r`Which equation is the equation of a circle? Find its center and radius.
a) $x^2-y^2-2x+4y-1=0$
b) $x^2+y^2-2x+4y+6=0$
c) $x^2+y^2+6x-4y+2=0$`),
    hint: T(r`Kiểm tra hệ số của $x^2$ và $y^2$.
Tìm $a, b, c$ rồi tính $a^2+b^2-c$.`, r`Check the coefficients of $x^2$ and $y^2$.
Find $a, b, c$, then compute $a^2+b^2-c$.`),
    solution: T(r`a) Không, vì hệ số của $x^2$ và $y^2$ khác nhau.
b) $a=1, b=-2, c=6$: $a^2+b^2-c=-1<0$, không phải.
c) $a=-3, b=2, c=2$: $a^2+b^2-c=11>0$. Tâm $I(-3; 2)$, $R=\sqrt{11}$.`, r`a) No, the coefficients of $x^2$ and $y^2$ differ.
b) $a=1, b=-2, c=6$: $a^2+b^2-c=-1<0$, not a circle.
c) $a=-3, b=2, c=2$: $a^2+b^2-c=11>0$. Center $I(-3; 2)$, $R=\sqrt{11}$.`) },
  { id: 'vd3', page: 44, sectionId: 'muc-3', kind: 'vd', level: 'advanced', name: T('Ví dụ 3 (tr.44–45)', 'Example 3 (pp.44–45)'),
    problem: T(r`Viết phương trình đường tròn $(C)$ đi qua $A(2; 0)$, $B(0; 4)$, $C(-7; 3)$.`, r`Write the equation of the circle $(C)$ through $A(2; 0)$, $B(0; 4)$, $C(-7; 3)$.`),
    hint: T(r`Tìm trung điểm của $AB$, $AC$.
Trung trực của $AB$ nhận $\overrightarrow{AB}$ làm vectơ pháp tuyến.
Tâm $I$ là giao của hai trung trực; $R = IA$.`, r`Find the midpoints of $AB$ and $AC$.
The bisector of $AB$ has normal vector $\overrightarrow{AB}$.
The center $I$ is where the bisectors meet; $R = IA$.`),
    solution: T(r`Trung điểm $AB$: $M(1; 2)$; trung điểm $AC$: $N\left(-\dfrac52; \dfrac32\right)$.
$\overrightarrow{AB}=(-2; 4)$ nên $\Delta_1: x-2y+3=0$.
$\overrightarrow{AC}=(-9; 3)$ nên $\Delta_2: 3x-y+9=0$.
Giải hệ được $I(-3; 0)$, $R=IA=5$.
$(C): (x+3)^2+y^2=25$.`, r`Midpoint of $AB$: $M(1; 2)$; midpoint of $AC$: $N\left(-\dfrac52; \dfrac32\right)$.
$\overrightarrow{AB}=(-2; 4)$, so $\Delta_1: x-2y+3=0$.
$\overrightarrow{AC}=(-9; 3)$, so $\Delta_2: 3x-y+9=0$.
Solving gives $I(-3; 0)$, $R=IA=5$.
$(C): (x+3)^2+y^2=25$.`),
    plots: plot([-10, 6], [-7, 7], { circles: [{ cx: -3, cy: 0, r: 5 }], lines: [{ a: 1, b: -2, c: 3, label: 'Δ1' }, { a: 3, b: -1, c: 9, label: 'Δ2' }], points: [{ x: 2, y: 0, label: 'A' }, { x: 0, y: 4, label: 'B' }, { x: -7, y: 3, label: 'C' }, { x: -3, y: 0, label: 'I' }] }) },
  { id: 'lt3', page: 45, sectionId: 'muc-3', kind: 'lt', level: 'advanced', name: T('Luyện tập 3', 'Practice 3'),
    problem: T(r`Viết phương trình đường tròn đi qua $M(4; -5)$, $N(2; -1)$, $P(3; -8)$.`, r`Write the equation of the circle through $M(4; -5)$, $N(2; -1)$, $P(3; -8)$.`),
    hint: T(r`Đặt $x^2+y^2-2ax-2by+c=0$.
Thay ba điểm, được hệ ba ẩn.
Trừ từng cặp phương trình để khử $c$.`, r`Use $x^2+y^2-2ax-2by+c=0$.
Substitute the three points to get a system.
Subtract pairs of equations to remove $c$.`),
    solution: T(r`$-8a+10b+c=-41$; $-4a+2b+c=-5$; $-6a+16b+c=-73$.
Giải hệ: $a=-1$, $b=-5$, $c=1$.
$(C): (x+1)^2+(y+5)^2=25$.`, r`$-8a+10b+c=-41$; $-4a+2b+c=-5$; $-6a+16b+c=-73$.
Solving: $a=-1$, $b=-5$, $c=1$.
$(C): (x+1)^2+(y+5)^2=25$.`),
    plots: plot([-8, 6], [-12, 2], { circles: [{ cx: -1, cy: -5, r: 5 }], points: [{ x: 4, y: -5, label: 'M' }, { x: 2, y: -1, label: 'N' }, { x: 3, y: -8, label: 'P' }, { x: -1, y: -5, label: 'I' }] }) },
  { id: 'vdung1', page: 45, sectionId: 'muc-4', kind: 'vdung', level: 'advanced', name: T('Vận dụng 1', 'Application 1'),
    problem: T(r`Trong một hồ bơi, người ta thiết kế hai bể sục nửa hình tròn bằng nhau và một bể sục hình tròn. Tìm bán kính các bể để tổng chu vi ba bể là $32$ m mà tổng diện tích là nhỏ nhất. Lấy $\pi = 3{,}14$, làm tròn đến chữ số thập phân thứ hai.`, r`A swimming pool has two equal semicircular hot tubs and one circular hot tub. Find their radii so that the total perimeter is $32$ m and the total area is smallest. Use $\pi = 3.14$ and round to two decimal places.`),
    hint: T(r`Gọi $x$ là bán kính bể tròn, $y$ là bán kính bể nửa tròn. Chu vi nửa hình tròn gồm cả đường kính.
Chu vi: $1{,}57x+2{,}57y-8=0$; diện tích: $x^2+y^2=\dfrac{S}{3{,}14}$.
$S$ nhỏ nhất khi đường tròn tiếp xúc đường thẳng.`, r`Let $x$ be the circle radius and $y$ the semicircle radius. A semicircle's perimeter includes the diameter.
Perimeter: $1.57x+2.57y-8=0$; area: $x^2+y^2=\dfrac{S}{3.14}$.
$S$ is smallest when the circle touches the line.`),
    solution: T(r`$2\cdot 3{,}14x+2(3{,}14y+2y)=32 \iff 1{,}57x+2{,}57y-8=0$.
Điểm tiếp xúc là hình chiếu $H$ của $O$ trên đường thẳng: $H=\dfrac{8}{1{,}57^2+2{,}57^2}\,(1{,}57;\,2{,}57)$.
$x\approx 1{,}38$, $y\approx 2{,}27$ (đều dương).
Vậy bể tròn bán kính khoảng $1{,}38$ m, mỗi bể nửa tròn khoảng $2{,}27$ m; $S_{\min}\approx 22{,}16\ \text{m}^2$.`, r`$2\cdot 3.14x+2(3.14y+2y)=32 \iff 1.57x+2.57y-8=0$.
The touching point is the projection $H$ of $O$ onto the line: $H=\dfrac{8}{1.57^2+2.57^2}\,(1.57;\,2.57)$.
$x\approx 1.38$, $y\approx 2.27$ (both positive).
So the circular tub has radius about $1.38$ m and each semicircular tub about $2.27$ m; $S_{\min}\approx 22.16\ \text{m}^2$.`),
    plots: plot([-4, 6], [-4, 5], { circles: [{ cx: 0, cy: 0, r: 2.656, label: '(C)' }], lines: [{ a: 1.57, b: 2.57, c: -8, label: 'Δ' }], points: [{ x: 1.38, y: 2.27, label: 'H' }] }) },
  { id: 'hd2', page: 46, sectionId: 'muc-5', kind: 'hd', level: 'standard', name: T('HĐ2', 'Activity 2'),
    problem: T(r`Cho $(C): (x-1)^2+(y-2)^2=25$ và $M(4; -2)$.
a) Chứng minh $M$ thuộc $(C)$.
b) Xác định tâm và bán kính.
c) Chỉ ra một vectơ pháp tuyến của tiếp tuyến $\Delta$ tại $M$, rồi viết phương trình $\Delta$.`, r`Let $(C): (x-1)^2+(y-2)^2=25$ and $M(4; -2)$.
a) Prove that $M$ is on $(C)$.
b) Find the center and radius.
c) Give a normal vector of the tangent $\Delta$ at $M$, then write the equation of $\Delta$.`),
    hint: T(r`Thay toạ độ $M$ vào phương trình.
Tiếp tuyến vuông góc với $IM$.`, r`Substitute $M$ into the equation.
The tangent is perpendicular to $IM$.`),
    solution: T(r`a) $3^2+(-4)^2=25$ nên $M \in (C)$.
b) $I(1; 2)$, $R=5$.
c) $\overrightarrow{IM}=(3; -4)$ nên $\Delta: 3(x-4)-4(y+2)=0 \iff 3x-4y-20=0$.`, r`a) $3^2+(-4)^2=25$, so $M \in (C)$.
b) $I(1; 2)$, $R=5$.
c) $\overrightarrow{IM}=(3; -4)$, so $\Delta: 3(x-4)-4(y+2)=0 \iff 3x-4y-20=0$.`),
    plots: plot([-6, 10], [-6, 9], { circles: [{ cx: 1, cy: 2, r: 5 }], lines: [{ a: 3, b: -4, c: -20, label: 'Δ' }], points: [{ x: 1, y: 2, label: 'I' }, { x: 4, y: -2, label: 'M' }] }) },
  { id: 'vd4', page: 46, sectionId: 'muc-5', kind: 'vd', level: 'standard', name: T('Ví dụ 4', 'Example 4'),
    problem: T(r`Cho $(C): (x+1)^2+(y-3)^2=5$. Điểm $M(0; 1)$ có thuộc $(C)$ không? Nếu có, viết phương trình tiếp tuyến tại $M$.`, r`Let $(C): (x+1)^2+(y-3)^2=5$. Is $M(0; 1)$ on $(C)$? If so, write the tangent line at $M$.`),
    hint: T(r`Thay $M$ vào phương trình.
Vectơ pháp tuyến là $\overrightarrow{MI}$.`, r`Substitute $M$ into the equation.
The normal vector is $\overrightarrow{MI}$.`),
    solution: T(r`$1^2+(-2)^2=5$ nên $M \in (C)$.
$I(-1; 3)$, $\overrightarrow{MI}=(-1; 2)$.
$-1(x-0)+2(y-1)=0 \iff x-2y+2=0$.`, r`$1^2+(-2)^2=5$, so $M \in (C)$.
$I(-1; 3)$, $\overrightarrow{MI}=(-1; 2)$.
$-1(x-0)+2(y-1)=0 \iff x-2y+2=0$.`) },
  { id: 'lt4', page: 46, sectionId: 'muc-5', kind: 'lt', level: 'standard', name: T('Luyện tập 4', 'Practice 4'),
    problem: T(r`Cho $(C): x^2+y^2-2x+4y+1=0$. Viết phương trình tiếp tuyến $\Delta$ tại $N(1; 0)$.`, r`Let $(C): x^2+y^2-2x+4y+1=0$. Write the tangent line $\Delta$ at $N(1; 0)$.`),
    hint: T(r`Tìm tâm $I$.
Kiểm tra $N \in (C)$ rồi tính $\overrightarrow{NI}$.`, r`Find the center $I$.
Check $N \in (C)$, then compute $\overrightarrow{NI}$.`),
    solution: T(r`$I(1; -2)$, $R=2$; $N$ thuộc $(C)$.
$\overrightarrow{NI}=(0; -2)$ nên $\Delta: -2(y-0)=0 \iff y=0$.`, r`$I(1; -2)$, $R=2$; $N$ is on $(C)$.
$\overrightarrow{NI}=(0; -2)$, so $\Delta: -2(y-0)=0 \iff y=0$.`),
    plots: plot([-3, 5], [-5, 2], { circles: [{ cx: 1, cy: -2, r: 2 }], lines: [{ a: 0, b: 1, c: 0, label: 'Δ' }], points: [{ x: 1, y: -2, label: 'I' }, { x: 1, y: 0, label: 'N' }] }) },
  { id: 'vdung2', page: 46, sectionId: 'muc-5', kind: 'vdung', level: 'standard', name: T('Vận dụng 2', 'Application 2'),
    problem: T(r`Một vật chuyển động nhanh trên đường tròn $x^2+y^2=25$. Tới $M(3; 4)$ thì vật bị văng khỏi quỹ đạo và trong một khoảng thời gian ngắn bay theo hướng tiếp tuyến. Trong khoảng thời gian đó vật chuyển động trên đường thẳng nào?`, r`An object moves fast on the circle $x^2+y^2=25$. At $M(3; 4)$ it flies off and, for a short time, travels along the tangent. On which straight line does it move during that time?`),
    hint: T(r`Cần tiếp tuyến tại $M$.
Tâm là $O(0; 0)$.`, r`You need the tangent at $M$.
The center is $O(0; 0)$.`),
    solution: T(r`$\overrightarrow{MO}=(-3; -4)$.
$-3(x-3)-4(y-4)=0 \iff 3x+4y-25=0$.`, r`$\overrightarrow{MO}=(-3; -4)$.
$-3(x-3)-4(y-4)=0 \iff 3x+4y-25=0$.`),
    plots: plot([-7, 10], [-7, 9], { circles: [{ cx: 0, cy: 0, r: 5 }], lines: [{ a: 3, b: 4, c: -25, label: 'd' }], points: [{ x: 3, y: 4, label: 'M' }] }) },
  { id: 'bt-7-13', page: 46, sectionId: 'muc-1', kind: 'bt', level: 'basic', name: T('Bài 7.13', 'Exercise 7.13'),
    problem: T(r`Tìm tâm và bán kính của đường tròn $(x+3)^2+(y-3)^2=36$.`, r`Find the center and radius of the circle $(x+3)^2+(y-3)^2=36$.`),
    hint: T(r`So sánh với $(x-a)^2+(y-b)^2=R^2$.`, r`Compare with $(x-a)^2+(y-b)^2=R^2$.`),
    solution: T(r`Tâm $I(-3; 3)$, $R=6$.`, r`Center $I(-3; 3)$, $R=6$.`) },
  { id: 'bt-7-14', page: 47, sectionId: 'muc-2', kind: 'bt', level: 'standard', name: T('Bài 7.14', 'Exercise 7.14'),
    problem: T(r`Phương trình nào là phương trình đường tròn? Tìm tâm và bán kính.
a) $x^2+y^2+xy+4x-2=0$
b) $x^2+y^2-2x-4y+5=0$
c) $x^2+y^2+6x-8y+1=0$`, r`Which equation is the equation of a circle? Find its center and radius.
a) $x^2+y^2+xy+4x-2=0$
b) $x^2+y^2-2x-4y+5=0$
c) $x^2+y^2+6x-8y+1=0$`),
    hint: T(r`Có số hạng $xy$ thì sao?
Tính $a^2+b^2-c$.`, r`What does an $xy$ term mean?
Compute $a^2+b^2-c$.`),
    solution: T(r`a) Không, vì có số hạng $xy$.
b) $a^2+b^2-c=1+4-5=0$: chỉ là điểm $(1; 2)$, không phải đường tròn.
c) $a^2+b^2-c=9+16-1=24>0$: tâm $I(-3; 4)$, $R=2\sqrt6$.`, r`a) No, it has an $xy$ term.
b) $a^2+b^2-c=1+4-5=0$: only the point $(1; 2)$, not a circle.
c) $a^2+b^2-c=9+16-1=24>0$: center $I(-3; 4)$, $R=2\sqrt6$.`) },
  { id: 'bt-7-15', page: 47, sectionId: 'muc-1', kind: 'bt', level: 'standard', name: T('Bài 7.15', 'Exercise 7.15'),
    problem: T(r`Viết phương trình đường tròn:
a) Tâm $I(-2; 5)$, $R=7$.
b) Tâm $I(1; -2)$, đi qua $A(-2; 2)$.
c) Đường kính $AB$ với $A(-1; -3)$, $B(-3; 5)$.
d) Tâm $I(1; 3)$, tiếp xúc với đường thẳng $x+2y+3=0$.`, r`Write the equation of the circle:
a) Center $I(-2; 5)$, $R=7$.
b) Center $I(1; -2)$, through $A(-2; 2)$.
c) Diameter $AB$ with $A(-1; -3)$, $B(-3; 5)$.
d) Center $I(1; 3)$, tangent to the line $x+2y+3=0$.`),
    hint: T(r`b) $R=IA$.
c) Tâm là trung điểm $AB$, $R=\dfrac{AB}{2}$.
d) $R$ là khoảng cách từ $I$ đến đường thẳng.`, r`b) $R=IA$.
c) The center is the midpoint of $AB$, $R=\dfrac{AB}{2}$.
d) $R$ is the distance from $I$ to the line.`),
    solution: T(r`a) $(x+2)^2+(y-5)^2=49$.
b) $IA=5$: $(x-1)^2+(y+2)^2=25$.
c) Tâm $(-2; 1)$, $R^2=17$: $(x+2)^2+(y-1)^2=17$.
d) $R=\dfrac{10}{\sqrt5}=2\sqrt5$: $(x-1)^2+(y-3)^2=20$.`, r`a) $(x+2)^2+(y-5)^2=49$.
b) $IA=5$: $(x-1)^2+(y+2)^2=25$.
c) Center $(-2; 1)$, $R^2=17$: $(x+2)^2+(y-1)^2=17$.
d) $R=\dfrac{10}{\sqrt5}=2\sqrt5$: $(x-1)^2+(y-3)^2=20$.`) },
  { id: 'bt-7-16', page: 47, sectionId: 'muc-3', kind: 'bt', level: 'advanced', name: T('Bài 7.16', 'Exercise 7.16'),
    problem: T(r`Cho tam giác $ABC$ với $A(6; -2)$, $B(4; 2)$, $C(5; -5)$. Viết phương trình đường tròn ngoại tiếp tam giác.`, r`Triangle $ABC$ has $A(6; -2)$, $B(4; 2)$, $C(5; -5)$. Write the equation of its circumscribed circle.`),
    hint: T(r`Đường tròn đi qua ba đỉnh.
Dùng dạng tổng quát và giải hệ.`, r`The circle passes through all three vertices.
Use the general form and solve the system.`),
    solution: T(r`$-12a+4b+c=-40$; $-8a-4b+c=-20$; $-10a+10b+c=-50$.
$a=1$, $b=-2$, $c=-20$.
$(x-1)^2+(y+2)^2=25$.`, r`$-12a+4b+c=-40$; $-8a-4b+c=-20$; $-10a+10b+c=-50$.
$a=1$, $b=-2$, $c=-20$.
$(x-1)^2+(y+2)^2=25$.`),
    plots: plot([-6, 9], [-9, 5], { circles: [{ cx: 1, cy: -2, r: 5 }], points: [{ x: 6, y: -2, label: 'A' }, { x: 4, y: 2, label: 'B' }, { x: 5, y: -5, label: 'C' }] }) },
  { id: 'bt-7-17', page: 47, sectionId: 'muc-5', kind: 'bt', level: 'standard', name: T('Bài 7.17', 'Exercise 7.17'),
    problem: T(r`Cho $(C): x^2+y^2+2x-4y+4=0$. Viết phương trình tiếp tuyến $d$ tại $M(0; 2)$.`, r`Let $(C): x^2+y^2+2x-4y+4=0$. Write the tangent line $d$ at $M(0; 2)$.`),
    hint: T(r`Tìm tâm $I$.
Tính $\overrightarrow{MI}$.`, r`Find the center $I$.
Compute $\overrightarrow{MI}$.`),
    solution: T(r`$I(-1; 2)$, $R=1$; $M$ thuộc $(C)$.
$\overrightarrow{MI}=(-1; 0)$ nên $d: x=0$.`, r`$I(-1; 2)$, $R=1$; $M$ is on $(C)$.
$\overrightarrow{MI}=(-1; 0)$, so $d: x=0$.`),
    plots: plot([-4, 2], [0, 4], { circles: [{ cx: -1, cy: 2, r: 1 }], lines: [{ a: 1, b: 0, c: 0, label: 'd' }], points: [{ x: 0, y: 2, label: 'M' }] }) },
  { id: 'bt-7-18', page: 47, sectionId: 'muc-1', kind: 'bt', level: 'advanced', name: T('Bài 7.18', 'Exercise 7.18'),
    problem: T(r`Trong khoảng thời gian $180$ phút, tại thời điểm $t$ $(0 \le t \le 180)$ một vật ở vị trí $(2+\sin t^\circ;\ 4+\cos t^\circ)$.
a) Tìm vị trí ban đầu và vị trí kết thúc.
b) Tìm quỹ đạo chuyển động.`, r`During $180$ minutes, at time $t$ $(0 \le t \le 180)$ an object is at $(2+\sin t^\circ;\ 4+\cos t^\circ)$.
a) Find the starting and ending positions.
b) Find the trajectory.`),
    hint: T(r`Thay $t=0$ và $t=180$.
Dùng $\sin^2 t+\cos^2 t=1$.
Chú ý $\sin t^\circ \ge 0$ trên đoạn đã cho.`, r`Substitute $t=0$ and $t=180$.
Use $\sin^2 t+\cos^2 t=1$.
Note that $\sin t^\circ \ge 0$ on this interval.`),
    solution: T(r`a) Ban đầu $(2; 5)$, kết thúc $(2; 3)$.
b) $(x-2)^2+(y-4)^2=1$ và $x \ge 2$.
Quỹ đạo là nửa đường tròn tâm $I(2; 4)$, bán kính $1$, nằm bên phải đường thẳng $x=2$ (kể cả hai đầu mút).`, r`a) Start $(2; 5)$, end $(2; 3)$.
b) $(x-2)^2+(y-4)^2=1$ and $x \ge 2$.
The trajectory is the half circle with center $I(2; 4)$ and radius $1$ to the right of the line $x=2$ (endpoints included).`),
    plots: plot([0, 4], [2, 6], { circles: [{ cx: 2, cy: 4, r: 1, arc: [-90, 90] }], points: [{ x: 2, y: 5, label: 't = 0' }, { x: 2, y: 3, label: 't = 180' }] }) },
];

export type Lv = 'nb' | 'th' | 'vd';
const mc = (id: string, lv: Lv, q: Bi, o: string[], correctIndex: number, e: Bi) => ({ id, lv, question: q, options: o.map(S), correctIndex, explanation: e });
const st = (vi: string, en: string, isTrue: boolean, evi: string, een: string) => ({ text: T(vi, en), isTrue, explanation: T(evi, een) });

export const QUIZ = {
  multipleChoice: [
    mc('mcq-1', 'nb', T(r`Đường tròn $(x-3)^2+(y+1)^2=4$ có tâm và bán kính là:`, r`The circle $(x-3)^2+(y+1)^2=4$ has center and radius:`), [r`$I(-3;1),\ R=2$`, r`$I(3;-1),\ R=2$`, r`$I(3;-1),\ R=4$`, r`$I(-3;1),\ R=4$`], 1, T(r`$a=3$, $b=-1$, $R=\sqrt4=2$.`, r`$a=3$, $b=-1$, $R=\sqrt4=2$.`)),
    mc('mcq-2', 'nb', T(r`Phương trình đường tròn tâm $I(-1;2)$, bán kính $3$ là:`, r`The equation of the circle with center $I(-1;2)$ and radius $3$ is:`), [r`$(x+1)^2+(y-2)^2=9$`, r`$(x-1)^2+(y+2)^2=9$`, r`$(x+1)^2+(y-2)^2=3$`, r`$(x-1)^2+(y+2)^2=3$`], 0, T(r`$(x-(-1))^2+(y-2)^2=3^2$.`, r`$(x-(-1))^2+(y-2)^2=3^2$.`)),
    mc('mcq-3', 'nb', T('Phương trình nào là phương trình đường tròn?', 'Which is the equation of a circle?'), [r`$x^2-y^2-2x-4=0$`, r`$x^2+2y^2-4=0$`, r`$x^2+y^2-2x-4y-4=0$`, r`$x^2+y^2-2x-4y+9=0$`], 2, T(r`$a^2+b^2-c=1+4+4=9>0$.`, r`$a^2+b^2-c=1+4+4=9>0$.`)),
    mc('mcq-4', 'th', T(r`Bán kính của đường tròn $x^2+y^2+4x-6y-3=0$ là:`, r`The radius of the circle $x^2+y^2+4x-6y-3=0$ is:`), [r`$\sqrt{10}$`, r`$4$`, r`$16$`, r`$\sqrt{3}$`], 1, T(r`$a=-2, b=3, c=-3$: $R=\sqrt{4+9+3}=4$.`, r`$a=-2, b=3, c=-3$: $R=\sqrt{4+9+3}=4$.`)),
    mc('mcq-5', 'th', T(r`Đường tròn tâm $I(2;1)$ đi qua $A(5;5)$ có phương trình:`, r`The circle with center $I(2;1)$ through $A(5;5)$ is:`), [r`$(x-2)^2+(y-1)^2=5$`, r`$(x+2)^2+(y+1)^2=25$`, r`$(x-5)^2+(y-5)^2=25$`, r`$(x-2)^2+(y-1)^2=25$`], 3, T(r`$R^2=IA^2=9+16=25$.`, r`$R^2=IA^2=9+16=25$.`)),
    mc('mcq-6', 'th', T(r`Tiếp tuyến của $(x-1)^2+(y+1)^2=25$ tại $M(4;3)$ là:`, r`The tangent to $(x-1)^2+(y+1)^2=25$ at $M(4;3)$ is:`), [r`$3x+4y-24=0$`, r`$4x-3y-7=0$`, r`$3x+4y+24=0$`, r`$3x-4y=0$`], 0, T(r`$\overrightarrow{IM}=(3;4)$: $3(x-4)+4(y-3)=0$.`, r`$\overrightarrow{IM}=(3;4)$: $3(x-4)+4(y-3)=0$.`)),
  ],
  trueFalse: [
    { id: 'tf-1', lv: 'th' as Lv, stem: T(r`Cho $(C): x^2+y^2-4x+2y-4=0$.`, r`Let $(C): x^2+y^2-4x+2y-4=0$.`), statements: [
      st(r`Tâm của $(C)$ là $I(2;-1)$.`, r`The center of $(C)$ is $I(2;-1)$.`, true, r`$a=2$, $b=-1$.`, r`$a=2$, $b=-1$.`),
      st(r`Bán kính $R=9$.`, r`The radius is $R=9$.`, false, r`$R=\sqrt{4+1+4}=3$.`, r`$R=\sqrt{4+1+4}=3$.`),
      st(r`Điểm $A(5;-1)$ thuộc $(C)$.`, r`Point $A(5;-1)$ is on $(C)$.`, true, r`$IA=3=R$.`, r`$IA=3=R$.`),
      st(r`Tiếp tuyến tại $A(5;-1)$ là $y=-1$.`, r`The tangent at $A(5;-1)$ is $y=-1$.`, false, r`$\overrightarrow{IA}=(3;0)$ nên tiếp tuyến là $x=5$.`, r`$\overrightarrow{IA}=(3;0)$, so the tangent is $x=5$.`),
    ] },
    { id: 'tf-2', lv: 'vd' as Lv, stem: T(r`Một trạm phát sóng đặt tại $I(2;1)$, phủ sóng trong bán kính $5$ km (đơn vị trên trục là km).`, r`A transmitter at $I(2;1)$ covers a radius of $5$ km (axis units are km).`), statements: [
      st(r`Ranh giới vùng phủ sóng là $(x-2)^2+(y-1)^2=25$.`, r`The boundary of the coverage is $(x-2)^2+(y-1)^2=25$.`, true, r`Tâm $I(2;1)$, $R=5$.`, r`Center $I(2;1)$, $R=5$.`),
      st(r`Người ở $M(5;5)$ đứng đúng trên ranh giới.`, r`A person at $M(5;5)$ is exactly on the boundary.`, true, r`$IM=\sqrt{9+16}=5$.`, r`$IM=\sqrt{9+16}=5$.`),
      st(r`Người ở $N(8;3)$ nhận được sóng.`, r`A person at $N(8;3)$ gets a signal.`, false, r`$IN=\sqrt{40}>5$.`, r`$IN=\sqrt{40}>5$.`),
      st(r`Con đường thẳng $3x+4y-35=0$ chạm ranh giới tại đúng một điểm.`, r`The straight road $3x+4y-35=0$ meets the boundary at exactly one point.`, true, r`$d(I)=\dfrac{|6+4-35|}{5}=5=R$.`, r`$d(I)=\dfrac{|6+4-35|}{5}=5=R$.`),
    ] },
  ],
  shortAnswer: [
    { id: 'sa-1', lv: 'th' as Lv, question: T(r`Tính bán kính đường tròn $x^2+y^2-6x+8y=0$.`, r`Find the radius of the circle $x^2+y^2-6x+8y=0$.`), answer: '5', acceptedAnswers: ['5'], explanation: T(r`$R=\sqrt{9+16-0}=5$.`, r`$R=\sqrt{9+16-0}=5$.`) },
    { id: 'sa-2', lv: 'th' as Lv, question: T(r`Đường tròn tâm $I(1;2)$ tiếp xúc với $3x+4y+4=0$ có bán kính bằng bao nhiêu?`, r`What is the radius of the circle with center $I(1;2)$ tangent to $3x+4y+4=0$?`), answer: '3', acceptedAnswers: ['3'], explanation: T(r`$R=\dfrac{|3+8+4|}{5}=3$.`, r`$R=\dfrac{|3+8+4|}{5}=3$.`) },
    { id: 'sa-3', lv: 'vd' as Lv, question: T(r`Đường tròn qua $A(1;0)$, $B(7;0)$, $C(1;8)$ có tâm $I(a;b)$. Tính $a+b$.`, r`The circle through $A(1;0)$, $B(7;0)$, $C(1;8)$ has center $I(a;b)$. Find $a+b$.`), answer: '8', acceptedAnswers: ['8'], explanation: T(r`Tam giác vuông tại $A$ nên tâm là trung điểm $BC$: $I(4;4)$, $a+b=8$.`, r`The triangle has a right angle at $A$, so the center is the midpoint of $BC$: $I(4;4)$, $a+b=8$.`) },
    { id: 'sa-4', lv: 'vd' as Lv, question: T(r`Vật chuyển động trên $x^2+y^2=100$, văng ra tại $M(6;8)$ theo tiếp tuyến. Đường bay cắt trục $Ox$ tại điểm có hoành độ bao nhiêu? (làm tròn 2 chữ số thập phân hoặc nhập phân số)`, r`An object moving on $x^2+y^2=100$ flies off along the tangent at $M(6;8)$. At what x-coordinate does its path cross the x-axis? (two decimals or a fraction)`), answer: '50/3', acceptedAnswers: ['50/3', '16.67', '16,67'], explanation: T(r`Tiếp tuyến $6x+8y-100=0$. Với $y=0$: $x=\dfrac{50}{3}\approx 16{,}67$.`, r`Tangent $6x+8y-100=0$. With $y=0$: $x=\dfrac{50}{3}\approx 16.67$.`) },
  ],
};

export const TUTOR_CONTEXT = {
  scope: T('Toán 10 (tập hai) – KNTT – Bài 21 Đường tròn trong mặt phẳng toạ độ (tr.43–47): phương trình đường tròn, dạng tổng quát, đường tròn qua ba điểm, tiếp tuyến tại một điểm, bài toán thực tế.', 'Grade 10 Mathematics (Volume 2) – Lesson 21 Circles in the Coordinate Plane (pp.43–47): circle equations, general form, circle through three points, tangent at a point, real-life problems.'),
  outOfScopeNote: T('Nếu câu hỏi vượt chương trình (tiếp tuyến từ một điểm ngoài đường tròn phức tạp, phương tích, họ đường tròn), hãy nói rõ đó là kiến thức mở rộng.', 'If a question goes beyond the syllabus (harder tangents from an external point, power of a point, families of circles), say clearly that it is extension knowledge.'),
};
