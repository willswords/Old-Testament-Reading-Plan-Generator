export interface ComeFollowMeRange {
  bookIndex: number;
  startChapter: number; // 0-indexed
  endChapter: number;   // 0-indexed
  testament?: 'ot' | 'nt';
}

export interface ComeFollowMeWeek {
  id: number;
  dateRange: string;
  title: string;
  ranges: ComeFollowMeRange[];
}

export const COME_FOLLOW_ME_2026_SCHEDULE: ComeFollowMeWeek[] = [
  { id: 1, dateRange: "Dec 29–Jan 4", title: "Introduction to the Old Testament", ranges: [] },
  { id: 2, dateRange: "Jan 5–11", title: "Moses 1; Abraham 3", ranges: [
    { bookIndex: 39, startChapter: 0, endChapter: 0 },
    { bookIndex: 40, startChapter: 2, endChapter: 2 }
  ]},
  { id: 3, dateRange: "Jan 12–18", title: "Genesis 1–2; Moses 2–3; Abraham 4–5", ranges: [
    { bookIndex: 0, startChapter: 0, endChapter: 1 },
    { bookIndex: 39, startChapter: 1, endChapter: 2 },
    { bookIndex: 40, startChapter: 3, endChapter: 4 }
  ]},
  { id: 4, dateRange: "Jan 19–25", title: "Genesis 3–4; Moses 4–5", ranges: [
    { bookIndex: 0, startChapter: 2, endChapter: 3 },
    { bookIndex: 39, startChapter: 3, endChapter: 4 }
  ]},
  { id: 5, dateRange: "Jan 26–Feb 1", title: "Genesis 5; Moses 6", ranges: [
    { bookIndex: 0, startChapter: 4, endChapter: 4 },
    { bookIndex: 39, startChapter: 5, endChapter: 5 }
  ]},
  { id: 6, dateRange: "Feb 2–8", title: "Moses 7", ranges: [
    { bookIndex: 39, startChapter: 6, endChapter: 6 }
  ]},
  { id: 7, dateRange: "Feb 9–15", title: "Genesis 6–11; Moses 8", ranges: [
    { bookIndex: 0, startChapter: 5, endChapter: 10 },
    { bookIndex: 39, startChapter: 7, endChapter: 7 }
  ]},
  { id: 8, dateRange: "Feb 16–22", title: "Genesis 12–17; Abraham 1–2", ranges: [
    { bookIndex: 0, startChapter: 11, endChapter: 16 },
    { bookIndex: 40, startChapter: 0, endChapter: 1 }
  ]},
  { id: 9, dateRange: "Feb 23–March 1", title: "Genesis 18–23", ranges: [
    { bookIndex: 0, startChapter: 17, endChapter: 22 }
  ]},
  { id: 10, dateRange: "March 2–8", title: "Genesis 24–33", ranges: [
    { bookIndex: 0, startChapter: 23, endChapter: 32 }
  ]},
  { id: 11, dateRange: "March 9–15", title: "Genesis 37–41", ranges: [
    { bookIndex: 0, startChapter: 36, endChapter: 40 }
  ]},
  { id: 12, dateRange: "March 16–22", title: "Genesis 42–50", ranges: [
    { bookIndex: 0, startChapter: 41, endChapter: 49 }
  ]},
  { id: 13, dateRange: "March 23–29", title: "Exodus 1–6", ranges: [
    { bookIndex: 1, startChapter: 0, endChapter: 5 }
  ]},
  { id: 14, dateRange: "March 30–April 5", title: "Easter", ranges: [] },
  { id: 15, dateRange: "April 6–12", title: "Exodus 7–13", ranges: [
    { bookIndex: 1, startChapter: 6, endChapter: 12 }
  ]},
  { id: 16, dateRange: "April 13–19", title: "Exodus 14–18", ranges: [
    { bookIndex: 1, startChapter: 13, endChapter: 17 }
  ]},
  { id: 17, dateRange: "April 20–26", title: "Exodus 19–20; 24; 31–34", ranges: [
    { bookIndex: 1, startChapter: 18, endChapter: 19 },
    { bookIndex: 1, startChapter: 23, endChapter: 23 },
    { bookIndex: 1, startChapter: 30, endChapter: 33 }
  ]},
  { id: 18, dateRange: "April 27–May 3", title: "Exodus 35–40; Leviticus 1; 4; 16; 19", ranges: [
    { bookIndex: 1, startChapter: 34, endChapter: 39 },
    { bookIndex: 2, startChapter: 0, endChapter: 0 },
    { bookIndex: 2, startChapter: 3, endChapter: 3 },
    { bookIndex: 2, startChapter: 15, endChapter: 15 },
    { bookIndex: 2, startChapter: 18, endChapter: 18 }
  ]},
  { id: 19, dateRange: "May 4–10", title: "Numbers 11–14; 20–24; 27", ranges: [
    { bookIndex: 3, startChapter: 10, endChapter: 13 },
    { bookIndex: 3, startChapter: 19, endChapter: 23 },
    { bookIndex: 3, startChapter: 26, endChapter: 26 }
  ]},
  { id: 20, dateRange: "May 11–17", title: "Deuteronomy 6–8; 15; 18; 29–30; 34", ranges: [
    { bookIndex: 4, startChapter: 5, endChapter: 7 },
    { bookIndex: 4, startChapter: 14, endChapter: 14 },
    { bookIndex: 4, startChapter: 17, endChapter: 17 },
    { bookIndex: 4, startChapter: 28, endChapter: 29 },
    { bookIndex: 4, startChapter: 33, endChapter: 33 }
  ]},
  { id: 21, dateRange: "May 18–24", title: "Joshua 1–8; 23–24", ranges: [
    { bookIndex: 5, startChapter: 0, endChapter: 7 },
    { bookIndex: 5, startChapter: 22, endChapter: 23 }
  ]},
  { id: 22, dateRange: "May 25–31", title: "Judges 2–4; 6–8; 13–16", ranges: [
    { bookIndex: 6, startChapter: 1, endChapter: 3 },
    { bookIndex: 6, startChapter: 5, endChapter: 7 },
    { bookIndex: 6, startChapter: 12, endChapter: 15 }
  ]},
  { id: 23, dateRange: "June 1–7", title: "Ruth; 1 Samuel 1–7", ranges: [
    { bookIndex: 7, startChapter: 0, endChapter: 3 },
    { bookIndex: 8, startChapter: 0, endChapter: 6 }
  ]},
  { id: 24, dateRange: "June 8–14", title: "1 Samuel 8–10; 13; 15–16", ranges: [
    { bookIndex: 8, startChapter: 7, endChapter: 9 },
    { bookIndex: 8, startChapter: 12, endChapter: 12 },
    { bookIndex: 8, startChapter: 14, endChapter: 15 }
  ]},
  { id: 25, dateRange: "June 15–21", title: "1 Samuel 17–18; 24–26; 2 Samuel 5–7", ranges: [
    { bookIndex: 8, startChapter: 16, endChapter: 17 },
    { bookIndex: 8, startChapter: 23, endChapter: 25 },
    { bookIndex: 9, startChapter: 4, endChapter: 6 }
  ]},
  { id: 26, dateRange: "June 22–28", title: "2 Samuel 11–12; 1 Kings 3; 6–9; 11", ranges: [
    { bookIndex: 9, startChapter: 10, endChapter: 11 },
    { bookIndex: 10, startChapter: 2, endChapter: 2 },
    { bookIndex: 10, startChapter: 5, endChapter: 8 },
    { bookIndex: 10, startChapter: 10, endChapter: 10 }
  ]},
  { id: 27, dateRange: "June 29–July 5", title: "1 Kings 12–13; 17–22", ranges: [
    { bookIndex: 10, startChapter: 11, endChapter: 12 },
    { bookIndex: 10, startChapter: 16, endChapter: 21 }
  ]},
  { id: 28, dateRange: "July 6–12", title: "2 Kings 2–7", ranges: [
    { bookIndex: 11, startChapter: 1, endChapter: 6 }
  ]},
  { id: 29, dateRange: "July 13–19", title: "2 Kings 16–25", ranges: [
    { bookIndex: 11, startChapter: 15, endChapter: 24 }
  ]},
  { id: 30, dateRange: "July 20–26", title: "2 Chronicles 14–20; 26; 30", ranges: [
    { bookIndex: 13, startChapter: 13, endChapter: 19 },
    { bookIndex: 13, startChapter: 25, endChapter: 25 },
    { bookIndex: 13, startChapter: 29, endChapter: 29 }
  ]},
  { id: 31, dateRange: "July 27–August 2", title: "Ezra 1; 3–7; Nehemiah 2; 4–6; 8", ranges: [
    { bookIndex: 14, startChapter: 0, endChapter: 0 },
    { bookIndex: 14, startChapter: 2, endChapter: 6 },
    { bookIndex: 15, startChapter: 1, endChapter: 1 },
    { bookIndex: 15, startChapter: 3, endChapter: 5 },
    { bookIndex: 15, startChapter: 7, endChapter: 7 }
  ]},
  { id: 32, dateRange: "August 3–9", title: "Esther", ranges: [
    { bookIndex: 16, startChapter: 0, endChapter: 9 }
  ]},
  { id: 33, dateRange: "August 10–16", title: "Job 1–3; 12–14; 19; 21–24; 38–40; 42", ranges: [
    { bookIndex: 17, startChapter: 0, endChapter: 2 },
    { bookIndex: 17, startChapter: 11, endChapter: 13 },
    { bookIndex: 17, startChapter: 18, endChapter: 18 },
    { bookIndex: 17, startChapter: 20, endChapter: 23 },
    { bookIndex: 17, startChapter: 37, endChapter: 39 },
    { bookIndex: 17, startChapter: 41, endChapter: 41 }
  ]},
  { id: 34, dateRange: "August 17–23", title: "Psalms 1–2; 8; 19–33; 40; 46", ranges: [
    { bookIndex: 18, startChapter: 0, endChapter: 1 },
    { bookIndex: 18, startChapter: 7, endChapter: 7 },
    { bookIndex: 18, startChapter: 18, endChapter: 32 },
    { bookIndex: 18, startChapter: 39, endChapter: 39 },
    { bookIndex: 18, startChapter: 45, endChapter: 45 }
  ]},
  { id: 35, dateRange: "August 24–30", title: "Psalms 49–51; 61–66; 69–72; 77–78; 85–86", ranges: [
    { bookIndex: 18, startChapter: 48, endChapter: 50 },
    { bookIndex: 18, startChapter: 60, endChapter: 65 },
    { bookIndex: 18, startChapter: 68, endChapter: 71 },
    { bookIndex: 18, startChapter: 76, endChapter: 77 },
    { bookIndex: 18, startChapter: 84, endChapter: 85 }
  ]},
  { id: 36, dateRange: "August 31–September 6", title: "Psalms 102–103; 110; 116–119; 127–128; 135–139; 146–150", ranges: [
    { bookIndex: 18, startChapter: 101, endChapter: 102 },
    { bookIndex: 18, startChapter: 109, endChapter: 109 },
    { bookIndex: 18, startChapter: 115, endChapter: 118 },
    { bookIndex: 18, startChapter: 126, endChapter: 127 },
    { bookIndex: 18, startChapter: 134, endChapter: 138 },
    { bookIndex: 18, startChapter: 145, endChapter: 149 }
  ]},
  { id: 37, dateRange: "September 7–13", title: "Proverbs 1–4; 15–16; 22; 31; Ecclesiastes 1–3; 11–12", ranges: [
    { bookIndex: 19, startChapter: 0, endChapter: 3 },
    { bookIndex: 19, startChapter: 14, endChapter: 15 },
    { bookIndex: 19, startChapter: 21, endChapter: 21 },
    { bookIndex: 19, startChapter: 30, endChapter: 30 },
    { bookIndex: 20, startChapter: 0, endChapter: 2 },
    { bookIndex: 20, startChapter: 10, endChapter: 11 }
  ]},
  { id: 38, dateRange: "September 14–20", title: "Isaiah 1–12", ranges: [
    { bookIndex: 22, startChapter: 0, endChapter: 11 }
  ]},
  { id: 39, dateRange: "September 21–27", title: "Isaiah 13–14; 22; 24–30; 35", ranges: [
    { bookIndex: 22, startChapter: 12, endChapter: 13 },
    { bookIndex: 22, startChapter: 21, endChapter: 21 },
    { bookIndex: 22, startChapter: 23, endChapter: 29 },
    { bookIndex: 22, startChapter: 34, endChapter: 34 }
  ]},
  { id: 40, dateRange: "September 28–October 4", title: "Isaiah 40–49", ranges: [
    { bookIndex: 22, startChapter: 39, endChapter: 48 }
  ]},
  { id: 41, dateRange: "October 5–11", title: "Isaiah 50–57", ranges: [
    { bookIndex: 22, startChapter: 49, endChapter: 56 }
  ]},
  { id: 42, dateRange: "October 12–18", title: "Isaiah 58–66", ranges: [
    { bookIndex: 22, startChapter: 57, endChapter: 65 }
  ]},
  { id: 43, dateRange: "October 19–25", title: "Jeremiah 1–3; 7; 16–18; 20", ranges: [
    { bookIndex: 23, startChapter: 0, endChapter: 2 },
    { bookIndex: 23, startChapter: 6, endChapter: 6 },
    { bookIndex: 23, startChapter: 15, endChapter: 17 },
    { bookIndex: 23, startChapter: 19, endChapter: 19 }
  ]},
  { id: 44, dateRange: "October 26–November 1", title: "Jeremiah 31–33; 36–38; Lamentations 1; 3", ranges: [
    { bookIndex: 23, startChapter: 30, endChapter: 32 },
    { bookIndex: 23, startChapter: 35, endChapter: 37 },
    { bookIndex: 24, startChapter: 0, endChapter: 0 },
    { bookIndex: 24, startChapter: 2, endChapter: 2 }
  ]},
  { id: 45, dateRange: "November 2–8", title: "Ezekiel 1–3; 33–34; 36–37; 47", ranges: [
    { bookIndex: 25, startChapter: 0, endChapter: 2 },
    { bookIndex: 25, startChapter: 32, endChapter: 33 },
    { bookIndex: 25, startChapter: 35, endChapter: 36 },
    { bookIndex: 25, startChapter: 46, endChapter: 46 }
  ]},
  { id: 46, dateRange: "November 9–15", title: "Daniel 1–7", ranges: [
    { bookIndex: 26, startChapter: 0, endChapter: 6 }
  ]},
  { id: 47, dateRange: "November 16–22", title: "Hosea 1–6; 10–14; Joel", ranges: [
    { bookIndex: 27, startChapter: 0, endChapter: 5 },
    { bookIndex: 27, startChapter: 9, endChapter: 13 },
    { bookIndex: 28, startChapter: 0, endChapter: 2 }
  ]},
  { id: 48, dateRange: "November 23–29", title: "Amos; Obadiah; Jonah", ranges: [
    { bookIndex: 29, startChapter: 0, endChapter: 8 },
    { bookIndex: 30, startChapter: 0, endChapter: 0 },
    { bookIndex: 31, startChapter: 0, endChapter: 3 }
  ]},
  { id: 49, dateRange: "November 30–December 6", title: "Micah; Nahum; Habakkuk; Zephaniah", ranges: [
    { bookIndex: 32, startChapter: 0, endChapter: 6 },
    { bookIndex: 33, startChapter: 0, endChapter: 2 },
    { bookIndex: 34, startChapter: 0, endChapter: 2 },
    { bookIndex: 35, startChapter: 0, endChapter: 2 }
  ]},
  { id: 50, dateRange: "December 7–13", title: "Haggai 1–2; Zechariah 1–4; 7–14", ranges: [
    { bookIndex: 36, startChapter: 0, endChapter: 1 },
    { bookIndex: 37, startChapter: 0, endChapter: 3 },
    { bookIndex: 37, startChapter: 6, endChapter: 13 }
  ]},
  { id: 51, dateRange: "December 14–20", title: "Malachi", ranges: [
    { bookIndex: 38, startChapter: 0, endChapter: 3 }
  ]},
  { id: 52, dateRange: "December 21–27", title: "Christmas", ranges: [] }
];

export const COME_FOLLOW_ME_2027_SCHEDULE: ComeFollowMeWeek[] = [
  { id: 1, dateRange: "Dec 28–Jan 3", title: "Matthew 1; Luke 1", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 0, endChapter: 0 },
    { testament: 'nt', bookIndex: 2, startChapter: 0, endChapter: 0 }
  ]},
  { id: 2, dateRange: "Jan 4–10", title: "Matthew 2; Luke 2", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 1, endChapter: 1 },
    { testament: 'nt', bookIndex: 2, startChapter: 1, endChapter: 1 }
  ]},
  { id: 3, dateRange: "Jan 11–17", title: "John 1", ranges: [
    { testament: 'nt', bookIndex: 3, startChapter: 0, endChapter: 0 }
  ]},
  { id: 4, dateRange: "Jan 18–24", title: "Matthew 3; Mark 1; Luke 3", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 2, endChapter: 2 },
    { testament: 'nt', bookIndex: 1, startChapter: 0, endChapter: 0 },
    { testament: 'nt', bookIndex: 2, startChapter: 2, endChapter: 2 }
  ]},
  { id: 5, dateRange: "Jan 25–31", title: "Matthew 4; Luke 4–5", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 3, endChapter: 3 },
    { testament: 'nt', bookIndex: 2, startChapter: 3, endChapter: 4 }
  ]},
  { id: 6, dateRange: "Feb 1–7", title: "John 2–4", ranges: [
    { testament: 'nt', bookIndex: 3, startChapter: 1, endChapter: 3 }
  ]},
  { id: 7, dateRange: "Feb 8–14", title: "Matthew 5; Luke 6", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 4, endChapter: 4 },
    { testament: 'nt', bookIndex: 2, startChapter: 5, endChapter: 5 }
  ]},
  { id: 8, dateRange: "Feb 15–21", title: "Matthew 6–7", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 5, endChapter: 6 }
  ]},
  { id: 9, dateRange: "Feb 22–28", title: "Matthew 8; Mark 2–4; Luke 7", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 7, endChapter: 7 },
    { testament: 'nt', bookIndex: 1, startChapter: 1, endChapter: 3 },
    { testament: 'nt', bookIndex: 2, startChapter: 6, endChapter: 6 }
  ]},
  { id: 10, dateRange: "March 1–7", title: "Matthew 9–10; Mark 5; Luke 9", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 8, endChapter: 9 },
    { testament: 'nt', bookIndex: 1, startChapter: 4, endChapter: 4 },
    { testament: 'nt', bookIndex: 2, startChapter: 8, endChapter: 8 }
  ]},
  { id: 11, dateRange: "March 8–14", title: "Matthew 11–12; Luke 11", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 10, endChapter: 11 },
    { testament: 'nt', bookIndex: 2, startChapter: 10, endChapter: 10 }
  ]},
  { id: 12, dateRange: "March 15–21", title: "Matthew 13; Luke 8; 13", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 12, endChapter: 12 },
    { testament: 'nt', bookIndex: 2, startChapter: 7, endChapter: 7 },
    { testament: 'nt', bookIndex: 2, startChapter: 12, endChapter: 12 }
  ]},
  { id: 13, dateRange: "March 22–28", title: "Easter", ranges: [] },
  { id: 14, dateRange: "March 29–April 4", title: "Matthew 14; Mark 6; John 5–6", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 13, endChapter: 13 },
    { testament: 'nt', bookIndex: 1, startChapter: 5, endChapter: 5 },
    { testament: 'nt', bookIndex: 3, startChapter: 4, endChapter: 5 }
  ]},
  { id: 15, dateRange: "April 5–11", title: "Matthew 15–17; Mark 7–9", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 14, endChapter: 16 },
    { testament: 'nt', bookIndex: 1, startChapter: 6, endChapter: 8 }
  ]},
  { id: 16, dateRange: "April 12–18", title: "Matthew 18; Luke 10", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 17, endChapter: 17 },
    { testament: 'nt', bookIndex: 2, startChapter: 9, endChapter: 9 }
  ]},
  { id: 17, dateRange: "April 19–25", title: "John 7–10", ranges: [
    { testament: 'nt', bookIndex: 3, startChapter: 6, endChapter: 9 }
  ]},
  { id: 18, dateRange: "April 26–May 2", title: "Luke 12–17; John 11", ranges: [
    { testament: 'nt', bookIndex: 2, startChapter: 11, endChapter: 16 },
    { testament: 'nt', bookIndex: 3, startChapter: 10, endChapter: 10 }
  ]},
  { id: 19, dateRange: "May 3–9", title: "Matthew 19–20; Mark 10; Luke 18", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 18, endChapter: 19 },
    { testament: 'nt', bookIndex: 1, startChapter: 9, endChapter: 9 },
    { testament: 'nt', bookIndex: 2, startChapter: 17, endChapter: 17 }
  ]},
  { id: 20, dateRange: "May 10–16", title: "Matthew 21–23; Mark 11; Luke 19–20; John 12", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 20, endChapter: 22 },
    { testament: 'nt', bookIndex: 1, startChapter: 10, endChapter: 10 },
    { testament: 'nt', bookIndex: 2, startChapter: 18, endChapter: 19 },
    { testament: 'nt', bookIndex: 3, startChapter: 11, endChapter: 11 }
  ]},
  { id: 21, dateRange: "May 17–23", title: "Joseph Smith—Matthew 1; Matthew 24–25; Mark 12–13; Luke 21", ranges: [
    { testament: 'nt', bookIndex: 27, startChapter: 0, endChapter: 0 },
    { testament: 'nt', bookIndex: 0, startChapter: 23, endChapter: 24 },
    { testament: 'nt', bookIndex: 1, startChapter: 11, endChapter: 12 },
    { testament: 'nt', bookIndex: 2, startChapter: 20, endChapter: 20 }
  ]},
  { id: 22, dateRange: "May 24–30", title: "Matthew 26; Mark 14; Luke 22; John 13", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 25, endChapter: 25 },
    { testament: 'nt', bookIndex: 1, startChapter: 13, endChapter: 13 },
    { testament: 'nt', bookIndex: 2, startChapter: 21, endChapter: 21 },
    { testament: 'nt', bookIndex: 3, startChapter: 12, endChapter: 12 }
  ]},
  { id: 23, dateRange: "May 31–June 6", title: "John 14–17", ranges: [
    { testament: 'nt', bookIndex: 3, startChapter: 13, endChapter: 16 }
  ]},
  { id: 24, dateRange: "June 7–13", title: "Matthew 27; Mark 15; Luke 23; John 19", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 26, endChapter: 26 },
    { testament: 'nt', bookIndex: 1, startChapter: 14, endChapter: 14 },
    { testament: 'nt', bookIndex: 2, startChapter: 22, endChapter: 22 },
    { testament: 'nt', bookIndex: 3, startChapter: 18, endChapter: 18 }
  ]},
  { id: 25, dateRange: "June 14–20", title: "Matthew 28; Mark 16; Luke 24; John 20–21", ranges: [
    { testament: 'nt', bookIndex: 0, startChapter: 27, endChapter: 27 },
    { testament: 'nt', bookIndex: 1, startChapter: 15, endChapter: 15 },
    { testament: 'nt', bookIndex: 2, startChapter: 23, endChapter: 23 },
    { testament: 'nt', bookIndex: 3, startChapter: 19, endChapter: 20 }
  ]},
  { id: 26, dateRange: "June 21–27", title: "Acts 1–5", ranges: [
    { testament: 'nt', bookIndex: 4, startChapter: 0, endChapter: 4 }
  ]},
  { id: 27, dateRange: "June 28–July 4", title: "Acts 6–9", ranges: [
    { testament: 'nt', bookIndex: 4, startChapter: 5, endChapter: 8 }
  ]},
  { id: 28, dateRange: "July 5–11", title: "Acts 10–15", ranges: [
    { testament: 'nt', bookIndex: 4, startChapter: 9, endChapter: 14 }
  ]},
  { id: 29, dateRange: "July 12–18", title: "Acts 16–21", ranges: [
    { testament: 'nt', bookIndex: 4, startChapter: 15, endChapter: 20 }
  ]},
  { id: 30, dateRange: "July 19–25", title: "Acts 22–28", ranges: [
    { testament: 'nt', bookIndex: 4, startChapter: 21, endChapter: 27 }
  ]},
  { id: 31, dateRange: "July 26–August 1", title: "Romans 1–6", ranges: [
    { testament: 'nt', bookIndex: 5, startChapter: 0, endChapter: 5 }
  ]},
  { id: 32, dateRange: "August 2–8", title: "Romans 7–16", ranges: [
    { testament: 'nt', bookIndex: 5, startChapter: 6, endChapter: 15 }
  ]},
  { id: 33, dateRange: "August 9–15", title: "1 Corinthians 1–7", ranges: [
    { testament: 'nt', bookIndex: 6, startChapter: 0, endChapter: 6 }
  ]},
  { id: 34, dateRange: "August 16–22", title: "1 Corinthians 8–13", ranges: [
    { testament: 'nt', bookIndex: 6, startChapter: 7, endChapter: 12 }
  ]},
  { id: 35, dateRange: "August 23–29", title: "1 Corinthians 14–16", ranges: [
    { testament: 'nt', bookIndex: 6, startChapter: 13, endChapter: 15 }
  ]},
  { id: 36, dateRange: "August 30–September 5", title: "2 Corinthians 1–7", ranges: [
    { testament: 'nt', bookIndex: 7, startChapter: 0, endChapter: 6 }
  ]},
  { id: 37, dateRange: "September 6–12", title: "2 Corinthians 8–13", ranges: [
    { testament: 'nt', bookIndex: 7, startChapter: 7, endChapter: 12 }
  ]},
  { id: 38, dateRange: "September 13–19", title: "Galatians", ranges: [
    { testament: 'nt', bookIndex: 8, startChapter: 0, endChapter: 5 }
  ]},
  { id: 39, dateRange: "September 20–26", title: "Ephesians", ranges: [
    { testament: 'nt', bookIndex: 9, startChapter: 0, endChapter: 5 }
  ]},
  { id: 40, dateRange: "September 27–October 3", title: "Philippians; Colossians", ranges: [
    { testament: 'nt', bookIndex: 10, startChapter: 0, endChapter: 3 },
    { testament: 'nt', bookIndex: 11, startChapter: 0, endChapter: 3 }
  ]},
  { id: 41, dateRange: "October 4–10", title: "1 and 2 Thessalonians", ranges: [
    { testament: 'nt', bookIndex: 12, startChapter: 0, endChapter: 4 },
    { testament: 'nt', bookIndex: 13, startChapter: 0, endChapter: 2 }
  ]},
  { id: 42, dateRange: "October 11–17", title: "1 and 2 Timothy; Titus; Philemon", ranges: [
    { testament: 'nt', bookIndex: 14, startChapter: 0, endChapter: 5 },
    { testament: 'nt', bookIndex: 15, startChapter: 0, endChapter: 3 },
    { testament: 'nt', bookIndex: 16, startChapter: 0, endChapter: 2 },
    { testament: 'nt', bookIndex: 17, startChapter: 0, endChapter: 0 }
  ]},
  { id: 43, dateRange: "October 18–24", title: "Hebrews 1–6", ranges: [
    { testament: 'nt', bookIndex: 18, startChapter: 0, endChapter: 5 }
  ]},
  { id: 44, dateRange: "October 25–31", title: "Hebrews 7–13", ranges: [
    { testament: 'nt', bookIndex: 18, startChapter: 6, endChapter: 12 }
  ]},
  { id: 45, dateRange: "November 1–7", title: "James", ranges: [
    { testament: 'nt', bookIndex: 19, startChapter: 0, endChapter: 4 }
  ]},
  { id: 46, dateRange: "November 8–14", title: "1 and 2 Peter", ranges: [
    { testament: 'nt', bookIndex: 20, startChapter: 0, endChapter: 4 },
    { testament: 'nt', bookIndex: 21, startChapter: 0, endChapter: 2 }
  ]},
  { id: 47, dateRange: "November 15–21", title: "1, 2, and 3 John; Jude", ranges: [
    { testament: 'nt', bookIndex: 22, startChapter: 0, endChapter: 4 },
    { testament: 'nt', bookIndex: 23, startChapter: 0, endChapter: 0 },
    { testament: 'nt', bookIndex: 24, startChapter: 0, endChapter: 0 },
    { testament: 'nt', bookIndex: 25, startChapter: 0, endChapter: 0 }
  ]},
  { id: 48, dateRange: "November 22–28", title: "Revelation 1–5", ranges: [
    { testament: 'nt', bookIndex: 26, startChapter: 0, endChapter: 4 }
  ]},
  { id: 49, dateRange: "November 29–December 5", title: "Revelation 6–14", ranges: [
    { testament: 'nt', bookIndex: 26, startChapter: 5, endChapter: 13 }
  ]},
  { id: 50, dateRange: "December 6–12", title: "Revelation 15–22", ranges: [
    { testament: 'nt', bookIndex: 26, startChapter: 14, endChapter: 21 }
  ]},
  { id: 51, dateRange: "December 13–19", title: "Christmas Lesson", ranges: [] },
  { id: 52, dateRange: "December 20–26", title: "Year-End Review & Testimonies of Jesus Christ", ranges: [] }
];

