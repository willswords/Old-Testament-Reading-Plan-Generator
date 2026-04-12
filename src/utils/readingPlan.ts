import { OLD_TESTAMENT, ChapterRef } from '../data/bibleData';
import { COME_FOLLOW_ME_2026_SCHEDULE } from '../data/cfmData';

export interface ReadingDay {
  dayNumber: number;
  date: Date;
  totalVerses: number;
  assignments: PersonAssignment[];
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
}

export function calculateReadingPlan(
  startRef: ChapterRef,
  endRef: ChapterRef,
  numDays: number,
  startDate: Date,
  numPeople: number,
  personCaps: (number | null)[] = [],
  absences: Record<number, number[]> = {}
): ReadingDay[] {
  // 1. Flatten all verses in the range
  const allVerses: VersePointer[] = [];
  
  let currentBook = startRef.bookIndex;
  let currentChapter = startRef.chapterIndex;

  while (true) {
    const book = OLD_TESTAMENT[currentBook];
    const verseCount = book.chapters[currentChapter];
    
    for (let v = 0; v < verseCount; v++) {
      allVerses.push({
        bookIndex: currentBook,
        chapterIndex: currentChapter,
        verseIndex: v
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
    
    if (currentBook >= OLD_TESTAMENT.length) break;
  }

  const totalVerses = allVerses.length;
  const plan: ReadingDay[] = [];
  
  let currentVerseIdx = 0;

  for (let d = 0; d < numDays; d++) {
    const dayDate = new Date(startDate);
    dayDate.setDate(startDate.getDate() + d);
    
    const dayEndIdx = Math.floor(((d + 1) * totalVerses) / numDays);
    const versesThisDayCount = dayEndIdx - currentVerseIdx;
    
    const assignments: PersonAssignment[] = [];
    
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
        const startV = segmentVerses[0];
        const endV = segmentVerses[segmentVerses.length - 1];
        assignments.push({
          personIndex: p,
          startRef: { bookIndex: startV.bookIndex, chapterIndex: startV.chapterIndex },
          startVerse: startV.verseIndex + 1,
          endRef: { bookIndex: endV.bookIndex, chapterIndex: endV.chapterIndex },
          endVerse: endV.verseIndex + 1,
          verseCount: segmentVerses.length,
          description: formatAssignment(startV, endV)
        });
      } else {
        assignments.push({
          personIndex: p,
          startRef: { bookIndex: 0, chapterIndex: 0 },
          startVerse: 0,
          endRef: { bookIndex: 0, chapterIndex: 0 },
          endVerse: 0,
          verseCount: 0,
          description: isAbsent ? "Absent" : "None"
        });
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

  // 2. Assign remaining to uncapped readers
  if (remaining > 0 && uncappedIndices.length > 0) {
    for (let i = 0; i < uncappedIndices.length; i++) {
      const pIdx = uncappedIndices[i];
      const share = Math.floor(remaining / (uncappedIndices.length - i));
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
  startDate: Date = new Date(2025, 11, 29) // Dec 29, 2025
): ReadingDay[] {
  const plan: ReadingDay[] = [];
  let currentDayOffset = 0;

  for (const week of COME_FOLLOW_ME_2026_SCHEDULE) {
    // 1. Flatten all verses for this week
    const weekVerses: VersePointer[] = [];
    for (const range of week.ranges) {
      let currentBook = range.bookIndex;
      let currentChapter = range.startChapter;

      while (true) {
        const book = OLD_TESTAMENT[currentBook];
        const verseCount = book.chapters[currentChapter];
        for (let v = 0; v < verseCount; v++) {
          weekVerses.push({
            bookIndex: currentBook,
            chapterIndex: currentChapter,
            verseIndex: v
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
      
      const assignments: PersonAssignment[] = [];
      
      const dayAbsentees = absences[currentDayOffset + 1] || [];
      
      if (d === 6) {
        // Day 7 is Review
        for (let p = 0; p < numPeople; p++) {
          assignments.push({
            personIndex: p,
            startRef: { bookIndex: 0, chapterIndex: 0 },
            startVerse: 0,
            endRef: { bookIndex: 0, chapterIndex: 0 },
            endVerse: 0,
            verseCount: 0,
            description: "Review"
          });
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
            const startV = segmentVerses[0];
            const endV = segmentVerses[segmentVerses.length - 1];
            assignments.push({
              personIndex: p,
              startRef: { bookIndex: startV.bookIndex, chapterIndex: startV.chapterIndex },
              startVerse: startV.verseIndex + 1,
              endRef: { bookIndex: endV.bookIndex, chapterIndex: endV.chapterIndex },
              endVerse: endV.verseIndex + 1,
              verseCount: segmentVerses.length,
              description: formatAssignment(startV, endV)
            });
          } else {
            assignments.push({
              personIndex: p,
              startRef: { bookIndex: 0, chapterIndex: 0 },
              startVerse: 0,
              endRef: { bookIndex: 0, chapterIndex: 0 },
              endVerse: 0,
              verseCount: 0,
              description: isAbsent ? "Absent" : (week.ranges.length === 0 ? week.title : "None")
            });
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
          weekManualUrl: d === 0 ? `https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-old-testament-2026/${week.id.toString().padStart(2, '0')}?lang=eng` : undefined,
          absenteeIndices: dayAbsentees
        });
        weekVerseIdx = dayEndIdx;
      }
      currentDayOffset++;
    }
  }

  return plan;
}

const BOOK_ABBREVIATIONS: Record<string, { work: string; abbrev: string }> = {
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
};

export function splitAssignmentByChapter(assignment: PersonAssignment): PersonAssignment[] {
  if (assignment.verseCount === 0) return [assignment];
  if (assignment.startRef.bookIndex === assignment.endRef.bookIndex && 
      assignment.startRef.chapterIndex === assignment.endRef.chapterIndex) {
    return [assignment];
  }

  const result: PersonAssignment[] = [];
  let currentBookIdx = assignment.startRef.bookIndex;
  let currentChapterIdx = assignment.startRef.chapterIndex;
  let currentVerse = assignment.startVerse;

  while (true) {
    const book = OLD_TESTAMENT[currentBookIdx];
    const chapterVerseCount = book.chapters[currentChapterIdx];
    
    const isEndChapter = (currentBookIdx === assignment.endRef.bookIndex && currentChapterIdx === assignment.endRef.chapterIndex);
    const endVerse = isEndChapter ? assignment.endVerse : chapterVerseCount;
    
    const startV: VersePointer = { bookIndex: currentBookIdx, chapterIndex: currentChapterIdx, verseIndex: currentVerse - 1 };
    const endV: VersePointer = { bookIndex: currentBookIdx, chapterIndex: currentChapterIdx, verseIndex: endVerse - 1 };
    
    result.push({
      ...assignment,
      startRef: { bookIndex: currentBookIdx, chapterIndex: currentChapterIdx },
      startVerse: currentVerse,
      endRef: { bookIndex: currentBookIdx, chapterIndex: currentChapterIdx },
      endVerse: endVerse,
      verseCount: endVerse - currentVerse + 1,
      description: formatAssignment(startV, endV)
    });

    if (isEndChapter) break;

    currentChapterIdx++;
    if (currentChapterIdx >= book.chapters.length) {
      currentBookIdx++;
      currentChapterIdx = 0;
    }
    currentVerse = 1;
  }

  return result;
}

export function getDayScriptureUrl(day: ReadingDay): string {
  const validAssignments = day.assignments.filter(a => a.description !== "None" && a.description !== "Review" && a.verseCount > 0);
  
  if (validAssignments.length === 0) {
    const firstAs = day.assignments[0];
    if (firstAs && firstAs.verseCount === 0 && firstAs.description !== "None" && firstAs.description !== "Review") {
      const query = encodeURIComponent(firstAs.description);
      return `https://www.churchofjesuschrist.org/search?facet=all&lang=eng&page=1&query=${query}&type=web`;
    }
    return "";
  }

  const first = validAssignments[0];
  const last = validAssignments[validAssignments.length - 1];

  const startBook = OLD_TESTAMENT[first.startRef.bookIndex].name;
  const config = BOOK_ABBREVIATIONS[startBook];
  if (!config) return "";

  const chapter = first.startRef.chapterIndex + 1;
  const baseUrl = `https://www.churchofjesuschrist.org/study/scriptures/${config.work}/${config.abbrev}/${chapter}`;

  // If the whole day is in one chapter
  if (first.startRef.bookIndex === last.endRef.bookIndex && 
      first.startRef.chapterIndex === last.endRef.chapterIndex) {
    return `${baseUrl}?lang=eng&id=p${first.startVerse}-p${last.endVerse}#p${first.startVerse}`;
  }

  return `${baseUrl}?lang=eng`;
}

export function getScriptureUrl(assignment: PersonAssignment): string {
  if (assignment.description === "None" || assignment.description === "Review") return "";
  
  // If there are no verses, it's likely a holiday or special topic (e.g., Easter, Christmas)
  // We link to a search on the Church website for these topics.
  if (assignment.verseCount === 0) {
    const query = encodeURIComponent(assignment.description);
    return `https://www.churchofjesuschrist.org/search?facet=all&lang=eng&page=1&query=${query}&type=web`;
  }
  
  const startBook = OLD_TESTAMENT[assignment.startRef.bookIndex].name;
  const config = BOOK_ABBREVIATIONS[startBook];
  
  if (!config) return "";

  const chapter = assignment.startRef.chapterIndex + 1;
  const baseUrl = `https://www.churchofjesuschrist.org/study/scriptures/${config.work}/${config.abbrev}/${chapter}`;
  
  // If it's a single chapter range, we can add verse deep links
  if (assignment.startRef.bookIndex === assignment.endRef.bookIndex && 
      assignment.startRef.chapterIndex === assignment.endRef.chapterIndex) {
    if (assignment.startVerse === assignment.endVerse) {
      return `${baseUrl}?lang=eng&id=p${assignment.startVerse}#p${assignment.startVerse}`;
    }
    return `${baseUrl}?lang=eng&id=p${assignment.startVerse}-p${assignment.endVerse}#p${assignment.startVerse}`;
  }

  return `${baseUrl}?lang=eng`;
}

export function formatAssignment(start: VersePointer, end: VersePointer): string {
  const startBook = OLD_TESTAMENT[start.bookIndex].name;
  const endBook = OLD_TESTAMENT[end.bookIndex].name;
  
  if (start.bookIndex === end.bookIndex) {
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
