const icons={
 folder:'M2 6a2 2 0 012-2h6l3 3h7a2 2 0 012 2v9a2 2 0 01-2 2H4a2 2 0 01-2-2z M2 10h20',
 help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 3-3 2-3 5M12 17h.1',
 clip:'M20 11l-8.5 8.5a5.5 5.5 0 01-8-8L12 3a4 4 0 016 6l-8.5 8.5a2 2 0 01-3-3l8-8',
 info:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M12 16v-5h-1M12 7h.01',stop:'M5 5h14v14H5z',
 play:'M6 3v18l14-9Z',rows:'M3 5h18M3 12h18M3 19h18M7 5v14',
 sheet:'M4 3h16v18H4zM4 9h16M4 15h16M12 9v12',
 zoom:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9 9h6v6H9z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
 tree:'M3 4h11M6 4v15h4M6 11h4M13 11h8M13 19h8',
 type:'M4 8V4h16v4M12 4v16M8 20h8',read:'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 11-6 0 3 3 0 016 0',
 repeat:'M19 7a9 9 0 10.4 9M19 3v5h-5',note:'M4 3h16v18H4zM8 8h8M8 12h8M8 16h4',
 film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4M7 12h10',
 database:'M3 6a9 3 0 1018 0 9 3 0 10-18 0v12a9 3 0 0018 0V6M3 12a9 3 0 0018 0',
 bot:'M12 8V3H8M4 10q0-2 2-2h12q2 0 2 2v8q0 2-2 2H6q-2 0-2-2zM9 13v2M15 13v2M1 13v3M23 13v3',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 15v2',
 code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
 save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
 undo:'M9 5L3 11l6 6M3 11h11q7 0 7 8', close:'M6 6l12 12M6 18L18 6',
 menu:'M4 6h16M4 12h16M4 18h16',add:'M12 4v16M4 12h16', edit:'M5 15L17 3l4 4L9 19l-6 2zM14 6l4 4',
 search:'M17 10a7 7 0 11-14 0 7 7 0 1114 0M15 15l6 6', check:'M4 12l5 5L20 6',
 link:'M9 15l6-6M7 11l-3 3a5 5 0 007 7l3-3M17 13l3-3a5 5 0 00-7-7l-3 3',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15'
}
export const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`
export function paint(){document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))}
