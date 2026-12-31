export interface LevelDef { id: string; vi: string; en: string; teachVi: string; teachEn: string; rows: string[] }
const L = (id: string, vi: string, en: string, teachVi: string, teachEn: string, rows: string[]): LevelDef => ({ id, vi, en, teachVi, teachEn, rows });
// Mỗi nhóm 3 màn dạy một ý: đá, nhiều đèn, lá sen, xoáy nước.
export const LEVELS: LevelDef[] = [
  L('l01', 'Gió đầu mùa', 'First wind', 'Vuốt để gọi gió. Đèn trôi tới khi bị chặn.', 'Swipe to call the wind. A lantern drifts until something stops it.', ['....A', '.....', '.....', '.....', 'a....']),
  L('l02', 'Hòn đá', 'The rock', 'Đá chặn đèn lại. Dùng đá làm điểm dừng.', 'Rocks stop lanterns. Use them as places to stop.', ['#..#A', '.....', '.....', 'a.#..', '....#']),
  L('l03', 'Đường vòng', 'The long way', 'Đường ngắn nhất không phải lúc nào cũng thẳng.', 'The shortest route is not always the straight one.', ['.#..a', '.....', '..#..', '#A..#', '#....', '...#.']),
  L('l04', 'Hai ngọn đèn', 'Two lanterns', 'Gió đẩy mọi đèn cùng lúc.', 'The wind pushes every lantern at once.', ['B...#', 'A....', '#....', 'b..#.', '..a..']),
  L('l05', 'Nối đuôi', 'In line', 'Đèn này có thể chặn đèn kia.', 'One lantern can block another.', ['#..A.', '...#.', '.#.B.', '....#', '..a..', 'b...#']),
  L('l06', 'Bến hẹp', 'Narrow dock', 'Đèn đã cập bến sẽ đứng yên và thành vật cản.', 'A docked lantern stays put and becomes an obstacle.', ['#A#..#', '..#..B', '..#...', '......', '...a..', '...b#.']),
  L('l07', 'Lá sen', 'Lotus leaf', 'Đèn chạm lá sen thì dừng lại, lượt sau đi tiếp.', 'A lotus leaf stops a lantern. It can move on next turn.', ['.o..#', 'o.#A.', '...#.', '.....', '.....', '..a.#']),
  L('l08', 'Ao sen', 'Lotus pond', 'Lá sen giúp hai đèn lệch nhịp nhau.', 'Leaves put two lanterns out of step.', ['.ao...', '....#.', '......', '.#..B.', 'b..#.#', '....oA']),
  L('l09', 'Lỡ nhịp', 'Off beat', 'Có lúc phải thổi hai lần cùng một hướng.', 'Sometimes you blow the same way twice.', ['...#..', '.....B', '.a....', '#ob..#', '..#...', 'o.o..A', '.....#']),
  L('l10', 'Xoáy nước', 'Whirlpool', 'Đèn trôi vào xoáy sẽ chìm. Hoàn tác để gọi đèn về.', 'A lantern that drifts into a whirlpool sinks. Undo brings it back.', ['A...#', '#....', '...#.', '.#...', 'x..a.', '..x..']),
  L('l11', 'Nước xiết', 'Fast water', 'Một hướng an toàn cho đèn này có thể làm chìm đèn kia.', 'A safe wind for one lantern can sink the other.', ['xA...#', '.x..#.', '..#...', '......', '.B....', '.b.#.a']),
  L('l12', 'Đêm rằm', 'Full moon', 'Mọi thứ bạn đã học, trong một dòng sông.', 'Everything you have learned, in one river.', ['..##..', '..a...', '#....x', '..x.#.', '..x.#A', '..B...', '..b.o.']),
];
