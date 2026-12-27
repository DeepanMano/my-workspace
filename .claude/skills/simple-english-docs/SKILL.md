---
name: simple-english-docs
description: Rewrites long, awkward or AI-sounding documents into Simplified Technical English in the style of ASD-STE100, and presents them as a clear visual HTML page. Use it whenever Claude writes or revises a document, report, plan, guide, explainer or HTML artifact for this user, and whenever the user says "simplify", "too verbose", "hard to understand", "STE", "STE100", "simple English", "plain English" or "make it visual". Do not use it for code, commit messages or short chat replies.
---

# Simple English documents

The reader must understand the page on the first read, also when English is their
second language. Two things do this: controlled language, and a picture where the
content has a shape.

ASD-STE100 is a standard for technical documents. It has writing rules and an
approved dictionary. This skill applies the main writing rules. It does not include
the dictionary, which ASD supplies. Thus, call the result "STE style". Do not call it
"STE100 compliant".

## Workflow

1. **Collect the facts.** List each number, date, name, condition, warning and
   decision in the source. The rewrite must keep all of them. Short text that lost a
   condition is wrong, not simple.
2. **Find the answer.** Write one sentence that gives the result or the decision.
   This sentence becomes the title or the first line.
3. **Choose a form for each part** (see the table below).
4. **Write in STE style** (see the rules below). Write from the fact list. Do not
   edit the old sentences word by word, because that keeps their awkward structure.
5. **Build the page.** Use `assets/base.css` as the start for the styles, unless the
   project or the artifact has its own design. Put the CSS in the page.
6. **Check the text.** Run
   `node <skill folder>/scripts/ste-check.mjs <file.html or file.md>`.
   Correct each `LONG` and `CONTRACTION` result. Examine the other results: they are
   hints, and some are correct as they are.
7. **Compare with the fact list.** Make sure that no fact changed and that no new
   claim came in.
8. **Look at the page** at 1200 px and at 390 px, if a browser is available.

If the source is an artifact, read the live version first and publish to the same
artifact. Get approval before you replace a page that other people wrote.

## Writing rules

| Rule | Reason |
|---|---|
| An instruction has a maximum of 20 words. Other sentences have a maximum of 25. | The reader keeps the full sentence in mind. |
| Write one instruction in each sentence. Start it with the verb. | The reader can do it, then continue. |
| Put the condition first: "If the backup fails, stop the update." | The reader knows if the step applies. |
| Use the active voice. Name the person or part that does the action. | Nobody has to guess who is responsible. |
| Use simple tenses: present, past, future. | They translate correctly. |
| Use one word for one meaning. If you write "shop", do not change to "store" or "outlet". | A new word looks like a new thing. |
| Use a maximum of three nouns together. "Database backup" is good. "Cloud database backup schedule policy" is not. | Long groups have more than one meaning. |
| Keep "the", "a", "that" and the verb. Do not write in note form. | Missing words cause wrong readings. |
| Write one topic in each paragraph, with a maximum of six sentences. | The reader can find it again. |
| Use a vertical list for three or more parallel items. | Lists are quicker to scan. |
| Put a warning before the step that it applies to. Start with the command, then give the risk. | A late warning does not help. |

Do not use contractions, idioms, slogans or empty words such as "robust",
"seamless", "leverage" and "it is important to note". See
`references/word-swaps.md` for replacements.

Technical names stay as they are: product names, UI labels, code, units, legal terms.
Explain a technical name one time, where it first occurs, if the reader may not know
it. Do not change quoted text.

**Example**

Before: "It's worth noting that leveraging a managed database offering could
potentially provide significantly enhanced resilience, although costs will be
somewhat higher."

After: "A managed database costs ₹1,650 more each month. It can restore the data to
any minute in the last seven days."

If the source has no number, do not invent one. Write what is not known.

## Form for each part

| Content | Form |
|---|---|
| One result or decision | Title or large number |
| Steps in sequence | Numbered steps |
| One measure for many items | Bars |
| Change across a range, or a crossing point | Line chart, with the point labelled |
| Items with different attributes | Table |
| Parts that connect | Diagram with arrows |
| Result that depends on the reader's numbers | Small calculator with example values |
| Reason or explanation | One short paragraph |

Show each fact one time. If a chart shows the numbers, do not repeat them in a table.
Do not add a picture that only decorates. A picture must answer a question.

## Page structure

1. The answer, with one main picture.
2. What the reader must do or decide.
3. The details, under headings that say the result ("Five shops pay for the server"),
   not the subject ("Cost analysis").
4. Assumptions and sources. Mark each estimate beside its number, because readers
   often do not get to the end.

Each page must work on a phone, in light and dark viewers, and without hover. Do not
use colour alone to give a meaning: add a word or a sign.
