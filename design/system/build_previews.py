"""Build component previews for the Pawdopt design system.

Previews use only token variables (var(--name)). After writing, every var()
gets its tokens.json value as a fallback so a preview also renders when opened
on its own. Run: python3 design/system/build_previews.py
"""
import json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'project')
FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap">'
BASE = ('body{margin:0;padding:var(--fluid-space-page-edge);background:var(--background-page);color:var(--text-primary);'
        'font-family:var(--font-body)}*{box-sizing:border-box}'
        'button:focus-visible,a:focus-visible,input:focus-visible{outline:var(--focus-ring);outline-offset:var(--focus-ring-offset)}')

PAW = ('<ellipse cx="29" cy="44" rx="8" ry="10.5" transform="rotate(-22 29 44)" class="paw"/>'
       '<ellipse cx="42.5" cy="31" rx="8" ry="10.5" transform="rotate(-6 42.5 31)" class="paw"/>'
       '<ellipse cx="57.5" cy="31" rx="8" ry="10.5" transform="rotate(6 57.5 31)" class="paw"/>'
       '<ellipse cx="71" cy="44" rx="8" ry="10.5" transform="rotate(22 71 44)" class="paw"/>'
       '<path d="M50 49c12 0 24 12 24 22c0 8-8 12-16 10c-4-1-6-2-8-2s-4 1-8 2c-8 2-16-2-16-10c0-10 12-22 24-22z" class="paw"/>'
       '<ellipse cx="29.6" cy="46" rx="3.6" ry="4.6" transform="rotate(-22 29.6 46)" class="bean"/>'
       '<ellipse cx="42.8" cy="33" rx="3.6" ry="4.6" transform="rotate(-6 42.8 33)" class="bean"/>'
       '<ellipse cx="57.2" cy="33" rx="3.6" ry="4.6" transform="rotate(6 57.2 33)" class="bean"/>'
       '<ellipse cx="70.4" cy="46" rx="3.6" ry="4.6" transform="rotate(22 70.4 46)" class="bean"/>'
       '<path d="M50 58c7 0 13 6 13 11c0 4-4 6-8 5c-2-.5-3.5-1-5-1s-3 .5-5 1c-4 1-8-1-8-5c0-5 6-11 13-11z" class="bean"/>')
LOGO = ('<svg viewBox="0 0 100 100" aria-hidden="true" class="logo">'
        '<rect x="2" y="2" width="96" height="96" rx="28" class="tile"/>' + PAW + '</svg>')
LOGO_CSS = ('.logo .tile{fill:var(--logo-tile);stroke:var(--border-soft);stroke-width:1.5}'
            '.logo .paw{fill:var(--logo-paw)}.logo .bean{fill:var(--logo-bean)}')

DOG = ('<svg viewBox="0 0 120 120" aria-hidden="true" class="dog">'
       '<path d="M22 40C10 46 8 74 20 84C28 78 32 60 34 46Z" class="ear"/><path d="M98 40C110 46 112 74 100 84C92 78 88 60 86 46Z" class="ear"/>'
       '<ellipse cx="60" cy="62" rx="36" ry="34" class="coat"/><ellipse cx="60" cy="78" rx="18" ry="13" class="muzzle"/>'
       '<circle cx="46" cy="58" r="4.5" class="eye"/><circle cx="74" cy="58" r="4.5" class="eye"/>'
       '<circle cx="47.5" cy="56.5" r="1.4" class="glint"/><circle cx="75.5" cy="56.5" r="1.4" class="glint"/>'
       '<path d="M54 72Q60 68 66 72Q63 78 60 78Q57 78 54 72Z" class="eye"/>'
       '<path d="M60 78Q60 84 54 85M60 78Q60 84 66 85" class="mouth"/>'
       '<ellipse cx="38" cy="70" rx="5" ry="3" class="blush"/><ellipse cx="82" cy="70" rx="5" ry="3" class="blush"/></svg>')
DOG_CSS = ('.dog .ear{fill:var(--illo-fur-cocoa)}.dog .coat{fill:var(--illo-fur-honey)}.dog .muzzle{fill:var(--illo-muzzle)}'
           '.dog .eye{fill:var(--text-primary)}.dog .glint{fill:var(--illo-white)}'
           '.dog .mouth{fill:none;stroke:var(--text-primary);stroke-width:2;stroke-linecap:round}'
           '.dog .blush{fill:var(--accent-bean);opacity:var(--opacity-blush)}')

DOODLES = ('<svg class="doodles" aria-hidden="true" viewBox="0 0 600 240" preserveAspectRatio="xMidYMid slice">'
           '<path d="M24 40q20-20 40 0t40 0" stroke-dasharray="2 8"/>'
           '<path d="M540 28l6 13 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2z"/>'
           '<circle cx="470" cy="200" r="14"/><path d="M60 210c20-20 40 20 60 0"/><path d="M300 30q8-12 16 0q8 12 16 0"/></svg>')
DOODLE_CSS = ('.doodles{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;fill:none;'
              'stroke:var(--text-primary);stroke-width:2;stroke-linecap:round;opacity:var(--opacity-doodle)}')

FLOOR_CSS = ('.stage{position:relative;perspective:44rem;display:flex;align-items:flex-end;justify-content:center}'
             '.floor{position:absolute;left:10%;right:10%;bottom:0;height:3.25rem;border-radius:var(--radius-round);transform:rotateX(60deg)}')

ICON = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true" class="ic"><path d="{d}"/></svg>'
ICON_CSS = '.ic{width:var(--size-icon-md);height:var(--size-icon-md);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}'
I = {
    'home': 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    'search': 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M16.5 16.5L21 21',
    'map': 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
    'news': 'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z M7 9h10 M7 13h10 M7 17h6',
    'bell': 'M6 9a6 6 0 0 1 12 0c0 6 3 8 3 8H3s3-2 3-8 M10 21a2 2 0 0 0 4 0',
    'bone': 'M7 7a2.5 2.5 0 1 0-3 3l3 3 3-3 4 4-3 3a2.5 2.5 0 1 0 3 3 2.5 2.5 0 1 0 3-3l-3-3-4-4 3-3a2.5 2.5 0 1 0-3-3 2.5 2.5 0 1 0-3 3z',
    'sliders': 'M4 7h10 M18 7h2 M4 17h4 M12 17h8 M16 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4z M10 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'heart': 'M12 20s-7-4.4-9-8.5C1.6 8.4 3.6 5 7 5c2 0 3.5 1.2 5 3 1.5-1.8 3-3 5-3 3.4 0 5.4 3.4 4 6.5C19 15.6 12 20 12 20z',
    'shelter': 'M3 11l9-7 9 7v9H3z M9 20v-5h6v5',
    'vet': 'M12 5v14 M5 12h14',
    'park': 'M12 3l6 9h-4l4 6H6l4-6H6z M12 18v3',
    'store': 'M5 8h14l-1 12H6z M9 8a3 3 0 0 1 6 0',
    'feed': 'M4 12h16a8 8 0 0 1-16 0z M8 8c0-2 2-2 2-4 M13 8c0-2 2-2 2-4',
    'play': 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3.5 9c5 2 12 2 17 0 M3.5 15c5-2 12-2 17 0',
    'nap': 'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z',
    'bath': 'M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M6 12V6a2 2 0 0 1 4 0',
    'chev': 'M9 6l6 6-6 6',
}

ON = ' class="on" aria-current="page"'
C = {}  # name -> (group, height, readme, css, body)

C['Logo'] = ('Brand', 200, """The Pawdopt mark: an off-white tile with a charcoal paw and pink toe beans, like a black cat's paw.

- Tile `logo-tile` with a `border-soft` hairline, paw `logo-paw`, beans `logo-bean`. Corner = `radius-card` on a 100-unit tile.
- Sizes: rail `size-logo-rail`, auth `size-logo-auth`, splash `size-logo-hero`. Never below 2rem.
- Lockup: tile + `pawdopt` wordmark in `display-wordmark` style (lowercase), gap `space-3`.
- On splash the tile floats in 3D: lifted with `shadow-illustration` and a slight rotateX/rotateY.
- Never recolour the paw, drop the beans, or place it on pure white.""",
 LOGO_CSS + '.row{display:flex;flex-wrap:wrap;gap:var(--space-8);align-items:center}'
 '.hero .logo{width:7.5rem;height:7.5rem;filter:drop-shadow(var(--shadow-illustration));transform:perspective(40rem) rotateX(14deg) rotateY(-16deg)}'
 '.lock{display:flex;align-items:center;gap:var(--space-3)}.lock .logo{width:var(--size-logo-auth);height:var(--size-logo-auth);filter:drop-shadow(0 0.5rem 0.625rem rgba(43,42,47,.22))}'
 '.mark{font-family:var(--font-display);font-weight:700;font-size:var(--fluid-heading-page);color:var(--text-primary)}'
 '.sm .logo{width:var(--size-logo-rail);height:var(--size-logo-rail);filter:drop-shadow(0 0.25rem 0.375rem rgba(43,42,47,.18))}',
 f'<div class="row"><div class="hero">{LOGO}</div><div class="lock">{LOGO}<span class="mark">pawdopt</span></div><div class="sm">{LOGO}</div></div>')

C['Doodles'] = ('Brand', 200, """Doodles are the hand-drawn layer behind sections: thin squiggles, stars, circles and arcs.

- 2px round-cap strokes in `text-primary` at `opacity-doodle`, no fill.
- 3–7 shapes per large section, in corners and empty space. Never behind body text.
- Shapes: dashed wave (`stroke-dasharray` 2 8), five-point star, small circle, short arcs.
- Absolutely positioned, `pointer-events:none`, scaled to the section with `preserveAspectRatio="xMidYMid slice"`.""",
 DOODLE_CSS + '.box{position:relative;height:10rem;border-radius:var(--radius-hero);background:var(--tint-peach);overflow:hidden;display:flex;align-items:center;padding:0 var(--space-8)}'
 '.box p{position:relative;margin:0;font-family:var(--font-display);font-weight:600;font-size:var(--fluid-heading-feature)}',
 f'<div class="box">{DOODLES}<p>Doodles live here</p></div>')

C['Button'] = ('Actions', 130, """Buttons start actions; primary buttons stand on a hard ledge like a toy block.

- **Primary**: `action-primary` fill, `text-inverse`, `label-button`, `radius-input`, padding `space-3_5` × `space-6`, `shadow-button-ledge`. Pressed: translateY(3px), 1px ledge.
- **Primary full-width (auth)**: same with `radius-cta`, padding `space-4`, width 100%.
- **Outline**: transparent, `border-width-default` `border-strong`. Secondary actions (Cancel, Mark all as read).
- **Light-on-tint**: `background-card` fill with ledge, used on dark or saturated cards ("You're going").
- **Link**: underlined `label`, `text-muted` (Skip, Reset, Forgot password).
- Toggled states confirm in the label ("Going ✓") and set `aria-pressed`. One primary per area.""",
 '.row{display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:center}'
 '.btn{border:0;cursor:pointer;font-family:var(--font-body);font-weight:800;font-size:0.9375rem;line-height:1.2;border-radius:var(--radius-input);padding:var(--space-3_5) var(--space-6)}'
 '.primary{background:var(--action-primary);color:var(--text-inverse);box-shadow:var(--shadow-button-ledge)}'
 '.primary:active{transform:translateY(3px);box-shadow:0 1px 0 var(--action-primary-ledge)}'
 '.cta{border-radius:var(--radius-cta);padding:var(--space-4);width:16rem}'
 '.outline{background:transparent;color:var(--text-primary);border:var(--border-width-default) solid var(--border-strong);padding:var(--space-3) var(--space-4_5)}'
 '.light{background:var(--background-card);color:var(--text-primary);box-shadow:var(--shadow-button-ledge)}'
 '.link{background:none;color:var(--text-muted);text-decoration:underline;padding:0;font-weight:700}'
 '.dark{display:inline-flex;padding:var(--space-4);border-radius:var(--radius-dialog);background:var(--tint-sage)}',
 '<div class="row"><button class="btn primary">See the event</button><button class="btn primary cta">Log in</button>'
 '<button class="btn outline">Mark all as read</button><span class="dark"><button class="btn light">You\'re going</button></span><button class="btn link">Skip</button></div>')

C['Chip'] = ('Actions', 170, """Chips filter lists; segmented tabs switch views.

- **Filter chip**: `radius-pill`, `border-width-default` `border-strong`, `label` text, padding `space-2` × `space-4`. Off `background-card`; on `action-primary` + `text-inverse`, `aria-pressed`.
- **Quick chip**: no border, `background-chip`, `label-badge`. Fills search with a popular term.
- **Segmented tabs**: `background-subtle` (or `background-chip` on page) pill track, padding and gap `space-1_5`; selected tab `action-primary`.
- **Badge** (not interactive): `background-card`, `label-tag`, padding `space-1` × `space-2_5`.
- Gap `space-chip-gap`; rows wrap.""",
 '.row{display:flex;flex-wrap:wrap;gap:var(--space-chip-gap);align-items:center;margin-bottom:var(--space-4)}'
 '.chip{border:var(--border-width-default) solid var(--border-strong);border-radius:var(--radius-pill);padding:var(--space-2) var(--space-4);font:700 0.875rem var(--font-body);background:var(--background-card);color:var(--text-primary);cursor:pointer}'
 '.chip.on{background:var(--action-primary);color:var(--text-inverse)}'
 '.quick{border:0;background:var(--background-chip);border-radius:var(--radius-pill);padding:var(--space-1_5) var(--space-3_5);font:700 0.8125rem var(--font-body);color:var(--text-primary)}'
 '.badge{padding:var(--space-1) var(--space-2_5);border-radius:var(--radius-pill);background:var(--background-card);font:800 0.75rem var(--font-body)}'
 '.seg{display:inline-flex;gap:var(--space-1_5);background:var(--background-subtle);padding:var(--space-1_5);border-radius:var(--radius-pill)}'
 '.seg button{border:0;border-radius:var(--radius-pill);padding:var(--space-3) var(--space-6);font:700 0.9375rem var(--font-body);background:transparent;color:var(--text-muted)}'
 '.seg .on{background:var(--action-primary);color:var(--text-inverse)}',
 '<div class="row"><button class="chip on" aria-pressed="true">All</button><button class="chip">Dogs</button><button class="chip">Cats</button><button class="chip">Seniors</button>'
 '<button class="quick">beagle</button><span class="badge">Good with kids</span></div>'
 '<div class="seg" role="tablist"><button class="on" role="tab" aria-selected="true">Log in</button><button role="tab">Register</button></div>')

C['TextField'] = ('Forms', 230, """Text fields and the search bar.

- Visible `label` above, gap `space-1_5`.
- Input: `background-field`, `border-width-default` `border-soft`, `radius-input`, padding `space-3_5` × `space-4`, `body` text. Focus: `focus-ring`.
- Two-column forms use `repeat(auto-fit, minmax(12.5rem, 1fr))` so they fall to one column on phones.
- **Search bar**: `background-card`, `radius-list-card`, padding `space-4_5` × `space-6`, leading search icon, `shadow-card`, `border-soft` hairline.""",
 ICON_CSS + '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(12.5rem,1fr));gap:var(--space-4);margin-bottom:var(--space-5)}'
 'label{display:flex;flex-direction:column;gap:var(--space-1_5);font:700 0.875rem var(--font-body)}'
 'input{padding:var(--space-3_5) var(--space-4);border-radius:var(--radius-input);border:var(--border-width-default) solid var(--border-soft);background:var(--background-field);font:1rem var(--font-body);color:var(--text-primary);min-width:0}'
 '.search{flex-direction:row;display:flex;align-items:center;gap:var(--space-3);padding:var(--space-4_5) var(--space-5);border-radius:var(--radius-list-card);background:var(--background-card);border:var(--border-width-default) solid var(--border-soft);box-shadow:var(--shadow-card)}'
 '.search input{flex:1;border:0;background:transparent;padding:0;font-weight:600;font-size:1.125rem}',
 '<div class="grid"><label>Email<input type="email" placeholder="you@example.com"></label><label>Password<input type="password" placeholder="At least 8 characters"></label></div>'
 f'<label class="search">{ICON(I["search"])}<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Search pets</span><input type="search" placeholder="Try “beagle”, “calm”, or “Maple Street”"></label>')

C['Switch'] = ('Forms', 140, """Switches change a setting immediately.

- Track 2.75 × 1.625rem, `radius-pill`: `action-primary` on, `control-off` off. Knob 1.25rem `control-knob`, slides 0.2s.
- The whole row is the button: `role="switch"`, `aria-checked`. Title bold, hint `body-small` in `text-muted`.
- Rows stack with `space-3_5`.""",
 '.sw{display:flex;justify-content:space-between;align-items:center;gap:var(--space-3);border:0;background:none;padding:0;width:min(100%,22rem);margin-bottom:var(--space-3_5);font:600 0.9375rem var(--font-body);color:var(--text-primary);text-align:left;cursor:pointer}'
 '.sw small{display:block;color:var(--text-muted);font-size:0.8125rem;font-weight:400}'
 '.t{width:2.75rem;height:1.625rem;border-radius:var(--radius-pill);background:var(--control-off);position:relative;flex:none;transition:background .2s}'
 '.t i{position:absolute;top:0.1875rem;left:0.1875rem;width:1.25rem;height:1.25rem;border-radius:var(--radius-round);background:var(--control-knob);box-shadow:0 2px 4px rgba(0,0,0,.2);transition:left .2s}'
 '.on .t{background:var(--action-primary)}.on .t i{left:1.3125rem}',
 '<button class="sw on" role="switch" aria-checked="true"><span><b>Push notifications</b><small>Matches and application updates</small></span><span class="t"><i></i></span></button>'
 '<button class="sw" role="switch" aria-checked="false"><span><b>Weekly email digest</b><small>New pets every Sunday morning</small></span><span class="t"><i></i></span></button>')

C['PetCard'] = ('Content', 360, """The pet card: one adoptable pet, the pet is the hero.

- `background-card`, `radius-card`, padding `space-card-inset`, `shadow-card`.
- Portrait: 10.625rem tall, `radius-portrait`, a `tint-*` background; the illustration stands on a floor ellipse at `opacity-floor`.
- Badge top-left (`label-tag`), save heart top-right (round icon button, filled `accent-bean` when saved, `aria-pressed`).
- Name `heading-card`, distance `label-badge` muted, breed · age `body-small` muted, shelter `label-badge` in `text-on-sage`.
- Hover: 3D tilt `perspective(50rem) rotateX(5deg) translateY(-0.5rem)` + `shadow-card-hover`.
- Grid: `repeat(auto-fill, minmax(fluid-card-min, 1fr))`, gap `space-grid-gap`.""",
 DOG_CSS + ICON_CSS + '.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--fluid-card-min),1fr));gap:var(--space-grid-gap);max-width:46rem}'
 '.card{background:var(--background-card);border-radius:var(--radius-card);padding:var(--space-card-inset);box-shadow:var(--shadow-card);transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s}'
 '.card:hover{transform:perspective(50rem) rotateX(5deg) translateY(-0.5rem);box-shadow:var(--shadow-card-hover)}'
 '.por{position:relative;height:10.625rem;border-radius:var(--radius-portrait);display:flex;align-items:flex-end;justify-content:center;overflow:hidden}'
 '.fl{position:absolute;bottom:0.625rem;width:7.5rem;height:1.375rem;border-radius:var(--radius-round);background:var(--text-primary);opacity:var(--opacity-floor)}'
 '.dog{position:relative;width:8.75rem;height:8.75rem;margin-bottom:0.375rem}'
 '.badge{position:absolute;top:var(--space-3);left:var(--space-3);padding:var(--space-1) var(--space-2_5);border-radius:var(--radius-pill);background:var(--background-card);font:800 0.75rem var(--font-body)}'
 '.heart{position:absolute;top:var(--space-2_5);right:var(--space-2_5);width:2.375rem;height:2.375rem;border-radius:var(--radius-round);border:0;background:var(--background-card);display:grid;place-items:center;color:var(--text-primary)}'
 '.heart .ic{width:var(--size-icon-sm);height:var(--size-icon-sm)}.heart[aria-pressed=true] .ic{fill:var(--accent-bean)}'
 '.meta{padding:var(--space-3) var(--space-1_5) var(--space-1);display:flex;flex-direction:column;gap:var(--space-1)}'
 '.top{display:flex;justify-content:space-between;align-items:baseline}h3{margin:0}.m{margin:0;font-size:0.875rem;color:var(--text-muted)}'
 '.sh{margin:var(--space-1_5) 0 0;font-size:0.8125rem;font-weight:700;color:var(--text-on-sage)}',
 '<div class="grid">' +
 ''.join(f'<article class="card"><div class="por" style="background:var(--{tint})"><div class="fl"></div><span class="badge">{badge}</span>'
         f'<button class="heart" aria-label="Save {name}" aria-pressed="{pressed}">{ICON(I["heart"])}</button>{DOG}</div>'
         f'<div class="meta"><div class="top"><h3 class="heading-card">{name}</h3><span class="label-badge" style="color:var(--text-muted)">{dist}</span></div>'
         f'<p class="m">{breed}</p><p class="sh">{shelter}</p></div></article>'
         for name, tint, badge, pressed, dist, breed, shelter in [
             ('Biscuit', 'tint-sand', 'Good with kids', 'true', '1.2 km', 'Beagle mix · 2 yrs', 'Riverside Paws Rescue'),
             ('Mochi', 'tint-peach', 'Calm', 'false', '4.1 km', 'Shiba inu · 5 yrs', 'Riverside Paws Rescue'),
             ('Olive', 'tint-butter', 'Senior sweetheart', 'false', '2.8 km', 'Labrador · 9 yrs', 'Golden Years Sanctuary')]) + '</div>')

C['HeroBanner'] = ('Content', 300, """The hero banner: a big pastel card with doodles, a headline, one action and a 3D illustration.

- `tint-peach` (or another tint), `radius-hero`, padding `fluid-space-hero-inset`, overflow hidden, doodles behind.
- Eyebrow badge (`label-badge` on `background-card`), title in `fluid-heading-feature`, line in `body-large` `text-on-peach`, primary button.
- Illustration on a stage: floor ellipse in `tint-peach-deep` rotated `rotateX(60deg)`, pet with `shadow-illustration`, gentle 4s bob.
- Text and stage wrap: stage drops below the text under `bp-compact`.""",
 DOODLE_CSS + FLOOR_CSS + DOG_CSS + '@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-0.5rem)}}'
 '.hero{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-6);padding:var(--fluid-space-hero-inset);border-radius:var(--radius-hero);background:var(--tint-peach);overflow:hidden}'
 '.txt{position:relative;flex:1 1 18rem}.badge{display:inline-block;padding:var(--space-1_5) var(--space-3);border-radius:var(--radius-pill);background:var(--background-card);font:800 0.8125rem var(--font-body)}'
 'h2{margin:var(--space-3_5) 0 var(--space-2);font-family:var(--font-display);font-weight:600;font-size:var(--fluid-heading-feature);line-height:1.1}'
 'p{margin:0 0 var(--space-5);color:var(--text-on-peach);font-size:1.0625rem}'
 '.btn{display:inline-block;padding:var(--space-3_5) var(--space-6);border-radius:var(--radius-input);background:var(--action-primary);color:var(--text-inverse);text-decoration:none;font-weight:800;box-shadow:var(--shadow-button-ledge)}'
 '.stage{flex:0 1 16rem;height:12rem}.floor{background:var(--tint-peach-deep)}'
 '.stage .dog{position:relative;width:9.5rem;height:9.5rem;margin-bottom:1rem;filter:drop-shadow(var(--shadow-illustration));animation:bob 4s ease-in-out infinite}'
 '@media (prefers-reduced-motion:reduce){.stage .dog{animation:none}}',
 f'<section class="hero">{DOODLES}<div class="txt"><span class="badge">Adoption Day · Sat, Dec 12</span><h2>Meet 40+ pups at Riverside Park</h2>'
 f'<p>Free entry, warm cocoa, and a lot of wagging.</p><a href="#" class="btn">See the event</a></div><div class="stage" aria-hidden="true"><div class="floor"></div>{DOG}</div></section>')

C['ListRow'] = ('Content', 300, """List rows: notifications, search results, event rows and map places share one shape.

- `background-card`, `radius-list-card`, padding `space-4`, `shadow-card`; read notifications sit on `background-read`.
- Leading icon tile `size-touch`+ square, `radius-input`, a `tint-*` per type; or a date tile (`radius-cta`) with `caption-eyebrow` month over a `heading-title` day.
- Title `label` (800), meta `body-small` `text-muted`, trailing time / action / unread dot (`status-unread`).
- Rows stack with `space-2_5`. Hover nudges 0.25rem right.""",
 ICON_CSS + '.list{display:flex;flex-direction:column;gap:var(--space-2_5);max-width:40rem}'
 '.row{display:flex;gap:var(--space-4);align-items:center;padding:var(--space-4);border-radius:var(--radius-list-card);background:var(--background-card);box-shadow:var(--shadow-card);transition:transform .25s}'
 '.row:hover{transform:translateX(0.25rem)}.row.read{background:var(--background-read)}'
 '.tile{flex:none;width:3rem;height:3rem;border-radius:var(--radius-input);display:grid;place-items:center}'
 '.date{flex:none;width:4rem;height:4.375rem;border-radius:var(--radius-cta);display:flex;flex-direction:column;align-items:center;justify-content:center}'
 '.date b{font:800 0.75rem var(--font-body);letter-spacing:.06em}.date span{font-family:var(--font-display);font-weight:600;font-size:1.625rem;line-height:1}'
 '.body{flex:1;min-width:0}.t{margin:0;font-weight:800;font-size:0.9375rem}.s{margin:var(--space-1) 0 0;font-size:0.875rem;color:var(--text-muted)}'
 '.time{font-size:0.75rem;font-weight:700;color:var(--text-muted)}.dot{width:0.625rem;height:0.625rem;border-radius:var(--radius-round);background:var(--status-unread)}'
 '.rsvp{border:var(--border-width-default) solid var(--border-strong);padding:var(--space-2) var(--space-3_5);border-radius:var(--radius-control);background:var(--action-primary);color:var(--text-inverse);font:800 0.8125rem var(--font-body)}',
 '<div class="list">'
 f'<div class="row"><span class="tile" style="background:var(--tint-peach)">{ICON(I["shelter"])}</span><div class="body"><p class="t">Your application moved forward</p><p class="s">Riverside Paws approved your references for Biscuit.</p></div><span class="time">9:12 am</span><span class="dot" aria-label="Unread"></span></div>'
 f'<div class="row read"><span class="tile" style="background:var(--tint-sky)">{ICON(I["vet"])}</span><div class="body"><p class="t">Puppy yoga is this Saturday</p><p class="s">Elm Park Dog Run, 9 am.</p></div><span class="time">Yesterday</span></div>'
 '<div class="row"><span class="date" style="background:var(--tint-butter)"><b>DEC</b><span>10</span></span><div class="body"><p class="t" style="font-family:var(--font-display);font-weight:600;font-size:1.125rem">Foster parent info night</p><p class="s">Maple Street Shelter · 6:30 pm</p></div><button class="rsvp" aria-pressed="true">Going ✓</button></div>'
 '</div>')

C['Rail'] = ('Navigation', 560, """The floating rail: main navigation on every screen after login.

- Vertical pill, width `size-rail`, `background-card`, `radius-rail`, `shadow-floating`, floats beside content (never fixed, never 100vh).
- Logo on top (`size-logo-rail`), then Home · Search · Map · News · Alerts · Buddy · Settings.
- Item: `size-rail-item` wide, `radius-portrait`, padding `space-2_5` 0, icon `size-icon-md` over `caption-nav`, `text-muted`. Hover `background-subtle`; current `action-primary` + `text-inverse`, `aria-current="page"`.
- Under `bp-compact`: becomes a full-width horizontal bar above content (`radius-dialog`); the logo hides, items share the width equally (min `size-touch`), labels become visually hidden (still announced).""",
 LOGO_CSS + ICON_CSS + 'nav{width:var(--size-rail);display:flex;flex-direction:column;align-items:center;gap:var(--space-1);padding:var(--space-3_5) 0;background:var(--background-card);border-radius:var(--radius-rail);box-shadow:var(--shadow-floating)}'
 'nav a{display:flex;flex-direction:column;align-items:center;gap:var(--space-1);width:var(--size-rail-item);padding:var(--space-2_5) 0;border-radius:var(--radius-portrait);color:var(--text-muted);text-decoration:none;font:700 0.6875rem var(--font-body)}'
 'nav a:hover{background:var(--background-subtle);color:var(--text-primary)}nav a.on{background:var(--action-primary);color:var(--text-inverse)}'
 'nav .lg{padding:var(--space-1) 0 var(--space-2_5)}nav .lg:hover{background:none}.logo{width:var(--size-logo-rail);height:var(--size-logo-rail)}'
 '@media (max-width:47.5rem){nav{width:auto;gap:0;flex-direction:row;justify-content:space-between;padding:var(--space-1_5);border-radius:var(--radius-dialog);overflow-x:auto}nav a{width:auto;flex:1 1 0;min-width:2.75rem}nav .lg{display:none}.lbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}nav a{padding:var(--space-3) 0}}',
 f'<nav aria-label="Main"><a href="#" class="lg" aria-label="Pawdopt home">{LOGO}</a>'
 + ''.join(f'<a href="#"{ON if n == "Home" else ""}>{ICON(I[k])}<span class="lbl">{n}</span></a>'
           for k, n in [('home', 'Home'), ('search', 'Search'), ('map', 'Map'), ('news', 'News'), ('bell', 'Alerts'), ('bone', 'Buddy'), ('sliders', 'Settings')])
 + '</nav>')

C['MapPin'] = ('Map', 300, """Map pins and the map plane.

- Teardrop 3.375rem: corners `radius-round` except the tip, rotated -45°, `border-width-heavy` `border-strong`, fill `pin-shelter` / `pin-vet` / `pin-park` / `pin-store`; line icon upright; ledge shadow under.
- The map is a plane tilted `rotateX(46deg) rotateZ(-8deg)` inside `map-frame`; pins counter-rotate so they stand up. Selected pin scales 1.25.
- "You are here": `map-you` dot, `background-card` ring, pulsing `map-you-pulse`.
- Production map: Mapbox GL with a custom style from the `map-*` tokens.""",
 ICON_CSS + '@keyframes pulse{0%{transform:scale(.6);opacity:.7}100%{transform:scale(2.4);opacity:0}}'
 '.frame{position:relative;height:16rem;border-radius:var(--radius-hero);background:var(--map-frame);overflow:hidden;perspective:60rem;box-shadow:inset 0 0 0 1.5px var(--map-frame-edge)}'
 '.plane{position:absolute;left:-10%;top:4%;width:120%;height:92%;transform:rotateX(46deg) rotateZ(-8deg);transform-style:preserve-3d;border-radius:var(--radius-rail);background:var(--map-land)}'
 '.water{position:absolute;left:0;right:0;top:62%;height:14%;background:var(--map-water);transform:skewY(-4deg)}'
 '.park{position:absolute;border-radius:var(--radius-round);background:var(--map-park)}'
 '.road{position:absolute;background:var(--map-road)}'
 '.pin{position:absolute;transform-origin:50% 100%;transform:translate(-50%,-100%) rotateZ(8deg) rotateX(-46deg);display:flex;flex-direction:column;align-items:center}'
 '.drop{width:3.375rem;height:3.375rem;border-radius:50% 50% 50% 0.5rem;transform:rotate(-45deg);border:var(--border-width-heavy) solid var(--border-strong);display:grid;place-items:center;box-shadow:0 0.625rem 0 -0.125rem rgba(43,42,47,.25)}'
 '.drop .ic{transform:rotate(45deg);color:var(--text-primary)}'
 '.you{position:absolute;width:1.375rem;height:1.375rem;transform:translate(-50%,-50%)}'
 '.you i,.you b{position:absolute;border-radius:var(--radius-round)}.you i{inset:0;background:var(--map-you-pulse);animation:pulse 2s ease-out infinite}'
 '.you b{inset:3px;background:var(--map-you);border:3px solid var(--background-card)}',
 '<div class="frame"><div class="plane"><div class="water"></div>'
 '<div class="park" style="left:6%;top:8%;width:22%;height:30%"></div><div class="park" style="left:66%;top:70%;width:20%;height:24%"></div>'
 '<div class="road" style="left:0;right:0;top:42%;height:0.875rem"></div><div class="road" style="top:0;bottom:0;left:31%;width:0.875rem"></div>'
 + ''.join(f'<div class="pin" style="left:{x}%;top:{y}%"><span class="drop" style="background:var(--pin-{k})">{ICON(I[k])}</span></div>'
           for k, x, y in [('shelter', 38, 34), ('vet', 54, 58), ('park', 17, 22), ('store', 70, 30)])
 + '<div class="you" style="left:46%;top:48%"><i></i><b></b></div></div></div>')

C['ProgressBar'] = ('Feedback', 170, """Progress bars: XP, Buddy needs, application steps.

- Track 0.75rem, `radius-pill`, `control-track`; fill animates width 0.4s.
- Fills: XP `surface-dark`; Fullness `illo-fur-ginger`; Happiness `accent-bean`; Energy `illo-water`; Cleanliness `illo-leaf`.
- Steps on dark cards: 0.5rem segments, done `accent-bean`, to-do `text-on-dark-track`.
- `role="progressbar"` with `aria-valuenow`, plus visible label and value.""",
 '.wrap{display:flex;flex-wrap:wrap;gap:var(--space-6);align-items:flex-start}.b{width:min(100%,20rem);margin-bottom:var(--space-3_5)}'
 '.l{display:flex;justify-content:space-between;font:800 0.875rem var(--font-body);margin-bottom:var(--space-1_5)}'
 '.tr{height:0.75rem;border-radius:var(--radius-pill);background:var(--control-track);overflow:hidden}.f{height:100%;border-radius:var(--radius-pill)}'
 '.dark{padding:var(--space-6);border-radius:var(--radius-dialog);background:var(--surface-dark);color:var(--text-inverse);width:min(100%,18rem)}'
 '.dark p{margin:0 0 var(--space-3);font:800 0.8125rem var(--font-body);letter-spacing:.06em;color:var(--accent-bean)}'
 '.steps{display:flex;gap:var(--space-1_5)}.steps i{flex:1;height:0.5rem;border-radius:var(--radius-pill);background:var(--text-on-dark-track)}.steps i.d{background:var(--accent-bean)}',
 '<div class="wrap"><div><div class="b"><div class="l"><span>Level 4</span><span>40 / 100 XP</span></div><div class="tr" role="progressbar" aria-valuenow="40"><div class="f" style="width:40%;background:var(--surface-dark)"></div></div></div>'
 '<div class="b"><div class="l"><span>Happiness</span><span>72%</span></div><div class="tr" role="progressbar" aria-valuenow="72"><div class="f" style="width:72%;background:var(--accent-bean)"></div></div></div>'
 '<div class="b"><div class="l"><span>Energy</span><span>64%</span></div><div class="tr" role="progressbar" aria-valuenow="64"><div class="f" style="width:64%;background:var(--illo-water)"></div></div></div></div>'
 '<div class="dark"><p>APPLICATION · STEP 3 OF 4</p><div class="steps"><i class="d"></i><i class="d"></i><i class="d"></i><i></i></div></div></div>')

C['GameAction'] = ('Actions', 150, """Buddy's care buttons: chunky, tinted, toy-like.

- `border-width-strong` `border-strong`, `radius-portrait`, a `tint-*` fill per action (Feed peach, Play sage, Nap lilac, Bath sky), `shadow-button-ledge-outline`.
- Icon `size-icon-lg` over `label-button`. Pressed: drop 3px, 1px ledge.
- Four in a `repeat(4, minmax(0, 1fr))` grid, gap `space-3`.""",
 ICON_CSS + '.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-3);max-width:34rem}'
 '.act{display:flex;flex-direction:column;align-items:center;gap:var(--space-1_5);padding:var(--space-4) var(--space-2);border:var(--border-width-strong) solid var(--border-strong);border-radius:var(--radius-portrait);font:800 0.9375rem var(--font-body);color:var(--text-primary);box-shadow:var(--shadow-button-ledge-outline);cursor:pointer}'
 '.act:active{transform:translateY(3px);box-shadow:0 1px 0 var(--text-primary)}.act .ic{width:var(--size-icon-lg);height:var(--size-icon-lg)}',
 '<div class="grid">' + ''.join(f'<button class="act" style="background:var(--{t})">{ICON(I[k])}{n}</button>'
                               for k, n, t in [('feed', 'Feed', 'tint-peach'), ('play', 'Play', 'tint-sage'), ('nap', 'Nap', 'tint-lilac'), ('bath', 'Bath', 'tint-sky')]) + '</div>')

C['EmptyState'] = ('Feedback', 200, """Empty states reassure, then say what to do.

- `border-empty-dashed`, `radius-list-card`, padding `space-10` × `space-6`, centred.
- Title in `heading-panel` `text-primary`, one line of help in `body` `text-muted`.
- Copy: "No paws match yet" / "Loosen a filter or try a broader word." """,
 '.empty{padding:var(--space-10) var(--space-6);text-align:center;border:var(--border-empty-dashed);border-radius:var(--radius-list-card);color:var(--text-muted);max-width:36rem}'
 '.empty h3{margin:0 0 var(--space-1_5);color:var(--text-primary)}.empty p{margin:0}',
 '<div class="empty"><h3 class="heading-panel">No paws match yet</h3><p>Loosen a filter or try a broader word.</p></div>')


def load_tokens():
    t = json.load(open(os.path.join(ROOT, 'tokens.json')))
    v = {}
    for f in t.values():
        if isinstance(f, dict) and 'tokens' in f:
            for x in f['tokens']:
                v[x['name']] = x['value']
    for k, s in t['type']['families'].items():
        v['font-' + k] = s

    def res(n):
        x = v[n]
        return res(x[1:-1]) if isinstance(x, str) and x.startswith('{') else x
    cls = ''
    for g in t['type']['groups']:
        fam = res('font-' + g['family'])
        for s in g['styles']:
            cls += (f".{s['name']}{{font-family:{fam};font-size:{s['fontSize']};line-height:{s['lineHeight']};font-weight:{s['fontWeight']}"
                    + (f";letter-spacing:{s['letterSpacing']}" if 'letterSpacing' in s else '') + '}')
    return v, res, cls


def main():
    v, res, cls = load_tokens()
    missing = set()

    def fb(m):
        n = m.group(1)
        if n not in v:
            missing.add(n)
            return m.group(0)
        return f'var(--{n}, {res(n)})'
    for name, (group, h, readme, css, body) in C.items():
        d = os.path.join(ROOT, 'components', name)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'README.md'), 'w').write(f'# {name}\n\n{readme.strip()}\n')
        doc = (f'<!-- @dsCard group="{group}" height={h} -->\n<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
               f'<meta name="viewport" content="width=device-width, initial-scale=1">{FONT}'
               f'<style>{BASE}{css}/*type-fallback*/{cls}</style></head><body>\n{body}\n</body></html>\n')
        doc = re.sub(r'var\(--([A-Za-z0-9_-]+)\)', fb, doc)
        open(os.path.join(d, 'preview.html'), 'w').write(doc)
    print('components:', ', '.join(C))
    if missing:
        raise SystemExit(f'unknown tokens: {sorted(missing)}')


if __name__ == '__main__':
    main()
