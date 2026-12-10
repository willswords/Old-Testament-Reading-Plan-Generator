import { OLD_TESTAMENT, NEW_TESTAMENT, ChapterRef, Testament, getBibleBook } from '../data/bibleData';
import { COME_FOLLOW_ME_2026_SCHEDULE, COME_FOLLOW_ME_2027_SCHEDULE } from '../data/cfmData';

export interface ReadingDay {
  dayNumber: number;
  date: Date;
  totalVerses: number;
  assignments: PersonAssignment[][]; // Array of assignments for each person
  weekTitle?: string;
  weekManualUrl?: string;
  absenteeIndices?: number[];
}

export interface PersonAssignment {
  personIndex: number;
  startRef: ChapterRef;
  startVerse: number;
  endRef: ChapterRef;
  endVerse: number;
  verseCount: number;
  description: string;
}

export interface VersePointer {
  bookIndex: number;
  chapterIndex: number;
  verseIndex: number; // 0-indexed
  testament?: Testament;
}

export function calculateReadingPlan(
  startRef: ChapterRef,
  endRef: ChapterRef,
  numDays: number,
  startDate: Date,
  numPeople: number,
  personCaps: (number | null)[] = [],
  absences: Record<number, number[]> = {},
  testament: Testament = 'ot'
): ReadingDay[] {
  const bookList = testament === 'nt' ? NEW_TESTAMENT : OLD_TESTAMENT;
  const allVerses: VersePointer[] = [];
  
  let currentBook = startRef.bookIndex;
  let currentChapter = startRef.chapterIndex;

  while (true) {
    const book = bookList[currentBook];
    if (!book) break;
    const verseCount = book.chapters[currentChapter];
    
    for (let v = 0; v < verseCount; v++) {
      allVerses.push({
        bookIndex: currentBook,
        chapterIndex: currentChapter,
        verseIndex: v,
        testament
      });
    }

    if (currentBook === endRef.bookIndex && currentChapter === endRef.chapterIndex) {
      break;
    }

    currentChapter++;
    if (currentChapter >= book.chapters.length) {
      currentChapter = 0;
      currentBook++;
    }
    
    if (currentBook >= bookList.length) break;
  }

  const totalVerses = allVerses.length;
  const plan: ReadingDay[] = [];
  
  let currentVerseIdx = 0;

  for (let d = 0; d < numDays; d++) {
    const dayDate = new Date(startDate);
    dayDate.setDate(startDate.getDate() + d);
    
    const dayEndIdx = Math.floor(((d + 1) * totalVerses) / numDays);
    const versesThisDayCount = dayEndIdx - currentVerseIdx;
    
    const assignments: PersonAssignment[][] = [];
    
    const dayAbsentees = absences[d + 1] || [];
    
    // Distribute versesThisDayCount among readers based on caps and absences
    const readerVerseCounts = distributeVerses(versesThisDayCount, numPeople, personCaps, dayAbsentees);
    
    let dayVerseOffset = 0;
    for (let p = 0; p < numPeople; p++) {
      const isAbsent = dayAbsentees.includes(p);
      const count = isAbsent ? 0 : readerVerseCounts[p];
      const startIdx = currentVerseIdx + dayVerseOffset;
      const endIdx = startIdx + count;
      const segmentVerses = allVerses.slice(startIdx, endIdx);

      if (segmentVerses.length > 0 && !isAbsent) {
        const blocks = splitIntoContiguousBlocks(segmentVerses);
        const personAssignments = blocks.map(block => {
          const startV = block[0];
          const endV = block[block.length - 1];
          return {
            personIndex: p,
            startRef: { bookIndex: startV.bookIndex, chapterIndex: startV.chapterIndex, testament: startV.testament },
            startVerse: startV.verseIndex + 1,
            endRef: { bookIndex: endV.bookIndex, chapterIndex: endV.chapterIndex, testament: endV.testament },
            endVerse: endV.verseIndex + 1,
            verseCount: block.length,
            description: formatAssignment(startV, endV)
          };
        });
        assignments.push(personAssignments);
      } else {
        assignments.push([{
          personIndex: p,
          startRef: { bookIndex: 0, chapterIndex: 0, testament },
          startVerse: 0,
          endRef: { bookIndex: 0, chapterIndex: 0, testament },
          endVerse: 0,
          verseCount: 0,
          description: isAbsent ? "Absent" : "None"
        }]);
      }
      if (!isAbsent) {
        dayVerseOffset += count;
      }
    }

    plan.push({
      dayNumber: d + 1,
      date: dayDate,
      totalVerses: versesThisDayCount,
      assignments,
      absenteeIndices: dayAbsentees
    });
    
    currentVerseIdx = dayEndIdx;
  }

  return plan;
}

function distributeVerses(total: number, numPeople: number, caps: (number | null)[], absentees: number[] = []): number[] {
  const counts = new Array(numPeople).fill(0);
  if (total <= 0) return counts;

  const activeIndices = Array.from({ length: numPeople }, (_, i) => i).filter(i => !absentees.includes(i));
  if (activeIndices.length === 0) return counts; // Everyone is absent

  const cappedReaders = caps
    .map((cap, i) => (cap !== null && cap !== undefined && i < numPeople && !absentees.includes(i)) ? { index: i, cap } : null)
    .filter(Boolean) as { index: number, cap: number }[];
  
  const uncappedIndices = activeIndices.filter(i => !cappedReaders.some(r => r.index === i));

  let remaining = total;

  // 1. Assign to capped readers
  for (const reader of cappedReaders) {
    const assigned = Math.min(remaining, reader.cap);
    counts[reader.index] = assigned;
    remaining -= assigned;
  }

  // 2. Distribute remainder among uncapped readers
  if (uncappedIndices.length > 0 && remaining > 0) {
    const base = Math.floor(remaining / uncappedIndices.length);
    let extra = remaining % uncappedIndices.length;

    for (const pIdx of uncappedIndices) {
      const share = base + (extra > 0 ? 1 : 0);
      if (extra > 0) extra--;
      counts[pIdx] = share;
      remaining -= share;
    }
  } else if (remaining > 0) {
    // If everyone is capped but there's still verses left, distribute among active capped readers
    const lastActiveIdx = activeIndices[activeIndices.length - 1];
    counts[lastActiveIdx] += remaining;
  }

  return counts;
}

export function calculateComeFollowMeReadingPlan(
  numPeople: number,
  personCaps: (number | null)[] = [],
  absences: Record<number, number[]> = {},
  scheduleType: '2026' | '2027' = '2026',
  startDateOverride?: Date
): ReadingDay[] {
  const is2027 = scheduleType === '2027';
  const schedule = is2027 ? COME_FOLLOW_ME_2027_SCHEDULE : COME_FOLLOW_ME_2026_SCHEDULE;
  const defaultStartDate = is2027 ? new Date(2026, 11, 28) : new Date(2025, 11, 29);
  const startDate = startDateOverride || defaultStartDate;
  const manualBaseUrl = is2027
    ? 'https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-new-testament-2027'
    : 'https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-old-testament-2026';

  const plan: ReadingDay[] = [];
  let currentDayOffset = 0;

  for (const week of schedule) {
    // 1. Flatten all verses for this week
    const weekVerses: VersePointer[] = [];
    for (const range of week.ranges) {
      const rangeTestament: Testament = range.testament || (is2027 ? 'nt' : 'ot');
      const bookList = rangeTestament === 'nt' ? NEW_TESTAMENT : OLD_TESTAMENT;
      let currentBook = range.bookIndex;
      let currentChapter = range.startChapter;

      while (true) {
        const book = bookList[currentBook];
        if (!book) break;
        const verseCount = book.chapters[currentChapter];
        for (let v = 0; v < verseCount; v++) {
          weekVerses.push({
            bookIndex: currentBook,
            chapterIndex: currentChapter,
            verseIndex: v,
            testament: rangeTestament
          });
        }

        if (currentChapter === range.endChapter) break;
        currentChapter++;
      }
    }

    const totalWeekVerses = weekVerses.length;
    let weekVerseIdx = 0;

    for (let d = 0; d < 7; d++) {
      const dayDate = new Date(startDate);
      dayDate.setDate(startDate.getDate() + currentDayOffset);
      
      const assignments: PersonAssignment[][] = [];
      
      const dayAbsentees = absences[currentDayOffset + 1] || [];
      
      if (d === 6) {
        // Day 7 is Review
        for (let p = 0; p < numPeople; p++) {
          assignments.push([{
            personIndex: p,
            startRef: { bookIndex: 0, chapterIndex: 0, testament: is2027 ? 'nt' : 'ot' },
            startVerse: 0,
            endRef: { bookIndex: 0, chapterIndex: 0, testament: is2027 ? 'nt' : 'ot' },
            endVerse: 0,
            verseCount: 0,
            description: "Review"
          }]);
        }
        plan.push({
          dayNumber: currentDayOffset + 1,
          date: dayDate,
          totalVerses: 0,
          assignments,
          weekTitle: undefined,
          weekManualUrl: undefined,
          absenteeIndices: dayAbsentees
        });
      } else {
        const dayEndIdx = Math.floor(((d + 1) * totalWeekVerses) / 6);
        const versesThisDayCount = dayEndIdx - weekVerseIdx;
        const readerVerseCounts = distributeVerses(versesThisDayCount, numPeople, personCaps, dayAbsentees);
        
        let dayVerseOffset = 0;
        for (let p = 0; p < numPeople; p++) {
          const isAbsent = dayAbsentees.includes(p);
          const count = isAbsent ? 0 : readerVerseCounts[p];
          const startIdx = weekVerseIdx + dayVerseOffset;
          const endIdx = startIdx + count;
          const segmentVerses = weekVerses.slice(startIdx, endIdx);

          if (segmentVerses.length > 0 && !isAbsent) {
            const blocks = splitIntoContiguousBlocks(segmentVerses);
            const personAssignments = blocks.map(block => {
              const startV = block[0];
              const endV = block[block.length - 1];
              return {
                personIndex: p,
                startRef: { bookIndex: startV.bookIndex, chapterIndex: startV.chapterIndex, testament: startV.testament },
                startVerse: startV.verseIndex + 1,
                endRef: { bookIndex: endV.bookIndex, chapterIndex: endV.chapterIndex, testament: endV.testament },
                endVerse: endV.verseIndex + 1,
                verseCount: block.length,
                description: formatAssignment(startV, endV)
              };
            });
            assignments.push(personAssignments);
          } else {
            assignments.push([{
              personIndex: p,
              startRef: { bookIndex: 0, chapterIndex: 0, testament: is2027 ? 'nt' : 'ot' },
              startVerse: 0,
              endRef: { bookIndex: 0, chapterIndex: 0, testament: is2027 ? 'nt' : 'ot' },
              endVerse: 0,
              verseCount: 0,
              description: isAbsent ? "Absent" : (week.ranges.length === 0 ? week.title : "None")
            }]);
          }
          if (!isAbsent) {
            dayVerseOffset += count;
          }
        }

        plan.push({
          dayNumber: currentDayOffset + 1,
          date: dayDate,
          totalVerses: versesThisDayCount,
          assignments,
          weekTitle: d === 0 ? `${week.dateRange}: ${week.title}` : undefined,
          weekManualUrl: d === 0 ? `${manualBaseUrl}/${week.id.toString().padStart(2, '0')}?lang=eng` : undefined,
          absenteeIndices: dayAbsentees
        });
        weekVerseIdx = dayEndIdx;
      }
      currentDayOffset++;
    }
  }

  return plan;
}

export type BibleSource = 'church' | 'niv' | 'nrsv' | 'esv';

const USFM_BOOK_CODES: Record<string, string> = {
  // Old Testament
  "Genesis": "GEN",
  "Exodus": "EXO",
  "Leviticus": "LEV",
  "Numbers": "NUM",
  "Deuteronomy": "DEU",
  "Joshua": "JOS",
  "Judges": "JDG",
  "Ruth": "RUT",
  "1 Samuel": "1SA",
  "2 Samuel": "2SA",
  "1 Kings": "1KI",
  "2 Kings": "2KI",
  "1 Chronicles": "1CH",
  "2 Chronicles": "2CH",
  "Ezra": "EZR",
  "Nehemiah": "NEH",
  "Esther": "EST",
  "Job": "JOB",
  "Psalms": "PSA",
  "Proverbs": "PRO",
  "Ecclesiastes": "ECC",
  "Song of Solomon": "SNG",
  "Isaiah": "ISA",
  "Jeremiah": "JER",
  "Lamentations": "LAM",
  "Ezekiel": "EZK",
  "Daniel": "DAN",
  "Hosea": "HOS",
  "Joel": "JOL",
  "Amos": "AMO",
  "Obadiah": "OBA",
  "Jonah": "JON",
  "Micah": "MIC",
  "Nahum": "NAM",
  "Habakkuk": "HAB",
  "Zephaniah": "ZEP",
  "Haggai": "HAG",
  "Zechariah": "ZEC",
  "Malachi": "MAL",
  // New Testament
  "Matthew": "MAT",
  "Mark": "MRK",
  "Luke": "LUK",
  "John": "JHN",
  "Acts": "ACT",
  "Romans": "ROM",
  "1 Corinthians": "1CO",
  "2 Corinthians": "2CO",
  "Galatians": "GAL",
  "Ephesians": "EPH",
  "Philippians": "PHP",
  "Colossians": "COL",
  "1 Thessalonians": "1TH",
  "2 Thessalonians": "2TH",
  "1 Timothy": "1TI",
  "2 Timothy": "2TI",
  "Titus": "TIT",
  "Philemon": "PHM",
  "Hebrews": "HEB",
  "James": "JAS",
  "1 Peter": "1PE",
  "2 Peter": "2PE",
  "1 John": "1JN",
  "2 John": "2JN",
  "3 John": "3JN",
  "Jude": "JUD",
  "Revelation": "REV",
};

const BIBLE_SOCIETY_NRSV_CODES = USFM_BOOK_CODES;
const BIBLE_COM_ESV_CODES = USFM_BOOK_CODES;

const BIBLEHUB_NIV_SLUGS: Record<string, string> = {
  // Old Testament
  "Genesis": "genesis",
  "Exodus": "exodus",
  "Leviticus": "leviticus",
  "Numbers": "numbers",
  "Deuteronomy": "deuteronomy",
  "Joshua": "joshua",
  "Judges": "judges",
  "Ruth": "ruth",
  "1 Samuel": "1_samuel",
  "2 Samuel": "2_samuel",
  "1 Kings": "1_kings",
  "2 Kings": "2_kings",
  "1 Chronicles": "1_chronicles",
  "2 Chronicles": "2_chronicles",
  "Ezra": "ezra",
  "Nehemiah": "nehemiah",
  "Esther": "esther",
  "Job": "job",
  "Psalms": "psalms",
  "Proverbs": "proverbs",
  "Ecclesiastes": "ecclesiastes",
  "Song of Solomon": "song_of_solomon",
  "Isaiah": "isaiah",
  "Jeremiah": "jeremiah",
  "Lamentations": "lamentations",
  "Ezekiel": "ezekiel",
  "Daniel": "daniel",
  "Hosea": "hosea",
  "Joel": "joel",
  "Amos": "amos",
  "Obadiah": "obadiah",
  "Jonah": "jonah",
  "Micah": "micah",
  "Nahum": "nahum",
  "Habakkuk": "habakkuk",
  "Zephaniah": "zephaniah",
  "Haggai": "haggai",
  "Zechariah": "zechariah",
  "Malachi": "malachi",
  // New Testament
  "Matthew": "matthew",
  "Mark": "mark",
  "Luke": "luke",
  "John": "john",
  "Acts": "acts",
  "Romans": "romans",
  "1 Corinthians": "1_corinthians",
  "2 Corinthians": "2_corinthians",
  "Galatians": "galatians",
  "Ephesians": "ephesians",
  "Philippians": "philippians",
  "Colossians": "colossians",
  "1 Thessalonians": "1_thessalonians",
  "2 Thessalonians": "2_thessalonians",
  "1 Timothy": "1_timothy",
  "2 Timothy": "2_timothy",
  "Titus": "titus",
  "Philemon": "philemon",
  "Hebrews": "hebrews",
  "James": "james",
  "1 Peter": "1_peter",
  "2 Peter": "2_peter",
  "1 John": "1_john",
  "2 John": "2_john",
  "3 John": "3_john",
  "Jude": "jude",
  "Revelation": "revelation",
};

const BOOK_ABBREVIATIONS: Record<string, { work: string; abbrev: string }> = {
  // Old Testament
  "Genesis": { work: "ot", abbrev: "gen" },
  "Exodus": { work: "ot", abbrev: "ex" },
  "Leviticus": { work: "ot", abbrev: "lev" },
  "Numbers": { work: "ot", abbrev: "num" },
  "Deuteronomy": { work: "ot", abbrev: "deut" },
  "Joshua": { work: "ot", abbrev: "josh" },
  "Judges": { work: "ot", abbrev: "judg" },
  "Ruth": { work: "ot", abbrev: "ruth" },
  "1 Samuel": { work: "ot", abbrev: "1-sam" },
  "2 Samuel": { work: "ot", abbrev: "2-sam" },
  "1 Kings": { work: "ot", abbrev: "1-kgs" },
  "2 Kings": { work: "ot", abbrev: "2-kgs" },
  "1 Chronicles": { work: "ot", abbrev: "1-chr" },
  "2 Chronicles": { work: "ot", abbrev: "2-chr" },
  "Ezra": { work: "ot", abbrev: "ezra" },
  "Nehemiah": { work: "ot", abbrev: "neh" },
  "Esther": { work: "ot", abbrev: "esth" },
  "Job": { work: "ot", abbrev: "job" },
  "Psalms": { work: "ot", abbrev: "ps" },
  "Proverbs": { work: "ot", abbrev: "prov" },
  "Ecclesiastes": { work: "ot", abbrev: "eccl" },
  "Song of Solomon": { work: "ot", abbrev: "song" },
  "Isaiah": { work: "ot", abbrev: "isa" },
  "Jeremiah": { work: "ot", abbrev: "jer" },
  "Lamentations": { work: "ot", abbrev: "lam" },
  "Ezekiel": { work: "ot", abbrev: "ezek" },
  "Daniel": { work: "ot", abbrev: "dan" },
  "Hosea": { work: "ot", abbrev: "hosea" },
  "Joel": { work: "ot", abbrev: "joel" },
  "Amos": { work: "ot", abbrev: "amos" },
  "Obadiah": { work: "ot", abbrev: "obad" },
  "Jonah": { work: "ot", abbrev: "jonah" },
  "Micah": { work: "ot", abbrev: "micah" },
  "Nahum": { work: "ot", abbrev: "nahum" },
  "Habakkuk": { work: "ot", abbrev: "hab" },
  "Zephaniah": { work: "ot", abbrev: "zeph" },
  "Haggai": { work: "ot", abbrev: "hag" },
  "Zechariah": { work: "ot", abbrev: "zech" },
  "Malachi": { work: "ot", abbrev: "mal" },
  "Moses": { work: "pgp", abbrev: "moses" },
  "Abraham": { work: "pgp", abbrev: "abr" },
  // New Testament
  "Matthew": { work: "nt", abbrev: "matt" },
  "Mark": { work: "nt", abbrev: "mark" },
  "Luke": { work: "nt", abbrev: "luke" },
  "John": { work: "nt", abbrev: "john" },
  "Acts": { work: "nt", abbrev: "acts" },
  "Romans": { work: "nt", abbrev: "rom" },
  "1 Corinthians": { work: "nt", abbrev: "1-cor" },
  "2 Corinthians": { work: "nt", abbrev: "2-cor" },
  "Galatians": { work: "nt", abbrev: "gal" },
  "Ephesians": { work: "nt", abbrev: "eph" },
  "Philippians": { work: "nt", abbrev: "phil" },
  "Colossians": { work: "nt", abbrev: "col" },
  "1 Thessalonians": { work: "nt", abbrev: "1-thes" },
  "2 Thessalonians": { work: "nt", abbrev: "2-thes" },
  "1 Timothy": { work: "nt", abbrev: "1-tim" },
  "2 Timothy": { work: "nt", abbrev: "2-tim" },
  "Titus": { work: "nt", abbrev: "titus" },
  "Philemon": { work: "nt", abbrev: "philem" },
  "Hebrews": { work: "nt", abbrev: "heb" },
  "James": { work: "nt", abbrev: "james" },
  "1 Peter": { work: "nt", abbrev: "1-pet" },
  "2 Peter": { work: "nt", abbrev: "2-pet" },
  "1 John": { work: "nt", abbrev: "1-jn" },
  "2 John": { work: "nt", abbrev: "2-jn" },
  "3 John": { work: "nt", abbrev: "3-jn" },
  "Jude": { work: "nt", abbrev: "jude" },
  "Revelation": { work: "nt", abbrev: "rev" },
  "Joseph Smith—Matthew": { work: "pgp", abbrev: "js-m" }
};

export function splitAssignmentByChapter(assignment: PersonAssignment): PersonAssignment[] {
  if (assignment.verseCount === 0) return [assignment];
  if (assignment.startRef.testament === assignment.endRef.testament &&
      assignment.startRef.bookIndex === assignment.endRef.bookIndex && 
      assignment.startRef.chapterIndex === assignment.endRef.chapterIndex) {
    return [assignment];
  }

  const result: PersonAssignment[] = [];
  const testament = assignment.startRef.testament || 'ot';
  let curBook = assignment.startRef.bookIndex;
  let curChap = assignment.startRef.chapterIndex;
  let curVerse = assignment.startVerse;
  let remaining = assignment.verseCount;

  while (remaining > 0) {
    const book = getBibleBook(curBook, testament);
    const versesInChap = book.chapters[curChap];
    const versesToReadInChap = Math.min(remaining, versesInChap - curVerse + 1);
    const endVerseInChap = curVerse + versesToReadInChap - 1;

    result.push({
      personIndex: assignment.personIndex,
      startRef: { bookIndex: curBook, chapterIndex: curChap, testament },
      startVerse: curVerse,
      endRef: { bookIndex: curBook, chapterIndex: curChap, testament },
      endVerse: endVerseInChap,
      verseCount: versesToReadInChap,
      description: curVerse === endVerseInChap
        ? `${book.name} ${curChap + 1}:${curVerse}`
        : `${book.name} ${curChap + 1}:${curVerse}-${endVerseInChap}`
    });

    remaining -= versesToReadInChap;
    if (remaining > 0) {
      curChap++;
      if (curChap >= book.chapters.length) {
        curBook++;
        curChap = 0;
      }
      curVerse = 1;
    }
  }

  return result;
}

export function getDayScriptureUrl(day: ReadingDay, bibleSource: BibleSource = 'church'): string {
  // Find all assignments that have verse counts
  const validAssignments: PersonAssignment[] = [];
  day.assignments.forEach(personAs => {
    personAs.forEach(as => {
      if (as.verseCount > 0) {
        validAssignments.push(as);
      }
    });
  });

  if (validAssignments.length === 0) {
    // Check if there is a special title/description
    const firstAs = day.assignments[0]?.[0];
    if (firstAs && firstAs.description !== "None" && firstAs.description !== "Review" && firstAs.description !== "Absent") {
      const query = encodeURIComponent(firstAs.description);
      if (bibleSource === 'niv') {
        return `https://biblehub.com/search.php?q=${query}`;
      }
      if (bibleSource === 'nrsv') {
        return `https://www.biblesociety.org.uk/explore-the-bible/read/eng/NRSV/`;
      }
      if (bibleSource === 'esv') {
        return `https://www.bible.com/search/bible?q=${query}&version_id=59`;
      }
      return `https://www.churchofjesuschrist.org/search?facet=all&lang=eng&page=1&query=${query}&type=web`;
    }
    return "";
  }

  const first = validAssignments[0];
  const last = validAssignments[validAssignments.length - 1];

  const startBook = getBibleBook(first.startRef.bookIndex, first.startRef.testament || 'ot')?.name;
  if (!startBook) return "";

  if (bibleSource === 'niv') {
    const slug = BIBLEHUB_NIV_SLUGS[startBook];
    if (slug) {
      const chapter = first.startRef.chapterIndex + 1;
      return `https://biblehub.com/niv/${slug}/${chapter}.htm`;
    }
  }

  if (bibleSource === 'nrsv') {
    const code = BIBLE_SOCIETY_NRSV_CODES[startBook];
    if (code) {
      const chapter = first.startRef.chapterIndex + 1;
      return `https://www.biblesociety.org.uk/explore-the-bible/read/eng/NRSV/${code}/${chapter}/`;
    }
  }

  if (bibleSource === 'esv') {
    const code = BIBLE_COM_ESV_CODES[startBook];
    if (code) {
      const chapter = first.startRef.chapterIndex + 1;
      if (first.startRef.testament === last.endRef.testament &&
          first.startRef.bookIndex === last.endRef.bookIndex && 
          first.startRef.chapterIndex === last.endRef.chapterIndex &&
          first.startVerse && last.endVerse) {
        return `https://www.bible.com/bible/59/${code}.${chapter}.${first.startVerse}-${last.endVerse}.ESV`;
      }
      return `https://www.bible.com/bible/59/${code}.${chapter}.ESV`;
    }
  }

  const config = BOOK_ABBREVIATIONS[startBook];
  if (!config) return "";

  const chapter = first.startRef.chapterIndex + 1;
  const baseUrl = `https://www.churchofjesuschrist.org/study/scriptures/${config.work}/${config.abbrev}/${chapter}`;

  // If the whole day is in one chapter
  if (first.startRef.testament === last.endRef.testament &&
      first.startRef.bookIndex === last.endRef.bookIndex && 
      first.startRef.chapterIndex === last.endRef.chapterIndex) {
    return `${baseUrl}?lang=eng&id=p${first.startVerse}-p${last.endVerse}#p${first.startVerse}`;
  }

  return `${baseUrl}?lang=eng`;
}

export function getScriptureUrl(assignment: PersonAssignment, bibleSource: BibleSource = 'church'): string {
  if (assignment.description === "None" || assignment.description === "Review") return "";
  
  // If there are no verses, it's likely a holiday or special topic (e.g., Easter, Christmas)
  if (assignment.verseCount === 0) {
    const query = encodeURIComponent(assignment.description);
    if (bibleSource === 'niv') {
      return `https://biblehub.com/search.php?q=${query}`;
    }
    if (bibleSource === 'nrsv') {
      return `https://www.biblesociety.org.uk/explore-the-bible/read/eng/NRSV/`;
    }
    if (bibleSource === 'esv') {
      return `https://www.bible.com/search/bible?q=${query}&version_id=59`;
    }
    return `https://www.churchofjesuschrist.org/search?facet=all&lang=eng&page=1&query=${query}&type=web`;
  }
  
  const startBook = getBibleBook(assignment.startRef.bookIndex, assignment.startRef.testament || 'ot')?.name;
  if (!startBook) return "";

  if (bibleSource === 'niv') {
    const slug = BIBLEHUB_NIV_SLUGS[startBook];
    if (slug) {
      const chapter = assignment.startRef.chapterIndex + 1;
      if (assignment.startVerse && assignment.startVerse > 0) {
        return `https://biblehub.com/niv/${slug}/${chapter}-${assignment.startVerse}.htm`;
      }
      return `https://biblehub.com/niv/${slug}/${chapter}.htm`;
    }
  }

  if (bibleSource === 'nrsv') {
    const code = BIBLE_SOCIETY_NRSV_CODES[startBook];
    if (code) {
      const chapter = assignment.startRef.chapterIndex + 1;
      return `https://www.biblesociety.org.uk/explore-the-bible/read/eng/NRSV/${code}/${chapter}/`;
    }
  }

  if (bibleSource === 'esv') {
    const code = BIBLE_COM_ESV_CODES[startBook];
    if (code) {
      const chapter = assignment.startRef.chapterIndex + 1;
      if (assignment.startRef.testament === assignment.endRef.testament &&
          assignment.startRef.bookIndex === assignment.endRef.bookIndex && 
          assignment.startRef.chapterIndex === assignment.endRef.chapterIndex &&
          assignment.startVerse && assignment.endVerse) {
        if (assignment.startVerse === assignment.endVerse) {
          return `https://www.bible.com/bible/59/${code}.${chapter}.${assignment.startVerse}.ESV`;
        }
        return `https://www.bible.com/bible/59/${code}.${chapter}.${assignment.startVerse}-${assignment.endVerse}.ESV`;
      }
      if (assignment.startVerse && assignment.startVerse > 0) {
        return `https://www.bible.com/bible/59/${code}.${chapter}.${assignment.startVerse}.ESV`;
      }
      return `https://www.bible.com/bible/59/${code}.${chapter}.ESV`;
    }
  }

  const config = BOOK_ABBREVIATIONS[startBook];
  if (!config) return "";

  const chapter = assignment.startRef.chapterIndex + 1;
  const baseUrl = `https://www.churchofjesuschrist.org/study/scriptures/${config.work}/${config.abbrev}/${chapter}`;
  
  // If it's a single chapter range, we can add verse deep links
  if (assignment.startRef.testament === assignment.endRef.testament &&
      assignment.startRef.bookIndex === assignment.endRef.bookIndex && 
      assignment.startRef.chapterIndex === assignment.endRef.chapterIndex) {
    if (assignment.startVerse === assignment.endVerse) {
      return `${baseUrl}?lang=eng&id=p${assignment.startVerse}#p${assignment.startVerse}`;
    }
    return `${baseUrl}?lang=eng&id=p${assignment.startVerse}-p${assignment.endVerse}#p${assignment.startVerse}`;
  }

  return `${baseUrl}?lang=eng`;
}

export function formatAssignment(start: VersePointer, end: VersePointer): string {
  const startBook = getBibleBook(start.bookIndex, start.testament || 'ot').name;
  const endBook = getBibleBook(end.bookIndex, end.testament || 'ot').name;
  
  if (start.testament === end.testament && start.bookIndex === end.bookIndex) {
    if (start.chapterIndex === end.chapterIndex) {
      if (start.verseIndex === end.verseIndex) {
        return `${startBook} ${start.chapterIndex + 1}:${start.verseIndex + 1}`;
      }
      return `${startBook} ${start.chapterIndex + 1}:${start.verseIndex + 1}-${end.verseIndex + 1}`;
    } else {
      return `${startBook} ${start.chapterIndex + 1}:${start.verseIndex + 1} - ${end.chapterIndex + 1}:${end.verseIndex + 1}`;
    }
  } else {
    return `${startBook} ${start.chapterIndex + 1}:${start.verseIndex + 1} - ${endBook} ${end.chapterIndex + 1}:${end.verseIndex + 1}`;
  }
}

function isConsecutive(v1: VersePointer, v2: VersePointer): boolean {
  if (v1.testament !== v2.testament) return false;
  const book1 = getBibleBook(v1.bookIndex, v1.testament || 'ot');
  if (v1.bookIndex === v2.bookIndex) {
    if (v1.chapterIndex === v2.chapterIndex) {
      return v2.verseIndex === v1.verseIndex + 1;
    }
    return v1.chapterIndex + 1 === v2.chapterIndex && 
           v1.verseIndex === book1.chapters[v1.chapterIndex] - 1 && 
           v2.verseIndex === 0;
  }
  return v1.bookIndex + 1 === v2.bookIndex && 
         v1.chapterIndex === book1.chapters.length - 1 && 
         v1.verseIndex === book1.chapters[v1.chapterIndex] - 1 && 
         v2.chapterIndex === 0 && 
         v2.verseIndex === 0;
}

function splitIntoContiguousBlocks(verses: VersePointer[]): VersePointer[][] {
  if (verses.length === 0) return [];
  const blocks: VersePointer[][] = [[verses[0]]];
  for (let i = 1; i < verses.length; i++) {
    if (isConsecutive(verses[i - 1], verses[i])) {
      blocks[blocks.length - 1].push(verses[i]);
    } else {
      blocks.push([verses[i]]);
    }
  }
  return blocks;
}
