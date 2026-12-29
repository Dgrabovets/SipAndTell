import type { CSSProperties, ReactNode } from 'react'

/** Icons drawn and animated by PixilUI, https://icons.pixilui.com, MIT licence in LICENSE.txt. The motion is in icons.css. */
export const SHAPES = {
  tea: (
    <>
      <path className="c" d="M4 8.5H19V13A7 7 0 0 1 12 20H11A7 7 0 0 1 4 13ZM19 10H19.75A2.25 2.25 0 0 1 19.75 14.5H18.75" />
      <g className="t">
        <path d="M7 3H11.5V11" />
        <path d="M9.5 12A1 1 0 0 1 10.5 11L12.5 11A1 1 0 0 1 13.5 12L13.5 14A1 1 0 0 1 12.5 15L10.5 15A1 1 0 0 1 9.5 14Z" />
      </g>
    </>
  ),
  diary: (
    <>
      <g className="c">
        <path d="M4.75 6.5A4 4 0 0 1 8.75 2.5L16.25 2.5A4 4 0 0 1 20.25 6.5L20.25 17.5A4 4 0 0 1 16.25 21.5L8.75 21.5A4 4 0 0 1 4.75 17.5Z" />
        <path d="M11 7.5H16" />
      </g>
      <path className="r" style={{ "--i": "0" } as CSSProperties} d="M2.75 7.25L6.5 7.25" />
      <path className="r" style={{ "--i": "1" } as CSSProperties} d="M2.75 12L6.5 12" />
      <path className="r" style={{ "--i": "2" } as CSSProperties} d="M2.75 16.75L6.5 16.75" />
    </>
  ),
  friends: (
    <>
      <g className="a">
        <path className="u" d="M2 20C2 16.4 4.9 14 9 14C13.1 14 16 16.4 16 20" />
        <path className="h" d="M5 7a4 4 0 1 1 8 0a4 4 0 1 1 -8 0Z" />
      </g>
      <g className="c">
        <path d="M15.5 3.4A4 4 0 0 1 15.5 10.6" />
        <path d="M18 14.6C20.4 15.4 22 17.4 22 20" />
      </g>
    </>
  ),
  chart: (
    <>
      <path d="M3 8A5 5 0 0 1 8 3L16 3A5 5 0 0 1 21 8L21 16A5 5 0 0 1 16 21L8 21A5 5 0 0 1 3 16Z" />
      <path className="b" style={{ "--i": "0" } as CSSProperties} d="M8 16.75L8 11" />
      <path className="b" style={{ "--i": "1" } as CSSProperties} d="M12 16.75L12 7.25" />
      <path className="b" style={{ "--i": "2" } as CSSProperties} d="M16 16.75L16 13.25" />
    </>
  ),
  plus: (
    <>
      <path className="r" d="M12 4.25L12 19.75M4.25 12L19.75 12" />
    </>
  ),
  search: (
    <>
      <g className="l">
        <path d="M3.5 10.75a7.25 7.25 0 1 1 14.5 0a7.25 7.25 0 1 1 -14.5 0ZM16.25 16.25L20.75 20.75" />
      </g>
    </>
  ),
  close: (
    <>
      <path className="x" d="M6 6L18 18M18 6L6 18" />
    </>
  ),
  back: (
    <>
      <path className="r" d="M15 6L9.92 11.08A1.3 1.3 0 0 0 9.92 12.92L15 18" />
    </>
  ),
  forward: (
    <>
      <path className="r" d="M9 6L14.08 11.08A1.3 1.3 0 0 1 14.08 12.92L9 18" />
    </>
  ),
  again: (
    <>
      <path className="a" pathLength="1" d="M3.5 11.5V10A4.25 4.25 0 0 1 7.75 5.75H19.75" />
      <path className="u" d="M17 2.75L19.61 5.16A0.8 0.8 0 0 1 19.61 6.34L17 8.75" />
      <path className="b" pathLength="1" d="M20.5 12.5L20.5 14A4.25 4.25 0 0 1 16.25 18.25L4.25 18.25" />
      <path className="v" d="M7 21.25L4.39 18.84A0.8 0.8 0 0 1 4.39 17.66L7 15.25" />
    </>
  ),
  edit: (
    <>
      <path d="M11 4L7.75 4A4.75 4.75 0 0 0 3 8.75L3 16.25A4.75 4.75 0 0 0 7.75 21L15.25 21A4.75 4.75 0 0 0 20 16.25L20 13" />
      <g className="p">
        <path d="M17.62 3.2A1.7 1.7 0 0 1 20.03 3.2L20.8 3.97A1.7 1.7 0 0 1 20.8 6.38L12.99 14.19A0.6 0.6 0 0 1 12.74 14.34L9.35 15.41A0.6 0.6 0 0 1 8.59 14.65L9.66 11.26A0.6 0.6 0 0 1 9.81 11.01Z" />
      </g>
    </>
  ),
  share: (
    <>
      <path className="n" style={{ "--i": "0" } as CSSProperties} d="M3 12a2.75 2.75 0 1 1 5.5 0a2.75 2.75 0 1 1 -5.5 0Z" />
      <path className="l" pathLength="1" style={{ "--i": "0" } as CSSProperties} d="M8.2 10.75L15.3 7.1" />
      <path className="l" pathLength="1" style={{ "--i": "1" } as CSSProperties} d="M8.2 13.25L15.3 16.9" />
      <path className="n" style={{ "--i": "1" } as CSSProperties} d="M15 5.85a2.75 2.75 0 1 1 5.5 0a2.75 2.75 0 1 1 -5.5 0Z" />
      <path className="n" style={{ "--i": "2" } as CSSProperties} d="M15 18.15a2.75 2.75 0 1 1 5.5 0a2.75 2.75 0 1 1 -5.5 0Z" />
    </>
  ),
  trash: (
    <>
      <path d="M5 6.5L5.78 18.14A3.6 3.6 0 0 0 9.37 21.5L14.63 21.5A3.6 3.6 0 0 0 18.22 18.14L19 6.5" />
      <path className="i" d="M10 11.25V16.5M14 11.25V16.5" />
      <path className="l" d="M3.25 6.5H20.75M8.25 6.5L8.9 4.35A2.6 2.6 0 0 1 11.4 2.5H12.6A2.6 2.6 0 0 1 15.1 4.35L15.75 6.5" />
    </>
  ),
  more: (
    <>
      <path className="d" style={{ "--i": "0" } as CSSProperties} d="M4.25 12a1 1 0 1 1 2 0a1 1 0 1 1 -2 0ZM4.95 12a0.3 0.3 0 1 1 0.6 0a0.3 0.3 0 1 1 -0.6 0ZM5.25 12L5.26 12" />
      <path className="d" style={{ "--i": "1" } as CSSProperties} d="M11 12a1 1 0 1 1 2 0a1 1 0 1 1 -2 0ZM11.7 12a0.3 0.3 0 1 1 0.6 0a0.3 0.3 0 1 1 -0.6 0ZM12 12L12.01 12" />
      <path className="d" style={{ "--i": "2" } as CSSProperties} d="M17.75 12a1 1 0 1 1 2 0a1 1 0 1 1 -2 0ZM18.45 12a0.3 0.3 0 1 1 0.6 0a0.3 0.3 0 1 1 -0.6 0ZM18.75 12L18.76 12" />
    </>
  ),
  camera: (
    <>
      <g className="b">
        <path d="M2.25 10A3.6 3.6 0 0 1 5.85 6.4H6.6A1.9 1.9 0 0 0 8.2 5.5L8.75 4.6A1.9 1.9 0 0 1 10.35 3.7H13.65A1.9 1.9 0 0 1 15.25 4.6L15.8 5.5A1.9 1.9 0 0 0 17.4 6.4H18.15A3.6 3.6 0 0 1 21.75 10V16.4A4 4 0 0 1 17.75 20.4H6.25A4 4 0 0 1 2.25 16.4Z" />
        <path className="o" d="M8 13.2a4 4 0 1 1 8 0a4 4 0 1 1 -8 0Z" />
        <path className="i" d="M10.4 13.2A1.6 1.6 0 0 1 12 11.6" />
        <path className="d" d="M18 9.7a0.3 0.3 0 1 1 0.6 0a0.3 0.3 0 1 1 -0.6 0ZM18.3 9.7L18.31 9.7" />
      </g>
    </>
  ),
  video: (
    <>
      <g className="v">
        <path d="M2.25 9.25A4.25 4.25 0 0 1 6.5 5L11.5 5A4.25 4.25 0 0 1 15.75 9.25L15.75 14.75A4.25 4.25 0 0 1 11.5 19L6.5 19A4.25 4.25 0 0 1 2.25 14.75Z" />
        <path className="l" d="M15.75 10.74A0.6 0.6 0 0 1 16.04 10.22L19.62 8.04A1.4 1.4 0 0 1 21.75 9.24L21.75 14.76A1.4 1.4 0 0 1 19.62 15.96L16.04 13.78A0.6 0.6 0 0 1 15.75 13.26Z" />
      </g>
    </>
  ),
  mic: (
    <>
      <path className="c" d="M8.25 6.25A3.75 3.75 0 0 1 12 2.5L12 2.5A3.75 3.75 0 0 1 15.75 6.25L15.75 11.25A3.75 3.75 0 0 1 12 15L12 15A3.75 3.75 0 0 1 8.25 11.25Z" />
      <path className="w" pathLength="1" style={{ "--i": "0" } as CSSProperties} d="M12 18.75A7.25 7.25 0 0 1 4.75 11.5" />
      <path className="w" pathLength="1" style={{ "--i": "1" } as CSSProperties} d="M12 18.75A7.25 7.25 0 0 0 19.25 11.5" />
      <path d="M12 18.75L12 21.75" />
    </>
  ),
  home: (
    <>
      <path className="h" pathLength="1" d="M3.25 10.54A2 2 0 0 1 3.98 9L10.35 3.76A2.6 2.6 0 0 1 13.65 3.76L20.02 9A2 2 0 0 1 20.75 10.54L20.75 17A4.25 4.25 0 0 1 16.5 21.25L7.5 21.25A4.25 4.25 0 0 1 3.25 17Z" />
      <path d="M9.25 21.25V16.75A2.75 2.75 0 0 1 14.75 16.75V21.25" />
    </>
  ),
  work: (
    <>
      <path className="b" d="M4.25 6A3.5 3.5 0 0 1 7.75 2.5L16.25 2.5A3.5 3.5 0 0 1 19.75 6L19.75 18A3.5 3.5 0 0 1 16.25 21.5L7.75 21.5A3.5 3.5 0 0 1 4.25 18Z" />
      <path className="d" d="M9.5 21.5V18.75A1.5 1.5 0 0 1 11 17.25H13A1.5 1.5 0 0 1 14.5 18.75V21.5" />
      <path className="w" d="M8.25 14L9.25 14" />
      <path className="x" d="M14.75 14L15.75 14" />
      <path className="y" d="M14.75 10.5L15.75 10.5" />
      <path className="z" d="M8.25 10.5L9.25 10.5" />
      <path className="u" d="M8.25 7L9.25 7" />
      <path className="v" d="M14.75 7L15.75 7" />
    </>
  ),
  road: (
    <>
      <path className="r" d="M2.75 12a9.25 9.25 0 1 1 18.5 0a9.25 9.25 0 1 1 -18.5 0Z" />
      <path className="n" d="M14.66 8.41A0.7 0.7 0 0 1 15.59 9.34L13.74 13.3A0.9 0.9 0 0 1 13.3 13.74L9.34 15.59A0.7 0.7 0 0 1 8.41 14.66L10.26 10.7A0.9 0.9 0 0 1 10.7 10.26Z" />
    </>
  ),
  morning: (
    <>
      <path d="M2 20.75H22" />
      <path className="s" d="M7.5 16.75A4.5 4.5 0 0 1 16.5 16.75" />
      <path className="r" d="M2 16.75H4.25M19.75 16.75H22M4.9 9.65L6.35 11.1M19.1 9.65L17.65 11.1" />
      <path className="a" d="M12 9V3M9.5 5.25L12 2.75L14.5 5.25" />
    </>
  ),
  day: (
    <>
      <path className="c" d="M7.75 12a4.25 4.25 0 1 1 8.5 0a4.25 4.25 0 1 1 -8.5 0Z" />
      <path className="r" d="M12 4.5L12 2.25M17.3 6.7L18.89 5.11M19.5 12L21.75 12M17.3 17.3L18.89 18.89M12 19.5L12 21.75M6.7 17.3L5.11 18.89M4.5 12L2.25 12M6.7 6.7L5.11 5.11" />
    </>
  ),
  evening: (
    <>
      <path className="m" d="M20.9 14.4A9.25 9.25 0 1 1 9.6 3.1A.75 .75 0 0 1 10.5 4.1A7.4 7.4 0 0 0 19.9 13.5A.75 .75 0 0 1 20.9 14.4Z" />
    </>
  ),
  sound: (
    <>
      <path className="k" d="M2.25 10.4A1.9 1.9 0 0 1 4.15 8.5L5.83 8.5A1.2 1.2 0 0 0 6.58 8.24L10.06 5.45A1.5 1.5 0 0 1 12.5 6.62L12.5 17.38A1.5 1.5 0 0 1 10.06 18.55L6.58 15.76A1.2 1.2 0 0 0 5.83 15.5L4.15 15.5A1.9 1.9 0 0 1 2.25 13.6Z" />
      <path className="s" d="M18.75 9.1L18.75 14.9M15.85 12L21.65 12" />
    </>
  ),
  mute: (
    <>
      <path className="s" d="M2.25 10.4A1.9 1.9 0 0 1 4.15 8.5L5.83 8.5A1.2 1.2 0 0 0 6.58 8.24L11.07 4.68A1.5 1.5 0 0 1 13.5 5.85L13.5 18.15A1.5 1.5 0 0 1 11.07 19.32L6.58 15.76A1.2 1.2 0 0 0 5.83 15.5L4.15 15.5A1.9 1.9 0 0 1 2.25 13.6Z" />
      <g className="x">
        <path className="u" pathLength="1" d="M17.25 9.5L22.25 14.5" />
        <path className="v" pathLength="1" d="M22.25 9.5L17.25 14.5" />
      </g>
    </>
  ),
  invite: (
    <>
      <g className="u">
        <path className="h" d="M6.35 6.9a4.4 4.4 0 1 1 8.8 0a4.4 4.4 0 1 1 -8.8 0Z" />
        <path className="b" d="M2.75 20.75C2.75 16.8 6.1 14.2 10.75 14.2C11.4 14.2 12 14.25 12.6 14.35" />
      </g>
      <g className="p">
        <path d="M18 14.5V21M14.75 17.75H21.25" />
      </g>
    </>
  ),
  copy: (
    <>
      <g className="x">
        <path d="M10.75 4L8 4A5 5 0 0 0 3 9L3 16A5 5 0 0 0 8 21L15 21A5 5 0 0 0 20 16L20 13.25" />
        <path className="n" d="M11.25 12.75L20.5 3.5M15 3.25L19.75 3.25A1 1 0 0 1 20.75 4.25L20.75 9" />
      </g>
      <path className="y" pathLength="1" d="M5 13L9.5 17.5L19 7" />
    </>
  ),
  check: (
    <>
      <g className="g">
        <path className="k" pathLength="1" d="M5 13L9.5 17.5L19 7" />
      </g>
    </>
  ),
} satisfies Record<string, ReactNode>

/** Name of the icon in PixilUI: its styles are bound to it. */
export const SOURCE: Record<keyof typeof SHAPES, string> = {
  tea: 'tea',
  diary: 'notebook',
  friends: 'users',
  chart: 'chart',
  plus: 'add',
  search: 'search',
  close: 'close',
  back: 'back',
  forward: 'forward',
  again: 'repeat',
  edit: 'edit',
  share: 'share',
  trash: 'delete',
  more: 'more',
  camera: 'camera',
  video: 'video',
  mic: 'dictate',
  home: 'home',
  work: 'building',
  road: 'compass',
  morning: 'sunrise',
  day: 'sun',
  evening: 'moon',
  sound: 'volume-up',
  mute: 'volume-off',
  invite: 'user-add',
  copy: 'copy-link',
  check: 'check',
}
