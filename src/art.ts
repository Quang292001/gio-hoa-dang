import { colorsOf, type Level } from './core.ts';
export const HUE: Record<string, string> = { a: '#ff7fae', b: '#ffd84f', c: '#a9f0ff' };
// Mỗi màu có thêm một hình riêng, để người mù màu vẫn phân biệt được.
const mark = (c: string, fill: string) => c === 'a' ? `<circle r="8" fill="${fill}"/>` : c === 'b' ? `<path d="M0-10 10 8H-10Z" fill="${fill}"/>` : `<rect x="-8" y="-8" width="16" height="16" fill="${fill}"/>`;
export const lantern = (c: string) => `<circle r="46" fill="url(#g-${c})"/><path d="M-32 4Q-34 24 0 30 34 24 32 4 18 16 0 16-18 16-32 4Z" fill="#7a1f4b"/><path d="M-32 5Q-30-14-17-19-7-8 0 17-20 18-32 5ZM32 5Q30-14 17-19 7-8 0 17 20 18 32 5Z" fill="${HUE[c]}" opacity=".78"/><path d="M0-31Q19-10 13 15 0 23-13 15-19-10 0-31Z" fill="${HUE[c]}"/><path d="M0-31Q19-10 13 15 6 19 0 19Z" fill="#fff" opacity=".28"/><g transform="translate(0 2)scale(.8)">${mark(c, '#3a0f2c')}</g>`;
export function tile(t: string, seed = 0): string {
  if (t === '#') return `<path d="M-38 20Q-42-10-20-28 4-40 26-24 44-6 38 22 20 36-6 34-30 34-38 20Z" fill="#6d5a78"/><path d="M-20-28Q4-40 26-24 34-16 37-4 14-14-8-10-26-6-37 6-36-16-20-28Z" fill="#a08cab"/><path d="M${-12 + seed * 7} 8l10 8 12-4" fill="none" stroke="#4a3a55" stroke-width="3" stroke-linecap="round"/>`;
  if (t === 'o') return `<path d="M0 0 34-20A39 39 0 1 1 14-37Z" fill="#2f9a68"/><path d="M0 0-30-14M0 0-26 20M0 0 2 34M0 0 30 16M0 0-8-34" stroke="#7fd6a0" stroke-width="2.5" stroke-linecap="round"/>`;
  if (t === 'x') return `<circle r="40" fill="#062a30"/><path class="whirl" d="M0 0C8-8 16 2 8 12-4 24-24 12-20-8-14-32 18-34 28-10 36 16 14 38-10 34" fill="none" stroke="#6fd0d0" stroke-width="4" stroke-linecap="round"/>`;
  const c = t.toLowerCase();
  if (t !== c) return `<rect x="-42" y="-42" width="84" height="84" rx="14" fill="#5a2c1c"/><path d="M-42-14H42M-42 14H42" stroke="#3b1a10" stroke-width="3"/><rect x="-36" y="-36" width="72" height="72" rx="10" fill="none" stroke="${HUE[c]}" stroke-width="5"/><g transform="scale(1.5)">${mark(c, HUE[c])}</g>`;
  return '';
}
// Đặt một lần trong trang: gradient nằm trong SVG đang ẩn sẽ không vẽ được.
export const defs = `<defs>${Object.entries(HUE).map(([c, h]) => `<radialGradient id="g-${c}"><stop stop-color="${h}" stop-opacity=".75"/><stop offset="1" stop-color="${h}" stop-opacity="0"/></radialGradient>`).join('')}<linearGradient id="river" x2="0" y2="1"><stop stop-color="#17616a"/><stop offset="1" stop-color="#0b3f4b"/></linearGradient></defs>`;
export const xy = (l: Level, p: number) => [(p % l.w) * 100 + 50, Math.floor(p / l.w) * 100 + 50];
export function board(l: Level, withLanterns: boolean): string {
  let s = `<rect width="${l.w * 100}" height="${l.h * 100}" fill="url(#river)"/>`;
  l.cells.forEach((t, p) => {
    const [x, y] = xy(l, p);
    if ((p + Math.floor(p / l.w)) % 2) s += `<rect x="${x - 50}" y="${y - 50}" width="100" height="100" fill="#fff" opacity=".035"/>`;
    s += `<path d="M${x - 26 + (p * 13) % 20} ${y + 30 - (p * 29) % 58}q8-6 16 0t16 0" fill="none" stroke="#8fe0dc" stroke-width="2.5" opacity=".22" stroke-linecap="round"/>`;
    if (tile(t)) s += `<g transform="translate(${x} ${y})">${tile(t, p % 3)}</g>`;
  });
  if (withLanterns) colorsOf(l).forEach((c) => {
    const [x, y] = xy(l, l.cells.indexOf(c));
    s += `<g class="lan" data-c="${c}" style="transform:translate(${x}px,${y}px)"><g class="bob">${lantern(c)}</g></g>`;
  });
  return s;
}
