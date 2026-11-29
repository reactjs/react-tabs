---
'react-tabs': major
---

Left and right arrow navigation now follows the tab group's rendered direction, including the HTML `dir` attribute and inherited direction.

If your group needs to stay left-to-right on an RTL page, set `dir="ltr"` on `Tabs` and make sure any CSS `direction` rule agrees.
