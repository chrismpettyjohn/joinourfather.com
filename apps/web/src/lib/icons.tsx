import { Icon, svgIcon } from '@ex-operato/design-kit';

/** App glyphs, drawn on design-kit's 24px stroke grid so they sit beside its own. */
export const Glyph = {
  home: Icon.house,
  bell: Icon.bell,
  search: Icon.search,
  close: Icon.close,
  compass: () =>
    svgIcon(
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5z" />
      </>,
    ),
  book: () =>
    svgIcon(
      <>
        <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
        <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
      </>,
    ),
  heart: () =>
    svgIcon(<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />),
  user: () =>
    svgIcon(
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6" />
      </>,
    ),
  key: () =>
    svgIcon(
      <>
        <circle cx="8" cy="15" r="4" />
        <path d="m11 12 9-9M16 7l3 3M14 9l2 2" />
      </>,
    ),
  back: () => svgIcon(<path d="m15 5-7 7 7 7" />, { width: 2.2 }),
  map: () =>
    svgIcon(<path d="M9 20 3.5 22V6L9 4m0 16 6-2m-6 2V4m6 14 5.5 2V4L15 2m0 16V2m0 0L9 4" />, {
      width: 1.8,
    }),
  locate: () => svgIcon(<path d="M20.5 3.5 3.5 10.6l7.2 2.7 2.7 7.2z" />, { width: 1.8 }),
};

export type ServiceName = 'Mass' | 'Confession' | 'Adoration';

/** Line icons for the parish service filters. No emoji. */
export const ServiceIcon: Record<ServiceName, () => ReturnType<typeof svgIcon>> = {
  // Chalice
  Mass: () =>
    svgIcon(
      <>
        <path d="M6.5 4h11" />
        <path d="M7.5 4c.3 4 2 6.5 4.5 6.5S16.2 8 16.5 4" />
        <path d="M12 10.5V18" />
        <path d="M8.5 18h7" />
      </>,
      { width: 1.7, className: 'svc-ico' },
    ),
  // Speech bubble with a cross (reconciliation)
  Confession: () =>
    svgIcon(
      <>
        <path d="M5 5.5h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-8l-4 3v-3H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z" />
        <path d="M12 8v4M10 10h4" />
      </>,
      { width: 1.7, className: 'svc-ico' },
    ),
  // Monstrance (sunburst on a stand)
  Adoration: () =>
    svgIcon(
      <>
        <circle cx="12" cy="8.5" r="2.5" />
        <path d="M12 5.2V3.7 M15.3 8.5H16.8 M8.7 8.5H7.2 M14.3 6.2l1.1-1.1 M9.7 6.2 8.6 5.1 M14.3 10.8l1.1 1.1 M9.7 10.8 8.6 11.9" />
        <path d="M12 11v7 M9 19h6" />
      </>,
      { width: 1.6, className: 'svc-ico' },
    ),
};
