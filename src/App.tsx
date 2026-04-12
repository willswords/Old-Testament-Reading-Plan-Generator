import React, { useState, useEffect, useRef } from 'react';
import { OLD_TESTAMENT } from './data/bibleData';
import { COME_FOLLOW_ME_2026_SCHEDULE } from './data/cfmData';
import { calculateReadingPlan, calculateComeFollowMeReadingPlan, ReadingDay, getScriptureUrl, getDayScriptureUrl, splitAssignmentByChapter } from './utils/readingPlan';
import { 
  Calendar, 
  Users, 
  BookOpen, 
  Share2,
  Printer, 
  LayoutGrid,
  ClipboardList,
  Save,
  ChevronLeft,
  ChevronRight,
  BarChart as BarChartIcon,
  Sun,
  Moon,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  MessageSquare,
  X,
  Plus,
  Minus,
  Download,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { utils, writeFile } from 'xlsx';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function App() {
  // Configuration State
  const [planType, setPlanType] = useState<'custom' | 'comeFollowMe2026'>('comeFollowMe2026');
  const [selectedWeekId, setSelectedWeekId] = useState<number>(() => {
    const startDate = new Date(2025, 11, 29); // Dec 29, 2025
    const today = new Date();
    const diffTime = today.getTime() - startDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const weekIndex = Math.floor(diffDays / 7);
    return Math.max(1, Math.min(COME_FOLLOW_ME_2026_SCHEDULE.length, weekIndex + 1));
  });
  const [startBookIdx, setStartBookIdx] = useState(0);
  const [startChapterIdx, setStartChapterIdx] = useState(0);
  const [endBookIdx, setEndBookIdx] = useState(0);
  const [endChapterIdx, setEndChapterIdx] = useState(0);

  const [durationMode, setDurationMode] = useState<'days' | 'dates'>('days');
  const [numDays, setNumDays] = useState(30);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });

  const [numPeople, setNumPeople] = useState(1);
  const [personNames, setPersonNames] = useState<string[]>(['Person 1']);
  const [personCaps, setPersonCaps] = useState<(number | null)[]>([null]);
  const [showNames, setShowNames] = useState(true);
  const [splitMultiChapter, setSplitMultiChapter] = useState(true);

  const [plan, setPlan] = useState<ReadingDay[] | null>(null);
  const [absences, setAbsences] = useState<Record<number, number[]>>({});
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('bible-reading-plan-theme');
    return (saved as 'light' | 'dark') || 'light';
  });
  const [today, setToday] = useState(new Date());

  // Update today's date periodically to ensure highlighting moves automatically
  useEffect(() => {
    const timer = setInterval(() => {
      setToday(new Date());
    }, 60000); // Check every minute
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Apply theme class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('bible-reading-plan-theme', theme);
  }, [theme]);

  // Load Settings
  useEffect(() => {
    const saved = localStorage.getItem('bible-reading-plan-settings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        if (settings.planType) setPlanType(settings.planType);
        if (settings.selectedWeekId !== undefined) setSelectedWeekId(settings.selectedWeekId);
        if (settings.startBookIdx !== undefined) setStartBookIdx(settings.startBookIdx);
        if (settings.startChapterIdx !== undefined) setStartChapterIdx(settings.startChapterIdx);
        if (settings.endBookIdx !== undefined) setEndBookIdx(settings.endBookIdx);
        if (settings.endChapterIdx !== undefined) setEndChapterIdx(settings.endChapterIdx);
        if (settings.durationMode) setDurationMode(settings.durationMode);
        if (settings.numDays !== undefined) setNumDays(settings.numDays);
        if (settings.startDate) setStartDate(settings.startDate);
        if (settings.endDate) setEndDate(settings.endDate);
        if (settings.numPeople !== undefined) setNumPeople(settings.numPeople);
        if (settings.personNames) setPersonNames(settings.personNames);
        if (settings.personCaps) setPersonCaps(settings.personCaps);
        if (settings.showNames !== undefined) setShowNames(settings.showNames);
        if (settings.splitMultiChapter !== undefined) setSplitMultiChapter(settings.splitMultiChapter);
        if (settings.absences) setAbsences(settings.absences);
      } catch (e) {
        console.error('Failed to load settings', e);
      }
    }
  }, []);

  const handleSaveSettings = (silent: boolean | React.MouseEvent = false) => {
    const isSilent = silent === true;
    const settings = {
      planType,
      selectedWeekId,
      startBookIdx,
      startChapterIdx,
      endBookIdx,
      endChapterIdx,
      durationMode,
      numDays,
      startDate,
      endDate,
      numPeople,
      personNames,
      personCaps,
      showNames,
      splitMultiChapter,
      absences
    };
    localStorage.setItem('bible-reading-plan-settings', JSON.stringify(settings));
    if (!isSilent) {
      setSaveStatus('Settings Saved!');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  // Auto-save logic
  const saveRef = useRef(handleSaveSettings);
  useEffect(() => {
    saveRef.current = handleSaveSettings;
  });

  useEffect(() => {
    const interval = setInterval(() => {
      saveRef.current(true);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handlePrevWeek = () => {
    if (selectedWeekId > 1) {
      setSelectedWeekId(selectedWeekId - 1);
    } else if (selectedWeekId === -1) {
      setSelectedWeekId(1);
    }
  };

  const handleNextWeek = () => {
    if (selectedWeekId === -1) {
      setSelectedWeekId(1);
    } else if (selectedWeekId < COME_FOLLOW_ME_2026_SCHEDULE.length) {
      setSelectedWeekId(selectedWeekId + 1);
    }
  };

  const handleThisWeek = () => {
    const startDate = new Date(2025, 11, 29); // Dec 29, 2025
    const today = new Date();
    const diffTime = today.getTime() - startDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const weekIndex = Math.floor(diffDays / 7);
    const currentWeekId = Math.max(1, Math.min(COME_FOLLOW_ME_2026_SCHEDULE.length, weekIndex + 1));
    setSelectedWeekId(currentWeekId);
  };

  // Derived Values
  const startBook = OLD_TESTAMENT[startBookIdx];
  const endBook = OLD_TESTAMENT[endBookIdx];

  const getDistributionData = () => {
    if (!plan) return [];
    
    const dist: { [key: string]: number } = {};
    
    const filteredPlan = plan.filter((_, idx) => {
      if (planType !== 'comeFollowMe2026' || selectedWeekId === -1) return true;
      const weekIdx = Math.floor(idx / 7);
      return weekIdx === (selectedWeekId - 1);
    });

    filteredPlan.forEach(day => {
      day.assignments.forEach(as => {
        if (as.verseCount <= 0) return;

        let currentBookIdx = as.startRef.bookIndex;
        let currentChapterIdx = as.startRef.chapterIndex;
        let currentVerse = as.startVerse;
        let remainingVerses = as.verseCount;

        while (remainingVerses > 0) {
          const book = OLD_TESTAMENT[currentBookIdx];
          const chapterVerseCount = book.chapters[currentChapterIdx];
          const versesInThisChapter = Math.min(remainingVerses, chapterVerseCount - (currentVerse - 1));
          
          const key = `${book.name} ${currentChapterIdx + 1}`;
          dist[key] = (dist[key] || 0) + versesInThisChapter;
          
          remainingVerses -= versesInThisChapter;
          if (remainingVerses > 0) {
            currentChapterIdx++;
            if (currentChapterIdx >= book.chapters.length) {
              currentBookIdx++;
              currentChapterIdx = 0;
            }
            currentVerse = 1;
          }
        }
      });
    });

    return Object.entries(dist)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => {
        const parseKey = (key: string) => {
          const lastSpace = key.lastIndexOf(' ');
          const bookName = key.substring(0, lastSpace);
          const chapterNum = parseInt(key.substring(lastSpace + 1));
          const bookIdx = OLD_TESTAMENT.findIndex(b => b.name === bookName);
          return { bookIdx, chapterNum };
        };
        const infoA = parseKey(a.name);
        const infoB = parseKey(b.name);
        if (infoA.bookIdx !== infoB.bookIdx) return infoA.bookIdx - infoB.bookIdx;
        return infoA.chapterNum - infoB.chapterNum;
      });
  };

  const distributionData = getDistributionData();

  const handleNumPeopleChange = (val: number) => {
    const n = Math.max(1, Math.min(10, val));
    setNumPeople(n);
    const newNames = [...personNames];
    const newCaps = [...personCaps];
    if (n > newNames.length) {
      for (let i = newNames.length; i < n; i++) {
        newNames.push(`Person ${i + 1}`);
        newCaps.push(null);
      }
      setPersonNames(newNames);
      setPersonCaps(newCaps);
    }
  };

  const handleGenerate = () => {
    if (planType === 'comeFollowMe2026') {
      const generatedPlan = calculateComeFollowMeReadingPlan(numPeople, personCaps, absences);
      setPlan(generatedPlan);
      return;
    }

    let days = numDays;
    if (durationMode === 'dates') {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    const generatedPlan = calculateReadingPlan(
      { bookIndex: startBookIdx, chapterIndex: startChapterIdx },
      { bookIndex: endBookIdx, chapterIndex: endChapterIdx },
      days,
      new Date(startDate),
      numPeople,
      personCaps,
      absences
    );
    setPlan(generatedPlan);
  };

  const toggleAbsence = (dayNumber: number, personIndex: number) => {
    setAbsences(prev => {
      const current = prev[dayNumber] || [];
      const next = current.includes(personIndex)
        ? current.filter(i => i !== personIndex)
        : [...current, personIndex];
      
      const updated = { ...prev, [dayNumber]: next };
      if (next.length === 0) {
        delete updated[dayNumber];
      }
      return updated;
    });
  };

  // Auto-regenerate plan when absences change if a plan already exists
  useEffect(() => {
    if (plan) {
      handleGenerate();
    }
  }, [absences]);

  const handleExportExcel = () => {
    if (!plan) return;

    const filteredPlan = plan.filter((_, idx) => {
      if (planType !== 'comeFollowMe2026' || selectedWeekId === -1) return true;
      const weekIdx = Math.floor(idx / 7);
      return weekIdx === (selectedWeekId - 1);
    });

    const header = ['Day', 'Date', 'Total Verses', ...personNames.slice(0, numPeople).map((name, i) => showNames ? name : `Reader ${i + 1}`)];
    const data: any[][] = [header];

    filteredPlan.forEach(day => {
      if (day.weekTitle) {
        data.push([day.weekTitle]);
      }
      
      const assignments = day.assignments.map(a => {
        if (splitMultiChapter) {
          return splitAssignmentByChapter(a).map(sa => sa.description).join('\n');
        }
        return a.description;
      });

      data.push([
        day.dayNumber,
        day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }),
        day.totalVerses,
        ...assignments
      ]);
    });

    const worksheet = utils.aoa_to_sheet(data);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, 'Reading Plan');
    writeFile(workbook, `Reading_Plan_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleExportCSV = () => {
    if (!plan) return;

    const filteredPlan = plan.filter((_, idx) => {
      if (planType !== 'comeFollowMe2026' || selectedWeekId === -1) return true;
      const weekIdx = Math.floor(idx / 7);
      return weekIdx === (selectedWeekId - 1);
    });

    const header = ['Day', 'Date', 'Total Verses', ...personNames.slice(0, numPeople).map((name, i) => showNames ? name : `Reader ${i + 1}`)];
    const data: any[][] = [header];

    filteredPlan.forEach(day => {
      // For CSV, we might want to skip week titles or handle them differently, 
      // but keeping them as rows is fine for a simple CSV.
      if (day.weekTitle) {
        data.push([day.weekTitle]);
      }

      const assignments = day.assignments.map(a => {
        if (splitMultiChapter) {
          return splitAssignmentByChapter(a).map(sa => sa.description).join('\n');
        }
        return a.description;
      });

      data.push([
        day.dayNumber,
        day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }),
        day.totalVerses,
        ...assignments
      ]);
    });

    const worksheet = utils.aoa_to_sheet(data);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, 'Reading Plan');
    writeFile(workbook, `Reading_Plan_${new Date().toISOString().split('T')[0]}.csv`, { bookType: 'csv' });
  };

  const handleExportHTML = () => {
    const html = generateHTML();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Reading_Plan_${new Date().toISOString().split('T')[0]}.html`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareHTML = async () => {
    if (!plan) return;
    const html = generateHTML();
    const fileName = `Reading_Plan_${new Date().toISOString().split('T')[0]}.html`;
    const file = new File([html], fileName, { type: 'text/html' });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Old Testament Reading Plan',
          text: 'Check out our interactive reading plan!'
        });
      } catch (error) {
        if ((error as any).name !== 'AbortError') {
          console.error('Error sharing:', error);
          alert('Sharing failed. You can still download the HTML file and send it manually.');
        }
      }
    } else {
      alert('Your browser does not support direct file sharing. Please download the HTML file and send it manually.');
    }
  };

  const handleShareToday = async (day: ReadingDay) => {
    const html = generateTodayHTML(day);
    const fileName = `Reading_Today_${day.date.toISOString().split('T')[0]}.html`;
    const file = new File([html], fileName, { type: 'text/html' });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `Reading for Today: ${day.date.toLocaleDateString()}`,
          text: 'Here is our reading for today!'
        });
      } catch (error) {
        if ((error as any).name !== 'AbortError') {
          console.error('Error sharing:', error);
          alert('Sharing failed. You can still download the HTML file and send it manually.');
        }
      }
    } else {
      // Fallback: download
      const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.click();
    }
  };

  const generateTodayHTML = (day: ReadingDay) => {
    const title = `Reading for Today: ${day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        :root { --ink: #141414; --paper: #ffffff; --bg: #f4f4f4; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.5; color: var(--ink); background: var(--bg); padding: 1rem; margin: 0; display: flex; justify-content: center; align-items: flex-start; min-height: 100vh; }
        
        .card { width: 100%; max-width: 500px; background: var(--paper); border: 2px solid var(--ink); box-shadow: 8px 8px 0px 0px var(--ink); overflow: hidden; margin-top: 2rem; }
        
        header { background: var(--ink); color: var(--paper); padding: 1.5rem; }
        h1 { margin: 0; font-style: italic; font-family: serif; font-size: 1.5rem; line-height: 1.2; }
        .meta { font-family: monospace; font-size: 0.65rem; text-transform: uppercase; margin-top: 0.5rem; opacity: 0.7; letter-spacing: 0.1em; }
        
        .content { padding: 1.5rem; }
        
        .row { display: flex; border-bottom: 1px solid rgba(20, 20, 20, 0.1); padding: 1rem 0; }
        .row:last-child { border-bottom: none; }
        
        .label { width: 100px; shrink: 0; font-size: 0.65rem; text-transform: uppercase; font-family: monospace; opacity: 0.5; font-weight: bold; }
        .value { flex-grow: 1; font-size: 0.9rem; }
        
        .assignment-desc { font-weight: 600; text-decoration: none; color: var(--ink); display: block; margin-bottom: 0.25rem; }
        .assignment-desc:hover { text-decoration: underline; }
        .assignment-meta { font-size: 0.65rem; font-family: monospace; opacity: 0.5; text-transform: uppercase; }
        
        footer { padding: 1.5rem; text-align: center; font-size: 0.6rem; font-family: monospace; opacity: 0.4; text-transform: uppercase; letter-spacing: 0.1em; border-top: 1px solid rgba(20, 20, 20, 0.05); }
    </style>
</head>
<body>
    <div class="card">
        <header>
            <h1>Today's Reading</h1>
            <div class="meta">${day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
        </header>
        <div class="content">
            <p style="font-size: 0.75rem; font-style: italic; opacity: 0.7; margin-bottom: 1.5rem; text-align: center;">
                Tap the verses next to your name to open them. They will open with a line in the left margin marking them.
            </p>
            <div class="row">
                <div class="label">Day</div>
                <div class="value">${day.dayNumber}</div>
            </div>
            <div class="row">
                <div class="label">Total</div>
                <div class="value">${day.totalVerses} Verses</div>
            </div>
            ${day.assignments.map((assignment, i) => {
                const name = showNames ? personNames[i] : `Reader ${i + 1}`;
                const isAbsent = day.absenteeIndices?.includes(i);
                const displayAssignments = splitMultiChapter ? splitAssignmentByChapter(assignment) : [assignment];
                return `
                <div class="row" ${isAbsent ? 'style="background: rgba(20,20,20,0.05); opacity: 0.6;"' : ''}>
                    <div class="label">${name}</div>
                    <div class="value">
                        ${isAbsent ? '<span class="assignment-desc" style="opacity: 0.5; font-style: italic;">Absent</span>' : displayAssignments.map(as => `
                            <div style="margin-bottom: 0.75rem;">
                                ${getScriptureUrl(as) ? `<a href="${getScriptureUrl(as)}" target="lds-scriptures" class="assignment-desc">${as.description}</a>` : `<span class="assignment-desc">${as.description}</span>`}
                                ${as.verseCount > 0 ? `<span class="assignment-meta">${as.verseCount} verses</span>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
                `;
            }).join('')}
        </div>
        <footer>
            Generated by Old Testament Reading Plan Generator
        </footer>
    </div>
</body>
</html>
    `;
  };

  const generateHTML = () => {
    if (!plan) return '';

    const filteredPlan = plan.filter((_, idx) => {
      if (planType !== 'comeFollowMe2026' || selectedWeekId === -1) return true;
      const weekIdx = Math.floor(idx / 7);
      return weekIdx === (selectedWeekId - 1);
    });

    const title = planType === 'comeFollowMe2026' 
      ? `Reading Plan: ${COME_FOLLOW_ME_2026_SCHEDULE.find(w => w.id === selectedWeekId)?.title || 'Full Year'}`
      : 'Custom Reading Plan';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        :root { --ink: #141414; --paper: #ffffff; --bg: #f4f4f4; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.5; color: var(--ink); background: var(--bg); padding: 1rem; margin: 0; }
        @media (min-width: 640px) { body { padding: 2rem; } }
        
        .container { max-width: 1200px; margin: 0 auto; background: var(--paper); border: 2px solid var(--ink); box-shadow: 4px 4px 0px 0px var(--ink); }
        @media (min-width: 640px) { .container { box-shadow: 8px 8px 0px 0px var(--ink); } }
        
        header { background: var(--ink); color: var(--paper); padding: 1.5rem; }
        @media (min-width: 640px) { header { padding: 2rem; } }
        
        h1 { margin: 0; font-style: italic; font-family: serif; font-size: 1.5rem; line-height: 1.2; }
        @media (min-width: 640px) { h1 { font-size: 2.5rem; } }
        
        .table-wrapper { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
        
        table { width: 100%; border-collapse: collapse; min-width: 600px; }
        th, td { border: 1px solid var(--ink); padding: 0.75rem; text-align: left; vertical-align: top; }
        @media (min-width: 640px) { th, td { padding: 1rem; } }
        
        th { background: rgba(20, 20, 20, 0.05); font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.1em; }
        .week-header { background: var(--ink); color: var(--paper); font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.15em; }
        .week-header a { color: var(--paper); text-decoration: none; }
        .week-header a:hover { text-decoration: underline; }
        
        .day-num { font-family: monospace; font-size: 0.75rem; }
        .date { font-family: monospace; font-size: 0.75rem; white-space: nowrap; }
        .verses-total { font-family: monospace; font-size: 0.75rem; text-align: center; }
        
        .assignment { margin-bottom: 0.75rem; }
        .assignment:last-child { margin-bottom: 0; }
        .assignment-desc { font-size: 0.75rem; font-weight: 600; text-decoration: none; color: var(--ink); display: block; }
        .assignment-desc:hover { text-decoration: underline; }
        .assignment-meta { font-size: 0.55rem; font-family: monospace; opacity: 0.5; text-transform: uppercase; }
        
        footer { padding: 2rem; text-align: center; font-size: 0.65rem; font-family: monospace; opacity: 0.5; text-transform: uppercase; letter-spacing: 0.1em; }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>${title}</h1>
            <p style="font-family: monospace; font-size: 0.65rem; text-transform: uppercase; margin-top: 1rem; opacity: 0.7; letter-spacing: 0.1em;">Generated on ${new Date().toLocaleDateString()}</p>
        </header>
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>Day</th>
                        <th>Date</th>
                        <th>Total</th>
                        ${personNames.slice(0, numPeople).map((name, i) => `<th>${showNames ? name : `Reader ${i + 1}`}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${filteredPlan.map(day => {
                      let dayHtml = '';
                      if (day.weekTitle) {
                        dayHtml += `
                            <tr class="week-header">
                                <td colspan="${3 + numPeople}">
                                    ${day.weekManualUrl ? `<a href="${day.weekManualUrl}" target="lds-scriptures">${day.weekTitle}</a>` : day.weekTitle}
                                </td>
                            </tr>
                        `;
                      }

                      dayHtml += `
                            <tr>
                                <td class="day-num">${day.dayNumber}</td>
                                <td class="date">
                                    <div style="font-weight: 600;">${day.date.toLocaleDateString('en-US', { weekday: 'long' })}</div>
                                    <div style="opacity: 0.6;">${day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                </td>
                                <td class="verses-total">
                                    ${getDayScriptureUrl(day) ? `<a href="${getDayScriptureUrl(day)}" target="lds-scriptures" style="color: inherit;">${day.totalVerses}</a>` : day.totalVerses}
                                </td>
                      `;

                      day.assignments.forEach((assignment, pIdx) => {
                        const isAbsent = day.absenteeIndices?.includes(pIdx);
                        const displayAssignments = splitMultiChapter ? splitAssignmentByChapter(assignment) : [assignment];
                        dayHtml += `<td ${isAbsent ? 'style="background: rgba(20,20,20,0.05);"' : ''}>`;
                        if (isAbsent) {
                          dayHtml += `<span class="assignment-desc" style="opacity: 0.3; font-style: italic;">Absent</span>`;
                        } else {
                          displayAssignments.forEach(as => {
                            dayHtml += `
                              <div class="assignment">
                                  ${getScriptureUrl(as) ? `<a href="${getScriptureUrl(as)}" target="lds-scriptures" class="assignment-desc">${as.description}</a>` : `<span class="assignment-desc">${as.description}</span>`}
                                  ${as.verseCount > 0 ? `<span class="assignment-meta">${as.verseCount} verses</span>` : ''}
                              </div>
                            `;
                          });
                        }
                        dayHtml += `</td>`;
                      });

                      dayHtml += `</tr>`;
                      return dayHtml;
                    }).join('')}
                </tbody>
                <tfoot>
                    <tr class="week-header">
                        <th>Day</th>
                        <th>Date</th>
                        <th>Total</th>
                        ${personNames.slice(0, numPeople).map((name, i) => `<th>${showNames ? name : `Reader ${i + 1}`}</th>`).join('')}
                    </tr>
                </tfoot>
            </table>
        </div>
        <footer>
            Scripture Data Based on Standard Old Testament Canon
        </footer>
    </div>
</body>
</html>
    `;
  };

  const handlePrint = () => {
    console.log('Attempting to print...');
    // Ensure the window is focused before printing
    window.focus();
    try {
      window.print();
    } catch (e) {
      console.error('Print failed:', e);
      alert('Printing might be blocked in this preview. Please try opening the app in a new tab using the button in the top right of the editor.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-sans selection:bg-[var(--ink)] selection:text-[var(--bg)] transition-colors duration-300">
      {/* User Guide Modal */}
      <AnimatePresence>
        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm no-print">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[var(--paper)] border-2 border-[var(--border)] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-[12px_12px_0px_0px_var(--border)] transition-colors duration-300"
            >
              <div className="sticky top-0 bg-[var(--paper)] border-b border-[var(--border)] p-6 flex justify-between items-center z-10 transition-colors duration-300">
                <div className="flex items-center gap-3">
                  <HelpCircle className="text-[var(--ink)]" size={24} />
                  <h2 className="text-2xl font-serif italic tracking-tight">User Guide</h2>
                </div>
                <button 
                  onClick={() => setShowGuide(false)}
                  className="p-2 border border-[var(--border)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <section>
                  <h3 className="text-[10px] uppercase font-mono font-bold tracking-[0.2em] mb-4 text-[var(--ink)]/50 border-b border-[var(--border)] pb-1">
                    01. Plan Type
                  </h3>
                  <p className="text-sm leading-relaxed mb-4">
                    Choose how you want to structure your reading.
                  </p>
                  <ul className="space-y-3">
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Custom Range:</strong> Define exactly which books and chapters you want to read.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Come Follow Me 2026:</strong> Use the official schedule for the year. You can generate the full year or filter by a specific week.
                      </div>
                    </li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-[10px] uppercase font-mono font-bold tracking-[0.2em] mb-4 text-[var(--ink)]/50 border-b border-[var(--border)] pb-1">
                    02. Range & Duration
                  </h3>
                  <p className="text-sm leading-relaxed mb-4">
                    For custom plans, specify your starting point and how long you want to study.
                  </p>
                  <ul className="space-y-3">
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Range:</strong> Select the start and end books and chapters.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Fixed Days:</strong> Enter the number of days (e.g., 30, 90, 365) to complete the reading.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">End Date:</strong> Pick a specific date you want to finish by.
                      </div>
                    </li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-[10px] uppercase font-mono font-bold tracking-[0.2em] mb-4 text-[var(--ink)]/50 border-b border-[var(--border)] pb-1">
                    03. Readers & Display
                  </h3>
                  <p className="text-sm leading-relaxed mb-4">
                    Customize how the plan is divided and displayed.
                  </p>
                  <ul className="space-y-3">
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Number of People:</strong> Use the <strong className="uppercase font-mono">+</strong> and <strong className="uppercase font-mono">-</strong> buttons to adjust the group size. The plan will divide the daily verses as evenly as possible among all readers.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Custom Names:</strong> Enable this to enter specific names for each reader, which will appear in the generated plan and exports.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Split Multi-Chapter:</strong> When enabled, readings that span multiple chapters are broken into separate lines with individual links for easier navigation.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Handling Absences:</strong> Hover over any reader's assignment in the table and click the <strong className="uppercase font-mono">Absent</strong> button. The verses for that day will be automatically redistributed among the remaining readers.
                      </div>
                    </li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-[10px] uppercase font-mono font-bold tracking-[0.2em] mb-4 text-[var(--ink)]/50 border-b border-[var(--border)] pb-1">
                    04. Generate & Export
                  </h3>
                  <p className="text-sm leading-relaxed mb-4">
                    Once configured, click <strong className="font-serif italic">Generate Plan</strong>.
                  </p>
                  <ul className="space-y-3">
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Share Today:</strong> Look for the share icon next to the "TODAY" badge in the table. This generates a simplified, mobile-friendly view of just today's assignments to send to your group.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Export Menu:</strong> Click the <strong className="uppercase font-mono">Export</strong> button to choose between HTML, XLSX (Excel), or CSV formats. HTML is recommended for the best interactive experience.
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <div className="w-1.5 h-1.5 bg-[var(--ink)] rounded-full mt-1.5 shrink-0" />
                      <div className="text-xs">
                        <strong className="uppercase font-mono">Print:</strong> Get a clean, paper-ready version of your reading schedule.
                      </div>
                    </li>
                  </ul>
                </section>
              </div>

              <div className="p-8 bg-[var(--ink)] text-[var(--bg)] flex justify-center">
                <button 
                  onClick={() => setShowGuide(false)}
                  className="px-8 py-3 border border-[var(--bg)] uppercase font-mono text-xs tracking-widest hover:bg-[var(--bg)] hover:text-[var(--ink)] transition-all"
                >
                  Got it, let's read
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print Only Title */}
      <div className="hidden print:block p-8 border-b-2 border-black mb-8">
        <h1 className="text-3xl font-serif italic">Old Testament Reading Plan</h1>
        <p className="text-xs font-mono uppercase tracking-widest mt-2">Generated on {new Date().toLocaleDateString()}</p>
      </div>

      {/* Header */}
      <header className="no-print border-b border-[var(--border)] p-6 flex justify-between items-center bg-[var(--paper)]/50 backdrop-blur-sm sticky top-0 z-10 transition-colors duration-300">
        <div>
          <h1 className="text-2xl font-serif italic tracking-tight">Old Testament Reading Plan Generator</h1>
          <p className="text-[11px] uppercase tracking-widest opacity-50 font-mono mt-1">Plan out who reads / v2.0</p>
        </div>
        <div className="flex gap-4 items-center">
          <AnimatePresence>
            {saveStatus && (
              <motion.span 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-[10px] font-mono uppercase text-green-600 font-bold"
              >
                {saveStatus}
              </motion.span>
            )}
          </AnimatePresence>
          
          <button 
            onClick={() => setShowFeedback(true)}
            className="p-2 border border-[var(--border)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors"
            title="Send Feedback"
          >
            <MessageSquare size={18} />
          </button>

          <button 
            onClick={() => setShowGuide(true)}
            className="p-2 border border-[var(--border)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors"
            title="User Guide"
          >
            <HelpCircle size={18} />
          </button>

          <button 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-2 border border-[var(--border)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <button 
            onClick={handleSaveSettings}
            className="p-2 border border-[var(--border)] hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors"
            title="Save Settings"
          >
            <Save size={18} />
          </button>
          <button 
            onClick={handleShareHTML}
            className="flex items-center gap-2 px-3 py-2 bg-[#444444] text-white hover:bg-[#555555] transition-colors text-xs font-mono uppercase border border-[#444444]"
            title="Share Plan"
            disabled={!plan}
          >
            <Share2 size={16} />
            <span>Share</span>
          </button>

          <div className="relative" ref={exportMenuRef}>
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 px-3 py-2 bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 transition-colors text-xs font-mono uppercase border border-[var(--border)]"
              title="Export Options"
              disabled={!plan}
            >
              <Download size={16} />
              <span>Export</span>
              <ChevronDown size={14} className={`transition-transform duration-200 ${showExportMenu ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showExportMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-48 bg-[var(--paper)] border-2 border-[var(--border)] shadow-[8px_8px_0px_0px_var(--border)] z-[110] overflow-hidden"
                >
                  <button 
                    onClick={() => { handleExportHTML(); setShowExportMenu(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors border-b border-[var(--border)] group"
                  >
                    <BookOpen size={16} className="opacity-50 group-hover:opacity-100" />
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-mono font-bold">HTML Export</span>
                      <span className="text-[8px] uppercase font-mono opacity-50">Interactive & Shared</span>
                    </div>
                  </button>
                  <button 
                    onClick={() => { handleExportExcel(); setShowExportMenu(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#217346] hover:text-white transition-colors border-b border-[var(--border)] group"
                  >
                    <FileSpreadsheet size={16} className="opacity-50 group-hover:opacity-100" />
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-mono font-bold">Excel (XLSX)</span>
                      <span className="text-[8px] uppercase font-mono opacity-50">Data & Analysis</span>
                    </div>
                  </button>
                  <button 
                    onClick={() => { handleExportCSV(); setShowExportMenu(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#666666] hover:text-white transition-colors group"
                  >
                    <FileText size={16} className="opacity-50 group-hover:opacity-100" />
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-mono font-bold">CSV Format</span>
                      <span className="text-[8px] uppercase font-mono opacity-50">Plain Text Data</span>
                    </div>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 transition-colors text-xs font-mono uppercase border border-[var(--border)]"
            title="Print Plan"
          >
            <Printer size={16} />
            <span>Print</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-8">
        {/* Sidebar Configuration */}
        <aside className="no-print space-y-8">
          <section className="bg-[var(--paper)] p-6 border border-[var(--border)] shadow-[4px_4px_0px_0px_var(--border)] transition-colors duration-300">
            <div className="flex items-center gap-2 mb-6 border-b border-[var(--border)] pb-2">
              <ClipboardList size={16} />
              <h2 className="font-serif italic text-sm uppercase tracking-wider">Plan Type</h2>
            </div>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => setPlanType('custom')}
                className={`w-full p-3 text-[10px] uppercase font-mono border border-[var(--border)] transition-colors text-left flex justify-between items-center ${planType === 'custom' ? 'bg-[var(--ink)] text-[var(--bg)]' : 'hover:bg-[var(--ink)]/5'}`}
              >
                <span>Custom Range</span>
                {planType === 'custom' && <div className="w-1.5 h-1.5 bg-[var(--bg)] rounded-full" />}
              </button>
              <button 
                onClick={() => setPlanType('comeFollowMe2026')}
                className={`w-full p-3 text-[10px] uppercase font-mono border border-[var(--border)] transition-colors text-left flex justify-between items-center ${planType === 'comeFollowMe2026' ? 'bg-[var(--ink)] text-[var(--bg)]' : 'hover:bg-[var(--ink)]/5'}`}
              >
                <span>Come Follow Me 2026 Schedule</span>
                {planType === 'comeFollowMe2026' && <div className="w-1.5 h-1.5 bg-[var(--bg)] rounded-full" />}
              </button>
            </div>
            
            {planType === 'comeFollowMe2026' && (
              <div className="mt-4 pt-4 border-t border-[var(--border)]/10">
                <label className="text-[10px] uppercase font-mono opacity-50 block mb-1">Filter by Week</label>
                <select 
                  value={selectedWeekId}
                  onChange={(e) => setSelectedWeekId(Number(e.target.value))}
                  className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none mb-2"
                >
                  <option value="-1" className="bg-[var(--paper)] text-[var(--ink)]">All Weeks (Full Year)</option>
                  {COME_FOLLOW_ME_2026_SCHEDULE.map((week) => (
                    <option key={week.id} value={week.id} className="bg-[var(--paper)] text-[var(--ink)]">
                      Week {week.id}: {week.dateRange}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-3 gap-1">
                  <button 
                    onClick={handlePrevWeek}
                    disabled={selectedWeekId === 1}
                    className="flex items-center justify-center gap-1 p-2 border border-[var(--border)] text-[9px] uppercase font-mono hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-inherit"
                    title="Previous Week"
                  >
                    <ChevronLeft size={10} />
                    PREV WEEK
                  </button>
                  <button 
                    onClick={handleThisWeek}
                    className="flex items-center justify-center gap-1 p-2 border border-[var(--border)] text-[9px] uppercase font-mono hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors"
                    title="Go to Current Week"
                  >
                    <Calendar size={10} />
                    THIS WEEK
                  </button>
                  <button 
                    onClick={handleNextWeek}
                    disabled={selectedWeekId === COME_FOLLOW_ME_2026_SCHEDULE.length}
                    className="flex items-center justify-center gap-1 p-2 border border-[var(--border)] text-[9px] uppercase font-mono hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-inherit"
                    title="Next Week"
                  >
                    NEXT WEEK
                    <ChevronRight size={10} />
                  </button>
                </div>
              </div>
            )}
          </section>

          {planType === 'custom' && (
            <>
              <section className="bg-[var(--paper)] p-6 border border-[var(--border)] shadow-[4px_4px_0px_0px_var(--border)] transition-colors duration-300">
                <div className="flex items-center gap-2 mb-6 border-b border-[var(--border)] pb-2">
                  <BookOpen size={16} />
                  <h2 className="font-serif italic text-sm uppercase tracking-wider">Scripture Range</h2>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-50 block mb-1">Start Chapter</label>
                    <div className="grid grid-cols-2 gap-2">
                      <select 
                        value={startBookIdx} 
                        onChange={(e) => {
                          setStartBookIdx(Number(e.target.value));
                          setStartChapterIdx(0);
                        }}
                        className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none"
                      >
                        {OLD_TESTAMENT.map((book, i) => (
                          <option key={book.name} value={i} className="bg-[var(--paper)] text-[var(--ink)]">{book.name}</option>
                        ))}
                      </select>
                      <select 
                        value={startChapterIdx} 
                        onChange={(e) => setStartChapterIdx(Number(e.target.value))}
                        className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none"
                      >
                        {startBook.chapters.map((_, i) => (
                          <option key={i} value={i} className="bg-[var(--paper)] text-[var(--ink)]">Chapter {i + 1}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono opacity-50 block mb-1">End Chapter</label>
                    <div className="grid grid-cols-2 gap-2">
                      <select 
                        value={endBookIdx} 
                        onChange={(e) => {
                          setEndBookIdx(Number(e.target.value));
                          setEndChapterIdx(0);
                        }}
                        className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none"
                      >
                        {OLD_TESTAMENT.map((book, i) => (
                          <option key={book.name} value={i} className="bg-[var(--paper)] text-[var(--ink)]">{book.name}</option>
                        ))}
                      </select>
                      <select 
                        value={endChapterIdx} 
                        onChange={(e) => setEndChapterIdx(Number(e.target.value))}
                        className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none"
                      >
                        {endBook.chapters.map((_, i) => (
                          <option key={i} value={i} className="bg-[var(--paper)] text-[var(--ink)]">Chapter {i + 1}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-[var(--paper)] p-6 border border-[var(--border)] shadow-[4px_4px_0px_0px_var(--border)] transition-colors duration-300">
                <div className="flex items-center gap-2 mb-6 border-b border-[var(--border)] pb-2">
                  <Calendar size={16} />
                  <h2 className="font-serif italic text-sm uppercase tracking-wider">Duration</h2>
                </div>

                <div className="flex gap-2 mb-4">
                  <button 
                    onClick={() => setDurationMode('days')}
                    className={`flex-1 p-2 text-[10px] uppercase font-mono border border-[var(--border)] transition-colors ${durationMode === 'days' ? 'bg-[var(--ink)] text-[var(--bg)]' : 'hover:bg-[var(--ink)]/5'}`}
                  >
                    Fixed Days
                  </button>
                  <button 
                    onClick={() => setDurationMode('dates')}
                    className={`flex-1 p-2 text-[10px] uppercase font-mono border border-[var(--border)] transition-colors ${durationMode === 'dates' ? 'bg-[var(--ink)] text-[var(--bg)]' : 'hover:bg-[var(--ink)]/5'}`}
                  >
                    Date Range
                  </button>
                </div>

                <div className="space-y-4">
                  {durationMode === 'days' ? (
                    <div>
                      <label className="text-[10px] uppercase font-mono opacity-50 block mb-1">Total Days</label>
                      <input 
                        type="number" 
                        value={numDays} 
                        onChange={(e) => setNumDays(Number(e.target.value))}
                        className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="text-[10px] uppercase font-mono opacity-50 block mb-1">Start Date</label>
                        <input 
                          type="date" 
                          value={startDate} 
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-mono opacity-50 block mb-1">End Date</label>
                        <input 
                          type="date" 
                          value={endDate} 
                          onChange={(e) => setEndDate(e.target.value)}
                          className="w-full p-2 border border-[var(--border)] text-xs bg-transparent focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          <section className="bg-[var(--paper)] p-6 border border-[var(--border)] shadow-[4px_4px_0px_0px_var(--border)] transition-colors duration-300">
            <div className="flex items-center gap-2 mb-6 border-b border-[var(--border)] pb-2">
              <Users size={16} />
              <h2 className="font-serif italic text-sm uppercase tracking-wider">Readers</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-mono opacity-50 block mb-1">Number of People</label>
                <div className="flex items-center border border-[var(--border)] overflow-hidden">
                  <button 
                    onClick={() => handleNumPeopleChange(numPeople - 1)}
                    disabled={numPeople <= 1}
                    className="p-2 hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors border-r border-[var(--border)] disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-inherit"
                    title="Decrease number of people"
                  >
                    <Minus size={14} />
                  </button>
                  <div className="flex-1 text-center font-mono text-xs font-bold">
                    {numPeople}
                  </div>
                  <button 
                    onClick={() => handleNumPeopleChange(numPeople + 1)}
                    disabled={numPeople >= 10}
                    className="p-2 hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors border-l border-[var(--border)] disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-inherit"
                    title="Increase number of people"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="showNames" 
                  checked={showNames} 
                  onChange={(e) => setShowNames(e.target.checked)}
                  className="accent-[var(--ink)]"
                />
                <label htmlFor="showNames" className="text-[10px] uppercase font-mono opacity-70">Show Custom Names</label>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="splitMultiChapter" 
                  checked={splitMultiChapter} 
                  onChange={(e) => setSplitMultiChapter(e.target.checked)}
                  className="accent-[var(--ink)]"
                />
                <label htmlFor="splitMultiChapter" className="text-[10px] uppercase font-mono opacity-70">Split Multi-Chapter Readings</label>
              </div>

              {showNames && (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  <div className="grid grid-cols-[1fr_80px] gap-2 px-1">
                    <span className="text-[9px] uppercase font-mono opacity-40">Name</span>
                    <span className="text-[9px] uppercase font-mono opacity-40">Daily Cap</span>
                  </div>
                  {personNames.slice(0, numPeople).map((name, i) => (
                    <div key={i} className="grid grid-cols-[1fr_80px] gap-2">
                      <input 
                        type="text"
                        value={name}
                        placeholder={`Person ${i + 1}`}
                        onChange={(e) => {
                          const next = [...personNames];
                          next[i] = e.target.value;
                          setPersonNames(next);
                        }}
                        className="w-full p-2 border border-[var(--border)] text-[10px] bg-transparent focus:outline-none"
                      />
                      <input 
                        type="number"
                        value={personCaps[i] === null ? '' : personCaps[i]}
                        placeholder="None"
                        onChange={(e) => {
                          const next = [...personCaps];
                          let val = e.target.value === '' ? null : Number(e.target.value);
                          if (val !== null && val <= 0) val = null;
                          next[i] = val;
                          setPersonCaps(next);
                        }}
                        className="w-full p-2 border border-[var(--border)] text-[10px] bg-transparent focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <button 
            onClick={handleGenerate}
            className="no-print w-full py-4 bg-[var(--ink)] text-[var(--bg)] font-serif italic text-lg hover:opacity-90 transition-all active:scale-[0.98] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]"
          >
            Generate Plan
          </button>
        </aside>

        {/* Main Content Area */}
        <section className="min-h-[600px]">
          {!plan ? (
            <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-[var(--border)]/20 rounded-lg p-12 text-center">
              <LayoutGrid size={48} className="opacity-10 mb-4" />
              <p className="font-serif italic text-xl opacity-40">Configure your parameters and click generate to see your reading plan.</p>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[var(--paper)] border border-[var(--border)] overflow-hidden shadow-[8px_8px_0px_0px_var(--border)] transition-colors duration-300"
            >
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--ink)]/5">
                      <th className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)]">Day</th>
                      <th className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)]">Date</th>
                      <th className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)]">Total Verses</th>
                      {personNames.slice(0, numPeople).map((name, i) => (
                        <th key={i} className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)] last:border-r-0">
                          {showNames ? name : `Reader ${i + 1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const filteredPlan = plan.filter((_, idx) => {
                        if (planType !== 'comeFollowMe2026' || selectedWeekId === -1) return true;
                        const weekIdx = Math.floor(idx / 7);
                        return weekIdx === (selectedWeekId - 1);
                      });

                      return filteredPlan.map((day, idx) => {
                        const isToday = day.date.toDateString() === today.toDateString();
                        
                        return (
                          <React.Fragment key={idx}>
                            {day.weekTitle && (
                              <tr className="bg-[var(--ink)] text-[var(--bg)]">
                                <td colSpan={3 + numPeople} className="p-2 px-4 text-[10px] uppercase font-mono tracking-widest">
                                  {day.weekManualUrl ? (
                                    <a 
                                      href={day.weekManualUrl} 
                                      target="lds-scriptures" 
                                      rel="noopener noreferrer"
                                      className="hover:underline text-[var(--bg)]"
                                    >
                                      {day.weekTitle}
                                    </a>
                                  ) : (
                                    day.weekTitle
                                  )}
                                </td>
                              </tr>
                            )}
                            <tr className={`border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--ink)]/5 transition-colors group relative ${isToday ? 'bg-[var(--ink)]/5' : ''}`}>
                              <td className="p-4 font-mono text-xs border-r border-[var(--border)] relative">
                                {isToday && (
                                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--ink)]" />
                                )}
                                <div className="flex items-center gap-2">
                                  {day.dayNumber}
                                  {isToday && (
                                    <div className="flex items-center gap-1">
                                      <span className="text-[8px] bg-[var(--ink)] text-[var(--bg)] px-1 py-0.5 rounded-sm font-bold tracking-tighter">TODAY</span>
                                      <button 
                                        onClick={() => handleShareToday(day)}
                                        className="p-1 hover:bg-[var(--ink)] hover:text-[var(--bg)] rounded-full transition-colors no-print"
                                        title="Share Today's Reading"
                                      >
                                        <Share2 size={10} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="p-4 font-mono text-xs border-r border-[var(--border)] whitespace-nowrap">
                                <div className="flex flex-col">
                                  <span className="font-bold text-[10px] uppercase tracking-tighter">{day.date.toLocaleDateString('en-US', { weekday: 'long' })}</span>
                                  <span className="opacity-50">{day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                </div>
                              </td>
                            <td className="p-4 font-mono text-xs border-r border-[var(--border)] text-center">
                              {getDayScriptureUrl(day) ? (
                                <a 
                                  href={getDayScriptureUrl(day)} 
                                  target="lds-scriptures" 
                                  rel="noopener noreferrer"
                                  className="hover:underline text-[var(--ink)]"
                                >
                                  {day.totalVerses}
                                </a>
                              ) : (
                                day.totalVerses
                              )}
                            </td>
                            {day.assignments.map((assignment, pIdx) => {
                              const displayAssignments = splitMultiChapter ? splitAssignmentByChapter(assignment) : [assignment];
                              const isAbsent = day.absenteeIndices?.includes(pIdx);
                              
                              return (
                                <td key={pIdx} className={`p-4 border-r border-[var(--border)] last:border-r-0 align-top transition-colors ${isAbsent ? 'bg-[var(--ink)]/5' : ''}`}>
                                  <div className="flex flex-col gap-3 group/cell">
                                    <div className="flex justify-between items-start">
                                      <div className="flex flex-col gap-3 flex-1">
                                        {isAbsent ? (
                                          <span className="text-[10px] font-mono uppercase font-bold opacity-30 italic">Absent</span>
                                        ) : (
                                          displayAssignments.map((as, asIdx) => (
                                            <div key={asIdx} className="flex flex-col gap-1">
                                              {getScriptureUrl(as) ? (
                                                <a 
                                                  href={getScriptureUrl(as)} 
                                                  target="lds-scriptures" 
                                                  rel="noopener noreferrer"
                                                  className="text-[11px] font-medium leading-tight hover:underline text-[var(--ink)]"
                                                >
                                                  {as.description}
                                                </a>
                                              ) : (
                                                <span className="text-[11px] font-medium leading-tight">{as.description}</span>
                                              )}
                                              {splitMultiChapter && as.verseCount > 0 && (
                                                <span className="text-[9px] font-mono opacity-40 uppercase tracking-tighter">
                                                  {as.verseCount} verses
                                                </span>
                                              )}
                                            </div>
                                          ))
                                        )}
                                      </div>
                                      <button 
                                        onClick={() => toggleAbsence(day.dayNumber, pIdx)}
                                        className={`no-print p-1 border border-[var(--border)] text-[8px] font-mono uppercase tracking-tighter transition-all opacity-0 group-hover/cell:opacity-100 hover:bg-[var(--ink)] hover:text-[var(--bg)] ${isAbsent ? 'opacity-100 bg-[var(--ink)] text-[var(--bg)]' : 'bg-[var(--bg)]'}`}
                                        title={isAbsent ? "Mark as Present" : "Mark as Absent"}
                                      >
                                        {isAbsent ? 'Present' : 'Absent'}
                                      </button>
                                    </div>
                                    {!isAbsent && !splitMultiChapter && assignment.verseCount > 0 && (
                                      <span className="text-[9px] font-mono opacity-40 uppercase tracking-tighter">
                                        {assignment.verseCount} verses
                                      </span>
                                    )}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        </React.Fragment>
                      );
                    });
                  })()}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[var(--border)] bg-[var(--ink)]/5">
                      <th className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)]">Day</th>
                      <th className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)]">Date</th>
                      <th className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)]">Total Verses</th>
                      {personNames.slice(0, numPeople).map((name, i) => (
                        <th key={i} className="p-4 text-[11px] uppercase font-mono opacity-50 border-r border-[var(--border)] last:border-r-0">
                          {showNames ? name : `Reader ${i + 1}`}
                        </th>
                      ))}
                    </tr>
                  </tfoot>
                </table>
              </div>
              
              <div className="p-6 bg-[var(--ink)] text-[var(--bg)] flex justify-between items-center font-mono text-[10px] uppercase tracking-widest">
                <div>Generated on {new Date().toLocaleDateString()}</div>
                <div>
                  Total Verses: {(() => {
                    const filteredPlan = plan.filter((_, idx) => {
                      if (planType !== 'comeFollowMe2026' || selectedWeekId === -1) return true;
                      const weekIdx = Math.floor(idx / 7);
                      return weekIdx === (selectedWeekId - 1);
                    });
                    return filteredPlan.reduce((acc, d) => acc + d.totalVerses, 0);
                  })()}
                </div>
              </div>
            </motion.div>
          )}

          {plan && distributionData.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="no-print mt-8 bg-[var(--paper)] border border-[var(--border)] p-8 shadow-[8px_8px_0px_0px_var(--border)] transition-colors duration-300"
            >
              <div className="flex items-center gap-2 mb-6 border-b border-[var(--border)] pb-2">
                <BarChartIcon size={18} />
                <h2 className="font-serif italic text-lg uppercase tracking-wider">Reading Distribution</h2>
              </div>
              
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributionData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.1} vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end" 
                      interval={distributionData.length > 50 ? 'preserveStartEnd' : 0}
                      tick={{ fontSize: 9, fontFamily: 'monospace', fill: 'var(--ink)' }}
                      stroke="var(--border)"
                    />
                    <YAxis 
                      tick={{ fontSize: 9, fontFamily: 'monospace', fill: 'var(--ink)' }}
                      stroke="var(--border)"
                      label={{ value: 'Verses', angle: -90, position: 'insideLeft', style: { fontSize: 10, fontFamily: 'monospace', fill: 'var(--ink)', opacity: 0.5 } }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'var(--ink)', opacity: 0.05 }}
                      contentStyle={{ 
                        backgroundColor: 'var(--ink)', 
                        border: 'none', 
                        borderRadius: '0px',
                        color: 'var(--bg)',
                        fontFamily: 'monospace',
                        fontSize: '10px',
                        textTransform: 'uppercase'
                      }}
                      itemStyle={{ color: 'var(--bg)' }}
                    />
                    <Bar dataKey="value" fill="var(--ink)">
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="var(--ink)" fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              <p className="mt-4 text-[10px] font-mono opacity-50 uppercase tracking-widest text-center">
                Distribution of total verses across Old Testament chapters
              </p>
            </motion.div>
          )}
        </section>
      </main>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedback && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[var(--ink)]/40 backdrop-blur-sm no-print">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[var(--paper)] border-2 border-[var(--border)] w-full max-w-md shadow-[12px_12px_0px_0px_var(--border)] overflow-hidden"
            >
              <div className="bg-[var(--ink)] text-[var(--bg)] p-4 flex justify-between items-center border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <MessageSquare size={18} />
                  <h2 className="font-serif italic text-lg uppercase tracking-wider">Feedback</h2>
                </div>
                <button 
                  onClick={() => setShowFeedback(false)}
                  className="p-1 hover:bg-[var(--bg)] hover:text-[var(--ink)] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                <p className="font-serif italic text-lg leading-relaxed opacity-80">
                  Have a suggestion or found a bug? We'd love to hear from you.
                </p>
                
                <div className="space-y-4">
                  <p className="text-xs font-mono uppercase tracking-widest opacity-50">
                    Your feedback helps us improve the Old Testament Reading Plan Generator.
                  </p>
                  
                  <a 
                    href="mailto:wfindlay@gmail.com?subject=Old Testament Reading Plan Feedback"
                    className="block w-full py-4 bg-[var(--ink)] text-[var(--bg)] font-serif italic text-center text-lg hover:opacity-90 transition-all active:scale-[0.98] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]"
                  >
                    Send Email Feedback
                  </a>
                </div>
              </div>
              
              <div className="p-4 bg-[var(--ink)]/5 border-t border-[var(--border)] text-center">
                <button 
                  onClick={() => setShowFeedback(false)}
                  className="text-[10px] uppercase font-mono tracking-widest opacity-50 hover:opacity-100 transition-opacity"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="no-print mt-12 border-t border-[var(--border)] p-8 text-center opacity-30 font-mono text-[10px] uppercase tracking-[0.2em]">
        Scripture Data Based on Standard Old Testament Canon
      </footer>
    </div>
  );
}
