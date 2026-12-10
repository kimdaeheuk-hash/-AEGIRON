import type { CSSProperties, ReactNode } from 'react';
import NextLink from 'next/link';
import s from './ui.module.css';

/**
 * 홈 · /polar · 운영 화면이 쓰는 최소 화면 부품.
 *
 * 2026-12 Astryx 디자인 시스템을 걷어내며, 세 화면이 쓰던 부품(Stack·Card·Heading·Text·Link·List·Token·Table)만
 * 같은 이름과 같은 사용법으로 옮겼다. 그래서 화면 코드는 import 만 바뀌었다.
 * 간격 숫자는 4px 단위다(gap={4} = 16px). 색은 Surface 의 light/dark 로만 갈린다.
 */

const px = (n?: number) => (n === undefined ? undefined : `${n * 4}px`);
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

/** 화면 한 장의 색 범위 — 예전 AstryxProvider 자리. */
export function Surface({ mode = 'light', children }: { mode?: 'light' | 'dark'; children: ReactNode }) {
  return (
    <div className={s.surface} data-mode={mode}>
      {children}
    </div>
  );
}

type StackProps = {
  children?: ReactNode;
  as?: 'div' | 'main' | 'section';
  id?: string;
  gap?: number;
  hAlign?: 'start' | 'center' | 'end';
  vAlign?: 'start' | 'center' | 'end';
  wrap?: 'wrap' | 'nowrap';
  paddingInline?: number;
  paddingBlock?: number;
  width?: string;
  maxWidth?: number;
};

const ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end' } as const;

function Stack({ dir, as: Tag = 'div', id, children, gap, hAlign, vAlign, wrap, paddingInline, paddingBlock, width, maxWidth }: StackProps & { dir: 'v' | 'h' }) {
  const style: CSSProperties = {
    gap: px(gap),
    paddingInline: px(paddingInline),
    paddingBlock: px(paddingBlock),
    width,
    maxWidth,
    flexWrap: wrap,
  };
  // 세로 쌓기에서 가로 정렬은 alignItems, 가로 쌓기에서 세로 정렬은 alignItems.
  if (dir === 'v' && hAlign) style.alignItems = ALIGN[hAlign];
  if (dir === 'h' && vAlign) style.alignItems = ALIGN[vAlign];
  if (dir === 'h' && hAlign) style.justifyContent = ALIGN[hAlign];
  return (
    <Tag id={id} className={cx(s.stack, dir === 'v' ? s.v : s.h)} style={style}>
      {children}
    </Tag>
  );
}

export const VStack = (p: StackProps) => <Stack dir="v" {...p} />;
export const HStack = (p: StackProps) => <Stack dir="h" {...p} />;

export function Card({ padding = 4, children }: { padding?: number; children: ReactNode }) {
  return (
    <div className={s.card} style={{ padding: px(padding) }}>
      {children}
    </div>
  );
}

export function Heading({ level, children }: { level: 1 | 2 | 3 | 4; children: ReactNode }) {
  const Tag = `h${level}` as const;
  return <Tag className={s[`h${level}`]}>{children}</Tag>;
}

type TextType = 'body' | 'large' | 'supporting' | 'label';
type TextColor = 'primary' | 'secondary' | 'accent' | 'inherit';

export function Text({
  type = 'body',
  color,
  weight,
  children,
}: {
  type?: TextType;
  color?: TextColor;
  weight?: 'semibold';
  children: ReactNode;
}) {
  return (
    <p
      className={cx(
        s.text,
        type !== 'body' && s[type],
        color && color !== 'primary' && s[`c-${color}`],
        weight === 'semibold' && s['w-semibold'],
      )}
    >
      {children}
    </p>
  );
}

export function Link({ href, target, children }: { href: string; target?: string; children: ReactNode }) {
  return (
    <NextLink href={href} target={target} rel={target === '_blank' ? 'noreferrer' : undefined} className={s.link}>
      {children}
    </NextLink>
  );
}

export function Token({ label }: { label: string; size?: 'sm' }) {
  return <span className={s.token}>{label}</span>;
}

export function List({
  hasDividers,
  edge,
  children,
}: {
  density?: 'compact';
  hasDividers?: boolean;
  edge?: 'bleed';
  children: ReactNode;
}) {
  return <ul className={cx(s.list, hasDividers && s.dividers, edge === 'bleed' && s.bleed)}>{children}</ul>;
}

export function ListItem({ label }: { label: ReactNode }) {
  return <li>{label}</li>;
}

/** 열 너비 — 비율(weight)과 최소 너비(px). */
export type ColumnWidth = { weight: number; minWidth?: number };
export const proportional = (weight: number, opts?: { minWidth?: number }): ColumnWidth => ({
  weight,
  minWidth: opts?.minWidth,
});

export type TableColumn<T> = {
  key: keyof T & string;
  header: ReactNode;
  width?: ColumnWidth;
};

/**
 * 행 표. 칸 값은 문자열·숫자 그대로 그린다. 값이 비면(null/undefined) 빈칸이다 —
 * '값 없음'·'판정 안 함' 같은 문구는 데이터를 만드는 쪽(lib/*)이 이미 넣어 내려준다.
 */
export function Table<T extends Record<string, unknown>>({
  data,
  columns,
  idKey,
}: {
  data: T[];
  columns: TableColumn<T>[];
  idKey: keyof T & string;
  density?: 'compact';
  textOverflow?: 'wrap';
  verticalAlign?: 'top';
}) {
  const total = columns.reduce((sum, c) => sum + (c.width?.weight ?? 1), 0);
  const minTable = columns.reduce((sum, c) => sum + (c.width?.minWidth ?? 0), 0);
  return (
    <div className={s.tableWrap}>
      <table className={s.table} style={{ minWidth: minTable || undefined }}>
        <colgroup>
          {columns.map((c) => (
            <col key={c.key} style={{ width: `${(((c.width?.weight ?? 1) / total) * 100).toFixed(2)}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={String(row[idKey])}>
              {columns.map((c) => {
                const v = row[c.key];
                return <td key={c.key}>{v === null || v === undefined ? '' : String(v)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
