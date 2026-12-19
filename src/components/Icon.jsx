import React from 'react'

// مجموعة أيقونات خطية موحدة (شبكة 24، خط 1.8، أطراف دائرية) لكل الواجهات
const PATHS = {
  clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  hourglass: 'M7 3h10M7 21h10M8 3c0 4 4 5 4 9s-4 5-4 9M16 3c0 4-4 5-4 9s4 5 4 9',
  gavel: 'M14 4l6 6M11 7l6 6M12.5 5.5l-6 6 4 4 6-6M8.5 13.5L3 19l2 2 5.5-5.5M13 21h8',
  calendar: 'M8 3v4M16 3v4M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1zM8 13h3M8 16h6',
  userEdit: 'M10 11a4 4 0 100-8 4 4 0 000 8zM3 21v-1a6 6 0 016-6h2M15.5 20.5L21 15l-2-2-5.5 5.5-.5 2.5 2.5-.5z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM9 12l2 2 4-4',
  pen: 'M15 4l5 5L9 20H4v-5L15 4zM13 6l5 5',
  signature: 'M3 17c3-6 5-9 7-9s-1 8 1 8 3-4 4-4 1 3 3 3h3M3 21h18',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  print: 'M7 9V3h10v6M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2M7 14h10v7H7v-7z',
  plus: 'M12 5v14M5 12h14',
  key: 'M11 12a4 4 0 11-8 0 4 4 0 018 0zM11 12h10M18 12v3M21 12v2',
  eraser: 'M8 20h12M5.5 13.5l7-7a2 2 0 012.8 0l2.2 2.2a2 2 0 010 2.8L11 18H8l-2.5-2.5a1.4 1.4 0 010-2z',
  lock: 'M7 11V8a5 5 0 0110 0v3M6 11h12a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8a1 1 0 011-1zM12 15v2',
  logout: 'M15 4h3a1 1 0 011 1v14a1 1 0 01-1 1h-3M10 8l-4 4 4 4M6 12h9',
  userPlus: 'M10 11a4 4 0 100-8 4 4 0 000 8zM3 21v-1a6 6 0 016-6h2M18 14v6M15 17h6',
  check: 'M5 12l5 5 9-10',
  swipe: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 13a7.6 7.6 0 000-2l2-1.5-2-3.5-2.4 1a7.4 7.4 0 00-1.7-1L15 3.5h-4L10.6 6a7.4 7.4 0 00-1.7 1l-2.4-1-2 3.5 2 1.5a7.6 7.6 0 000 2l-2 1.5 2 3.5 2.4-1a7.4 7.4 0 001.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 001.7-1l2.4 1 2-3.5-2-1.5z',
  chevronStart: 'M9 6l6 6-6 6',
  chevronEnd: 'M15 6l-6 6 6 6',
}

export default function Icon({ name, className = 'w-5 h-5', strokeWidth = 1.8 }) {
  return (
    <svg aria-hidden="true" focusable="false" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d={PATHS[name]} />
    </svg>
  )
}
