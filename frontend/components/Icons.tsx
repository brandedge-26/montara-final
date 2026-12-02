export function IconSprite() {
  return (
    <svg className="symbols" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" /></symbol>
      <symbol id="close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></symbol>
      <symbol id="search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></symbol>
      <symbol id="bag" viewBox="0 0 24 24"><path d="M5 8h14l1 13H4L5 8Z" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></symbol>
      <symbol id="heart" viewBox="0 0 24 24"><path d="m12 20-8-8A5 5 0 0 1 11 5l1 1 1-1a5 5 0 0 1 7 7l-8 8Z" /></symbol>
      <symbol id="menu" viewBox="0 0 24 24"><path d="M3 8h18M3 16h18" /></symbol>
      <symbol id="plus" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14" /></symbol>
      <symbol id="minus" viewBox="0 0 24 24"><path d="M5 12h14" /></symbol>
      <symbol id="grid" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" /></symbol>
      <symbol id="user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></symbol>
      <symbol id="check" viewBox="0 0 24 24"><path d="m5 12 4 4L20 5" /></symbol>
      <symbol id="sliders" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6" /></symbol>
      <symbol id="rotate" viewBox="0 0 24 24"><path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5" /></symbol>
      <symbol id="download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" /></symbol>
      <symbol id="compare" viewBox="0 0 24 24"><path d="M4 5h6v14H4zM14 5h6v14h-6z" /></symbol>
      <symbol id="home" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z" /></symbol>
      <symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></symbol>
      <symbol id="moon" viewBox="0 0 24 24"><path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z" /></symbol>
      <symbol id="water" viewBox="0 0 24 24"><path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z" /></symbol>
      <symbol id="gift" viewBox="0 0 24 24"><path d="M3 8h18v5H3zM5 13v8h14v-8M12 8v13" /><path d="M12 8C4 8 4 2 8 3c3 1 4 5 4 5Zm0 0c8 0 8-6 4-5-3 1-4 5-4 5Z" /></symbol>
      <symbol id="plate" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /></symbol>
      <symbol id="circle" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M8 12h8" /></symbol>
      <symbol id="building" viewBox="0 0 24 24"><path d="M4 21V4h10v17m0-12h6v12M2 21h20M7 8h4m-4 4h4m-4 4h4" /></symbol>
      <symbol id="spark" viewBox="0 0 24 24"><path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" /></symbol>
      <symbol id="hand" viewBox="0 0 24 24"><path d="M7 12V7a2 2 0 0 1 4 0v4m0-4a2 2 0 0 1 4 0v5m0-3a2 2 0 0 1 4 0v7c0 4-3 6-6 6-4 0-5-3-7-5l-3-4a2 2 0 0 1 3-2l3 3" /></symbol>
      <symbol id="play" viewBox="0 0 24 24"><path d="m8 4 12 8-12 8V4Z" /></symbol>
      <symbol id="pause" viewBox="0 0 24 24"><path d="M8 4v16M16 4v16" /></symbol>
    </svg>
  );
}

export function Icon({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg aria-hidden="true" className={className}>
      <use href={`#${id}`} />
    </svg>
  );
}
