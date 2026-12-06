import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Sun,
  Sunset,
  Flame,
  Heart,
  MapPin,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Bold,
  Italic,
  Highlighter,
  Quote,
  Feather,
  Utensils,
  Layers,
  Plus
} from 'lucide-react';

// --- WRITING-FOCUSED BOOK TEMPLATES ---
const BOOK_TEMPLATES = {
  diary: {
    id: 'diary',
    label: 'Personal Diary',
    bookTitle: 'My Daily Journal',
    defaultCover: 'sage',
    defaultPaper: 'ruled',
    spreads: [
      {
        id: 'pg-1',
        pageLeft: 14,
        pageRight: 15,
        totalPages: 42,
        date: 'Thursday, 19 November 2026',
        location: 'Kyoto, Higashiyama District',
        weather: 'Crisp Autumn Sun • 16°C',
        isFavorite: true,
        leftTitle: 'Morning Reflections',
        leftContent: `The cedar trees outside the window caught the very first amber light just before seven.\n\nI made a pot of roasted green tea and sat at the low wooden desk while the neighborhood slowly stirred awake. There is something deeply grounding about starting the morning without screens—just paper, quiet air, and unhurried thoughts.`,
        rightTitle: 'The Quiet Hour Before the City Wakes',
        rightContent: `There is a particular stillness that settles over the wooden eaves just after dawn, before the first shutters are drawn open and the kettle begins to hum downstairs.\n\nI walked up the stone steps with a warm ceramic cup in both hands, watching the mist curl lazily around the cedar branches. For the first time in months, I didn't feel the urge to rush toward the next hour or check a single notification.\n\nSometimes clarity doesn't arrive as a sudden revelation—it arrives quietly, like sunlight gradually warming a cold wooden floor.`
      },
      {
        id: 'pg-2',
        pageLeft: 16,
        pageRight: 17,
        totalPages: 42,
        date: 'Saturday, 21 November 2026',
        location: 'Kamogawa Riverbank',
        weather: 'Golden Breeze • 18°C',
        isFavorite: false,
        leftTitle: 'Afternoon by the Water',
        leftContent: `We walked down to the river path with warm chestnut pastries wrapped in brown paper. The water was clear enough to see smooth river stones beneath the current.`,
        rightTitle: 'Notes From the Stepping Stones',
        rightContent: `We spent the entire afternoon sitting along the grassy bank watching herons stand motionless in the shallow current. We shared pastries while trading stories about where we thought we'd be five years ago.\n\nIt strikes me how much gentler life feels when measured in conversations rather than calendar blocks.`
      }
    ]
  },
  notebook: {
    id: 'notebook',
    label: 'Writing Notebook',
    bookTitle: 'Essays & Field Notes',
    defaultCover: 'sand',
    defaultPaper: 'dots',
    spreads: [
      {
        id: 'nb-1',
        pageLeft: 4,
        pageRight: 5,
        totalPages: 32,
        date: 'Chapter I • Draft Notes',
        location: 'Study Desk',
        weather: 'Quiet Evening • 21°C',
        isFavorite: true,
        leftTitle: 'On Tactile Tools',
        leftContent: `Why do physical notebooks invite slower, more honest sentences than blank digital boxes?\n\n1. Finite page boundaries create gentle pacing.\n2. Warm paper contrast reduces visual fatigue.\n3. Turning a page marks a deliberate pause between thoughts.`,
        rightTitle: 'Designing Calm Software',
        rightContent: `When an interface removes clutter and respects the physical metaphor of a book, the writer stops thinking about formatting menus and returns to the rhythm of sentences.\n\nEvery paragraph becomes a small brick laid calmly onto an ivory sheet.`
      },
      {
        id: 'nb-2',
        pageLeft: 6,
        pageRight: 7,
        totalPages: 32,
        date: 'Chapter II • Draft Notes',
        location: 'Library Corner',
        weather: 'Soft Rain • 19°C',
        isFavorite: false,
        leftTitle: 'Margin Observations',
        leftContent: `Keep paragraphs concise, leave breathing room between ideas, and let the typography carry the quiet authority of print.`,
        rightTitle: 'The Rhythm of Long-Form Prose',
        rightContent: `Good writing tools disappear in the hand like a well-balanced fountain pen.`
      }
    ]
  },
  cookbook: {
    id: 'cookbook',
    label: 'Recipe Book',
    bookTitle: 'Grandmother’s Kitchen',
    defaultCover: 'rose',
    defaultPaper: 'ruled',
    spreads: [
      {
        id: 'ck-1',
        pageLeft: 8,
        pageRight: 9,
        totalPages: 36,
        date: 'Prep: 25 mins • Bake: 40 mins',
        location: 'Family Heirloom Recipe #12',
        weather: 'Serves 6 • Warm & Spiced',
        isFavorite: true,
        leftTitle: 'Ingredients & Pantry Notes',
        leftContent: `• 2 cups stone-ground spelt or pastry flour\n• 1 tsp freshly ground green cardamom\n• ½ cup wildflower honey + 2 tbsp for glaze\n• 3 pasture-raised eggs, room temperature\n• ¾ cup browned butter, cooled slightly\n• 6 ripe black mission figs, halved\n\nKitchen Note: Always toast the cardamom pods whole in a dry skillet before crushing.`,
        rightTitle: 'Cardamom & Roasted Fig Honey Cake',
        rightContent: `1. Preheat the oven to 175°C and line a round cake tin with parchment paper.\n\n2. Whisk browned butter and wildflower honey together until glossy and fragrant, then beat in the eggs one at a time.\n\n3. Fold in sifted flour, crushed cardamom, and a pinch of flaky sea salt. Nest halved figs cut-side up into the batter and bake for 38–42 minutes until golden.`
      }
    ]
  },
  storybook: {
    id: 'storybook',
    label: 'Storybook',
    bookTitle: 'The Paper Lantern Maker',
    defaultCover: 'lavender',
    defaultPaper: 'blank',
    spreads: [
      {
        id: 'st-1',
        pageLeft: 1,
        pageRight: 2,
        totalPages: 18,
        date: 'Chapter I',
        location: 'The Observatory on Cloud Hill',
        weather: 'Starlight & Silver Mist',
        isFavorite: true,
        leftTitle: 'Prologue',
        leftContent: `Dedicated to everyone who still looks up at the night sky.\n\nIn the harbor town of Vellore-by-the-Sea, lanterns were never extinguished before midnight, lest a wandering star lose its way home.`,
        rightTitle: 'Where Lost Stars Go to Rest',
        rightContent: `High above the sleeping harbor, where the cobblestone road ended in a spiral of mossy steps, lived an old clockmaker who repaired fallen stars.\n\nWhenever a shooting star tumbled out of the autumn sky, it landed softly in his garden of silver ferns—dimmed to the size of a warm pebble, waiting for someone patient enough to polish its light back awake.`
      }
    ]
  }
};

// --- LIGHTING & COVER CONFIGURATIONS ---
const LIGHTING_MODES = {
  morning: {
    id: 'morning',
    label: 'Morning',
    icon: Sun,
    deskGradient: 'radial-gradient(circle at 25% 20%, #FAF6EE 0%, #EFE7D8 55%, #E3D8C5 100%)',
    windowBlindOpacity: 'opacity-45',
    windowTint: 'rgba(255, 253, 245, 0.85)',
    paperBg: '#FCF9F2',
    paperLeftBg: '#F9F5EC',
    inkColor: '#2E2A25',
    mutedInk: '#786F65',
    lineColor: 'rgba(168, 152, 130, 0.22)'
  },
  golden: {
    id: 'golden',
    label: 'Golden',
    icon: Sunset,
    deskGradient: 'radial-gradient(circle at 18% 25%, #F7E2C1 0%, #E7CEAD 52%, #D4B58E 100%)',
    windowBlindOpacity: 'opacity-65',
    windowTint: 'rgba(255, 214, 153, 0.75)',
    paperBg: '#FBF3E4',
    paperLeftBg: '#F7EEDC',
    inkColor: '#33261B',
    mutedInk: '#7D634C',
    lineColor: 'rgba(176, 134, 88, 0.24)'
  },
  candle: {
    id: 'candle',
    label: 'Candle',
    icon: Flame,
    deskGradient: 'radial-gradient(circle at 50% 48%, #4A3728 0%, #2C2119 58%, #1A130E 100%)',
    windowBlindOpacity: 'opacity-10',
    windowTint: 'rgba(120, 135, 165, 0.25)',
    paperBg: '#F3E5CE',
    paperLeftBg: '#EDE0C7',
    inkColor: '#2B1F16',
    mutedInk: '#6E5641',
    lineColor: 'rgba(145, 108, 72, 0.24)'
  }
};

const COVER_COLORS = {
  sage: {
    id: 'sage',
    name: 'Sage Green',
    swatch: '#9EB09B',
    outer: '#8EA28B',
    border: '#768B73',
    stitch: '#C5D3C2',
    ribbon: '#C86D51'
  },
  rose: {
    id: 'rose',
    name: 'Dusty Rose',
    swatch: '#CFA4A4',
    outer: '#C49494',
    border: '#A87979',
    stitch: '#E8CECE',
    ribbon: '#8F4A52'
  },
  lavender: {
    id: 'lavender',
    name: 'Muted Lavender',
    swatch: '#B5ABC9',
    outer: '#A69BBD',
    border: '#897EA1',
    stitch: '#DDD6EB',
    ribbon: '#6F618F'
  },
  sky: {
    id: 'sky',
    name: 'Sky Blue',
    swatch: '#9DB8C9',
    outer: '#8CA9BC',
    border: '#718EA1',
    stitch: '#CFE0EB',
    ribbon: '#C46D56'
  },
  sand: {
    id: 'sand',
    name: 'Warm Linen',
    swatch: '#CFC0A7',
    outer: '#C2B195',
    border: '#A39276',
    stitch: '#E8DFD0',
    ribbon: '#B85D43'
  }
};

// --- HTML SERIALIZATION & EXTRACTION HELPERS ---
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildSideHtml(entry, side) {
  const existingHtml = side === 'left' ? entry.leftHtml : entry.rightHtml;
  if (typeof existingHtml === 'string' && existingHtml.trim().length > 0) {
    return existingHtml;
  }

  const title = (side === 'left' ? entry.leftTitle : entry.rightTitle) || '';
  const content = (side === 'left' ? entry.leftContent : entry.rightContent) || '';
  const blocks = [];

  if (title.trim()) {
    blocks.push(`<h1 class="ob-doc-heading">${escapeHtml(title)}</h1>`);
  }

  const lines = content.split('\n');
  lines.forEach((line) => {
    if (line.trim().length === 0) {
      blocks.push('<p class="ob-doc-para"><br></p>');
    } else {
      blocks.push(`<p class="ob-doc-para">${escapeHtml(line)}</p>`);
    }
  });

  return blocks.length > 0 ? blocks.join('') : '<p class="ob-doc-para"><br></p>';
}

function extractTitleAndPlainText(html) {
  if (typeof document === 'undefined') {
    const plain = String(html || '').replace(/<[^>]*>/g, ' ').trim();
    return { title: '', content: plain };
  }
  const container = document.createElement('div');
  container.innerHTML = html || '';

  const headingEl = container.querySelector('h1, h2');
  const title = headingEl ? (headingEl.textContent || '').trim() : '';
  if (headingEl) {
    headingEl.remove();
  }

  const paragraphs = Array.from(container.children)
    .map((el) => (el.textContent || '').trim())
    .filter(Boolean);
  const content =
    paragraphs.length > 0
      ? paragraphs.join('\n\n')
      : (container.textContent || '').trim();

  return { title, content };
}

// --- OFF-SCREEN CASCADE REFLOW ENGINE (Pushes overflowing bottom lines onto subsequent pages with zero scrollbars) ---
let sharedMeasureProbe = null;
function getMeasurementProbe(widthPx = 420) {
  if (typeof document === 'undefined') return null;
  if (!sharedMeasureProbe || !document.body.contains(sharedMeasureProbe)) {
    sharedMeasureProbe = document.createElement('div');
    sharedMeasureProbe.className = 'ob-native-editor flow-root';
    sharedMeasureProbe.style.position = 'fixed';
    sharedMeasureProbe.style.left = '-9999px';
    sharedMeasureProbe.style.top = '0';
    sharedMeasureProbe.style.visibility = 'hidden';
    sharedMeasureProbe.style.pointerEvents = 'none';
    document.body.appendChild(sharedMeasureProbe);
  }
  sharedMeasureProbe.style.width = `${widthPx}px`;
  return sharedMeasureProbe;
}

function measureBlocksHeight(blocksHtml, widthPx = 420) {
  const probe = getMeasurementProbe(widthPx);
  if (!probe) return 0;
  probe.innerHTML = blocksHtml;
  const h = probe.scrollHeight;
  probe.innerHTML = '';
  return h;
}

function splitOverflowingHtml(fullHtml, maxHeightPx, widthPx = 420) {
  const probe = getMeasurementProbe(widthPx);
  if (!probe) return { keptHtml: fullHtml, spilledHtml: '' };
  probe.innerHTML = fullHtml;

  const blocks = Array.from(probe.children);
  if (blocks.length <= 1) {
    probe.innerHTML = '';
    return { keptHtml: fullHtml, spilledHtml: '' };
  }

  const probeTop = probe.getBoundingClientRect().top;
  let cutIndex = blocks.length;
  for (let i = 0; i < blocks.length; i++) {
    const bottom = blocks[i].getBoundingClientRect().bottom - probeTop;
    if (bottom > maxHeightPx && i > 0) {
      cutIndex = i;
      break;
    }
  }

  if (cutIndex >= blocks.length) {
    probe.innerHTML = '';
    return { keptHtml: fullHtml, spilledHtml: '' };
  }

  const keptHtml = blocks.slice(0, cutIndex).map((b) => b.outerHTML).join('');
  const spilledHtml = blocks.slice(cutIndex).map((b) => b.outerHTML).join('');
  probe.innerHTML = '';
  return { keptHtml, spilledHtml };
}

function cascadeInsertAtPageStart(spreadsList, startIndex, startSide, incomingTopHtml) {
  const nextSpreads = spreadsList.map((sp) => ({ ...sp }));
  let idx = startIndex;
  let side = startSide;
  let carryHtml = incomingTopHtml;

  while (carryHtml && carryHtml.replace(/<[^>]*>/g, '').trim().length > 0 || (idx === startIndex && side === startSide)) {
    if (idx >= nextSpreads.length) {
      const last = nextSpreads[nextSpreads.length - 1];
      const nextLeft = last.pageRight + 1;
      const nextRight = last.pageRight + 2;
      nextSpreads.push({
        id: `pg-${Date.now()}-${idx}`,
        pageLeft: nextLeft,
        pageRight: nextRight,
        totalPages: Math.max(last.totalPages, nextRight + 10),
        date: last.date,
        location: last.location,
        weather: last.weather,
        isFavorite: false,
        leftHtml: '<p class="ob-doc-para"><br></p>',
        leftTitle: '',
        leftContent: '',
        rightHtml: '<p class="ob-doc-para"><br></p>',
        rightTitle: '',
        rightContent: ''
      });
    }

    const spread = nextSpreads[idx];
    const existingHtml = buildSideHtml(spread, side);
    const isEffectivelyEmpty =
      existingHtml === '<p class="ob-doc-para"><br></p>' ||
      existingHtml.replace(/<[^>]*>/g, '').trim().length === 0;

    const combinedHtml = isEffectivelyEmpty ? carryHtml : `${carryHtml}${existingHtml}`;
    const maxH = side === 'left' ? 384 : 416;
    const { keptHtml, spilledHtml } = splitOverflowingHtml(combinedHtml, maxH);
    const parsed = extractTitleAndPlainText(keptHtml);

    if (side === 'left') {
      spread.leftHtml = keptHtml;
      spread.leftTitle = parsed.title;
      spread.leftContent = parsed.content;
      side = 'right';
    } else {
      spread.rightHtml = keptHtml;
      spread.rightTitle = parsed.title;
      spread.rightContent = parsed.content;
      side = 'left';
      idx += 1;
    }

    carryHtml = spilledHtml;
    if (!carryHtml) break;
  }

  return nextSpreads;
}

// --- CLEAN NATIVE CONTENTEDITABLE PAGE SHEET (Used on Both Left & Right Pages) ---
function NativePageWritingSheet({
  entry,
  side,
  theme,
  cover,
  placeholder,
  maxHeight = 416,
  onChangeHtml,
  onOverflow,
  onSelectionChange,
  editorRef,
  pendingCaretRef,
  readOnly = false
}) {
  const hydratedKeyRef = useRef('');
  const isComposingRef = useRef(false);
  const overflowLockRef = useRef(false);
  const syncTimerRef = useRef(null);
  const latestDirtyHtmlRef = useRef(null);

  const initialHtml = React.useMemo(
    () => buildSideHtml(entry, side),
    [entry.id, side, side === 'left' ? entry.leftHtml : entry.rightHtml]
  );

  // Flush any pending debounced keystroke state immediately before page switches or unmounts
  const flushPendingSync = React.useCallback(() => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    if (latestDirtyHtmlRef.current !== null && onChangeHtml) {
      const htmlToCommit = latestDirtyHtmlRef.current;
      latestDirtyHtmlRef.current = null;
      onChangeHtml(htmlToCommit);
    }
  }, [onChangeHtml]);

  useEffect(() => {
    return () => {
      flushPendingSync();
    };
  }, [flushPendingSync]);

  // Hydrate contentEditable DOM strictly when switching spreads or sides so live typing is never overwritten
  useEffect(() => {
    const el = editorRef?.current;
    if (!el || readOnly) return;
    const key = `${entry.id}::${side}`;
    if (hydratedKeyRef.current !== key) {
      flushPendingSync();
      el.innerHTML = initialHtml;
      hydratedKeyRef.current = key;
      overflowLockRef.current = false;
    }
  }, [entry.id, side, initialHtml, readOnly, editorRef, flushPendingSync]);

  // Honor pending caret focus immediately after automatic overflow continuation
  useEffect(() => {
    if (!pendingCaretRef?.current || readOnly) return;
    const { targetEntryId, targetSide, placeAtStart } = pendingCaretRef.current;
    if (targetEntryId === entry.id && targetSide === side && editorRef?.current) {
      pendingCaretRef.current = null;
      requestAnimationFrame(() => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        const firstBlock = el.firstElementChild;
        if (firstBlock) {
          range.selectNodeContents(firstBlock);
          range.collapse(Boolean(placeAtStart));
        } else {
          range.selectNodeContents(el);
          range.collapse(Boolean(placeAtStart));
        }
        selection?.removeAllRanges();
        selection?.addRange(range);
      });
    }
  }, [entry.id, side, readOnly, editorRef, pendingCaretRef]);

  // Detect when the active caret reaches the bottom end of the page and advance cleanly to the top of the next page
  const checkAndHandlePageOverflow = () => {
    if (readOnly || overflowLockRef.current || !onOverflow || !editorRef?.current) return;
    const el = editorRef.current;

    // Fast O(1) early exit: if content fits comfortably within maxHeight, skip all layout measurements
    if (el.scrollHeight <= maxHeight) return;

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    const editorRect = el.getBoundingClientRect();
    let caretRect = range.getBoundingClientRect();

    // Fallback for collapsed carets on empty <p><br></p> lines where rect height/top can be 0
    if (caretRect.top === 0 && caretRect.bottom === 0) {
      const anchorEl =
        range.startContainer?.nodeType === 1
          ? range.startContainer
          : range.startContainer?.parentElement;
      if (anchorEl && el.contains(anchorEl)) {
        caretRect = anchorEl.getBoundingClientRect();
      }
    }

    const caretOffsetFromTop = caretRect.bottom - editorRect.top;
    // Only advance the page when the user's caret reaches the bottom end of the page
    if (caretOffsetFromTop < maxHeight - 16) return;

    const blocks = Array.from(el.children);
    if (blocks.length === 0) return;

    overflowLockRef.current = true;
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    latestDirtyHtmlRef.current = null;

    // Trim any overflowing bottom blocks past maxHeight so the page never scrolls
    const { keptHtml, spilledHtml } = splitOverflowingHtml(
      el.innerHTML,
      maxHeight,
      el.clientWidth || 420
    );

    const safeKeptHtml = keptHtml || el.innerHTML || '<p class="ob-doc-para"><br></p>';
    el.innerHTML = safeKeptHtml;

    // Start a fresh top line on the next page ahead of any spilled & existing blocks
    const incomingNextTopHtml = `<p class="ob-doc-para"><br></p>${spilledHtml || ''}`;

    onChangeHtml(safeKeptHtml);
    onOverflow(safeKeptHtml, incomingNextTopHtml);

    setTimeout(() => {
      overflowLockRef.current = false;
    }, 150);
  };

  const handleInput = () => {
    if (isComposingRef.current || !editorRef?.current) return;
    const nextHtml = editorRef.current.innerHTML;
    latestDirtyHtmlRef.current = nextHtml;

    // Debounce global book state persistence so typing runs natively at 120fps without React tree re-renders per keystroke
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncTimerRef.current = null;
      if (latestDirtyHtmlRef.current !== null) {
        const htmlToCommit = latestDirtyHtmlRef.current;
        latestDirtyHtmlRef.current = null;
        onChangeHtml(htmlToCommit);
      }
    }, 320);

    checkAndHandlePageOverflow();
  };

  // Allow pressing Enter at the very start of a heading to insert a line above it naturally
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const heading = range.startContainer?.parentElement?.closest('h1, h2');
        if (heading && range.collapsed && range.startOffset === 0) {
          e.preventDefault();
          const newPara = document.createElement('p');
          newPara.className = 'ob-doc-para';
          newPara.innerHTML = '<br>';
          heading.parentNode.insertBefore(newPara, heading);
          const nextRange = document.createRange();
          nextRange.setStart(newPara, 0);
          nextRange.collapse(true);
          sel.removeAllRanges();
          sel.addRange(nextRange);
          handleInput();
        }
      }
    }
  };

  return (
    <div
      className="relative flex-1 overflow-hidden pr-1"
      style={{ height: `${maxHeight}px`, maxHeight: `${maxHeight}px` }}
    >
      {readOnly ? (
        <div
          className="ob-native-editor flow-root outline-none"
          style={{ color: theme.inkColor, caretColor: cover.ribbon }}
          dangerouslySetInnerHTML={{ __html: initialHtml }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={side === 'left' ? 'Left page writing sheet' : 'Right page writing sheet'}
          data-placeholder={placeholder}
          onInput={handleInput}
          onBlur={flushPendingSync}
          onKeyDown={handleKeyDown}
          onMouseUp={() => onSelectionChange && onSelectionChange(side)}
          onKeyUp={() => onSelectionChange && onSelectionChange(side)}
          onCompositionStart={() => {
            isComposingRef.current = true;
          }}
          onCompositionEnd={() => {
            isComposingRef.current = false;
            handleInput();
          }}
          className="ob-native-editor flow-root outline-none cursor-text"
          style={{
            minHeight: `${maxHeight}px`,
            color: theme.inkColor,
            caretColor: cover.ribbon
          }}
        />
      )}
    </div>
  );
}

// --- LEFT PAGE SURFACE (Pure Writing + Date/Location Header) ---
function LeftPageSurface({
  entry,
  theme,
  cover,
  paperStyle,
  leftEditorRef,
  pendingCaretRef,
  onUpdateEntryField,
  onUpdateLeftHtml,
  onOverflowToRightPage,
  onSelectionChange,
  readOnly = false
}) {
  const leftWordCount = `${entry.leftTitle || ''} ${entry.leftContent || ''}`
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="relative h-full flex flex-col justify-between">
      {/* Top Date & Location Header */}
      <div>
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-400/20">
          <span
            className="font-ui text-[10px] uppercase tracking-[0.18em] font-medium"
            style={{ color: theme.mutedInk }}
          >
            {entry.weather}
          </span>
          <span className="font-editorial italic text-xs" style={{ color: theme.mutedInk }}>
            p. {entry.pageLeft}
          </span>
        </div>

        <div className="mt-3 mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-editorial text-lg sm:text-xl font-semibold tracking-tight">
            {entry.date}
          </h2>

          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-stone-400/25 bg-black/[0.025] font-ui text-[11px]"
            style={{ color: theme.mutedInk }}
          >
            <MapPin className="w-3 h-3 text-[#8E6F52]" />
            {readOnly ? (
              <span className="max-w-[175px] truncate font-medium" style={{ color: theme.inkColor }}>
                {entry.location}
              </span>
            ) : (
              <input
                type="text"
                value={entry.location}
                onChange={(e) => onUpdateEntryField && onUpdateEntryField('location', e.target.value)}
                aria-label="Entry location"
                className="bg-transparent focus:outline-none w-36 sm:w-44 truncate font-medium"
                style={{ color: theme.inkColor }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Left Page Native Writing Flow */}
      <div className="flex-1 flex flex-col pt-2">
        <NativePageWritingSheet
          entry={entry}
          side="left"
          theme={theme}
          cover={cover}
          placeholder="Write opening notes, dates, or reflections on the left page..."
          maxHeight={384}
          onChangeHtml={onUpdateLeftHtml}
          onOverflow={onOverflowToRightPage}
          onSelectionChange={onSelectionChange}
          editorRef={leftEditorRef}
          pendingCaretRef={pendingCaretRef}
          readOnly={readOnly}
        />
      </div>

      {/* Bottom Left Footer */}
      <div
        className="pt-2.5 border-t border-stone-400/20 flex items-center justify-between font-ui text-[11px]"
        style={{ color: theme.mutedInk }}
      >
        <span>Left leaf</span>
        <div className="flex items-center gap-2.5">
          <span>{leftWordCount} words</span>
          <span>•</span>
          <span className="capitalize">{paperStyle}</span>
        </div>
      </div>
    </div>
  );
}

// --- RIGHT PAGE SURFACE (Pure Distraction-Free Writing Sheet) ---
function RightPageSurface({
  entry,
  theme,
  cover,
  paperStyle,
  rightEditorRef,
  pendingCaretRef,
  onUpdateRightHtml,
  onOverflowNextSpread,
  onApplyFormat,
  onSelectionChange,
  readOnly = false
}) {
  const rightWordCount = `${entry.rightTitle || ''} ${entry.rightContent || ''}`
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="relative h-full flex flex-col justify-between">
      {/* Top Formatting Bar */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-400/20">
        <div className="flex items-center gap-1">
          {[
            { id: 'bold', icon: Bold, title: 'Bold (Ctrl+B)' },
            { id: 'italic', icon: Italic, title: 'Italic (Ctrl+I)' },
            { id: 'highlight', icon: Highlighter, title: 'Pastel Highlight' },
            { id: 'quote', icon: Quote, title: 'Editorial Pull Quote' }
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (!readOnly) onApplyFormat(btn.id);
                }}
                title={btn.title}
                className="p-1.5 rounded hover:bg-black/5 transition-colors cursor-pointer"
                style={{ color: theme.mutedInk }}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        <span className="font-editorial italic text-xs" style={{ color: theme.mutedInk }}>
          p. {entry.pageRight}
        </span>
      </div>

      {/* Right Page Native Writing Flow */}
      <div className="flex-1 flex flex-col pt-3">
        <NativePageWritingSheet
          entry={entry}
          side="right"
          theme={theme}
          cover={cover}
          placeholder="Continue writing across the page, or type above the heading..."
          maxHeight={416}
          onChangeHtml={onUpdateRightHtml}
          onOverflow={onOverflowNextSpread}
          onSelectionChange={onSelectionChange}
          editorRef={rightEditorRef}
          pendingCaretRef={pendingCaretRef}
          readOnly={readOnly}
        />
      </div>

      {/* Bottom Right Footer */}
      <div
        className="pt-2.5 border-t border-stone-400/20 flex items-center justify-between font-ui text-[11px]"
        style={{ color: theme.mutedInk }}
      >
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-600/75" />
          <span>Saved automatically</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span>{rightWordCount} words</span>
          <span>•</span>
          <span className="capitalize">{paperStyle}</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // --- BOOK STATE ---
  const [booksByTemplate, setBooksByTemplate] = useState(BOOK_TEMPLATES);
  const [activeTemplateId, setActiveTemplateId] = useState('diary');
  const [currentIndex, setCurrentIndex] = useState(0);

  // --- ENVIRONMENT & MATERIAL STATE ---
  const [lighting, setLighting] = useState('morning');
  const [coverColor, setCoverColor] = useState('sage');
  const [paperStyle, setPaperStyle] = useState('ruled');

  // --- UI POPOVERS & 3D FLIP STATE ---
  const [ribbonBounce, setRibbonBounce] = useState(false);
  const [activePopover, setActivePopover] = useState(null); // 'paper' | null
  const [selectionBubble, setSelectionBubble] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const [flipState, setFlipState] = useState({
    active: false,
    phase: 'idle',
    direction: 'next',
    fromIndex: 0,
    toIndex: 0
  });
  const [hoveredCorner, setHoveredCorner] = useState(null);

  const leftEditorRef = useRef(null);
  const rightEditorRef = useRef(null);
  const activeEditorSideRef = useRef('right');
  const pendingCaretRef = useRef(null);
  const flipFallbackRef = useRef(null);

  const activeBook = booksByTemplate[activeTemplateId];
  const entries = activeBook.spreads;
  const currentEntry = entries[currentIndex] || entries[0];
  const theme = LIGHTING_MODES[lighting];
  const cover = COVER_COLORS[coverColor];

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  // --- TEMPLATE SWITCHER ---
  const handleSelectTemplate = (templateId) => {
    if (flipState.active) return;
    const tpl = booksByTemplate[templateId];
    setActiveTemplateId(templateId);
    setCurrentIndex(0);
    setCoverColor(tpl.defaultCover);
    setPaperStyle(tpl.defaultPaper);
    setSelectionBubble(null);
    triggerToast(`Opened ${tpl.label}`);
  };

  // --- SPREAD MUTATION HELPERS ---
  const mutateCurrentSpread = (updaterFn) => {
    setBooksByTemplate((prev) => {
      const book = prev[activeTemplateId];
      const nextSpreads = book.spreads.map((sp, idx) =>
        idx === currentIndex ? updaterFn(sp) : sp
      );
      return {
        ...prev,
        [activeTemplateId]: {
          ...book,
          spreads: nextSpreads
        }
      };
    });
  };

  const updateCurrentEntryField = (field, value) => {
    mutateCurrentSpread((sp) => ({ ...sp, [field]: value }));
  };

  const updateLeftHtml = (leftHtml) => {
    const { title, content } = extractTitleAndPlainText(leftHtml);
    mutateCurrentSpread((sp) => ({
      ...sp,
      leftHtml,
      leftTitle: title,
      leftContent: content
    }));
  };

  const updateRightHtml = (rightHtml) => {
    const { title, content } = extractTitleAndPlainText(rightHtml);
    mutateCurrentSpread((sp) => ({
      ...sp,
      rightHtml,
      rightTitle: title,
      rightContent: content
    }));
  };

  // --- SEAMLESS LEFT PAGE -> RIGHT PAGE OVERFLOW ---
  const handleOverflowLeftToRight = (keptLeftHtml, incomingRightTopHtml) => {
    const leftParsed = extractTitleAndPlainText(keptLeftHtml);
    const currentSpread = booksByTemplate[activeTemplateId].spreads[currentIndex];
    const liveRightDomHtml = rightEditorRef.current?.innerHTML;
    const currentRightHtml =
      typeof liveRightDomHtml === 'string' &&
      liveRightDomHtml.replace(/<[^>]*>/g, '').trim().length > 0
        ? liveRightDomHtml
        : buildSideHtml(currentSpread, 'right');

    const rightParsed = extractTitleAndPlainText(currentRightHtml);
    const baseSpreads = booksByTemplate[activeTemplateId].spreads.map((sp, idx) =>
      idx === currentIndex
        ? {
            ...sp,
            leftHtml: keptLeftHtml,
            leftTitle: leftParsed.title,
            leftContent: leftParsed.content,
            rightHtml: currentRightHtml,
            rightTitle: rightParsed.title,
            rightContent: rightParsed.content
          }
        : sp
    );

    // Synchronously compute the cascaded right-page HTML so existing content is pushed down and never wiped
    const updatedSpreads = cascadeInsertAtPageStart(
      baseSpreads,
      currentIndex,
      'right',
      incomingRightTopHtml
    );
    const updatedRightHtml =
      updatedSpreads[currentIndex]?.rightHtml || `${incomingRightTopHtml}${currentRightHtml}`;

    setBooksByTemplate((prev) => ({
      ...prev,
      [activeTemplateId]: {
        ...prev[activeTemplateId],
        spreads: updatedSpreads
      }
    }));

    if (rightEditorRef.current) {
      rightEditorRef.current.innerHTML = updatedRightHtml;
      rightEditorRef.current.focus();
      const sel = window.getSelection();
      const range = document.createRange();
      const firstBlock = rightEditorRef.current.firstElementChild;
      if (firstBlock) {
        range.selectNodeContents(firstBlock);
        range.collapse(true);
      } else {
        range.selectNodeContents(rightEditorRef.current);
        range.collapse(true);
      }
      sel?.removeAllRanges();
      sel?.addRange(range);
    }

    triggerToast('Continued at top of right page');
  };

  // --- SEAMLESS RIGHT PAGE -> NEXT SPREAD LEFT PAGE OVERFLOW ---
  const handleOverflowRightToNextSpread = (keptRightHtml, incomingNextLeftTopHtml) => {
    if (flipState.active) return;

    const isLastSpread = currentIndex >= entries.length - 1;
    const targetIndex = currentIndex + 1;
    const nextEntryId = isLastSpread ? `pg-${Date.now()}` : entries[targetIndex].id;
    const keptParsed = extractTitleAndPlainText(keptRightHtml);

    setBooksByTemplate((prev) => {
      const book = prev[activeTemplateId];
      const baseSpreads = [...book.spreads];

      baseSpreads[currentIndex] = {
        ...baseSpreads[currentIndex],
        rightHtml: keptRightHtml,
        rightTitle: keptParsed.title,
        rightContent: keptParsed.content
      };

      if (isLastSpread) {
        const last = baseSpreads[currentIndex];
        const nextLeft = last.pageRight + 1;
        const nextRight = last.pageRight + 2;
        const nextParsed = extractTitleAndPlainText(incomingNextLeftTopHtml);
        baseSpreads.push({
          id: nextEntryId,
          pageLeft: nextLeft,
          pageRight: nextRight,
          totalPages: Math.max(last.totalPages, nextRight + 10),
          date: last.date,
          location: last.location,
          weather: last.weather,
          isFavorite: false,
          leftHtml: incomingNextLeftTopHtml,
          leftTitle: nextParsed.title,
          leftContent: nextParsed.content,
          rightHtml: '<p class="ob-doc-para"><br></p>',
          rightTitle: '',
          rightContent: ''
        });
        return {
          ...prev,
          [activeTemplateId]: {
            ...book,
            spreads: baseSpreads
          }
        };
      }

      // Insert at the top of the next spread's left page and cascade any bottom overflow forward
      const updated = cascadeInsertAtPageStart(
        baseSpreads,
        targetIndex,
        'left',
        incomingNextLeftTopHtml
      );

      return {
        ...prev,
        [activeTemplateId]: {
          ...book,
          spreads: updated
        }
      };
    });

    pendingCaretRef.current = {
      targetEntryId: nextEntryId,
      targetSide: 'left',
      placeAtStart: true
    };

    setHoveredCorner(null);
    setSelectionBubble(null);

    setFlipState({
      active: true,
      phase: 'idle',
      direction: 'next',
      fromIndex: currentIndex,
      toIndex: targetIndex
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlipState((prev) => (prev.active ? { ...prev, phase: 'turning' } : prev));
      });
    });

    if (flipFallbackRef.current) clearTimeout(flipFallbackRef.current);
    flipFallbackRef.current = setTimeout(() => {
      completePageTurn(targetIndex, 'next');
    }, 940);

    triggerToast('Page full — turned to next spread');
  };

  // --- APPEND NEW BLANK SPREAD ---
  const handleAddNewSpread = () => {
    if (flipState.active) return;
    const last = entries[entries.length - 1];
    const nextLeft = last.pageRight + 1;
    const nextRight = last.pageRight + 2;
    const newSpread = {
      id: `pg-${Date.now()}`,
      pageLeft: nextLeft,
      pageRight: nextRight,
      totalPages: Math.max(last.totalPages, nextRight + 10),
      date: 'Friday, 20 November 2026',
      location: 'Study Desk',
      weather: 'Clear Sky • 20°C',
      isFavorite: false,
      leftTitle: '',
      leftContent: '',
      rightTitle: 'Untitled Entry',
      rightContent: 'Start writing here...'
    };

    setBooksByTemplate((prev) => {
      const book = prev[activeTemplateId];
      return {
        ...prev,
        [activeTemplateId]: {
          ...book,
          spreads: [...book.spreads, newSpread]
        }
      };
    });

    const targetIndex = entries.length;
    setTimeout(() => {
      setFlipState({
        active: true,
        phase: 'idle',
        direction: 'next',
        fromIndex: currentIndex,
        toIndex: targetIndex
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlipState((prev) => (prev.active ? { ...prev, phase: 'turning' } : prev));
        });
      });
      flipFallbackRef.current = setTimeout(() => {
        completePageTurn(targetIndex, 'next');
      }, 940);
    }, 30);

    triggerToast(`Added Pages ${nextLeft}–${nextRight}`);
  };

  // --- 3D PAGE FLIP ENGINE ---
  const completePageTurn = (targetIndex, direction) => {
    if (flipFallbackRef.current) {
      clearTimeout(flipFallbackRef.current);
      flipFallbackRef.current = null;
    }
    setCurrentIndex(targetIndex);
    setFlipState({
      active: false,
      phase: 'idle',
      direction,
      fromIndex: targetIndex,
      toIndex: targetIndex
    });
  };

  const handleTurnPage = (direction) => {
    if (flipState.active) return;
    if (direction === 'next' && currentIndex >= entries.length - 1) {
      triggerToast('End of book — click "+ Page" to add a new spread');
      return;
    }
    if (direction === 'prev' && currentIndex <= 0) {
      triggerToast('You are on the opening spread');
      return;
    }

    const targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    setHoveredCorner(null);
    setSelectionBubble(null);

    setFlipState({
      active: true,
      phase: 'idle',
      direction,
      fromIndex: currentIndex,
      toIndex: targetIndex
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlipState((prev) => (prev.active ? { ...prev, phase: 'turning' } : prev));
      });
    });

    if (flipFallbackRef.current) clearTimeout(flipFallbackRef.current);
    flipFallbackRef.current = setTimeout(() => {
      completePageTurn(targetIndex, direction);
    }, 940);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isEditingText =
        activeEl?.tagName === 'INPUT' ||
        activeEl?.tagName === 'TEXTAREA' ||
        activeEl?.isContentEditable;
      if (isEditingText) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleTurnPage('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleTurnPage('prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const toggleFavorite = () => {
    setRibbonBounce(true);
    setTimeout(() => setRibbonBounce(false), 500);
    updateCurrentEntryField('isFavorite', !currentEntry.isFavorite);
    triggerToast(
      !currentEntry.isFavorite ? 'Bookmarked spread with silk ribbon' : 'Removed ribbon bookmark'
    );
  };

  const handleEditorSelectionChange = (side) => {
    activeEditorSideRef.current = side;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      setSelectionBubble(null);
      return;
    }
    const targetEl = side === 'left' ? leftEditorRef.current : rightEditorRef.current;
    const anchorEl = selection.anchorNode?.parentElement;
    if (!targetEl || !anchorEl || !targetEl.contains(anchorEl)) {
      setSelectionBubble(null);
      return;
    }
    const rect = selection.getRangeAt(0).getBoundingClientRect();
    if (rect.width > 0) {
      setSelectionBubble({
        top: Math.max(16, rect.top - 46),
        left: rect.left + rect.width / 2
      });
    }
  };

  const applyQuickFormat = (tag) => {
    const side = activeEditorSideRef.current || 'right';
    const el = side === 'left' ? leftEditorRef.current : rightEditorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      triggerToast('Highlight text on either page first');
      return;
    }

    if (tag === 'bold') {
      document.execCommand('bold', false);
    } else if (tag === 'italic') {
      document.execCommand('italic', false);
    } else if (tag === 'highlight') {
      const range = selection.getRangeAt(0);
      const existingMark = range.commonAncestorContainer?.parentElement?.closest('mark');
      if (existingMark) {
        const parent = existingMark.parentNode;
        while (existingMark.firstChild) parent.insertBefore(existingMark.firstChild, existingMark);
        parent.removeChild(existingMark);
      } else {
        const mark = document.createElement('mark');
        mark.className = 'ob-doc-highlight';
        try {
          range.surroundContents(mark);
        } catch {
          document.execCommand('hiliteColor', false, 'rgba(251, 191, 36, 0.35)');
        }
      }
    } else if (tag === 'quote') {
      document.execCommand('formatBlock', false, 'BLOCKQUOTE');
    }

    if (side === 'left') {
      updateLeftHtml(el.innerHTML);
    } else {
      updateRightHtml(el.innerHTML);
    }
    setSelectionBubble(null);
  };

  const getPaperPatternStyle = (isLeft = false) => {
    const baseBg = isLeft ? theme.paperLeftBg : theme.paperBg;
    if (paperStyle === 'ruled') {
      return {
        backgroundColor: baseBg,
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, ${theme.lineColor} 31px, ${theme.lineColor} 32px)`,
        backgroundSize: '100% 32px',
        backgroundPosition: '0 24px'
      };
    }
    if (paperStyle === 'dots') {
      return {
        backgroundColor: baseBg,
        backgroundImage: `radial-gradient(${theme.lineColor} 1.35px, transparent 1.35px)`,
        backgroundSize: '24px 32px',
        backgroundPosition: '12px 24px'
      };
    }
    return { backgroundColor: baseBg };
  };

  const activeVisualIndex = flipState.active ? flipState.toIndex : currentIndex;
  const baseLeftEntry =
    flipState.active && flipState.direction === 'next'
      ? entries[flipState.fromIndex]
      : entries[activeVisualIndex];
  const baseRightEntry =
    flipState.active && flipState.direction === 'prev'
      ? entries[flipState.fromIndex]
      : entries[activeVisualIndex];

  const leftStackWidth = 6 + activeVisualIndex * 4;
  const rightStackWidth = 6 + (entries.length - 1 - activeVisualIndex) * 4;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden select-none transition-colors duration-700 flex flex-col justify-between"
      style={{
        background: theme.deskGradient,
        fontFamily: "'Lora', Georgia, serif"
      }}
      onClick={() => {
        if (activePopover) setActivePopover(null);
      }}
    >
      {/* Embedded Fonts & 3D Book Physics */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap');
        /* Native ContentEditable Editorial Typography & Strict 32px Baseline Rhythm */
        .ob-native-editor {
          font-family: 'Lora', Georgia, serif;
          font-size: 15.5px;
          line-height: 32px;
        }
        .ob-native-editor:empty::before {
          content: attr(data-placeholder);
          opacity: 0.42;
          font-style: italic;
          pointer-events: none;
          line-height: 32px;
        }
        .ob-native-editor h1,
        .ob-native-editor h2,
        .ob-doc-heading {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 21px;
          font-weight: 600;
          line-height: 32px;
          letter-spacing: -0.015em;
          margin: 0;
          padding: 0;
        }
        .ob-native-editor p,
        .ob-native-editor div,
        .ob-doc-para {
          margin: 0;
          padding: 0;
          min-height: 32px;
          line-height: 32px;
        }
        .ob-native-editor blockquote {
          border-left: 2.5px solid rgba(184, 93, 67, 0.55);
          padding-left: 14px;
          margin: 0;
          line-height: 32px;
          font-style: italic;
          opacity: 0.9;
        }
        .ob-doc-highlight {
          background-color: rgba(245, 198, 92, 0.38);
          color: inherit;
          padding: 0 3px;
          border-radius: 3px;
        }
        .ob-native-editor ::selection {
          background: rgba(217, 155, 82, 0.28);
        }

        .cloth-texture {
          background-image: 
            repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 3px),
            repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 3px);
        }

        .paper-grain::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.25;
          background-image: radial-gradient(rgba(120, 100, 80, 0.12) 1px, transparent 0);
          background-size: 16px 16px;
        }

        .book-perspective {
          perspective: 2400px;
          perspective-origin: 50% 48%;
        }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .page-leaf-3d {
          will-change: transform;
          transition: transform 880ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        @keyframes paperArchNext {
          0% { transform: translate3d(0, 0, 0.5px); }
          48% { transform: translate3d(-2px, -3px, 14px); }
          100% { transform: translate3d(0, 0, 0.5px); }
        }
        @keyframes paperArchPrev {
          0% { transform: translate3d(0, 0, 0.5px); }
          48% { transform: translate3d(2px, -3px, 14px); }
          100% { transform: translate3d(0, 0, 0.5px); }
        }
        @keyframes castShadowSmooth {
          0% { opacity: 0; }
          48% { opacity: 0.42; }
          82% { opacity: 0.14; }
          100% { opacity: 0; }
        }
        @keyframes leafSheenPeak {
          0% { opacity: 0.15; }
          50% { opacity: 0.85; }
          100% { opacity: 0.15; }
        }
        .animate-arch-next { animation: paperArchNext 880ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-arch-prev { animation: paperArchPrev 880ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-cast-smooth { animation: castShadowSmooth 880ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-sheen-peak { animation: leafSheenPeak 880ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }

        @keyframes ribbonPull {
          0% { transform: translateY(0); }
          40% { transform: translateY(10px); }
          75% { transform: translateY(-3px); }
          100% { transform: translateY(0); }
        }
        .animate-ribbon { animation: ribbonPull 0.48s cubic-bezier(0.34, 1.56, 0.64, 1); }
      `}</style>

      {/* --- AMBIENT SUNLIT WINDOW BLINDS --- */}
      <div
        className={`pointer-events-none fixed inset-0 overflow-hidden transition-opacity duration-700 ${theme.windowBlindOpacity}`}
      >
        <div
          className="absolute -top-16 -left-20 w-[440px] h-[520px] -skew-y-12 blur-2xl"
          style={{
            background: `linear-gradient(135deg, ${theme.windowTint} 0%, transparent 75%)`
          }}
        />
      </div>

      {/* --- 1. TOP MINIMAL WRITING HEADER --- */}
      <header className="relative z-30 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-3.5 pb-1.5 flex flex-wrap items-center justify-between gap-2.5 font-ui">
        {/* Left: Shelf & Volume Title */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => triggerToast('Bookshelf Archive')}
            className={`group flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all border shadow-sm cursor-pointer ${
              lighting === 'candle'
                ? 'bg-[#382C23]/90 text-[#EADBC8] border-[#544336] hover:bg-[#46372C]'
                : 'bg-[#FAF6EE]/90 text-[#4D443B] border-[#E2D8C8] hover:bg-white'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Shelf</span>
          </button>

          <div className="flex items-center gap-2 pl-1">
            <span className="w-6 h-6 rounded-full bg-[#E6DFD1] flex items-center justify-center text-[#5D6B59]">
              <BookOpen className="w-3.5 h-3.5" />
            </span>
            <div>
              <span
                className={`font-editorial italic text-base sm:text-lg tracking-tight block leading-none ${
                  lighting === 'candle' ? 'text-[#EFE4D4]' : 'text-[#3A332C]'
                }`}
              >
                Open Book
              </span>
              <span
                className={`text-[10px] tracking-wide ${
                  lighting === 'candle' ? 'text-[#B8A592]' : 'text-[#7A6F63]'
                }`}
              >
                {activeBook.bookTitle} • p. {entries[activeVisualIndex].pageLeft}–
                {entries[activeVisualIndex].pageRight}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Writing Template Switcher */}
        <div
          className={`flex items-center p-1 rounded-full border shadow-sm overflow-x-auto max-w-full ${
            lighting === 'candle'
              ? 'bg-[#33271E]/90 border-[#4E3D30]'
              : 'bg-[#EFE8DA]/90 border-[#DFD4C2]'
          }`}
          role="tablist"
          aria-label="Writing Mode"
        >
          {[
            { id: 'diary', label: 'Diary', icon: Feather },
            { id: 'notebook', label: 'Notebook', icon: BookOpen },
            { id: 'cookbook', label: 'Cookbook', icon: Utensils },
            { id: 'storybook', label: 'Storybook', icon: Feather }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTemplateId === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleSelectTemplate(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? lighting === 'candle'
                      ? 'bg-[#C98A4B] text-[#1E150E] shadow-sm'
                      : 'bg-[#FCF9F2] text-[#3B332B] shadow-sm'
                    : lighting === 'candle'
                    ? 'text-[#B8A592] hover:text-[#EFE4D4]'
                    : 'text-[#74695D] hover:text-[#3B332B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Ambient Lighting Switcher */}
        <div
          className={`flex items-center p-1 rounded-full border shadow-sm ${
            lighting === 'candle'
              ? 'bg-[#33271E]/90 border-[#4E3D30]'
              : 'bg-[#EFE8DA]/90 border-[#DFD4C2]'
          }`}
        >
          {Object.values(LIGHTING_MODES).map((mode) => {
            const Icon = mode.icon;
            const isActive = lighting === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setLighting(mode.id)}
                title={`${mode.label} Lighting`}
                className={`p-1.5 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? lighting === 'candle'
                      ? 'bg-[#C98A4B] text-[#1E150E]'
                      : 'bg-[#FCF9F2] text-[#3B332B] shadow-2xs'
                    : lighting === 'candle'
                    ? 'text-[#B8A592]'
                    : 'text-[#74695D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>
      </header>

      {/* --- 2. CENTERPIECE: PURE WRITING OPEN BOOK SPREAD --- */}
      <main className="relative z-20 flex-1 flex items-center justify-center px-3 sm:px-8 py-2 sm:py-4">
        <div className="relative w-full max-w-[1160px]">
          {/* Desk Shadow */}
          <div
            className="absolute -inset-x-3 -bottom-5 top-4 rounded-[28px] blur-2xl pointer-events-none"
            style={{
              background:
                lighting === 'candle' ? 'rgba(0, 0, 0, 0.72)' : 'rgba(72, 56, 38, 0.22)'
            }}
          />

          {/* CLOTH-BOUND HARDCOVER CASING */}
          <div
            className="relative rounded-[22px] p-2.5 sm:p-3.5 md:p-4 cloth-texture transition-colors duration-500 shadow-2xl"
            style={{
              backgroundColor: cover.outer,
              boxShadow: `
                0 22px 45px -12px rgba(42, 32, 21, 0.35),
                inset 0 1px 1px rgba(255, 255, 255, 0.35),
                inset 0 -2px 4px rgba(0, 0, 0, 0.2)
              `,
              border: `1px solid ${cover.border}`
            }}
          >
            {/* Perimeter Stitching */}
            <div
              className="pointer-events-none absolute inset-1.5 rounded-[18px] border border-dashed opacity-55"
              style={{ borderColor: cover.stitch }}
            />

            {/* SILK RIBBON BOOKMARK */}
            <button
              onClick={toggleFavorite}
              title="Bookmark spread with silk ribbon"
              className={`group absolute -top-3 right-[44%] sm:right-[46%] z-50 flex flex-col items-center cursor-pointer focus:outline-none ${
                ribbonBounce ? 'animate-ribbon' : ''
              }`}
            >
              <div
                className="w-7 sm:w-8 transition-all duration-300 shadow-md flex flex-col items-center justify-end pb-2"
                style={{
                  height: currentEntry.isFavorite ? '68px' : '46px',
                  backgroundColor: cover.ribbon,
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)',
                  boxShadow: '2px 4px 8px rgba(0,0,0,0.22)'
                }}
              >
                <Heart
                  className={`w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110 ${
                    currentEntry.isFavorite ? 'fill-amber-100 text-amber-100' : 'text-white/75'
                  }`}
                />
              </div>
            </button>

            {/* TWO-PAGE 3D SPREAD */}
            <div className="relative flex flex-col lg:flex-row rounded-[14px] overflow-visible book-perspective">
              {/* Left & Right Stacked Page Edges */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-1.5 bottom-1.5 rounded-l-md pointer-events-none transition-all duration-500"
                style={{
                  left: `-${leftStackWidth}px`,
                  width: `${leftStackWidth}px`,
                  background:
                    'repeating-linear-gradient(to right, #E6DEC8 0px, #F7F2E6 1.5px, #DDD3BC 3px)'
                }}
              />
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-1.5 bottom-1.5 rounded-r-md pointer-events-none transition-all duration-500"
                style={{
                  right: `-${rightStackWidth}px`,
                  width: `${rightStackWidth}px`,
                  background:
                    'repeating-linear-gradient(to left, #E6DEC8 0px, #F7F2E6 1.5px, #DDD3BC 3px)'
                }}
              />

              {/* BASE LEFT PAGE */}
              <section
                className="relative w-full lg:w-1/2 min-h-[490px] sm:min-h-[560px] lg:min-h-[590px] p-6 sm:p-9 lg:p-10 rounded-t-[12px] lg:rounded-l-[12px] lg:rounded-tr-none paper-grain transition-colors duration-500"
                style={{
                  ...getPaperPatternStyle(true),
                  color: theme.inkColor,
                  boxShadow:
                    'inset -18px 0 28px -18px rgba(45, 34, 22, 0.22), inset 1px 0 0 rgba(255,255,255,0.6)'
                }}
              >
                <LeftPageSurface
                  entry={baseLeftEntry}
                  theme={theme}
                  cover={cover}
                  paperStyle={paperStyle}
                  leftEditorRef={leftEditorRef}
                  pendingCaretRef={pendingCaretRef}
                  onUpdateEntryField={updateCurrentEntryField}
                  onUpdateLeftHtml={updateLeftHtml}
                  onOverflowToRightPage={handleOverflowLeftToRight}
                  onSelectionChange={handleEditorSelectionChange}
                  readOnly={flipState.active}
                />

                {flipState.active && flipState.phase === 'turning' && (
                  <div
                    className="pointer-events-none absolute inset-0 rounded-t-[12px] lg:rounded-l-[12px] lg:rounded-tr-none animate-cast-smooth"
                    style={{
                      background:
                        'linear-gradient(to left, rgba(25, 18, 10, 0.38) 0%, rgba(25, 18, 10, 0.08) 45%, transparent 100%)'
                    }}
                  />
                )}

                {currentIndex > 0 && !flipState.active && (
                  <button
                    type="button"
                    onClick={() => handleTurnPage('prev')}
                    onMouseEnter={() => setHoveredCorner('prev')}
                    onMouseLeave={() => setHoveredCorner(null)}
                    aria-label="Turn to previous page"
                    className="group absolute bottom-0 left-0 w-16 h-16 z-30 cursor-pointer focus:outline-none overflow-hidden rounded-bl-[12px]"
                  >
                    <span
                      className="block absolute bottom-0 left-0 transition-all duration-350 ease-out"
                      style={{
                        width: hoveredCorner === 'prev' ? '52px' : '22px',
                        height: hoveredCorner === 'prev' ? '52px' : '22px',
                        background:
                          'linear-gradient(45deg, rgba(215, 203, 182, 0.95) 0%, rgba(248, 243, 233, 0.98) 48%, rgba(160, 145, 125, 0.35) 52%, transparent 55%)',
                        borderTopRightRadius: '8px'
                      }}
                    />
                  </button>
                )}
              </section>

              {/* CENTRAL STITCHED SPINE */}
              <div
                aria-hidden="true"
                className="hidden lg:flex flex-col items-center justify-between w-0 relative z-30 pointer-events-none"
              >
                <div
                  className="absolute inset-y-0 -left-7 w-14"
                  style={{
                    background:
                      'linear-gradient(to right, transparent 0%, rgba(38, 28, 18, 0.08) 32%, rgba(28, 20, 12, 0.28) 50%, rgba(38, 28, 18, 0.08) 68%, transparent 100%)'
                  }}
                />
                <div className="absolute inset-y-0 w-[1px] bg-stone-900/25" />
                <div className="relative h-full py-12 flex flex-col justify-between items-center">
                  {[0, 1, 2, 3, 4].map((stitch) => (
                    <div
                      key={stitch}
                      className="w-2.5 h-[2px] rounded-full bg-stone-700/35 shadow-2xs"
                    />
                  ))}
                </div>
              </div>

              {/* BASE RIGHT PAGE */}
              <section
                className="relative w-full lg:w-1/2 min-h-[500px] sm:min-h-[560px] lg:min-h-[590px] p-6 sm:p-9 lg:p-10 rounded-b-[12px] lg:rounded-r-[12px] lg:rounded-bl-none paper-grain transition-all duration-500"
                style={{
                  ...getPaperPatternStyle(false),
                  color: theme.inkColor,
                  boxShadow:
                    'inset 18px 0 28px -18px rgba(45, 34, 22, 0.22), inset -1px 0 0 rgba(255,255,255,0.5)'
                }}
              >
                <RightPageSurface
                  entry={baseRightEntry}
                  theme={theme}
                  cover={cover}
                  paperStyle={paperStyle}
                  rightEditorRef={rightEditorRef}
                  pendingCaretRef={pendingCaretRef}
                  onUpdateRightHtml={updateRightHtml}
                  onOverflowNextSpread={handleOverflowRightToNextSpread}
                  onApplyFormat={applyQuickFormat}
                  onSelectionChange={handleEditorSelectionChange}
                  readOnly={flipState.active}
                />

                {flipState.active && flipState.phase === 'turning' && (
                  <div
                    className="pointer-events-none absolute inset-0 rounded-b-[12px] lg:rounded-r-[12px] lg:rounded-bl-none animate-cast-smooth"
                    style={{
                      background:
                        'linear-gradient(to right, rgba(25, 18, 10, 0.38) 0%, rgba(25, 18, 10, 0.08) 45%, transparent 100%)'
                    }}
                  />
                )}

                {currentIndex < entries.length - 1 && !flipState.active && (
                  <button
                    type="button"
                    onClick={() => handleTurnPage('next')}
                    onMouseEnter={() => setHoveredCorner('next')}
                    onMouseLeave={() => setHoveredCorner(null)}
                    aria-label="Turn to next page"
                    className="group absolute bottom-0 right-0 w-16 h-16 z-30 cursor-pointer focus:outline-none overflow-hidden rounded-br-[12px]"
                  >
                    <span
                      className="block absolute bottom-0 right-0 transition-all duration-350 ease-out"
                      style={{
                        width: hoveredCorner === 'next' ? '52px' : '22px',
                        height: hoveredCorner === 'next' ? '52px' : '22px',
                        background:
                          'linear-gradient(315deg, rgba(215, 203, 182, 0.95) 0%, rgba(248, 243, 233, 0.98) 48%, rgba(160, 145, 125, 0.35) 52%, transparent 55%)',
                        borderTopLeftRadius: '8px'
                      }}
                    />
                  </button>
                )}
              </section>

              {/* 3D DOUBLE-SIDED TURNING LEAF (NEXT) */}
              {flipState.active && flipState.direction === 'next' && (
                <div
                  aria-hidden="true"
                  onTransitionEnd={(e) => {
                    if (e.propertyName === 'transform' && flipState.phase === 'turning') {
                      completePageTurn(flipState.toIndex, 'next');
                    }
                  }}
                  className="hidden lg:block absolute top-0 bottom-0 right-0 w-1/2 z-40 pointer-events-none preserve-3d page-leaf-3d"
                  style={{
                    transformOrigin: 'left center',
                    transform:
                      flipState.phase === 'turning'
                        ? 'translateZ(2px) rotateY(-180deg)'
                        : 'translateZ(2px) rotateY(-6deg)'
                  }}
                >
                  <div
                    className={`relative w-full h-full preserve-3d ${
                      flipState.phase === 'turning' ? 'animate-arch-next' : ''
                    }`}
                  >
                    <div
                      className="absolute inset-0 p-6 sm:p-9 lg:p-10 rounded-r-[12px] paper-grain backface-hidden overflow-hidden"
                      style={{
                        ...getPaperPatternStyle(false),
                        color: theme.inkColor
                      }}
                    >
                      <RightPageSurface
                        entry={entries[flipState.fromIndex]}
                        theme={theme}
                        cover={cover}
                        paperStyle={paperStyle}
                        readOnly
                      />
                      <div
                        className={`pointer-events-none absolute inset-0 ${
                          flipState.phase === 'turning' ? 'animate-sheen-peak' : 'opacity-20'
                        }`}
                        style={{
                          background:
                            'linear-gradient(to right, rgba(35, 25, 15, 0.26) 0%, rgba(255, 255, 255, 0.28) 22%, transparent 58%, rgba(35, 25, 15, 0.14) 100%)'
                        }}
                      />
                    </div>

                    <div
                      className="absolute inset-0 p-6 sm:p-9 lg:p-10 rounded-l-[12px] paper-grain backface-hidden overflow-hidden"
                      style={{
                        transform: 'rotateY(180deg)',
                        ...getPaperPatternStyle(true),
                        color: theme.inkColor
                      }}
                    >
                      <LeftPageSurface
                        entry={entries[flipState.toIndex]}
                        theme={theme}
                        cover={cover}
                        paperStyle={paperStyle}
                        readOnly
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 3D DOUBLE-SIDED TURNING LEAF (PREV) */}
              {flipState.active && flipState.direction === 'prev' && (
                <div
                  aria-hidden="true"
                  onTransitionEnd={(e) => {
                    if (e.propertyName === 'transform' && flipState.phase === 'turning') {
                      completePageTurn(flipState.toIndex, 'prev');
                    }
                  }}
                  className="hidden lg:block absolute top-0 bottom-0 left-0 w-1/2 z-40 pointer-events-none preserve-3d page-leaf-3d"
                  style={{
                    transformOrigin: 'right center',
                    transform:
                      flipState.phase === 'turning'
                        ? 'translateZ(2px) rotateY(180deg)'
                        : 'translateZ(2px) rotateY(6deg)'
                  }}
                >
                  <div
                    className={`relative w-full h-full preserve-3d ${
                      flipState.phase === 'turning' ? 'animate-arch-prev' : ''
                    }`}
                  >
                    <div
                      className="absolute inset-0 p-6 sm:p-9 lg:p-10 rounded-l-[12px] paper-grain backface-hidden overflow-hidden"
                      style={{
                        ...getPaperPatternStyle(true),
                        color: theme.inkColor
                      }}
                    >
                      <LeftPageSurface
                        entry={entries[flipState.fromIndex]}
                        theme={theme}
                        cover={cover}
                        paperStyle={paperStyle}
                        readOnly
                      />
                    </div>

                    <div
                      className="absolute inset-0 p-6 sm:p-9 lg:p-10 rounded-r-[12px] paper-grain backface-hidden overflow-hidden"
                      style={{
                        transform: 'rotateY(-180deg)',
                        ...getPaperPatternStyle(false),
                        color: theme.inkColor
                      }}
                    >
                      <RightPageSurface
                        entry={entries[flipState.toIndex]}
                        theme={theme}
                        cover={cover}
                        paperStyle={paperStyle}
                        readOnly
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* --- 3. BOTTOM MINIMAL WRITING DOCK --- */}
      <footer className="relative z-30 w-full flex flex-col items-center justify-center pb-4 pt-1.5 px-4 font-ui">
        {/* Popover: Paper & Cover Material */}
        {activePopover === 'paper' && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-2.5 p-2.5 rounded-2xl bg-[#FCF9F2]/95 backdrop-blur-md border border-[#DFD5C3] shadow-xl flex flex-wrap items-center gap-2 text-xs text-[#433B33]"
          >
            {[
              { id: 'ruled', label: 'Ruled' },
              { id: 'dots', label: 'Dot Grid' },
              { id: 'blank', label: 'Blank' }
            ].map((style) => (
              <button
                key={style.id}
                onClick={() => {
                  setPaperStyle(style.id);
                  setActivePopover(null);
                }}
                className={`px-3 py-1.5 rounded-xl font-medium cursor-pointer ${
                  paperStyle === style.id ? 'bg-[#463E36] text-[#FAF6EE]' : 'hover:bg-[#EFE8DA]'
                }`}
              >
                {style.label}
              </button>
            ))}
            <div className="h-4 w-[1px] bg-stone-300 mx-1" />
            {Object.values(COVER_COLORS).map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setCoverColor(c.id);
                  setActivePopover(null);
                }}
                title={c.name}
                className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                  coverColor === c.id ? 'scale-110 border-[#3A332C]' : 'border-white/70'
                }`}
                style={{ backgroundColor: c.swatch }}
              />
            ))}
          </div>
        )}

        {/* Main Floating Pill Dock */}
        <div
          onClick={(e) => e.stopPropagation()}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-full border shadow-xl backdrop-blur-md transition-colors duration-500 ${
            lighting === 'candle'
              ? 'bg-[#362920]/90 border-[#544133] text-[#EADBC8]'
              : 'bg-[#FCF9F2]/92 border-[#E0D5C3] text-[#4A4138]'
          }`}
        >
          {/* Prev Page */}
          <button
            onClick={() => handleTurnPage('prev')}
            disabled={currentIndex === 0 || flipState.active}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium disabled:opacity-35 hover:bg-black/5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>

          <div className="h-4 w-[1px] bg-current opacity-15" />

          {/* Paper & Cover Material */}
          <button
            onClick={() => setActivePopover(activePopover === 'paper' ? null : 'paper')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium hover:bg-black/5 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Paper & Cover</span>
          </button>

          {/* Append New Spread */}
          <button
            onClick={handleAddNewSpread}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-black/5 hover:bg-black/10 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Spread</span>
          </button>

          <div className="h-4 w-[1px] bg-current opacity-15" />

          {/* Next Page */}
          <button
            onClick={() => handleTurnPage('next')}
            disabled={currentIndex === entries.length - 1 || flipState.active}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium disabled:opacity-35 hover:bg-black/5 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* --- FLOATING WYSIWYG SELECTION BUBBLE --- */}
      {selectionBubble && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="fixed z-50 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-full bg-[#2E2721] text-[#FAF5EC] shadow-xl border border-stone-600/40 font-ui text-xs"
          style={{
            top: selectionBubble.top,
            left: selectionBubble.left
          }}
        >
          <button
            type="button"
            onClick={() => applyQuickFormat('bold')}
            title="Bold"
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => applyQuickFormat('italic')}
            title="Italic"
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => applyQuickFormat('highlight')}
            title="Highlight"
            className="p-1.5 rounded-full hover:bg-white/15 text-amber-300 cursor-pointer"
          >
            <Highlighter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => applyQuickFormat('quote')}
            title="Quote"
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* --- SUBTLE TOAST FEEDBACK --- */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#2E2721]/95 text-[#FAF5EC] text-xs font-ui shadow-lg border border-white/10 backdrop-blur-sm">
          {toastMessage}
        </div>
      )}
    </div>
  );
}