# Third-party notices

Tracksy is released under the [MIT License](LICENSE). This repository also redistributes the third-party code and icons listed below, under their own licenses. Each file concerned points back here in a comment.

Dependencies installed by package managers (npm, Go modules, uv) and the Blowfish theme itself, a git submodule in `blog/themes/blowfish`, are not listed: their licenses ship with them.

## App (`app/`)

### Heroicons

- Source: <https://github.com/tailwindlabs/heroicons> (v1.0.6, outline icons `sun`, `moon` and `desktop-computer`)
- License: MIT, see [Heroicons license](#heroicons-license)
- Copyright (c) 2020 Refactoring UI Inc.
- Files: `app/src/components/ThemeToggle/ThemeToggle.tsx` (the icon paths, unmodified)

### Font Awesome Free

- Source: <https://fontawesome.com> (Font Awesome Free 6.7.2, brand icon `github`)
- License: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for icons, see <https://fontawesome.com/license/free>
- Copyright 2024 Fonticons, Inc.
- Files: `app/src/components/Header/Header.tsx` (the icon path, unmodified)
- The GitHub mark is a trademark of GitHub, Inc. It is used only to link to the Tracksy repository on GitHub.

### Bootstrap Icons

- Source: <https://github.com/twbs/icons> (icons `arrow-clockwise` and `play-fill`)
- License: MIT, see [Bootstrap Icons license](#bootstrap-icons-license)
- Copyright (c) 2019-2024 The Bootstrap Authors
- Files: `app/src/components/Charts/LabCharts/Common/RaceControlBar.tsx` (the icon paths, unmodified)

## Blog (`blog/`)

### Blowfish

- Source: <https://github.com/nunocoracao/blowfish> (v3.12.0)
- License: MIT, see [Blowfish license](#blowfish-license)
- Copyright (c) 2022 Nuno Coração (https://nunocoracao.com)
- Files, copied from the theme and modified (each header comment lists the changes):
  - `blog/layouts/decisions/single.html`, from `layouts/_default/single.html`
  - `blog/layouts/partials/header/components/desktop-menu.html`
  - `blog/layouts/partials/header/components/mobile-menu.html`
  - `blog/assets/js/appearance.js`

### Heroicons

- Source: <https://github.com/tailwindlabs/heroicons> (v1.0.6, outline icons `sun`, `moon` and `desktop-computer`)
- License: MIT, see [Heroicons license](#heroicons-license)
- Copyright (c) 2020 Refactoring UI Inc.
- Files: `blog/assets/css/custom.css` (the icons as data URIs, recoloured to black for use as CSS masks)

## License texts

### Blowfish license

```text
The MIT License (MIT)

Copyright (c) 2022 Nuno Coração (https://nunocoracao.com)

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### Heroicons license

```text
MIT License

Copyright (c) 2020 Refactoring UI Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Bootstrap Icons license

```text
The MIT License (MIT)

Copyright (c) 2019-2024 The Bootstrap Authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
