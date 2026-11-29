export function ChatIcon({
  name,
}: {
  name:
    | 'copy'
    | 'check'
    | 'template'
    | 'compare'
    | 'reasoning'
    | 'star'
    | 'menu'
    | 'more'
    | 'close'
    | 'previous'
    | 'next'
    | 'retry'
    | 'plus'
    | 'settings'
    | 'pin'
    | 'trash'
    | 'edit';
}) {
  const paths = {
    star: 'm12 3 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z',
    compare: 'M3 5h7v14H3zM14 5h7v14h-7zM6 9h1M6 12h1M17 9h1M17 12h1',
    reasoning: 'M4 17a8 8 0 1 1 16 0M12 17l4-7M5 12l2 1M12 7v2M19 12l-2 1',
    edit: 'm4 16-1 5 5-1L20 8l-4-4L4 16ZM14 6l4 4',
    copy: 'M8 8h12v13H8zM16 8V3H3v13h5',
    check: 'm5 12 4 4L19 6',
    template: 'M5 3h14v18H5zM8 7h8M8 11h8M8 15h4',
    menu: 'M4 6h16M4 12h16M4 18h16',
    more: 'M4 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2ZM12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2ZM20 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2Z',
    close: 'm6 6 12 12M6 18 18 6',
    previous: 'm14 5-7 7 7 7',
    next: 'm10 5 7 7-7 7',
    retry: 'M20 7v5h-5M19 12a7 7 0 1 0-2 5M20 7l-3-3',
    plus: 'M12 4v16M4 12h16',
    settings: 'M4 7h16M4 17h16M8 4v6M16 14v6',
    pin: 'M9 3h6l-1 6 4 4v2H6v-2l4-4-1-6ZM12 15v6',
    trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  };
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
