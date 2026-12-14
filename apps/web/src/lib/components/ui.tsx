import type { ReactNode } from 'react';

import { cx, Navbar, IconTile, Container, EmptyState } from '@ex-operato/design-kit';

import { Glyph } from '../icons';
import { hideDetail } from '../state';

/**
 * An emoji in a design-kit icon tile. The app's parishes, prayers and saints
 * carry an emoji and a colour in their data, so this is the one place that maps
 * the two onto design-kit's tile.
 */
export function EmojiTile(props: {
  emoji: string;
  color?: string | undefined;
  size?: number;
  round?: boolean;
  soft?: boolean;
}) {
  const size = props.size ?? 30;
  return (
    <IconTile
      color={props.color ?? 'var(--of-primary)'}
      size={size}
      round={props.round}
      soft={props.soft}
    >
      <span className="of-emoji" style={{ fontSize: `${Math.round(size * 0.55)}px` }}>
        {props.emoji}
      </span>
    </IconTile>
  );
}

/**
 * A sub-page: a navigation bar with a back button over the page body. Detail
 * pages replace the tab page in the document, so each one owns its bar.
 */
export function DetailPage(props: {
  id: string;
  title: ReactNode;
  backLabel?: string;
  onBack?: () => void;
  action?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}) {
  const back = () => (props.onBack ? props.onBack() : hideDetail(props.id));
  return (
    <>
      <Navbar
        tone="blur"
        brand={
          <div className="of-nav">
            <button type="button" className="of-nav-back" onClick={back}>
              {Glyph.back()}
              <span>{props.backLabel ?? 'Back'}</span>
            </button>
            <h1 className="of-nav-title">{props.title}</h1>
          </div>
        }
      >
        {props.action}
      </Navbar>
      <Container as="div" narrow={props.narrow ?? true} className="of-page">
        {props.children}
      </Container>
    </>
  );
}

/** Running text inside a grouped list - a bio, an answer, a description. */
export function TextCell(props: { className?: string; children: ReactNode }) {
  return <div className={cx('dk-cell of-text-cell', props.className)}>{props.children}</div>;
}

/** Shown when the path names a sub-page that does not exist. */
export function NotFound(props: { id: string }) {
  return (
    <DetailPage id={props.id} title="Not found">
      <EmptyState title="Nothing here" art={<span className="of-empty-emoji">🕯️</span>}>
        {props.id && 'This page could not be found.'}
      </EmptyState>
    </DetailPage>
  );
}
