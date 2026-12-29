# Interface

The interface was redesigned on 30 December 2026. The one before it is under the tag `before-redesign`; its variants are in [design-review.html](design-review.html).

## The idea

A cup seen from above stands for one tea session. The colour of the tea is its type, the level is the score, an empty cup with a ring on the bottom has no score. Everything around the cups is quiet: a celadon table, porcelain sheets, cobalt for actions.

## What a person comes for

| Situation | Where | How |
|---|---|---|
| Just drank a tea | the button in the middle of the bar | recent tea, score, save |
| Drinking the same tea again | a session or a tea | "Пью снова", the tea is filled in |
| In a shop | "Чаи" | search or type, own and friends' scores in the list |
| Comparing with a friend | "Друзья" | the biggest arguments first |
| Looking back | "Дневник" | a day in the week or in the unfolded month |
| Choosing what to drink | "Итоги" | best teas, teas by the wished effect |

## Rules

- Nothing lies over the content. Text wraps, it is never cut.
- Touch targets are at least 44 px. The main action is within reach of the thumb.
- A tea is enough to save, the score is one tap. The rest is optional and folded, a folded part shows its summary.
- A form closed by accident opens as it was. Saving waits until a photo is ready.
- An error is shown at the button that caused it and says what to do.
- Motion answers an action, can be interrupted and is off when the system asks for less motion.
- Colours are tokens in `web/src/index.css`, contrast is at least 4.5 to 1 in both themes.

## Parts

| Part | File in `web/src/components` |
|---|---|
| Cup, big cup that moves by the mood | `Cup.tsx`, `MoodCup.tsx` |
| Sheet with a heading, Back and Escape | `Sheet.tsx` |
| Bottom bar | `TabBar.tsx` |
| Week and month | `DayStrip.tsx` |
| Row of a list, swipe | `CupRow.tsx`, `SwipeRow.tsx` |
| Score strip, strength buttons, one of a few | `ScoreSlider.tsx`, `Levels.tsx`, `Seg.tsx` |
| Folded part, folded list | `Part.tsx`, `Fold.tsx` |
| Two scores on one line | `Compare.tsx` |
| Empty screens and reasons | `Notice.tsx` |

## Decided by Claude, easy to change

- Photo, video and voice are hidden from real users until a real AI is connected: its samples would spoil a diary. The demo shows them.
- The mood radar is gone. The mood moves the tea in the big cup and is written in words.
- "Графики" became "Итоги", "Каталог" became "Чаи".
- A new session can be dated yesterday.
