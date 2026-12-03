import { line, oval, polygon, rect, withClip } from './canvas.ts';

export const sceneWidth = 240;
export const sceneHeight = 78;

const navy = '203e4b';
const gold = 'e4ad61';
const clay = 'b85b43';
const cream = 'fff0cb';
const teal = '498980';
const blue = '527f94';

export function drawScene(index, x, y) {
  withClip(x, y, sceneWidth, sceneHeight, () => paintScene(index, x, y));
}

function paintScene(index, x, y) {
  const box = (a, b, w, h, color) => rect(x + a, y + b, w, h, color);
  const disk = (a, b, w, h, color) => oval(x + a, y + b, w, h, color);
  const shape = (points, color) => polygon(points.map(([a, b]) => [x + a, y + b]), color);
  const stroke = (a, b, c, d, width, color) => line(x + a, y + b, x + c, y + d, width, color);
  const sky = (top, ground) => {
    box(0, 0, sceneWidth, sceneHeight, top);
    box(0, 62, sceneWidth, sceneHeight - 62, ground);
  };
  const windows = (left, top, columns, rows, color) => {
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) box(left + 13 * i, top + 9 * j, 8, 5, color);
    }
  };
  const courthouse = (left, width) => {
    shape([[left, 34], [left + width / 2, 11], [left + width, 34]], gold);
    box(left, 35, width, 5, cream);
    for (let i = 1; i <= 5; i++) box(left + width * i / 6 - 3, 40, 6, 24, cream);
    box(left - 4, 65, width + 8, 5, gold);
    box(left - 9, 71, width + 18, 4, cream);
  };
  const person = (a, b, color) => {
    disk(a, b - 14, 6, 7, gold);
    shape([[a - 6, b - 6], [a + 6, b - 6], [a + 11, b + 12], [a - 11, b + 12]], color);
  };

  switch (index) {
    case 0:
      sky('9bb4b6', navy);
      box(15, 36, 208, 29, 'bf9a76');
      box(49, 23, 137, 13, clay);
      windows(25, 41, 15, 2, navy);
      shape([[97, 38], [121, 28], [115, 43], [135, 44], [122, 57], [144, 66], [99, 66]], navy);
      stroke(89, 70, 151, 70, 3, gold);
      break;
    case 1:
      sky('6f3938', '432f37');
      disk(120, 74, 111, 49, clay);
      disk(120, 74, 85, 35, gold);
      disk(120, 74, 65, 25, '6f3938');
      box(102, 20, 36, 20, navy);
      box(97, 20, 46, 5, cream);
      for (const a of [38, 61, 179, 202]) person(a, 55, navy);
      break;
    case 2:
      sky('9cbbb0', '577575');
      shape([[0, 53], [45, 28], [95, 49], [165, 24], [240, 45], [240, 64], [0, 64]], teal);
      shape([[113, 42], [133, 42], [162, 78], [73, 78]], 'd8b790');
      box(14, 42, 55, 27, clay);
      box(183, 39, 51, 31, gold);
      windows(20, 48, 3, 2, navy);
      windows(190, 46, 3, 2, navy);
      person(108, 64, navy);
      person(136, 59, '465041');
      break;
    case 3:
      sky('386e91', '285570');
      for (let i = 0; i < 6; i++) stroke(0, 19 + i * 10, 240, 19 + i * 10, 1, '78adad');
      shape([[0, 20], [30, 24], [55, 41], [46, 57], [0, 53]], teal);
      shape([[240, 18], [213, 30], [201, 40], [207, 56], [220, 72], [240, 78]], teal);
      disk(130, 47, 80, 18, 'd8844b');
      disk(148, 47, 57, 11, gold);
      disk(156, 47, 39, 6, clay);
      break;
    case 4:
      sky('a3b9b4', '375b5b');
      shape([[0, 61], [50, 16], [83, 44], [124, 13], [181, 53], [219, 30], [240, 53], [240, 78], [0, 78]], teal);
      shape([[106, 30], [124, 13], [146, 31], [132, 28], [122, 34]], cream);
      shape([[115, 43], [152, 47], [128, 57], [164, 78], [91, 78], [110, 65], [91, 56]], blue);
      for (const a of [28, 181, 209]) {
        box(a, 58, 18, 12, cream);
        shape([[a - 3, 58], [a + 9, 49], [a + 21, 58]], clay);
      }
      break;
    case 5:
      sky('dcb681', '805649');
      disk(53, 35, 16, 16, cream);
      box(17, 54, 45, 16, 'a17458');
      box(162, 48, 66, 23, 'a17458');
      box(89, 9, 58, 63, navy);
      windows(96, 16, 4, 6, '7da3a2');
      shape([[118, 35], [143, 28], [146, 52], [130, 49], [136, 59], [116, 55]], 'c8865d');
      break;
    case 6:
      sky('7698a4', '375360');
      courthouse(15, 114);
      person(161, 54, clay);
      person(192, 53, navy);
      person(219, 54, teal);
      break;
    case 7:
      sky('8bb4b1', '816052');
      shape([[0, 51], [42, 23], [72, 56], [108, 18], [150, 42], [188, 17], [240, 53], [240, 78], [0, 78]], 'a46c4c');
      shape([[34, 46], [205, 46], [193, 55], [178, 55], [165, 63], [150, 63], [139, 73], [95, 73], [81, 63], [57, 62]], gold);
      stroke(89, 56, 163, 56, 2, clay);
      stroke(106, 65, 148, 65, 2, clay);
      box(172, 36, 16, 7, navy);
      disk(176, 44, 4, 4, navy);
      disk(186, 44, 4, 4, navy);
      break;
    case 8:
      sky('508b80', '315d5b');
      shape([[35, 72], [66, 46], [173, 46], [208, 72]], clay);
      disk(118, 20, 8, 8, gold);
      shape([[109, 28], [128, 28], [153, 16], [157, 22], [133, 39], [131, 49], [111, 49], [100, 36], [82, 39], [80, 32]], cream);
      shape([[111, 48], [132, 48], [166, 35], [193, 35], [193, 42], [166, 45], [138, 59], [124, 72], [112, 72], [118, 58]], cream);
      stroke(110, 47, 132, 47, 4, navy);
      break;
    case 9:
      sky('7796a8', '395665');
      courthouse(31, 117);
      box(166, 43, 38, 29, clay);
      box(162, 41, 46, 8, 'd37b59');
      box(181, 41, 7, 31, gold);
      disk(181, 37, 8, 4, gold);
      disk(190, 37, 8, 4, gold);
      break;
    case 10:
      sky('6d9b9e', navy);
      shape([[16, 78], [58, 22], [122, 22], [96, 78]], 'd2ad77');
      shape([[105, 78], [132, 15], [198, 15], [219, 78]], cream);
      for (const b of [35, 42, 49, 56]) stroke(135, b, 188, b, 2, teal);
      stroke(147, 67, 202, 45, 5, clay);
      stroke(71, 26, 50, 67, 3, blue);
      stroke(77, 35, 91, 49, 2, teal);
      break;
    case 11:
      sky('9dbdc2', blue);
      box(0, 44, 240, 34, blue);
      shape([[0, 35], [38, 32], [67, 39], [79, 46], [54, 48], [72, 60], [43, 64], [32, 78], [0, 78]], 'd6ba7c');
      shape([[0, 33], [29, 29], [61, 38], [50, 45], [25, 49], [13, 61], [0, 65]], teal);
      for (const a of [30, 49, 68]) {
        disk(152, 53, a, a * .29, a === 68 ? '80abb2' : a === 49 ? blue : 'a4c6c8');
      }
      disk(152, 53, 5, 4, clay);
      break;
  }
}
