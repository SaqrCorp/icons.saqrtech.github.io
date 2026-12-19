# Task first: what people say about icon sites, and the catalogue measured

Read and measured 2026-12-16, for the owner's rule "Task first" (`.github/CONTRIBUTING.md`). Karim, owner of Saqr
Tech, in his words: "users usually don't care about content more than getting their stuff done; they don't care
what you say about your product, they want their stuff done. Add this as an important philosophy; the same applies
to Saqr products." Also: "check users' feedback about such services and apply that too."

This note may name other products. The site never does.

## Sources

Each was accessed on 2026-12-16. "Full page" means the page itself was read; "snippet" means only the search
result text was seen (the page was not opened, or refused the request), so the quote may be cut. A Reddit
post's year marked "about" is read from the order of its post ID, not from the page.

| Source                                                                                             | Date                      | Read                            | What people praise or complain about                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------- | ------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| https://lucide.dev/icons/                                                                          | live page                 | Full page                       | The page opens on a search and the grid. A customizer (color, stroke width, size) sits beside it. A shortcut list: Ctrl+K or / to search, Shift+click copies an icon's SVG, Ctrl+click copies its name, arrow keys move through the results, Enter opens one, Shift+C copies the selected SVG. |
| https://github.com/lucide-icons/lucide/pull/5035                                                   | opened 2026-10-19, merged | Full page                       | Adds the keyboard shortcuts above. A maintainer: "We should also implement a toast component. It's not very clear what we copy." Copying needs a confirmation that says what was copied.                                                                                                       |
| https://github.com/lucide-icons/lucide/issues/4916                                                 | before 2026-10-19         | Snippet                         | The request behind it: a shortcut to "copy icon raw svg" without opening anything.                                                                                                                                                                                                             |
| https://heroicons.com/                                                                             | live page                 | Full page (text)                | Name, count (316), licence (MIT) and a style switch, then the whole grid; nothing between the visitor and the icons. The copy buttons are drawn by script and did not show in the text read.                                                                                                   |
| https://www.freecodecamp.org/news/how-to-use-svg-icons-in-react-with-react-icons-and-font-awesome/ | undated                   | Snippet                         | On that site: "hover over that icon, where you'll see options to copy that icon as SVG or JSX". Copy on the tile, no page in between.                                                                                                                                                          |
| https://github.com/tailwindlabs/heroicons/issues/862 and /888                                      | undated                   | Snippet                         | Two bug reports that "Copy JSX" on hover copied SVG instead. People use the tile's copy button enough to report it.                                                                                                                                                                            |
| https://blog.sethcorker.com/heroicons-for-copy-and-paste/                                          | 2021-06-22                | Full page                       | "The biggest selling point for me, other than the MIT Licence, is the ability to copy the SVG or JSX directly. You don't have to go to another page, tinker with build steps or make a decision other than which icon you need."                                                               |
| https://www.reddit.com/r/SideProject/comments/1nb1fl7/                                             | about 2025                | Snippet                         | On an icon search that asks for an account: "people are not going to like having to create an account when you can use something like https://lucide.dev/icons/"                                                                                                                               |
| https://www.reddit.com/r/buildinpublic/comments/1nb1gqn/                                           | about 2025                | Snippet                         | Same product: "If its open source why require sign in? You selling data? No thanks."                                                                                                                                                                                                           |
| https://www.reddit.com/r/SideProject/comments/1g8o66d/                                             | about 2024                | Snippet                         | On a site that said "free" and "open source": "It's neither free, nor open source. Absolutely misleading and waste of time."                                                                                                                                                                   |
| https://www.reddit.com/r/svg/comments/1g749t6/                                                     | about 2024                | Snippet                         | Same site: "It's not even free. Very misleading." Claims about the product cost trust; limits stated plainly keep it.                                                                                                                                                                          |
| https://www.reddit.com/r/assholedesign/comments/ohvyau/                                            | about 2021                | Snippet                         | A site that advertises SVG icons that only paying members can download. The limit showed up after the search.                                                                                                                                                                                  |
| https://www.reddit.com/r/webdev/comments/101eo6c/                                                  | about 2023                | Snippet                         | Someone looking for SVGs: "their svg files are not free"; a reply recommends a subscription.                                                                                                                                                                                                   |
| https://www.reddit.com/r/web_design/comments/74v5bp/                                               | about 2017                | Snippet                         | Downloads that carry a duty to credit the author, learned after the fact.                                                                                                                                                                                                                      |
| https://www.reddit.com/r/web_design/comments/v65n6g/                                               | about 2022                | Snippet                         | Praise: "No sign in or anything. Just download via the hot pink download button."                                                                                                                                                                                                              |
| https://www.reddit.com/r/webdev/comments/1f0203t/                                                  | about 2024                | Snippet                         | A 7,000 icon site with 1,168 votes: "It works with a one click to copy, then drop them into your projects."                                                                                                                                                                                    |
| https://www.reddit.com/r/web_design/comments/16pa3v6/                                              | about 2023                | Snippet                         | An icon search praised because "You can download them with one click".                                                                                                                                                                                                                         |
| https://www.reddit.com/r/buildinpublic/comments/1svz5xv/                                           | about 2026                | Snippet                         | The maker of an icon library on why it grew: "No login screens, no paywalls, no friction. Double-click to copy." (The maker's own claim.)                                                                                                                                                      |
| https://www.reddit.com/r/webdev/comments/1p72igp/                                                  | about 2025                | Snippet (the page answered 403) | "Lucide icons are fine. Use them. Spending time switching icon libraries because of vibes is peak developer procrastination." People pick a set and want to get on with it.                                                                                                                    |
| https://www.reddit.com/r/nextjs/comments/1hch2y1/                                                  | about 2024                | Snippet                         | "lucide doesn't have all the icons i need": a search that finds nothing needs a way out.                                                                                                                                                                                                       |
| https://iconlibrary.io/                                                                            | live page                 | Snippet                         | Tens of thousands of icons "on one searchable page": the search is the product.                                                                                                                                                                                                                |

## What people want, in short

1. The search on the first screen, ready to type in.
2. Copy the SVG from the grid in one click, and a clear sign of what was copied.
3. No account, no paywall, no limit that appears only after the search. The licence in plain view.
4. Keyboard: a key to reach the search, and a way to copy without the mouse.
5. A way out when nothing matches.

## The catalogue measured

Playwright 1.61.1 with Chromium, on the live site (https://icons.saqrcorp.tech, `main` at e1e4824) and on local
builds of `main` and this branch served with `python3 -m http.server`. Desktop 1280 x 800, phone 390 x 844 (touch).
A step is one thing a person does: scroll, click, or type a word. Seconds are the scripted run from the start of
navigation to the icon on screen, so they show page and search speed, not how long a person takes to read the page
and find the search box; for that, the table gives how far down the search box was when the page opened.

### Before (live site and `main`, the same numbers)

| Task                                 | Desktop EN                           | Desktop AR                                                               | Phone EN                 | Phone AR                   |
| ------------------------------------ | ------------------------------------ | ------------------------------------------------------------------------ | ------------------------ | -------------------------- |
| Search box top when the page opens   | 983 px, below the fold               | 1,092 px, below the fold                                                 | 1,458 px, below the fold | 1,610 px, below the fold   |
| Find "search", "arrow left", "user"  | 3 steps: scroll, click the box, type | 3 steps                                                                  | 3 steps                  | 3 steps                    |
| Find «بحث», «مستخدم»                 |                                      | nothing found                                                            |                          | nothing found              |
| Find «سهم يسار» (arrow left)         |                                      | nothing found («سهم» alone matched the Arrows category, arrow-left 22nd) |                          | nothing found              |
| Copy the SVG, icon on screen         | 2 steps: open the icon, Copy SVG     | 2 steps                                                                  | 2 steps                  | 2 steps                    |
| Download the SVG, icon on screen     | 2 steps: open, Download SVG          | 2 steps                                                                  | 2 steps                  | 2 steps                    |
| Copy a usage snippet, icon on screen | 2 steps: open, Copy                  | 2 steps                                                                  | 2 steps                  | 2 steps                    |
| Landing to SVG copied                | 5 steps                              | 5 steps for an English word; not possible with an Arabic word            | 5 steps                  | 5 steps, English word only |

Scripted seconds, landing to icon on screen: 0.47 to 0.75 s on the live site, 0.19 to 0.27 s locally. The empty
result said "Try a different keyword" with no hint that icon names are English.

### After (this branch, local build)

| Task                                 | Desktop EN                     | Desktop AR                      | Phone EN                   | Phone AR              |
| ------------------------------------ | ------------------------------ | ------------------------------- | -------------------------- | --------------------- |
| Search box top when the page opens   | 432 px, focused                | 487 px, focused                 | 433 px                     | 477 px                |
| Find "search", "arrow left", "user"  | 1 step: type                   | 1 step                          | 2 steps: tap the box, type | 2 steps               |
| Find «بحث», «مستخدم», «سهم يسار»     |                                | 1 step, first result            |                            | 2 steps, first result |
| Copy the SVG, icon on screen         | 1 step: the tile's copy button | 1 step                          | 1 step                     | 1 step                |
| Download the SVG, icon on screen     | 2 steps (unchanged)            | 2 steps                         | 2 steps                    | 2 steps               |
| Copy a usage snippet, icon on screen | 2 steps (unchanged)            | 2 steps                         | 2 steps                    | 2 steps               |
| Landing to SVG copied                | 2 steps                        | 2 steps, Arabic or English word | 3 steps                    | 3 steps               |

Scripted seconds, landing to icon on screen: 0.18 to 0.25 s locally (0.19 to 0.27 s before). Copying from the tile
took 0.05 to 0.07 s against 0.31 to 0.32 s through the dialog. The phone numbers leave out the on-screen keyboard,
which Playwright does not draw; on a real phone it covers the lower half while typing.

## What changed for Saqr Icons

1. **The search is on the first screen.** The hero keeps the name, one line, the licence and the ZIP; the facts and
   the 24-icon sample moved after the catalogue. With a mouse or trackpad the search takes the typing as the page
   opens; not on touch screens (the keyboard would cover the page) or when the address opens an icon.
2. **One click to copy.** Every tile has a copy button in its corner (shown on hover and focus, always on touch),
   and Shift with a click or Enter on a tile does the same. The tile then reads "Copied" with a check, and a status
   line tells screen readers which icon was copied. It copies the same SVG as the dialog's Copy SVG. If the browser
   refuses the clipboard, the dialog opens with the code shown.
3. **Arabic words find icons.** About 140 everyday Arabic words for interface ideas (`website/src/i18n/search-words-ar.ts`)
   each stand for the English words the icons are named and tagged by, with «ال», «لل», «بال» and «و» stripped. The
   Arabic placeholder gives an example, and the Arabic empty result suggests the English name.

## Not done yet, and why

- **Arrow keys through the grid, and copy JSX or download from the tile.** Useful, but each adds behaviour to every
  tile; one step at a time.
- **A customizer beside the grid** (size, stroke, color for every icon at once). The dialog has these controls; a
  global one is a larger change to the page.
- **Arabic words for every icon.** The list covers common interface words only; a word not in it still finds
  icons by Arabic category name, and the empty result says to try the English name.
