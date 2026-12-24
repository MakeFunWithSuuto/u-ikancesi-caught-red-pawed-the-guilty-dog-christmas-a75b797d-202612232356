// The wreck of Christmas dinner. Everything is gone or spilled, except the sprouts.
import { Path, Canvas, smooth, poly, ellipse, solid, linear, radial, type Pt } from './raster.ts';

const INK = '#35180f';
const SAUCE = '#a80c28';

export function drawTable(c: Canvas): void {
  const cloth = smooth([[-20, 738], [-20, 738], [250, 728], [500, 734], [760, 728], [1044, 738], [1044, 738],
    [1044, 1044], [1044, 1044], [-20, 1044], [-20, 1044]]);
  const mask = c.shape(cloth, linear(0, 728, 0, 1024, [[0, '#fbf6ea'], [1, '#d9ccb6']]), 7);
  // the cloth has been hauled towards one corner: creases all run that way
  const creases: Pt[][] = [
    [[30, 1030], [120, 930], [210, 870], [330, 800]], [[-10, 930], [90, 880], [170, 815], [250, 750]],
    [[180, 1040], [250, 975], [320, 940], [420, 912]], [[1040, 850], [930, 838], [842, 790], [775, 735]],
    [[640, 1040], [700, 985], [800, 955], [900, 965]],
  ];
  for (const points of creases) {
    c.stroke(smooth(points, false), (t) => 30 * Math.sin(t * Math.PI), solid('#a8957a', 0.45), { clip: mask, blur: 6 });
    c.stroke(smooth(points.map(([x, y]): Pt => [x + 14, y + 10]), false), (t) => 13 * Math.sin(t * Math.PI), solid('#ffffff', 0.9), { clip: mask, blur: 4 });
  }
  // red runner, dragged crooked
  c.fill(smooth([[-30, 966], [-30, 966], [280, 938], [620, 984], [1044, 930], [1044, 930], [1044, 1010], [1044, 1010], [620, 1060], [280, 1012], [-30, 1044], [-30, 1044]]),
    linear(0, 930, 0, 1040, [[0, '#c4202f'], [1, '#8d1020']]), { clip: mask });
}

// A silver platter with nothing left on it but grease, a bone and the garnish.
export function drawPlatter(c: Canvas): void {
  c.fill(ellipse(504, 902, 214, 70), solid('#3a2410', 0.4), { blur: 16 });
  c.shape(ellipse(500, 886, 212, 70), linear(290, 830, 710, 950, [[0, '#ffffff'], [0.35, '#b9c4cf'], [0.6, '#e9eef3'], [1, '#7d8a98']]), 7);
  const dish = c.shape(ellipse(500, 888, 164, 48), linear(0, 842, 0, 936, [[0, '#8e9ba8'], [1, '#e3e9ef']]), 4, '#5d6873');
  c.fill(smooth([[372, 878], [420, 862], [470, 884], [520, 866], [590, 874], [628, 898], [560, 912], [506, 900], [448, 920], [392, 904]]),
    solid('#8a4a10', 0.6), { clip: dish, blur: 2 });
  for (const [x, y, r] of [[352, 884, 8], [604, 920, 6], [486, 930, 5], [640, 870, 5]]) c.fill(ellipse(x, y, r * 1.6, r), solid('#8a4a10', 0.6), { clip: dish });

  // one picked-clean bone
  const shaft = poly([[520, 902], [606, 874]]);
  c.stroke(shaft, 24, INK);
  for (const [x, y] of [[512, 894], [520, 914], [608, 864], [618, 882]]) c.shape(ellipse(x, y, 13, 13), '#fff3da', 5);
  c.stroke(shaft, 14, '#fff3da');

  // the lonely sprig of rosemary
  c.stroke(smooth([[380, 908], [424, 886], [470, 878]], false), 5, '#245c2a');
  for (let i = 0; i < 7; i++) {
    const x = 388 + i * 12, y = 904 - i * 4.4;
    c.stroke(poly([[x, y], [x + 3, y - 18]]), (t) => 7 * (1 - t) + 1, '#2f7a37');
    c.stroke(poly([[x, y], [x + 18, y + 3]]), (t) => 7 * (1 - t) + 1, '#3d8f43');
  }
}

export function drawSpills(c: Canvas): void {
  // gravy trail dripping from the roast down to where it used to sit
  for (const [x, y, r] of [[470, 744, 9], [528, 770, 13], [492, 800, 7], [446, 826, 11], [540, 824, 6]]) {
    c.shape(ellipse(x, y, r * 1.5, r), radial(x - 3, y - 3, r * 2, r * 1.6, [[0, '#d58a2c'], [1, '#8a4a10']]), 3, '#5a2c08');
  }
  // cranberry splat and the paw prints that lead straight to the suspect
  c.fill(smooth([[722, 888], [760, 864], [772, 884], [806, 872], [800, 900], [834, 912], [796, 922], [800, 948], [768, 930], [740, 952], [738, 924], [706, 916], [736, 904]]), SAUCE);
  for (const [x, y, s, a] of [[694, 978, 1.25, -0.5], [262, 844, 1, -0.9], [786, 846, 0.9, -0.35]]) paw(c, x, y, s, a);
}

function paw(c: Canvas, x: number, y: number, s: number, angle: number): void {
  const at = (u: number, v: number): Pt => [x + (u * Math.cos(angle) - v * Math.sin(angle)) * s, y + (u * Math.sin(angle) + v * Math.cos(angle)) * s];
  c.fill(ellipse(...at(0, 8), 21 * s, 17 * s, angle), solid(SAUCE, 0.92));
  for (const [u, v] of [[-24, -12], [-9, -25], [11, -25], [26, -11]]) c.fill(ellipse(...at(u, v), 8 * s, 10 * s, angle), solid(SAUCE, 0.92));
}

export function drawWineGlass(c: Canvas): void {
  // the spill first, then the glass lying on its side
  const pool = smooth([[120, 884], [176, 866], [236, 884], [262, 912], [318, 918], [316, 946], [256, 944], [214, 968], [152, 952], [96, 956], [78, 926]]);
  const m = c.shape(pool, radial(170, 905, 150, 70, [[0, '#8c0b2a'], [1, '#c41a3a']]), 4, '#5e0518');
  c.fill(ellipse(150, 900, 44, 9, -0.1), solid('#ff8ca0', 0.7), { clip: m, blur: 3 });

  c.stroke(poly([[118, 838], [52, 826]]), 16, INK);
  c.shape(ellipse(48, 825, 14, 40, -0.18), solid('#d5eef5', 0.9), 5);
  c.stroke(poly([[118, 838], [52, 826]]), 7, '#dff4fa');
  const bowl = smooth([[112, 838], [128, 806], [164, 800], [214, 812], [222, 860], [214, 892], [162, 884], [126, 866]]);
  const glass = c.shape(bowl, solid('#cfeaf3', 0.55), 6);
  c.fill(smooth([[120, 848], [170, 858], [222, 852], [222, 900], [130, 880]]), solid('#a50f30', 0.85), { clip: glass });
  c.shape(ellipse(217, 851, 14, 41, -0.12), solid('#eafaff', 0.35), 5);
  c.stroke(smooth([[136, 820], [168, 812], [198, 820]], false), 6, solid('#ffffff', 0.95));
}

export function drawSprouts(c: Canvas): void {
  c.fill(ellipse(868, 894, 108, 34), solid('#3a2410', 0.35), { blur: 10 });
  c.shape(ellipse(862, 884, 108, 34), linear(0, 850, 0, 920, [[0, '#ffffff'], [1, '#c8d2dc']]), 6);
  c.stroke(ellipse(862, 882, 80, 23), 4, '#c4202f', { closed: true });
  // a neat, deliberate, untouched pyramid
  for (const [x, y] of [[806, 868], [844, 872], [882, 872], [920, 866], [825, 836], [863, 838], [901, 836], [844, 804], [882, 804], [863, 774]]) {
    const leaf = c.shape(ellipse(x, y, 22, 21), radial(x - 7, y - 8, 34, 34, [[0, '#c9ee7a'], [0.55, '#7dbb3c'], [1, '#3f7d22']]), 4, '#1f3d10');
    c.stroke(smooth([[x - 16, y + 8], [x - 6, y - 6], [x + 4, y - 19]], false), 3, solid('#2f5e18', 0.8), { clip: leaf });
    c.stroke(smooth([[x + 18, y + 4], [x + 4, y + 2], [x - 2, y + 19]], false), 3, solid('#2f5e18', 0.8), { clip: leaf });
  }
}

export function drawGravyBoat(c: Canvas): void {
  const pool = smooth([[150, 992], [212, 966], [268, 978], [300, 962], [352, 984], [336, 1008], [372, 1022], [330, 1040], [150, 1040]]);
  const m = c.shape(pool, radial(240, 1000, 150, 60, [[0, '#d68a28'], [1, '#8a4a10']]), 4, '#5a2c08');
  c.fill(ellipse(262, 996, 40, 8, -0.15), solid('#ffdc9a', 0.8), { clip: m, blur: 3 });
  // tipped on its side, handle in the air
  c.stroke(smooth([[60, 956], [42, 928], [62, 906], [92, 926]], false), 22, INK);
  c.stroke(smooth([[60, 956], [42, 928], [62, 906], [92, 926]], false), 10, '#f4f7fb');
  const boat = smooth([[52, 950], [92, 918], [150, 930], [206, 964], [206, 964], [186, 978], [150, 1010], [96, 1016], [58, 992]]);
  const body = c.shape(boat, linear(80, 915, 130, 1015, [[0, '#ffffff'], [1, '#b9c6d8']]), 6);
  c.stroke(smooth([[50, 962], [100, 978], [160, 976], [200, 962]], false), 8, '#c4202f', { clip: body });
  c.shape(ellipse(178, 970, 11, 34, -0.9), solid('#8a4a10'), 5);
}

export function drawBrokenPlate(c: Canvas): void {
  // two curved halves of a dinner plate, snapped along a jagged line
  const halves: { points: Pt[]; rim: Pt[] }[] = [
    {
      points: [[846, 958], [846, 958], [884, 934], [930, 932], [930, 932], [912, 958], [912, 958], [936, 974], [936, 974], [906, 996], [906, 996], [920, 1018], [920, 1018], [872, 1008]],
      rim: [[920, 946], [884, 950], [862, 966], [874, 994], [910, 1004]],
    },
    {
      points: [[952, 940], [952, 940], [1000, 950], [1028, 978], [1018, 1008], [982, 1026], [948, 1026], [948, 1026], [936, 1004], [936, 1004], [962, 982], [962, 982], [938, 962], [938, 962]],
      rim: [[956, 956], [990, 966], [1008, 982], [996, 1004], [962, 1012]],
    },
  ];
  for (const { points, rim } of halves) {
    c.fill(smooth(points.map(([x, y]): Pt => [x + 7, y + 10])), solid('#3a2410', 0.4), { blur: 6 });
    const m = c.shape(smooth(points), linear(850, 930, 1020, 1030, [[0, '#ffffff'], [1, '#ced8e6']]), 6);
    c.stroke(smooth(rim, false), 9, '#2f7a4a', { clip: m });
  }
  for (const [x, y] of [[838, 1000], [944, 918], [818, 968]]) {
    c.shape(poly([[x, y], [x + 17, y - 6], [x + 9, y + 12]]), '#ffffff', 4);
  }
}

// Potato on the wallpaper, peas and cranberries everywhere: the fight the turkey lost.
export function drawDebris(c: Canvas): void {
  const berries: [number, number][] = [[24, 772], [58, 790], [268, 790], [252, 962], [396, 978], [428, 1004], [560, 966], [590, 1000], [734, 816], [996, 884], [968, 786], [300, 758]];
  for (const [x, y] of berries) {
    c.fill(ellipse(x + 3, y + 6, 13, 7), solid('#3a2410', 0.3), { blur: 3 });
    c.shape(ellipse(x, y, 12, 11), radial(x - 4, y - 4, 17, 17, [[0, '#ff5a6e'], [1, '#8e0a22']]), 3.5, '#4a0414');
    c.fill(ellipse(x - 4, y - 4, 3, 3), '#ffd9de');
  }
  for (const [x, y] of [[96, 786], [280, 934], [628, 974], [652, 996], [380, 952], [742, 1004], [1000, 912], [330, 778]]) {
    c.shape(ellipse(x, y, 9, 9), radial(x - 3, y - 3, 13, 13, [[0, '#c9ee7a'], [1, '#4d8a26']]), 3, '#1f3d10');
  }
}

export function drawWallSplats(c: Canvas): void {
  const cranberry = smooth([[906, 90], [938, 112], [972, 96], [968, 128], [1004, 140], [968, 156], [972, 196], [956, 200], [948, 166], [916, 180], [924, 148], [890, 136], [920, 128]]);
  for (const [x, top, length] of [[928, 180, 66], [962, 186, 104]]) {
    c.stroke(poly([[x, top], [x, top + length]]), (t) => 12 - 4 * t, SAUCE);
    c.fill(ellipse(x, top + length, 8, 11), SAUCE);
  }
  c.shape(cranberry, SAUCE, 4, '#4a0414');
  // a scoop of mash sliding down the window, butter and all
  const mash = smooth([[96, 404], [84, 424], [52, 420], [66, 444], [48, 472], [78, 470], [76, 500], [88, 540], [102, 540], [104, 486], [142, 494], [134, 462], [166, 440], [128, 434], [134, 404]]);
  const m = c.shape(mash, radial(100, 438, 76, 76, [[0, '#fffbe2'], [1, '#e8d089']]), 4.5, '#8a6a20');
  c.fill(poly([[86, 432], [112, 426], [120, 450], [94, 456]]), '#ffd23a', { clip: m });
}
