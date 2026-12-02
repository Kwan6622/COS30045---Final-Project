"""
build_wireframes.py — "Outside the Car" wireframes v5, in three formats from one description:

  wireframes.drawio   one page per wireframe; open in diagrams.net (draw.io) and edit
  svg/NN-name.svg     one SVG per wireframe (Design Book, Canva, Figma, PowerPoint)
  index.html          gallery of all SVGs, with the notes as text

Run:  python docs/wireframes/web_proto_v5/build_wireframes.py   (from the repo root)

v3 = v2 + the teacher's feedback as agreed with Cường (30/11-1/12/2026):
one chapter per road user (pedestrians, cyclists, motorcyclists) with only the
charts that tell that group's finding; "Every 28 minutes" hook with icons;
counts AND per 100,000 for every growth claim; map multi-select (max 4, grey
lines, focus dark, Vic leader line, brush = phase 2); 'why' sentences only
with a source; motorcyclist #8A2EB8 / dark #B36BE0; LOS 9.2 / 16.0.
v4 = v3 + Cường's 4 fixes (1/12/2026): length of stay from the KNIME export
with the bed days of patients who died (ped 9.2, 75+ 16.0, cyc 3.0, moto 5.5);
motorcyclist h2 "riders aged 17-25 have the highest rate"; the map source is
the file we really use (GitHub rowanhogan/australian-states, from ABS ASGS
2011); motorcyclists get How (41% no collision) and lose When.
v5 = v4 + feedback 2-12 (Quang, 2/12/2026) + 'ref for pedes': numbers to 1
decimal; "It is not getting safer" + per-100,000 trend mode; tooltip sorted by
value; 75+ take-away; map take-away adds the 2 largest states by count; cyclist
h2 "44.3% involved no collision at all"; "Other or not recorded"; ink border on
the largest bar part; sourced Why / What for every chapter (some still to
check); deaths Jul 2020-Dec 2021 missing -> death rates Jan 2011-Jun 2020.
Notes starting "v5" are new. Data: ./data (v3 CSVs; bed / los in age.csv and
severity.csv re-exported from the KNIME workbook: Bed days / Hospitalisations).

GenAI acknowledgement: drafted with Claude (Anthropic), reviewed by the team.
"""
import base64
import csv
import json
import math
import os
from xml.sax.saxutils import escape, quoteattr

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")   # copy of the v3 prototype's CSVs (rebuildable from the repo)

INK, G1, G2, G3, G4, G5, PAPER = "#1F2328", "#4A4A4A", "#7A7A7A", "#A8A8A8", "#D4D4D4", "#EFEFEF", "#FFFFFF"
YEL = "#F2B705"
FONT = "Helvetica"
W, H = 1040, 680


class Page:
    def __init__(self, name, title, subtitle=""):
        self.name, self.items = name, []
        self.title, self.subtitle, self.note_items, self.watch = title, subtitle, [], None
        self.text(20, 14, 900, 26, title, fs=20, bold=True, align="left")
        if subtitle:
            self.text(20, 40, 1000, 18, subtitle, fs=12, color=G2, align="left")

    # primitives ---------------------------------------------------------
    def rect(self, x, y, w, h, fill=PAPER, stroke=G3, sw=1, dash=False, r=6, text="", fs=12,
             bold=False, color=INK, align="center", valign="middle", italic=False):
        self.items.append(dict(k="rect", x=x, y=y, w=w, h=h, fill=fill, stroke=stroke, sw=sw, dash=dash,
                               r=r, text=text, fs=fs, bold=bold, color=color, align=align, valign=valign,
                               italic=italic))

    def text(self, x, y, w, h, text, fs=12, bold=False, color=INK, align="center", valign="middle", italic=False):
        self.rect(x, y, w, h, fill="none", stroke="none", text=text, fs=fs, bold=bold, color=color,
                  align=align, valign=valign, italic=italic)

    def line(self, pts, stroke=G2, sw=1.5, dash=None, arrow=False):
        self.items.append(dict(k="line", pts=pts, stroke=stroke, sw=sw, dash=dash, arrow=arrow))

    def circle(self, cx, cy, r, fill=PAPER, stroke=G2, sw=1.5):
        self.items.append(dict(k="circle", cx=cx, cy=cy, r=r, fill=fill, stroke=stroke, sw=sw))

    def polygon(self, pts, fill=G5, stroke=PAPER, sw=0.8, dash=None):
        """Any closed shape (state outlines on the Chapter 4 map)."""
        self.items.append(dict(k="polygon", pts=pts, fill=fill, stroke=stroke, sw=sw, dash=dash))

    def poly(self, kind, cx, cy, r, fill):
        """kind = tri | dia (filled triangle / diamond centred on cx, cy)."""
        self.items.append(dict(k=kind, cx=cx, cy=cy, r=r, fill=fill))

    # v2 widgets ---------------------------------------------------------
    def shape(self, kind, cx, cy, r, fill):
        """Road-user marker: circle (ped), square (cyc), tri (moto), dia (car)."""
        if kind == "circle":
            self.circle(cx, cy, r, fill=fill, stroke=fill, sw=1)
        elif kind == "square":
            self.rect(cx - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8, fill=fill, stroke="none", r=0)
        else:
            self.poly(kind, cx, cy, r * 1.15, fill)

    def ring(self, cx, cy, r):
        """Yellow annotation ring with the v2 dark edge."""
        self.circle(cx, cy, r, fill="none", stroke=INK, sw=5)
        self.circle(cx, cy, r, fill="none", stroke=YEL, sw=3)

    def hatch(self, x, y, w, h, color=INK, step=5):
        """Diagonal stripes inside a box (pattern encoding)."""
        i = 0
        while i < w + h:
            x0, y0 = x + max(0, i - h), y + min(h, i)
            x1, y1 = x + min(w, i), y + max(0, i - w)
            self.line([(x0, y0), (x1, y1)], stroke=color, sw=1.4)
            i += step

    def focus(self, x, y, w, h):
        """Keyboard focus ring (ink outline + yellow halo) on a mark."""
        self.rect(x - 4, y - 4, w + 8, h + 8, fill="none", stroke=YEL, sw=4, r=6)
        self.rect(x - 2, y - 2, w + 4, h + 4, fill="none", stroke=INK, sw=2, r=5)

    def table_toggle(self, x, y, w, label="Show the data as a table"):
        """<details> "Show the data as a table" row under a chart."""
        self.line([(x, y), (x + w, y)], stroke=G4, sw=1)
        self.text(x + 4, y + 4, 300, 20, f"▸ {label}", fs=11, bold=True, align="left")

    def takeaway(self, x, y, w, text):
        self.text(x, y, w, 16, text, fs=11, align="left", color=INK)

    def question(self, x, y, w, text, h=40):
        self.rect(x, y, w, h, fill=G5, stroke="none", r=6, text=f"Try this: {text}", fs=11, align="left")
        self.line([(x + 1, y + 2), (x + 1, y + h - 2)], stroke=YEL, sw=4)

    def badge(self, x, y, n):
        self.circle(x, y, 10, fill=YEL, stroke=INK, sw=1)
        self.text(x - 10, y - 10, 20, 20, str(n), fs=11, bold=True)

    def chip(self, x, y, label, active=False, w=None):
        w = w or 16 + len(label) * 6.6
        self.rect(x, y, w, 26, fill=INK if active else PAPER, stroke=INK if active else G3, r=13,
                  text=label, fs=11, color=PAPER if active else G1)
        return x + w + 8

    def card(self, x, y, w, h, title):
        self.rect(x, y, w, h, stroke=G3, r=10)
        self.text(x + 14, y + 8, w - 28, 22, title, fs=13, bold=True, align="left")

    def notes(self, items, x=730, y=70, w=290, watch=None):
        """Right-hand panel: numbered notes; a note starting 'v2' is new in v2.
        watch = the app-state keys the chart redraws on (shown as a code line)."""
        self.note_items, self.watch = items, watch
        h = 34 + (20 if watch else 0) + sum(16 * (1 + t.count("\n")) + 10 for _, t in items)
        self.rect(x, y, w, h, fill=G5, stroke=G4, r=8)
        self.text(x + 12, y + 8, w - 24, 20, "Notes  (v5 = new in this version)", fs=12, bold=True, align="left")
        cy = y + 38
        if watch:
            self.text(x + 12, cy - 6, w - 24, 16, f"Redraws on: {watch}", fs=9.5, color=G1, align="left", italic=True)
            cy += 20
        for n, t in items:
            lines = 1 + t.count("\n")
            self.badge(x + 22, cy + 8, n)
            self.text(x + 40, cy - 1, w - 50, 16 * lines, t, fs=10.5, align="left", valign="top",
                      color=INK if t.startswith("v5") else G1, bold=False)
            cy += 16 * lines + 10

    def footer(self, x, y, w, h=88, compact=False):
        """Project footer (same on every page): about, team + members, project, links."""
        self.rect(x, y, w, h, fill=G5, stroke=G3, r=6)
        if compact:   # phone: one column of short lines
            lines = ["Outside the Car", "Team DataWerk: Nguyễn Duy Quang (@Kwan6622)", "Hồ Cao Cường (@cuongidol26)",
                     "COS30045 Data Visualisation · 2026 · Swinburne (Vietnam)", "GitHub repository · References · Data: BITRE, ABS"]
            for i, t in enumerate(lines):
                self.text(x + 10, y + 6 + i * 15, w - 20, 14, t, fs=9 if i else 10.5, bold=i == 0, color=INK if i == 0 else G1, align="left")
            return
        cols = [("Outside the Car", ["Interactive data story:", "people outside a car", "hospitalised, 2011-2021"]),
                ("TEAM DATAWERK", ["Nguyễn Duy Quang · @Kwan6622", "Hồ Cao Cường · @cuongidol26"]),
                ("PROJECT", ["COS30045 Data Visualisation", "Final design project, 2026", "Swinburne Univ. of Tech. (Vietnam)"]),
                ("LINKS", ["GitHub repository ↗", "References and data notes", "Data: BITRE, ABS"])]
        cw = (w - 20) / 4
        for i, (head, rows) in enumerate(cols):
            cx = x + 10 + i * cw
            self.text(cx, y + 6, cw - 6, 16, head, fs=10 if i == 0 else 9, bold=True, align="left")
            if i == 0:
                self.line([(cx + 72, y + 21), (cx + 98, y + 21)], stroke=YEL, sw=3)
            for k, t in enumerate(rows):
                self.text(cx, y + 24 + k * 14, cw - 6, 14, t, fs=8.5, color=G1, align="left")
        self.line([(x + 10, y + h - 18), (x + w - 10, y + h - 18)], stroke=G4, sw=1)
        self.text(x + 10, y + h - 17, w - 20, 14, "web_proto_v3 (prototype) · D3.js v7 + Scrollama · GenAI use in GENAI_LOG.md",
                  fs=8.5, color=G2, align="left")

    def legend(self, x, y, entries):
        """entries: (label, fill, kind) with kind = None (swatch), 'hatch', or a shape name."""
        for label, fill, kind in entries:
            if kind in ("circle", "square", "tri", "dia"):
                self.shape(kind, x + 6, y + 9, 5, fill)
            else:
                self.rect(x, y + 3, 12, 12, fill=G5 if kind == "hatch" else fill, stroke=fill, r=2)
                if kind == "hatch":
                    self.hatch(x, y + 3, 12, 12, color=fill, step=4)
            self.text(x + 18, y, 8 * len(label), 18, label, fs=11, color=G1, align="left")
            x += 30 + 6.4 * len(label)

    def axes(self, x0, y0, x1, y1, xticks, yticks, ylabel=""):
        for py, lab in yticks:
            self.line([(x0, py), (x1, py)], stroke=G5, sw=1)
            self.text(x0 - 46, py - 9, 40, 18, lab, fs=10, color=G2, align="right")
        self.line([(x0, y1), (x1, y1)], stroke=G3, sw=1)
        for px, lab in xticks:
            self.text(px - 24, y1 + 4, 48, 16, lab, fs=10, color=G2)
        if ylabel:
            self.text(x0 - 46, y0 - 22, 200, 16, ylabel, fs=10, color=G2, align="left")


# ---------------------------------------------------------------------------
# Writers
# ---------------------------------------------------------------------------
def _lines(t):
    return t.split("\n") if t else []


def _poly_pts(it):
    cx, cy, r = it["cx"], it["cy"], it["r"]
    if it["k"] == "tri":
        return [(cx, cy - r), (cx + r * 0.95, cy + r * 0.7), (cx - r * 0.95, cy + r * 0.7)]
    return [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]


def to_svg(p):
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" '
           f'font-family="{FONT}, Arial, sans-serif">',
           f'<title>{escape(p.name)}</title>',
           '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" '
           'orient="auto"><path d="M1 1L9 5L1 9z" fill="#4A4A4A"/></marker></defs>',
           f'<rect width="{W}" height="{H}" fill="{PAPER}"/>']
    for it in p.items:
        if it["k"] == "rect":
            if it["fill"] != "none" or it["stroke"] != "none":
                d = ' stroke-dasharray="5 4"' if it["dash"] else ""
                out.append(f'<rect x="{it["x"]:.1f}" y="{it["y"]:.1f}" width="{it["w"]:.1f}" height="{it["h"]:.1f}" '
                           f'rx="{it["r"]}" fill="{it["fill"]}" stroke="{it["stroke"]}" stroke-width="{it["sw"]}"{d}/>')
            ls = _lines(it["text"])
            if ls:
                fs, lh = it["fs"], it["fs"] * 1.35
                if it["valign"] == "top":
                    by = it["y"] + (6 if it["stroke"] != "none" else 2) + fs
                else:
                    by = it["y"] + (it["h"] - len(ls) * lh) / 2 + fs * 0.98
                anchor = {"left": "start", "center": "middle", "right": "end"}[it["align"]]
                pad = 8 if it["stroke"] != "none" else 2
                tx = {"left": it["x"] + pad, "center": it["x"] + it["w"] / 2, "right": it["x"] + it["w"] - 2}[it["align"]]
                wt = ' font-weight="bold"' if it["bold"] else ""
                st = ' font-style="italic"' if it["italic"] else ""
                spans = "".join(f'<tspan x="{tx:.1f}" y="{by + i * lh:.1f}">{escape(l)}</tspan>' for i, l in enumerate(ls))
                out.append(f'<text font-size="{fs}" fill="{it["color"]}" text-anchor="{anchor}"{wt}{st}>{spans}</text>')
        elif it["k"] == "line":
            pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in it["pts"])
            d = f' stroke-dasharray="{it["dash"]}"' if it["dash"] else ""
            m = ' marker-end="url(#ah)"' if it["arrow"] else ""
            out.append(f'<polyline points="{pts}" fill="none" stroke="{it["stroke"]}" stroke-width="{it["sw"]}" '
                       f'stroke-linejoin="round" stroke-linecap="round"{d}{m}/>')
        elif it["k"] in ("tri", "dia"):
            pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in _poly_pts(it))
            out.append(f'<polygon points="{pts}" fill="{it["fill"]}"/>')
        elif it["k"] == "polygon":
            pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in it["pts"])
            d = f' stroke-dasharray="{it["dash"]}"' if it["dash"] else ""
            out.append(f'<polygon points="{pts}" fill="{it["fill"]}" stroke="{it["stroke"]}" stroke-width="{it["sw"]}" stroke-linejoin="round"{d}/>')
        else:
            out.append(f'<circle cx="{it["cx"]:.1f}" cy="{it["cy"]:.1f}" r="{it["r"]}" fill="{it["fill"]}" '
                       f'stroke="{it["stroke"]}" stroke-width="{it["sw"]}"/>')
    out.append("</svg>")
    return "\n".join(out)


def to_drawio_page(p, idx):
    cells = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>']
    for i, it in enumerate(p.items):
        cid = f"p{idx}c{i}"
        if it["k"] == "rect":
            html = "<br>".join(escape(l) for l in _lines(it["text"]))
            fstyle = (1 if it["bold"] else 0) + (2 if it["italic"] else 0)
            style = (f"rounded={1 if it['r'] else 0};arcSize={min(50, it['r'] * 100 / max(1, min(it['w'], it['h']))):.0f};"
                     f"absoluteArcSize=0;whiteSpace=wrap;html=1;fillColor={it['fill']};strokeColor={it['stroke']};"
                     f"strokeWidth={it['sw']};dashed={1 if it['dash'] else 0};fontFamily={FONT};fontSize={it['fs']};"
                     f"fontColor={it['color']};fontStyle={fstyle};align={it['align']};verticalAlign={it['valign']};"
                     f"spacing={2 if it['stroke'] == 'none' else 6};")
            if it["fill"] == "none" and it["stroke"] == "none":
                style = "text;" + style
            cells.append(f'<mxCell id="{cid}" value={quoteattr(html)} style="{style}" vertex="1" parent="1">'
                         f'<mxGeometry x="{it["x"]:.1f}" y="{it["y"]:.1f}" width="{it["w"]:.1f}" height="{it["h"]:.1f}" as="geometry"/></mxCell>')
        elif it["k"] == "line":
            pts = it["pts"]
            dash = f"dashed=1;dashPattern={it['dash']};" if it["dash"] else "dashed=0;"
            style = (f"endArrow={'block' if it['arrow'] else 'none'};endFill=1;html=1;rounded=0;"
                     f"strokeColor={it['stroke']};strokeWidth={it['sw']};{dash}")
            mids = "".join(f'<mxPoint x="{x:.1f}" y="{y:.1f}"/>' for x, y in pts[1:-1])
            arr = f'<Array as="points">{mids}</Array>' if mids else ""
            cells.append(f'<mxCell id="{cid}" value="" style="{style}" edge="1" parent="1">'
                         f'<mxGeometry relative="1" as="geometry">'
                         f'<mxPoint x="{pts[0][0]:.1f}" y="{pts[0][1]:.1f}" as="sourcePoint"/>'
                         f'<mxPoint x="{pts[-1][0]:.1f}" y="{pts[-1][1]:.1f}" as="targetPoint"/>{arr}'
                         f'</mxGeometry></mxCell>')
        elif it["k"] == "polygon":
            # draw.io has no free polygon cell: embed the shape as a small SVG image at its bounding box
            xs, ys = [x for x, _ in it["pts"]], [y for _, y in it["pts"]]
            x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
            pad = it["sw"]
            ww, hh = max(1, x1 - x0 + 2 * pad), max(1, y1 - y0 + 2 * pad)
            pts = " ".join(f"{x - x0 + pad:.1f},{y - y0 + pad:.1f}" for x, y in it["pts"])
            mini = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{ww:.1f}" height="{hh:.1f}" viewBox="0 0 {ww:.1f} {hh:.1f}">'
                    f'<polygon points="{pts}" fill="{it["fill"]}" stroke="{it["stroke"]}" stroke-width="{it["sw"]}"/></svg>')
            b64 = base64.b64encode(mini.encode()).decode()
            cells.append(f'<mxCell id="{cid}" value="" style="shape=image;html=1;imageAspect=0;image=data:image/svg+xml,{b64};" vertex="1" parent="1">'
                         f'<mxGeometry x="{x0 - pad:.1f}" y="{y0 - pad:.1f}" width="{ww:.1f}" height="{hh:.1f}" as="geometry"/></mxCell>')
        elif it["k"] in ("tri", "dia"):
            r = it["r"]
            shape = "triangle;direction=north;" if it["k"] == "tri" else "rhombus;"
            cells.append(f'<mxCell id="{cid}" value="" style="{shape}whiteSpace=wrap;html=1;fillColor={it["fill"]};strokeColor=none;" vertex="1" parent="1">'
                         f'<mxGeometry x="{it["cx"] - r:.1f}" y="{it["cy"] - r:.1f}" width="{2 * r:.1f}" height="{2 * r:.1f}" as="geometry"/></mxCell>')
        else:
            r = it["r"]
            style = (f"ellipse;whiteSpace=wrap;html=1;fillColor={it['fill']};strokeColor={it['stroke']};"
                     f"strokeWidth={it['sw']};")
            cells.append(f'<mxCell id="{cid}" value="" style="{style}" vertex="1" parent="1">'
                         f'<mxGeometry x="{it["cx"] - r:.1f}" y="{it["cy"] - r:.1f}" width="{2 * r}" height="{2 * r}" as="geometry"/></mxCell>')
    return (f'<diagram name={quoteattr(p.name)} id="wf{idx}"><mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" '
            f'guides="1" tooltips="1" connect="0" arrows="0" fold="1" page="1" pageScale="1" pageWidth="{W}" '
            f'pageHeight="{H}" math="0" shadow="0"><root>{"".join(cells)}</root></mxGraphModel></diagram>')


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------
def scale(v, d0, d1, r0, r1):
    return r0 + (v - d0) / (d1 - d0) * (r1 - r0)

# ---------------------------------------------------------------------------
# Chapter 4: real map of Australia from the site's own boundary file
# (GitHub rowanhogan/australian-states, from ABS ASGS 2011 states, generalised)
# with the same equal-area projection as the site
# ---------------------------------------------------------------------------
def _albers(lon, lat):
    """Albers equal-area conic, parallels -18 / -36, centred on 134 E (as d3.geoConicEqualArea on the site)."""
    p1, p2 = math.radians(-18), math.radians(-36)
    n = (math.sin(p1) + math.sin(p2)) / 2
    c = math.cos(p1) ** 2 + 2 * n * math.sin(p1)
    rho0 = math.sqrt(c) / n
    th = n * math.radians(lon - 134)
    rho = math.sqrt(c - 2 * n * math.sin(math.radians(lat))) / n
    return rho * math.sin(th), -(rho0 - rho * math.cos(th))   # screen y grows southwards


def _simplify(pts, tol):
    """Douglas-Peucker, so the wireframe SVG stays light."""
    if len(pts) < 4:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    dx, dy = x1 - x0, y1 - y0
    norm = math.hypot(dx, dy) or 1e-12
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + x1 * y0 - y1 * x0) / norm
        if d > dmax:
            dmax, idx = d, i
    if dmax <= tol:
        return [pts[0], pts[-1]]
    return _simplify(pts[:idx + 1], tol)[:-1] + _simplify(pts[idx:], tol)


def _load_geo():
    with open(os.path.join(DATA, "states.geojson"), encoding="utf-8") as f:
        fc = json.load(f)
    geo = {}
    for feat in fc["features"]:
        rings = []
        for poly in feat["geometry"]["coordinates"]:
            ring = [_albers(lon, lat) for lon, lat in poly[0]]
            tol = 0.0006 if feat["properties"]["code"] != "ACT" else 0.00005
            half = len(ring) // 2   # a closed ring starts and ends on the same point: simplify each half
            ring = _simplify(ring[:half + 1], tol)[:-1] + _simplify(ring[half:], tol)[:-1]
            if len(ring) >= 3:
                rings.append(ring)
        geo[feat["properties"]["code"]] = rings
    xs = [x for rs in geo.values() for r in rs for x, _ in r]
    ys = [y for rs in geo.values() for r in rs for _, y in r]
    return geo, (min(xs), min(ys), max(xs), max(ys))


GEO, GEO_BOUNDS = _load_geo()


def _centroid(ring):
    a = cx = cy = 0
    for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1]):
        k = x0 * y1 - x1 * y0
        a += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k
    return (cx / (3 * a), cy / (3 * a)) if a else ring[0]


def state_rates(group):
    """Admissions per 100,000 per year by state, 2011-2021 (+ yearly rates), from the site's CSV."""
    hosp, pop, years = {}, {}, {}
    aus_h, aus_p = {}, {}
    with open(os.path.join(DATA, "state_year.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["road_user"] != group:
                continue
            st, yr, h, t = r["state"], int(r["year"]), float(r["hosp"]), float(r["total"])
            hosp[st] = hosp.get(st, 0) + h
            pop[st] = pop.get(st, 0) + t
            years.setdefault(st, {})[yr] = float(r["rate"])
            aus_h[yr] = aus_h.get(yr, 0) + h
            aus_p[yr] = aus_p.get(yr, 0) + t
    rates = {st: hosp[st] / pop[st] * 1e5 for st in hosp}
    aus = sum(hosp.values()) / sum(pop.values()) * 1e5
    aus_years = {yr: aus_h[yr] / aus_p[yr] * 1e5 for yr in aus_h}
    return rates, aus, years, aus_years


RAMP = [G5, G4, G3, G2, INK]   # greyscale stand-in for the 5-step palette ramp


def ramp_class(v, vmax):
    return min(4, int(v / (vmax / 5)))


def draw_map(p, x, y, w, h, rates, selected=None, focus=None, labels=True, inset=True, fs=10.5, dim=None):
    """Real map at (x, y, w, h); returns {state: bbox} in page coordinates.
    The ACT is enlarged in an inset box on the right, joined to its real place."""
    inset_w, inset_h = (min(78, w * 0.2), min(90, h * 0.3)) if inset else (0, 0)
    area_w = w - (inset_w + 12 if inset else 0)
    gx0, gy0, gx1, gy1 = GEO_BOUNDS
    s = min(area_w / (gx1 - gx0), h / (gy1 - gy0))
    ox, oy = x + (area_w - (gx1 - gx0) * s) / 2, y + (h - (gy1 - gy0) * s) / 2
    P2 = lambda q: (ox + (q[0] - gx0) * s, oy + (q[1] - gy0) * s)
    vmax = max(rates.values())
    boxes = {}
    for code in ("WA", "NT", "SA", "Qld", "NSW", "Vic", "Tas", "ACT"):
        k = ramp_class(rates[code], vmax)
        fill = RAMP[k] if not dim or code not in dim else G5
        pts_all = []
        for ring in GEO[code]:
            pts = [P2(q) for q in ring]
            pts_all += pts
            p.polygon(pts, fill=fill, stroke=PAPER, sw=0.8)
        xs, ys = [q[0] for q in pts_all], [q[1] for q in pts_all]
        boxes[code] = (min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys))
    for code, sw_, col in ((selected, 2.5, INK), (focus, 4, YEL)):
        if code and code != "ACT":
            for ring in GEO[code]:
                p.polygon([P2(q) for q in ring], fill="none", stroke=col, sw=sw_)
    if labels:
        for code in ("WA", "NT", "SA", "Qld", "NSW", "Vic", "Tas"):
            big = max(GEO[code], key=len)
            cx, cy = P2(_centroid(big))
            dark = ramp_class(rates[code], vmax) >= 3
            col = PAPER if dark else INK
            if code == "Tas":       # too small: beside the island, in ink
                bx, by, bw, bh = boxes["Tas"]
                p.text(bx + bw + 4, by + bh / 2 - 14, 60, 14, code, fs=fs, bold=True, align="left")
                p.text(bx + bw + 4, by + bh / 2, 60, 14, f"{rates[code]:.1f}", fs=fs - 1, align="left")
            elif code == "Vic":     # small: one line
                p.text(cx - 34, cy - 6, 68, 14, f"Vic {rates[code]:.1f}", fs=fs - 0.5, bold=True, color=col)
            else:
                p.text(cx - 30, cy - 13, 60, 14, code, fs=fs, bold=True, color=col)
                p.text(cx - 30, cy + 1, 60, 14, f"{rates[code]:.1f}", fs=fs - 1, color=col)
    if inset:
        ax, ay, aw, ah = boxes["ACT"]
        bx, by = x + w - inset_w, max(y, min(y + h - inset_h, ay - inset_h / 2))
        p.line([(ax + aw / 2, ay + ah / 2), (bx, by + inset_h / 2 - 8)], stroke=G2, sw=1, dash="2 2")
        p.rect(bx, by, inset_w, inset_h, fill=PAPER, stroke=INK if selected == "ACT" else G2,
               sw=2.5 if selected == "ACT" else 1, r=6)
        if focus == "ACT":
            p.rect(bx - 3, by - 3, inset_w + 6, inset_h + 6, fill="none", stroke=YEL, sw=4, r=8)
        # the ACT itself, enlarged to fill the top of the box
        ring = GEO["ACT"][0]
        rx0, ry0 = min(q[0] for q in ring), min(q[1] for q in ring)
        rx1, ry1 = max(q[0] for q in ring), max(q[1] for q in ring)
        big_box = inset_h >= 70
        lab_h = 32 if big_box else 14
        k2 = min((inset_w - 24) / (rx1 - rx0), (inset_h - lab_h - 10) / (ry1 - ry0))
        offx = bx + (inset_w - (rx1 - rx0) * k2) / 2
        p.polygon([(offx + (q[0] - rx0) * k2, by + 5 + (q[1] - ry0) * k2) for q in ring],
                  fill=RAMP[ramp_class(rates["ACT"], vmax)], stroke=G3, sw=0.8)
        if big_box and labels:
            p.text(bx, by + inset_h - 30, inset_w, 14, "ACT", fs=fs, bold=True)
            p.text(bx, by + inset_h - 16, inset_w, 14, f"{rates['ACT']:.1f}", fs=fs - 1)
        elif not big_box:   # small maps: the box always names the ACT, else it reads as empty
            p.text(bx, by + inset_h - lab_h - 1, inset_w, 14, f"ACT {rates['ACT']:.1f}", fs=8, bold=True)
        boxes["ACT_inset"] = (bx, by, inset_w, inset_h)
    return boxes


def ramp_legend(p, x, y, vmax, aus, extra=""):
    p.text(x, y, 80, 14, "Per 100,000:", fs=9.5, color=G1, align="left")
    cx = x + 66
    for i, c in enumerate(RAMP):
        lo, hi = vmax / 5 * i, vmax / 5 * (i + 1)
        p.rect(cx, y + 2, 10, 10, fill=c, stroke=G3, r=2)
        p.text(cx + 12, y, 52, 14, f"{lo:.1f}-{hi:.1f}", fs=8.5, color=G1, align="left")
        cx += 60
    p.text(x, y + 16, 400, 14, f"· Australia {aus:.1f}{extra}", fs=9, color=G1, align="left")


def mini_line(p, x0, y0, x1, y1, series, aus, label):
    """Selected state (solid) vs Australia (dashed), 2011-2021, COVID band."""
    vmax = max(list(series.values()) + list(aus.values())) * 1.1
    X = lambda yr: scale(yr, 2011, 2021, x0, x1)
    Y = lambda v: scale(v, 0, vmax, y1, y0)
    p.rect(X(2019.5), y0, X(2021) - X(2019.5), y1 - y0, fill=G5, stroke="none", r=0)
    step = 5 if vmax <= 20 else 10
    p.axes(x0, y0, x1, y1, [(X(yr), str(yr)) for yr in (2011, 2016, 2021)],
           [(Y(v), str(v)) for v in range(0, int(vmax) + 1, step)])
    p.line([(X(yr), Y(v)) for yr, v in sorted(aus.items())], stroke=G3, sw=2, dash="6 4")
    p.line([(X(yr), Y(v)) for yr, v in sorted(series.items())], stroke=INK, sw=2.5)
    ys, ya = Y(sorted(series.items())[-1][1]), Y(sorted(aus.items())[-1][1])
    if abs(ys - ya) < 16:             # keep the two end labels apart
        ys, ya = (ys - 9, ya + 9) if ys <= ya else (ys + 9, ya - 9)
    p.text(x1 + 4, ys - 7, 70, 14, f"{label} (solid)", fs=9.5, bold=True, align="left")
    p.text(x1 + 4, ya - 7, 80, 14, "Australia (dashed)", fs=9, color=G1, align="left")


def rank_bars(p, x, y, w, h, rates, aus, selected=None, focus=None, fs=10):
    """The ranking view: highest first, zero baseline, dashed Australia line."""
    order = sorted(rates, key=lambda k: -rates[k])
    vmax = max(rates.values())
    top = math.ceil(vmax / 5) * 5
    label_w, value_w = 34, 36
    X = lambda v: x + label_w + v / top * (w - label_w - value_w)
    step = (h - 26) / len(order)
    bh = step * 0.66
    for i, code in enumerate(order):
        by = y + i * step + (step - bh) / 2
        k = ramp_class(rates[code], vmax)
        p.text(x, by + bh / 2 - 7, label_w - 4, 14, code, fs=fs, bold=True, align="left")
        p.rect(X(0), by, X(rates[code]) - X(0), bh, fill=RAMP[k], stroke=INK if code == selected else G3,
               sw=2.5 if code == selected else 0.6, r=2)
        if code == focus:
            p.rect(X(0) - 3, by - 3, X(rates[code]) - X(0) + 6, bh + 6, fill="none", stroke=YEL, sw=3, r=4)
        p.text(X(rates[code]) + 4, by + bh / 2 - 7, value_w, 14, f"{rates[code]:.1f}", fs=fs - 0.5,
               bold=code == selected, align="left")
    p.line([(X(aus), y - 2), (X(aus), y + h - 22)], stroke=G2, sw=1, dash="2 3")
    p.text(X(aus) + 3, y + h - 36, 100, 12, f"Australia {aus:.1f}", fs=9, color=G1, align="left")
    p.line([(X(0), y + h - 22), (X(top), y + h - 22)], stroke=G3, sw=1)
    for v in range(0, int(top) + 1, 5 if top <= 30 else 10):
        p.text(X(v) - 12, y + h - 20, 24, 12, str(v), fs=8.5, color=G2)
    return order, X, step, bh



# ---------------------------------------------------------------------------
# v3 overrides of the map helpers: several selected states, Vic leader line
# ---------------------------------------------------------------------------
def draw_map(p, x, y, w, h, rates, selected=None, focus=None, labels=True, inset=True, fs=10.5, dim=None, vic_leader=True):
    """Real map at (x, y, w, h); returns {state: bbox}. selected = one code or a list (v3: up to 4).
    The ACT is enlarged in an inset box; v3: the Vic label sits outside the state on a leader line."""
    sel = set([selected] if isinstance(selected, str) else (selected or []))
    inset_w, inset_h = (min(78, w * 0.2), min(90, h * 0.3)) if inset else (0, 0)
    area_w = w - (inset_w + 12 if inset else 0)
    gx0, gy0, gx1, gy1 = GEO_BOUNDS
    s = min(area_w / (gx1 - gx0), h / (gy1 - gy0))
    ox, oy = x + (area_w - (gx1 - gx0) * s) / 2, y + (h - (gy1 - gy0) * s) / 2
    P2 = lambda q: (ox + (q[0] - gx0) * s, oy + (q[1] - gy0) * s)
    vmax = max(rates.values())
    boxes = {}
    for code in ("WA", "NT", "SA", "Qld", "NSW", "Vic", "Tas", "ACT"):
        fill = RAMP[ramp_class(rates[code], vmax)] if not dim or code not in dim else G5
        pts_all = []
        for ring in GEO[code]:
            pts = [P2(q) for q in ring]
            pts_all += pts
            p.polygon(pts, fill=fill, stroke=PAPER, sw=0.8)
        xs, ys = [q[0] for q in pts_all], [q[1] for q in pts_all]
        boxes[code] = (min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys))
    for code in sel:
        if code != "ACT":
            for ring in GEO[code]:
                p.polygon([P2(q) for q in ring], fill="none", stroke=INK, sw=2.5)
    if focus and focus != "ACT":
        for ring in GEO[focus]:
            p.polygon([P2(q) for q in ring], fill="none", stroke=YEL, sw=4)
    if labels:
        for code in ("WA", "NT", "SA", "Qld", "NSW", "Vic", "Tas"):
            big = max(GEO[code], key=len)
            cx, cy = P2(_centroid(big))
            dark = ramp_class(rates[code], vmax) >= 3
            col = PAPER if dark else INK
            bx, by, bw, bh = boxes[code]
            if code == "Tas":
                p.text(bx + bw + 4, by + bh / 2 - 14, 60, 14, code, fs=fs, bold=True, align="left")
                p.text(bx + bw + 4, by + bh / 2, 60, 14, f"{rates[code]:.1f}", fs=fs - 1, align="left")
            elif code == "Vic" and vic_leader:
                lx, ly = bx - 52, by + bh + 14           # in the sea, south-west of Vic (as on the site)
                p.line([(cx, cy), (lx + 46, ly)], stroke=INK, sw=1)
                p.circle(cx, cy, 1.8, fill=INK, stroke=INK, sw=0.5)
                p.text(lx - 6, ly - 7, 52, 14, f"Vic {rates[code]:.1f}", fs=fs - 0.5, bold=True, align="right")
            else:
                p.text(cx - 30, cy - 13, 60, 14, code, fs=fs, bold=True, color=col)
                p.text(cx - 30, cy + 1, 60, 14, f"{rates[code]:.1f}", fs=fs - 1, color=col)
    if inset:
        ax, ay, aw, ah = boxes["ACT"]
        bx, by = x + w - inset_w, max(y, min(y + h - inset_h, ay - inset_h / 2))
        p.line([(ax + aw / 2, ay + ah / 2), (bx, by + inset_h / 2 - 8)], stroke=G2, sw=1, dash="2 2")
        on = "ACT" in sel
        p.rect(bx, by, inset_w, inset_h, fill=PAPER, stroke=INK if on else G2, sw=2.5 if on else 1, r=6)
        if focus == "ACT":
            p.rect(bx - 3, by - 3, inset_w + 6, inset_h + 6, fill="none", stroke=YEL, sw=4, r=8)
        ring = GEO["ACT"][0]
        rx0, ry0 = min(q[0] for q in ring), min(q[1] for q in ring)
        rx1, ry1 = max(q[0] for q in ring), max(q[1] for q in ring)
        big_box = inset_h >= 70
        lab_h = 32 if big_box else 14
        k2 = min((inset_w - 24) / (rx1 - rx0), (inset_h - lab_h - 10) / (ry1 - ry0))
        offx = bx + (inset_w - (rx1 - rx0) * k2) / 2
        p.polygon([(offx + (q[0] - rx0) * k2, by + 5 + (q[1] - ry0) * k2) for q in ring],
                  fill=RAMP[ramp_class(rates["ACT"], vmax)], stroke=G3, sw=0.8)
        if big_box and labels:
            p.text(bx, by + inset_h - 30, inset_w, 14, "ACT", fs=fs, bold=True)
            p.text(bx, by + inset_h - 16, inset_w, 14, f"{rates['ACT']:.1f}", fs=fs - 1)
        elif not big_box:   # small maps: the box always names the ACT, else it reads as empty
            p.text(bx, by + inset_h - lab_h - 1, inset_w, 14, f"ACT {rates['ACT']:.1f}", fs=8, bold=True)
        boxes["ACT_inset"] = (bx, by, inset_w, inset_h)
    return boxes


def rank_bars(p, x, y, w, h, rates, aus, selected=None, focus=None, fs=10):
    """Ranking view, highest first; selected = a list (v3 multi-select)."""
    sel = set([selected] if isinstance(selected, str) else (selected or []))
    order = sorted(rates, key=lambda k: -rates[k])
    vmax = max(rates.values())
    top = math.ceil(vmax / 5) * 5
    label_w, value_w = 34, 36
    X = lambda v: x + label_w + v / top * (w - label_w - value_w)
    step = (h - 26) / len(order)
    bh = step * 0.66
    for i, code in enumerate(order):
        by = y + i * step + (step - bh) / 2
        on = code in sel
        p.text(x, by + bh / 2 - 7, label_w - 4, 14, code, fs=fs, bold=True, align="left")
        p.rect(X(0), by, X(rates[code]) - X(0), bh, fill=RAMP[ramp_class(rates[code], vmax)], stroke=INK if on else G3,
               sw=2.5 if on else 0.6, r=2)
        if code == focus:
            p.rect(X(0) - 3, by - 3, X(rates[code]) - X(0) + 6, bh + 6, fill="none", stroke=YEL, sw=3, r=4)
        p.text(X(rates[code]) + 4, by + bh / 2 - 7, value_w, 14, f"{rates[code]:.1f}", fs=fs - 0.5, bold=on, align="left")
    p.line([(X(aus), y - 2), (X(aus), y + h - 22)], stroke=G2, sw=1, dash="2 3")
    p.text(X(aus) + 3, y + h - 36, 100, 12, f"Australia {aus:.1f}", fs=9, color=G1, align="left")
    p.line([(X(0), y + h - 22), (X(top), y + h - 22)], stroke=G3, sw=1)
    for v in range(0, int(top) + 1, 5 if top <= 30 else 10 if top <= 60 else 20):
        p.text(X(v) - 12, y + h - 20, 24, 12, str(v), fs=8.5, color=G2)
    return order, X, step, bh


def multi_line(p, x0, y0, x1, y1, years, aus_years, sel, focus):
    """v3 detail chart: Australia dashed, selected states thin grey, the focus state dark + thick."""
    allv = [v for st in sel for v in years[st].values()] + list(aus_years.values())
    vmax = max(allv) * 1.1
    X = lambda yr: scale(yr, 2011, 2021, x0, x1)
    Y = lambda v: scale(v, 0, vmax, y1, y0)
    p.rect(X(2019.5), y0, X(2021) - X(2019.5), y1 - y0, fill=G5, stroke="none", r=0)
    step = 5 if vmax <= 20 else 10 if vmax <= 60 else 20
    p.axes(x0, y0, x1, y1, [(X(yr), str(yr)) for yr in (2011, 2016, 2021)],
           [(Y(v), str(v)) for v in range(0, int(vmax) + 1, step)])
    p.line([(X(yr), Y(v)) for yr, v in sorted(aus_years.items())], stroke=G2, sw=1.8, dash="6 4")
    ends = [("Australia", Y(aus_years[2021]), G2, False)]
    for st in sel:
        if st != focus:
            p.line([(X(yr), Y(v)) for yr, v in sorted(years[st].items())], stroke=G3, sw=1.5)
            ends.append((st, Y(years[st][2021]), G2, False))
    p.line([(X(yr), Y(v)) for yr, v in sorted(years[focus].items())], stroke=INK, sw=3)
    ends.append((focus, Y(years[focus][2021]), INK, True))
    ends.sort(key=lambda e: e[1])
    for i in range(1, len(ends)):
        if ends[i][1] - ends[i - 1][1] < 13:
            ends[i] = (ends[i][0], ends[i - 1][1] + 13, ends[i][2], ends[i][3])
    for lab, yy, col, bold in ends:
        p.text(x1 + 4, yy - 7, 76, 14, lab + (" (dashed)" if lab == "Australia" else ""), fs=9, bold=bold, color=col, align="left")


# ---------------------------------------------------------------------------
# Data used by the v3 pages (rounded in the drawings)
# ---------------------------------------------------------------------------
def _csv(name):
    with open(os.path.join(DATA, name), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


GY = {(r["group"], int(r["year"])): float(r["hosp"]) for r in _csv("group_year.csv")}
POP = {}
for _r in _csv("state_year.csv"):
    if _r["road_user"] == "Pedestrian":
        POP[int(_r["year"])] = POP.get(int(_r["year"]), 0) + float(_r["total"])
AGE, AGE_HOSP = {}, {}
for _r in _csv("age.csv"):
    AGE.setdefault(_r["group"], {})[_r["age"]] = {"los": float(_r["los"]), "rate": float(_r["rate"])}
    AGE_HOSP.setdefault(_r["group"], {})[_r["age"]] = float(_r["hosp"])
    AGE[_r["group"]][_r["age"]].update(bed=float(_r["bed"]), died_rate=float(_r["died_rate"]))
CP = {}
for _r in _csv("counterparty.csv"):
    CP.setdefault(_r["group"], {})[_r["cp"]] = float(_r["hosp"])
# v5: share from the counts (the CSV share is rounded to 4 decimals: 0.4435 -> 44.4%, true 44.3%)
for _g, _d in CP.items():
    _t = sum(_d.values())
    CP[_g] = {c: v / _t for c, v in _d.items()}
SEAS = {}
for _r in _csv("season.csv"):
    SEAS.setdefault(_r["group"], [0] * 12)[int(_r["month"]) - 1] = float(_r["index"])

AGES = ["0-7", "8-16", "17-25", "26-39", "40-64", "65-74", "75+"]
MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]
FOCUS3 = ["Pedestrian", "Pedal cyclist", "Motorcyclist"]
NAMES = {"Pedal cyclist": "Cyclists", "Pedestrian": "Pedestrians", "Motorcyclist": "Motorcyclists", "Car occupant": "Car occupants"}
SHAPE = {"Pedestrian": "circle", "Pedal cyclist": "square", "Motorcyclist": "tri", "Car occupant": "dia"}
TONE = {"Pedestrian": INK, "Pedal cyclist": G2, "Motorcyclist": G1, "Car occupant": G3}
# v4: length of stay straight from the KNIME export (Bed days / Hospitalisations,
# 2011-2021; AIHW "Bed days" already includes the bed days of patients who died)
SEV = {_r["group"]: _r for _r in _csv("severity.csv")}
LOS = {g: round(float(SEV[g]["los"]), 1) for g in SEV}
LOS["ped75"] = round(AGE["Pedestrian"]["75+"]["los"], 1)
assert (LOS["Pedestrian"], LOS["ped75"], LOS["Pedal cyclist"], LOS["Motorcyclist"]) == (9.2, 16.0, 3.0, 5.5), LOS
TEAM_LOS = {"Pedestrian": LOS["Pedestrian"], "ped75": LOS["ped75"]}
SHARE = {g: (float(SEV[g]["share_hosp"]), float(SEV[g]["share_bed"])) for g in SEV}
MOTO_AGE_TOP_COUNT = max(AGE_HOSP["Motorcyclist"], key=AGE_HOSP["Motorcyclist"].get)
# v5: died within 30 days, Jan 2011 - Jun 2020 only (no deaths recorded from Jul 2020)
DIED = {g: float(SEV[g]["died_rate"]) for g in SEV}
DIED["ped75"] = AGE["Pedestrian"]["75+"]["died_rate"]
OLD = AGE["Pedestrian"]["75+"]
OLD_SH = (AGE_HOSP["Pedestrian"]["75+"] / float(SEV["Pedestrian"]["hosp"]), OLD["bed"] / float(SEV["Pedestrian"]["bed"]))


def state_share(g):
    """v5: share of a group's 2011-2021 admissions by state (count), highest first."""
    h = {}
    for r in _csv("state_year.csv"):
        if r["road_user"] == g:
            h[r["state"]] = h.get(r["state"], 0) + float(r["hosp"])
    t = sum(h.values())
    return sorted(((st, v / t) for st, v in h.items()), key=lambda e: -e[1])


def rate(g, y):
    return GY[(g, y)] / POP[y] * 1e5


def chg(g, per=False):
    f = rate if per else (lambda g_, y_: GY[(g_, y_)])
    return f(g, 2019) / f(g, 2012) - 1


PER_DAY = {g: GY[(g, 2019)] / 365 for g in FOCUS3}
TOTAL19 = sum(GY[(g, 2019)] for g in FOCUS3)
EVERY = 365 * 24 * 60 / TOTAL19
EVERY_TARGET = 365 * 24 * 60 / (TOTAL19 * 0.7)   # v5: NRSS target, 30% fewer by 2030
POP_GROWTH = POP[2019] / POP[2012] - 1

CP_CATS = [("Car", ["Car, pick-up truck or van"], INK), ("Other vehicle", ["Heavy vehicle or bus", "Motorcycle"], G2),
           ("Fixed object", ["Fixed object"], G3), ("No collision", ["No collision (e.g. fall)"], G1),
           ("Other or not recorded", ["Other"], G5)]


# ---------------------------------------------------------------------------
# Small drawing helpers for the v3 pages
# ---------------------------------------------------------------------------
def icon(p, kind, x, y, s, c):
    """Start-page icons in an s x s box: footprint (ped), bicycle (cyc), helmet (moto)."""
    k = s / 24
    if kind == "Pedestrian":
        p.circle(x + 12 * k, y + 15 * k, 5.5 * k, fill=c, stroke=c, sw=0.5)
        for tx, ty, tr in ((7.5, 6, 2), (11, 4.5, 1.8), (14.5, 5, 1.6), (17.5, 7, 1.3)):
            p.circle(x + tx * k, y + ty * k, tr * k, fill=c, stroke=c, sw=0.3)
    elif kind == "Pedal cyclist":
        p.circle(x + 5.5 * k, y + 16 * k, 4.5 * k, fill="none", stroke=c, sw=1.6)
        p.circle(x + 18.5 * k, y + 16 * k, 4.5 * k, fill="none", stroke=c, sw=1.6)
        p.line([(x + 5.5 * k, y + 16 * k), (x + 10 * k, y + 8 * k), (x + 16.5 * k, y + 8 * k), (x + 18.5 * k, y + 16 * k)], stroke=c, sw=1.6)
    else:
        pts = [(x + (12 + 9.5 * math.cos(a)) * k, y + (17 - 11 * math.sin(a)) * k) for a in [i * math.pi / 10 for i in range(11)]]
        p.polygon(pts, fill=c, stroke=c, sw=0.5)
        p.rect(x + 13 * k, y + 9 * k, 8 * k, 4 * k, fill=PAPER, stroke="none", r=1)


def mini_box(p, x, y, w, h, n, label, finding, take):
    p.rect(x, y, w, h, stroke=G3, r=8)
    p.badge(x + 14, y + 14, n)
    p.text(x + 28, y + 5, w - 36, 18, f"{label} · {finding}", fs=10.5, bold=True, align="left")
    p.text(x + 10, y + h - 36, w - 20, 14, take, fs=9.5, align="left")
    p.text(x + 10, y + h - 19, w - 20, 14, "▸ Show the data as a table", fs=9, bold=True, color=G1, align="left")


def mini_map(p, x, y, w, h, group, focus_state):
    rates, aus, _, _ = state_rates(group)
    draw_map(p, x, y, w, h, rates, selected=focus_state, labels=False, inset=True, fs=8)
    return rates, aus


def mini_age(p, x, y, w, h, group, measure, highlight, override=None):
    vals = [AGE[group][a][measure] for a in AGES]
    if override:
        vals = [override.get(a, v) for a, v in zip(AGES, vals)]
    vmax = max(vals) * 1.15
    bw = (w - 10) / 7 * 0.7
    for i, (a, v) in enumerate(zip(AGES, vals)):
        bx = x + 5 + i * (w - 10) / 7
        hh = v / vmax * (h - 30)
        on = a in highlight
        p.rect(bx, y + h - 16 - hh, bw, hh, fill=INK if on else G5, stroke=INK, sw=1, r=1)
        p.text(bx - 8, y + h - 14, bw + 16, 12, a, fs=8, color=G1)
        if on:
            p.text(bx - 12, y + h - 30 - hh, bw + 24, 12, f"{v:.1f}", fs=8.5, bold=True)
            p.rect(bx, y + h - 3, bw, 3, fill=YEL, stroke=INK, sw=0.6, r=0)
    p.line([(x, y + h - 16), (x + w, y + h - 16)], stroke=G3, sw=1)


def mini_cp(p, x, y, w, h, group):
    """Focus bar (54 px in the site, here tall) + two thin context bars at 60 %."""
    rows = [group] + [g for g in FOCUS3 if g != group]
    yy = y + 4
    for i, g in enumerate(rows):
        bh = 30 if i == 0 else 12
        p.text(x, yy + bh / 2 - 7, 46, 14, NAMES[g][:5] + ".", fs=8.5, bold=i == 0, color=INK if i == 0 else G2, align="left")
        cx = x + 50
        for name, parts, col in CP_CATS:
            v = sum(CP[g].get(c, 0) for c in parts)
            ww = v * (w - 52)
            p.rect(cx, yy, ww, bh, fill=col if i == 0 else G4 if col != G5 else G5, stroke=PAPER, sw=0.8, r=0)
            if name == "No collision" and i == 0:
                p.hatch(cx + 1, yy + 1, ww - 2, bh - 2, color=G3, step=6)
            if i == 0 and v >= 0.08:
                t = f"{v:.1%}"
                p.rect(cx + 3, yy + 7, 8 + len(t) * 6.2, 16, fill=col, stroke="none", r=3, text=t, fs=9, bold=True,
                       color=PAPER if col in (INK, G1, G2) else INK)
            if i == 0 and v == max(sum(CP[g].get(c, 0) for c in pp) for _, pp, _ in CP_CATS):
                big = (cx, ww)
            cx += ww
        if i == 0:   # v5: ink 2 px border on the largest part (the one the text talks about)
            p.rect(big[0] + 1, yy + 1, big[1] - 2, bh - 2, fill="none", stroke=INK, sw=2.2, r=0)
        yy += bh + (14 if i == 0 else 8)
    lx = x
    for name, _, col in CP_CATS:
        p.rect(lx, yy + 2, 8, 8, fill=col, stroke=G3, r=1)
        p.text(lx + 10, yy - 1, 70, 14, name, fs=7.5, color=G1, align="left")
        lx += 16 + len(name) * 4.2


def mini_season(p, x, y, w, h, group):
    X = lambda i: x + 6 + i * (w - 12) / 11
    Y = lambda v: scale(v, 0.7, 1.25, y + h - 14, y)
    p.rect(X(4.5), y, X(7.5) - X(4.5), h - 14, fill=G5, stroke="none", r=0)
    p.line([(x, Y(1)), (x + w, Y(1))], stroke=G3, sw=1)
    for g in FOCUS3:
        if g != group:
            p.line([(X(i), Y(v)) for i, v in enumerate(SEAS[g])], stroke=G3, sw=1.2, dash="3 3")
    vals = SEAS[group]
    p.line([(X(i), Y(v)) for i, v in enumerate(vals)], stroke=INK, sw=2.5)
    for i, v in enumerate(vals):
        p.shape(SHAPE[group], X(i), Y(v), 2.6, INK)
    k = vals.index(max(vals))
    p.ring(X(k), Y(vals[k]), 7)
    for i, m in enumerate(MONTHS):
        p.text(X(i) - 6, y + h - 13, 12, 12, m, fs=8, color=G2)


def mini_trend_moto(p, x, y, w, h):
    """Motorcyclists 2011-2021, 2012 = 100: admissions (solid) vs per 100,000 (dashed)."""
    X = lambda yr: scale(yr, 2011, 2021, x + 6, x + w - 92)
    Y = lambda v: scale(v, 90, 122, y + h - 16, y + 4)
    g = "Motorcyclist"
    cnt = {yr: GY[(g, yr)] / GY[(g, 2012)] * 100 for yr in range(2011, 2022)}
    per = {yr: rate(g, yr) / rate(g, 2012) * 100 for yr in range(2011, 2022)}
    p.rect(X(2019.5), y + 4, X(2021) - X(2019.5), h - 20, fill=G5, stroke="none", r=0)
    p.line([(X(2011), Y(100)), (X(2021), Y(100))], stroke=G3, sw=1)
    p.text(X(2014), Y(100) + 2, 60, 12, "2012 = 100", fs=8, color=G2, align="left")
    p.line([(X(yr), Y(v)) for yr, v in sorted(cnt.items())], stroke=INK, sw=2.5)
    p.line([(X(yr), Y(v)) for yr, v in sorted(per.items())], stroke=G1, sw=2, dash="5 3")
    p.ring(X(2019), Y(cnt[2019]), 6)
    p.text(X(2021) + 4, Y(cnt[2021]) - 14, 90, 24, f"admissions\n{chg(g):+.1%} 2012→19", fs=8.5, bold=True, align="left")
    p.text(X(2021) + 4, Y(per[2021]) + 2, 90, 24, f"per 100,000\n{chg(g, True):+.1%} 2012→19", fs=8.5, color=G1, align="left")
    for yr in (2011, 2016, 2021):
        p.text(X(yr) - 14, y + h - 14, 28, 12, str(yr), fs=8, color=G2)


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------
def overview_desktop():
    p = Page("01 Overview - desktop", "Overview v4: one chapter per road user (teacher's feedback)",
             "Start (hook) → The problem (trend) → Pedestrians → Cyclists → Motorcyclists → Summary + roles; References is its own page.")
    x, w = 20, 680
    p.rect(x, 70, w, 44, fill=G5, stroke=G3, r=6)
    p.text(x + 10, 76, 150, 32, "Outside the Car", fs=16, bold=True, align="left")
    p.line([(x + 98, 103), (x + 132, 103)], stroke=YEL, sw=4)
    p.rect(x + 165, 78, 280, 28, stroke=G3, r=14, text="★  Problem  ● Ped  ■ Cyc  ▲ Moto  Summary", fs=10.5, color=G1)
    p.rect(x + 452, 80, 84, 24, fill=PAPER, stroke=INK, sw=1.5, r=12, text="References ↗", fs=10.5, bold=True)
    p.rect(x + 542, 80, 50, 24, r=12, text="Dark", fs=10.5)
    p.rect(x + 598, 80, 76, 24, r=12, text="Vision ▾", fs=10.5)
    p.line([(x, 118), (x + 230, 118)], stroke=YEL, sw=3)
    p.badge(x + 160, 74, 1)
    secs = [("Start - \"Every 28 minutes\" hook, icon chart (51 icons, 2019) + table", 56),
            ("The problem - pinned trend: counts | per 100,000 | change; 6 message cards", 62),
            ("Pedestrians - intro, stat strip, Where (map) → Who (age) → How (collided) → When (month)", 74),
            ("Cyclists - same anatomy, own order: How → Who → Where → When", 56),
            ("Motorcyclists - Counts vs per 100,000 → Who → Where → How (41.1% no collision)", 52),
            ("Summary - one finding per road user, role picker, closing line, References →", 52)]
    ys, y = [], 126
    for lab, h in secs:
        p.rect(x + 10, y, w - 70, h, stroke=G3, dash=True, r=6, text=lab, fs=10.5, color=G1, align="left", valign="top")
        ys.append(y)
        y += h + 6
    # start: icons
    for i, g in enumerate(FOCUS3):
        icon(p, g, x + 24 + i * 16, ys[0] + 26, 12, TONE[g])
    p.text(x + 80, ys[0] + 26, 300, 14, "× 7 / 20 / 24 a day", fs=9.5, color=G1, align="left")
    p.badge(x + 600, ys[0] + 12, 2)
    p.rect(x + 20, ys[1] + 22, 360, 34, fill=G5, stroke=G3, r=4, text="chart stays pinned", fs=10, color=G2)
    p.rect(x + 390, ys[1] + 22, 220, 15, stroke=YEL, sw=2, r=4, text="active message", fs=9)
    p.rect(x + 390, ys[1] + 41, 220, 15, stroke=G4, r=4, text="next message", fs=9, color=G2)
    p.badge(x + 600, ys[1] + 12, 3)
    for k, (gi, labs) in enumerate(((2, ["Where", "Who", "How", "When"]), (3, ["How", "Who", "Where", "When"]),
                                    (4, ["Trend", "Who", "Where", "How"]))):
        yy = ys[gi] + (36 if gi == 2 else 24)
        for j, l in enumerate(labs):
            p.rect(x + 24 + j * 120, yy, 112, 22, fill=G5 if "(" not in l else PAPER, stroke=G3, dash="(" in l, r=4,
                   text=f"{j + 1} {l}", fs=9.5, color=INK if "(" not in l else G2)
        p.rect(x + 512, yy, 100, 22, stroke=INK, r=4, text="Why? + Action", fs=9.5)
    p.badge(x + 600, ys[2] + 12, 4)
    p.badge(x + 600, ys[4] + 12, 5)
    p.rect(x + 20, ys[5] + 26, 178, 20, fill=PAPER, stroke=INK, sw=1.5, r=10, text="References and data notes →", fs=9.5, bold=True)
    p.rect(x + 206, ys[5] + 26, 120, 20, stroke=G3, r=10, text="Back to the start ↑", fs=9.5)
    p.rect(x + w - 46, 300, 38, 80, r=19, stroke=G3)
    p.circle(x + w - 27, 322, 13, stroke=G3); p.text(x + w - 40, 312, 26, 20, "↑", fs=13)
    p.circle(x + w - 27, 358, 13, stroke=INK); p.text(x + w - 40, 348, 26, 20, "↓", fs=13)
    p.badge(x + w - 50, 390, 6)
    p.footer(x, 556, w, h=88)
    p.badge(x + w - 8, 558, 7)
    p.notes([(1, "v3 stepper = the new chapters:\nProblem, one per road user (with\ntheir shape), Summary"),
             (2, "v3 Start: \"Every 28 minutes\" +\nicons per road user (page 03)"),
             (3, "v3 The problem: counts AND per\n100,000 for every growth claim\n(page 04)"),
             (4, "v3 one chapter per road user; each\nuses only the charts that tell its\nown finding, in its own order\n(page 05 = the matrix)"),
             (5, "v4 Motorcyclists: Trend → Who →\nWhere → How (41.1% no collision);\nWhen (April) dropped"),
             (6, "Arrows: next / previous part; v3\n← → also work after a mouse click\non a chart"),
             (7, "Footer: team, members, unit,\nGitHub, data (unchanged)")], y=70)
    p.rect(730, 520, 290, 150, fill=PAPER, stroke=G3, r=8)
    p.text(742, 524, 270, 18, "State keys per chapter (main.js)", fs=11, bold=True, align="left")
    for k, t in enumerate(["trendMode, trendFocus", "map_<key>_view, map_<key>_sel [≤4]",
                           "ageMeasure_<key>", "role, iconsPlayed", "<key> = ped | cyc | moto"]):
        p.rect(744, 548 + k * 23, 264, 19, fill=G5 if k % 2 else PAPER, stroke=G3, r=5, text=t, fs=9.5)
    return p


def overview_phone():
    p = Page("02 Overview - phone", "Overview: phone (760 px and narrower)",
             "Same order as desktop, one column. v3: stepper shows the road-user shapes; chapter charts stack in their story order.")
    x, y, w, h = 120, 70, 300, 600
    p.rect(x, y, w, h, stroke=INK, sw=2, r=26)
    p.rect(x + 12, y + 16, w - 24, 62, fill=G5, stroke=G3, r=8)
    p.text(x + 22, y + 20, 200, 22, "Outside the Car", fs=15, bold=True, align="left")
    p.rect(x + 20, y + 46, 112, 24, r=12, text="★ P ● ■ ▲ S", fs=10)
    p.rect(x + 138, y + 46, 70, 24, fill=PAPER, stroke=INK, sw=1.5, r=12, text="References", fs=9.5, bold=True)
    p.rect(x + 214, y + 46, 26, 24, r=12, text="☾", fs=11)
    p.rect(x + 246, y + 46, 40, 24, r=12, text="▾", fs=10)
    p.badge(x + 290, y + 22, 1)
    p.rect(x + 12, y + 88, w - 24, 92, stroke=G3, r=8, text="Pedestrians\nintro + stat strip (3 numbers stack 1 per row)", fs=10, color=G1)
    p.badge(x + 290, y + 96, 2)
    for k, t in enumerate(("1 Where - map (ACT box under the map)", "2 Who - age bars", "3 How - collided with", "4 When - month")):
        p.rect(x + 12, y + 188 + k * 52, w - 24, 46, stroke=G3, r=8, text=t, fs=10, color=G1, align="left")
    p.badge(x + 290, y + 196, 3)
    p.rect(x + 12, y + 398, w - 24, 40, fill=G5, stroke=G3, r=8, text="Why might this be? · What can be done", fs=10, color=G1)
    p.footer(x + 12, y + 446, w - 24, h=86, compact=True)
    p.rect(x + w - 104, y + h - 62, 88, 46, r=23, stroke=G3)
    p.circle(x + w - 82, y + h - 39, 16, stroke=G3); p.text(x + w - 92, y + h - 49, 20, 20, "↑", fs=13)
    p.circle(x + w - 38, y + h - 39, 16, stroke=INK); p.text(x + w - 48, y + h - 49, 20, 20, "↓", fs=13)
    p.badge(x + w - 108, y + h - 64, 4)
    p.notes([(1, "v3 stepper: Start, Problem, the\nthree road users (shape), Summary"),
             (2, "v3 stat strip wraps to one number\nper row"),
             (3, "v3 chapter charts full width, in\nthe chapter's own story order;\neach keeps its take-away + table"),
             (4, "Arrow buttons bottom-right (40 px)")], x=480, y=70)
    return p


def start_icons():
    p = Page("03 Start - icon chart", "Start: \"Every 28 minutes…\" + one icon per hospitalisation a day (2019)",
             "v3 replaces the bed pictogram. Footprint / bicycle / helmet = road user by shape AND colour. 2019 = the last year before COVID.")
    p.text(34, 66, 670, 44, f"Every {EVERY:.0f} minutes", fs=34, bold=True, align="left")
    p.text(34, 110, 670, 20, "a road crash puts someone walking, cycling or riding a motorbike in hospital.", fs=14, align="left")
    p.text(34, 132, 670, 16, f"In 2019, before COVID: {TOTAL19:,.0f} hospitalisations ÷ 525,600 minutes = one every {EVERY:.1f} minutes.",
           fs=10, color=G2, align="left")
    p.badge(24, 82, 1); p.badge(24, 140, 2)
    p.card(20, 160, 690, 300, "One icon ≈ 1 hospitalisation per day, 2019")
    p.badge(560, 172, 3)
    cell, ic = 21, 17
    for i, g in enumerate(FOCUS3):
        n = round(PER_DAY[g])
        yy = 202 + i * 40
        p.text(34, yy, 150, 18, f"{NAMES[g]} · {n} a day", fs=11, bold=True, align="left")
        for k in range(n):
            icon(p, g, 190 + k * cell, yy, ic, TONE[g])
        if g == "Pedal cyclist":
            p.focus(186, yy - 3, 20 * cell + 2, ic + 6)
            p.badge(190 + 20 * cell + 16, yy + 8, 4)
    p.rect(420, 320, 280, 40, fill=PAPER, stroke=G2, r=6, align="left", valign="top", fs=9.5,
           text=f"Cyclists · {GY[('Pedal cyclist', 2019)]:,.0f} in 2019\n{PER_DAY['Pedal cyclist']:.1f} a day · one every {1440 / PER_DAY['Pedal cyclist']:.0f} minutes")
    p.line([(560, 320), (560, 266)], stroke=G2, sw=1)
    p.text(34, 330, 380, 30, f"1 icon ≈ 1 hospitalisation per day. Rounded per row:\n7 + 20 + 24 = 51 icons (exact total {TOTAL19 / 365:.1f} a day).",
           fs=10, align="left", valign="top")
    p.badge(24, 338, 5)
    p.text(34, 372, 660, 14, "A hospitalisation is an admission, not a person: one person can be admitted twice. Source: (BITRE, 2023).",
           fs=9.5, color=G2, align="left")
    p.table_toggle(34, 394, 660)
    p.text(34, 420, 660, 14, "Road user · Hospitalisations 2019 · Per day · One every … minutes   (+ row \"All three\")",
           fs=9, color=G1, align="left")
    p.rect(20, 476, 690, 46, stroke=G3, dash=True, r=8, text="Scroll: is it getting worse? → The problem (page 04)", fs=11, color=G2)
    p.rect(20, 532, 690, 40, fill=G5, stroke=INK, sw=1, r=8, align="left", valign="top", fs=10,
           text=f"What is being done: national target, at least 30% fewer serious injuries by 2030 (NRSS, 2021).\n"
                f"v5: a 30% cut would mean one hospitalisation outside a car every {EVERY_TARGET:.0f} minutes instead of every {EVERY:.0f}.")
    p.badge(16, 544, 8)
    p.notes([(1, f"v3 hook = 2019 only: {TOTAL19:,.0f}\nhospitalisations of the 3 groups\n= one every {EVERY:.1f} minutes"),
             (2, "v3 small line \"In 2019, before\nCOVID\" + how the number is made"),
             (3, "v3 the icon key is written on the\nchart, not only in <desc>"),
             (4, "Tab = one stop per row; focus dims\nthe other rows; tooltip + announcer"),
             (5, "v3 rounding shown honestly: 51\nicons, 51.9 a day"),
             (6, "Icons fill in row by row once\n(instant with reduced motion)"),
             (7, "Words: \"hospitalisations\" as the\ncount unit (team rule)"),
             (8, f"v5 target made concrete: 30% fewer\n= one every {EVERY_TARGET:.0f} min (was {EVERY:.0f});\nsame 2019 count × 0.7")],
            watch="width, iconsPlayed, theme, cvd")
    return p


def trend():
    p = Page("04 The problem - trend line chart", "The problem: \"It is not getting safer\" (counts AND per 100,000 people)",
             "v5 lede: cyclist and motorcyclist hospitalisations climbed, and pedestrian hospitalisations never really fell.")
    p.card(20, 70, 470, 440, "Road-crash hospitalisations by road user, 2011-2021")
    x0, x1, y0, y1 = 70, 318, 120, 400
    X = lambda yr: scale(yr, 2011, 2021, x0, x1)
    Y = lambda v: scale(v, 70, 150, y1, y0)
    IDX = lambda g, yr: GY[(g, yr)] / GY[(g, 2012)] * 100
    p.rect(X(2019.5), y0, X(2021) - X(2019.5), y1 - y0, fill=G5, stroke="none", r=0)
    p.text(X(2019.5), y0 - 16, X(2021) - X(2019.5), 14, "COVID", fs=10, color=G2)
    p.axes(x0, y0, x1, y1, [(X(yr), str(yr)) for yr in range(2011, 2022, 2)],
           [(Y(v), str(v)) for v in range(70, 151, 10)])
    p.line([(x0, Y(100)), (x1, Y(100))], stroke=G2, sw=1, dash="4 3")
    p.text(x0 + 4, Y(100) + 2, 90, 14, "2012 = 100", fs=9, color=G2, align="left")
    p.line([(X(2019), y0), (X(2019), y1)], stroke=G3, sw=1, dash="2 3")
    ends = []
    for g in ("Car occupant", "Motorcyclist", "Pedal cyclist", "Pedestrian"):
        c, foc = TONE[g], g == "Pedal cyclist"
        vals = [IDX(g, yr) for yr in range(2011, 2022)]
        p.line([(X(2011 + i), Y(v)) for i, v in enumerate(vals)], stroke=c, sw=3.5 if foc else 1.5,
               dash="6 4" if g == "Car occupant" else None)
        for i, v in enumerate(vals):
            p.shape(SHAPE[g], X(2011 + i), Y(v), 3.2 if foc else 2.4, c)
        ends.append([g, Y(vals[-1])])
    ends.sort(key=lambda e: e[1])
    for i in range(1, len(ends)):
        if ends[i][1] - ends[i - 1][1] < 26:
            ends[i][1] = ends[i - 1][1] + 26
    for g, yy in ends:   # v5: change label 2012-19 keeps BOTH numbers (count and per 100k)
        p.shape(SHAPE[g], x1 + 12, yy, 4, TONE[g])
        p.text(x1 + 20, yy - 9, 150, 14, NAMES[g], fs=9.5, bold=g == "Pedal cyclist", color=INK, align="left")
        p.text(x1 + 20, yy + 3, 150, 12, f"{chg(g):+.1%} · {chg(g, True):+.1%} /100k ('12-19)", fs=8, color=G1, align="left")
    cy19 = Y(IDX("Pedal cyclist", 2019))
    p.ring(X(2019), cy19, 8)
    p.badge(X(2019) - 22, cy19 - 22, 1)
    # v5: tooltip rows sorted by value at that year + the road-user symbol in its colour
    rows = sorted(("Car occupant", "Motorcyclist", "Pedal cyclist", "Pedestrian"), key=lambda g: -IDX(g, 2019))
    tx, ty = 84, 312
    p.rect(tx, ty, 178, 84, fill=PAPER, stroke=INK, sw=1, r=6)
    p.text(tx + 8, ty + 4, 164, 14, "2019 · change since 2012", fs=9, bold=True, align="left")
    for i, g in enumerate(rows):
        ry = ty + 24 + i * 15
        p.shape(SHAPE[g], tx + 14, ry, 4, TONE[g])
        p.text(tx + 24, ry - 7, 80, 14, NAMES[g], fs=9, align="left", bold=g == "Pedal cyclist")
        p.text(tx + 100, ry - 7, 70, 14, f"{IDX(g, 2019):.1f}", fs=9, align="right")
    p.badge(tx - 4, ty + 4, 8)
    x = p.chip(34, 430, "Change since 2012", True); x = p.chip(x, 430, "Number of admissions"); p.chip(x, 430, "Per 100,000 people")
    p.badge(30, 443, 2)
    p.text(34, 462, 450, 28, f"Per 100,000 uses ABS resident population. Car occupants: {chg('Car occupant'):+.1%} admissions,\n"
           f"{chg('Car occupant', True):+.1%} per 100,000. Other road users (4.3%) not shown. Source: (BITRE, 2023a); (ABS, 2026).",
           fs=9, color=G2, align="left", valign="top")
    p.text(510, 70, 200, 18, "Message cards scroll past", fs=11, bold=True, color=G1, align="left")
    msgs = [("1  Key: ● ped ■ cyc ▲ moto ◆ car", "{trendMode: index, trendFocus: null}"),
            (f"2  Cyclists {chg('Pedal cyclist'):+.1%} ({chg('Pedal cyclist', True):+.1%} /100k)", "{trendMode: index, trendFocus: cyc}"),
            (f"3  Motorbikes {chg('Motorcyclist'):+.1%} ({chg('Motorcyclist', True):+.1%} /100k)", "{trendMode: index, trendFocus: moto}"),
            (f"4  Pedestrians {chg('Pedestrian'):+.1%} ({chg('Pedestrian', True):+.1%} /100k)", "{trendMode: index, trendFocus: ped}"),
            (f"5  v5 per 100,000: population +{POP_GROWTH:.1%}", "{trendMode: rate, trendFocus: null}"),
            ("6  COVID band, NSW change", "{trendMode: index, trendFocus: null}"),
            (f"7  {TOTAL19:,.0f} outside a car (2019)", "{trendMode: hosp, trendFocus: null}")]
    yy = 94
    for i, (m, patch) in enumerate(msgs):
        on = i == 1
        p.rect(510, yy, 200, 50, stroke=YEL if on else G4, sw=3 if on else 1, r=6)
        p.text(516, yy + 4, 190, 18, m, fs=10, bold=on, color=INK if on else G1, align="left")
        p.text(516, yy + 26, 190, 16, patch, fs=8.5, italic=True, color=G2, align="left")
        yy += 56
    p.badge(712, 94 + 1 * 56 + 24, 3)
    p.rect(20, 520, 690, 30, stroke=G3, r=8)
    p.table_toggle(28, 524, 600, "Show the data as a table   (year × road user: count and per 100,000)")
    p.badge(16, 536, 5)
    p.notes([(1, "v3 the growth claim always gives\nboth numbers: counts can grow just\nbecause the population grew"),
             (2, "v3 chips: counts | per 100,000 |\nchange since 2012 (2012 = 100);\nthe change is announced"),
             (3, "v5 cards 2-4 (cyc, moto, ped) all\nuse \"Change since 2012\": every line\nstarts at 100, so the +29.9% shows"),
             (4, "Shapes + direct labels, car dashed;\nyellow ring = annotation only"),
             (5, "Table: both numbers per year"),
             (6, "Tab, then ← → = one year at a time\n(crosshair + tooltip for all lines)"),
             (7, "v5 h2 \"It is not getting safer\"; card 5\n= trendMode: rate; the 2019 change\nlabel still gives the per 100k number"),
             (8, "v5 tooltip rows sorted by value,\nhighest first (= line order), each\nwith its symbol ● ■ ▲ ◆ in colour"),
             (9, "Year brush (2.6) NOT built: listed\nin Design Book §5 (future work)")],
            watch="trendMode (index | hosp | rate), trendFocus, width, theme, cvd")
    return p


def matrix():
    p = Page("05 Chapter anatomy - chart matrix", "Chapter anatomy + which charts each road user gets (Cường's plan)",
             "Every chapter has the same parts; the charts are only the ones that tell that road user's own finding, in story order.")
    # anatomy (left column)
    p.rect(20, 66, 300, 600, stroke=G3, r=10)
    p.text(32, 72, 280, 18, "One chapter, top to bottom", fs=12, bold=True, align="left")
    parts = [("● PEDESTRIANS  (kicker + shape)", 26, PAPER), ("h2: the finding in one line", 26, PAPER),
             ("lede: 2 sentences, who and why it matters", 34, PAPER),
             ("stat strip: 3 numbers (big) + label", 50, G5),
             ("h3 1 · chart card: title, take-away,\nchart, how-to-use, ▸ table", 74, PAPER),
             ("h3 2 · chart card", 44, PAPER), ("h3 3 · chart card", 44, PAPER), ("h3 4 · chart card", 44, PAPER),
             ("Why might this be?\nonly sentences WITH a source;\nno source = delete, never guess", 64, G5),
             ("What can be done\nofficial action + (Source, year)", 52, G5)]
    yy = 98
    for i, (t, h, f) in enumerate(parts):
        p.rect(32, yy, 276, h, fill=f, stroke=INK if i in (8,) else G3, sw=1.5 if i == 8 else 1, dash=False, r=6,
               text=t, fs=9.5, align="left", color=INK if i in (0, 1, 3, 8, 9) else G1)
        yy += h + 6
    p.badge(316, 196, 1); p.badge(316, 470, 2)
    # matrix (right)
    p.text(340, 72, 380, 18, "Chart matrix (number = order in the chapter)", fs=12, bold=True, align="left")
    cols = ["Trend\n(page 04)", "Where\nmap", "Who\nage", "How\ncollided", "When\nmonth"]
    rows = [("● Pedestrians", ["-", "1  NT highest", "2  75+ stay\n16.0 days", "3  88% car,\npick-up, van", "4  May-June"]),
            ("■ Cyclists", ["-", "3  ACT\nhighest", "2  8-16 and\n40-64 /100k", "1  44% no\ncollision", "4  March"]),
            ("▲ Motorcyclists", [f"1  {chg('Motorcyclist'):+.1%}\nvs {chg('Motorcyclist', True):+.1%}/100k", "3  NT\nhighest",
                                 "2  17-25\n71.6 /100k", "4  41% no\ncollision", "-"])]
    cx0, cw, rh = 440, 56, 64
    for j, c in enumerate(cols):
        p.text(cx0 + j * cw, 96, cw, 30, c, fs=8.5, bold=True)
    for i, (r, cells) in enumerate(rows):
        yy = 132 + i * (rh + 6)
        p.text(340, yy, 96, rh, r, fs=10, bold=True, align="left")
        for j, t in enumerate(cells):
            empty, opt = t == "-", t.startswith("(")
            p.rect(cx0 + j * cw + 1, yy, cw - 2, rh, fill=PAPER if empty or opt else G5, stroke=G3, dash=opt, r=4,
                   text="" if empty else t, fs=7.8, color=G2 if opt else INK)
    p.badge(722, 140, 3)
    p.text(340, 344, 380, 30, "v4 motorcyclists: How added (41.1% no collision, next to the\ncyclists' 44.3%); When (April) dropped.", fs=9.5,
           italic=True, color=G1, align="left", valign="top")
    p.badge(722, 352, 4)
    # stat strips
    p.text(340, 384, 380, 18, "Stat strips (3 numbers each)", fs=12, bold=True, align="left")
    strips = [("●", [f"{TEAM_LOS['Pedestrian']} days in hospital", f"{SHARE['Pedestrian'][1]:.1%} of bed days,\n{SHARE['Pedestrian'][0]:.1%} of admissions", f"{GY[('Pedestrian', 2019)]:,.0f} in 2019"]),
              ("■", [f"{chg('Pedal cyclist'):+.1%} since 2012\n({chg('Pedal cyclist', True):+.1%} per 100k)", f"{CP['Pedal cyclist']['No collision (e.g. fall)']:.1%} no collision", f"{LOS['Pedal cyclist']} days (shortest)"]),
              ("▲", [f"{GY[('Motorcyclist', 2019)]:,.0f} in 2019\n(24 a day)", f"{SHARE['Motorcyclist'][0]:.1%} of all\nadmissions", f"{LOS['Motorcyclist']} days in hospital"])]
    for i, (s, vals) in enumerate(strips):
        yy = 408 + i * 46
        p.text(340, yy + 8, 20, 20, s, fs=13)
        for j, v in enumerate(vals):
            p.rect(364 + j * 118, yy, 112, 40, fill=G5, stroke="none", r=6, text=v, fs=9)
    p.badge(722, 416, 5)
    p.rect(340, 552, 380, 112, fill=PAPER, stroke=INK, sw=1, dash=True, r=8, align="left", valign="top", fs=9.5,
           text="Who does what (Cường's reply)\n• Cường: chart factories create({group, key}), Vic label\n• Quang: sources (3 lines each), LOS 9.2 / 16.0 / 3.0 / 5.5\n• both: usability test + Mercury deploy before Fri 4/12\n• decision-log + Table 7: scope now includes motorcyclists")
    p.notes([(1, "Same anatomy in every chapter, so\nthe reader learns it once (W7.1\nconsistency)"),
             (2, "v3 \"Why\" sentences need a real\nsource; unsourced lines are\ndeleted (e.g. the Vic sign example)"),
             (3, "v3 not 4 charts per group: only the\nchart that carries the group's own\nfinding (teacher's feedback)"),
             (4, "v3 order follows the finding:\nped starts Where, cyc starts How,\nmoto starts with the trend"),
             (5, "v4 LOS from the KNIME export,\nbed days incl. patients who died:\nped 9.2 (75+ 16.0) · cyc 3.0 · moto 5.5")],
            x=730, y=66)
    return p


def chapter_page(num, group, key, title, subtitle, lede, blocks, why, act, notes, watch):
    p = Page(f"{num} Chapter - {NAMES[group].lower()}", title, subtitle)
    sym = {"circle": "●", "square": "■", "tri": "▲"}[SHAPE[group]]
    p.text(20, 60, 400, 16, f"{sym}  {NAMES[group].upper()}", fs=10, bold=True, color=G1, align="left")
    p.text(20, 76, 690, 18, lede[0], fs=14, bold=True, align="left")
    p.text(20, 96, 690, 16, lede[1], fs=10, color=G1, align="left")
    pos = [(20, 152), (370, 152), (20, 372), (370, 372)]
    for i, b in enumerate(blocks):
        x, y = pos[i]
        if b is None:
            continue
        label, finding, take, draw = b
        mini_box(p, x, y, 340, 212, i + 1, label, finding, take)
        draw(p, x + 12, y + 28, 316, 140)
    p.rect(20, 592, 340, 76, fill=G5, stroke=INK, sw=1.2, r=8, align="left", valign="top", fs=9.5,
           text="Why might this be?\n" + why)
    p.rect(370, 592, 340, 76, fill=G5, stroke=G3, r=8, align="left", valign="top", fs=9.5,
           text="What can be done\n" + act)
    p.notes(notes, y=60, watch=watch)
    return p


def stat_strip(p, y, vals):
    for j, (big, small) in enumerate(vals):
        p.rect(20 + j * 233, y, 224, 30, fill=G5, stroke="none", r=6)
        p.text(28 + j * 233, y + 2, 84, 26, big, fs=14, bold=True, align="left")
        p.text(108 + j * 233, y + 2, 132, 26, small, fs=8.5, color=G1, align="left")


def ped_chapter():
    rates, aus, _, _ = state_rates("Pedestrian")
    (s1, v1), (s2, v2) = state_share("Pedestrian")[:2]
    blocks = [("Where", "NT highest per person", f"NT {rates['NT']:.1f} per 100,000 (Aus. {aus:.1f}); by count {s1} {v1:.1%}, {s2} {v2:.1%}.",
               lambda p, x, y, w, h: mini_map(p, x, y, w, h, "Pedestrian", "NT")),
              ("Who", "75+ highest rate, longest stay", f"75+: {OLD['rate']:.1f} per 100k, {LOS['ped75']} days; {OLD_SH[0]:.1%} of cases, {OLD_SH[1]:.1%} of days.",
               lambda p, x, y, w, h: mini_age(p, x, y, w, h, "Pedestrian", "los", ["75+"])),
              ("How", f"{CP['Pedestrian']['Car, pick-up truck or van']:.1%} collided with a car", f"{CP['Pedestrian']['Car, pick-up truck or van']:.1%} collided with a car, pick-up truck or van.",
               lambda p, x, y, w, h: mini_cp(p, x, y, w, h, "Pedestrian")),
              ("When", "May-June highest", f"May {SEAS['Pedestrian'][4] - 1:+.1%}, June {SEAS['Pedestrian'][5] - 1:+.1%} vs an average month.",
               lambda p, x, y, w, h: mini_season(p, x, y, w, h, "Pedestrian"))]
    p = chapter_page("06", "Pedestrian", "ped", "Chapter: Pedestrians (Where → Who → How → When)",
                     "Order follows the finding: the map first (NT), then age (75+), what they collided with (car), and the month.",
                     ("Pedestrians are few, but they stay in hospital the longest",
                      f"{SHARE['Pedestrian'][0]:.1%} of admissions, {SHARE['Pedestrian'][1]:.1%} of the bed days; {chg('Pedestrian'):+.1%} ({chg('Pedestrian', True):+.1%} per 100k) 2012→19."),
                     blocks, f"Speed: risk rises steeply; older 5× likelier to die at 58-72 km/h (Mantilla &\nBurtt, 2016); age 70 at 30 ≈ age 20 at 60+ km/h (Burtt et al., 2025). Age:\nfrailer, slower to recover (Mantilla & Burtt, 2016): may explain 75+\n{LOS['ped75']} vs 6.3 days at 17-25 (BITRE, 2023a).",
                     "SYSTEM 30 km/h where many walk: best urban limit, streets designed\nfor it, narrower roads, tighter corners (Mantilla & Burtt, 2016).\nSYSTEM footpaths, crossings, calming (WHO). EXTRA bright clothing,\ncross at lights, sight + hearing checks (Transport Victoria, n.d.)",
                     [(1, "v3 map: click selects states (up to\n4) for the line chart; detail on\npage 09"),
                      (2, "v4 age: 75+ = 16.0 days, now read\nfrom the KNIME export (bed days\nincl. patients who died)"),
                      (3, "v3 counterparty: the pedestrian\nbar is big; cyclists + motorcyclists\nas thin 60% bars for comparison"),
                      (4, "v3 month: pedestrians in colour;\nthe other two as grey dashed\ncontext lines"),
                      (5, "v5 Where take-away: per person NT,\nby count NSW + Vic (most people\nlive there); Who: 75+ rate + stay"),
                      (6, "v5 Speed, Age + 30 km/h use the\nteam's 2 sources only (Mantilla &\nBurtt 2016, Burtt et al. 2025) + BITRE;\nHussain now only in the Summary")],
                     "map_ped_*, ageMeasure_ped, width, theme")
    stat_strip(p, 116, [(f"{LOS['Pedestrian']} days", f"in hospital on average\n(car occupants {LOS['Car occupant']})"), (f"{SHARE['Pedestrian'][1]:.1%}", f"of bed days from\n{SHARE['Pedestrian'][0]:.1%} of admissions"),
                        (f"{GY[('Pedestrian', 2019)]:,.0f}", "hospitalisations\nin 2019")])
    return p


def cyc_chapter():
    rates, aus, _, _ = state_rates("Pedal cyclist")
    nc, car, oth = (CP['Pedal cyclist'][c] for c in ('No collision (e.g. fall)', 'Car, pick-up truck or van', 'Other'))
    vic, nsw = rates['Vic'], rates['NSW']
    vsh = dict(state_share("Pedal cyclist"))['Vic']
    blocks = [("How", f"{nc:.1%} no collision", f"{nc:.1%} no collision; {car:.1%} a car; {oth:.1%} other or not recorded.",
               lambda p, x, y, w, h: mini_cp(p, x, y, w, h, "Pedal cyclist")),
              ("Who", "ages 8-16 and 40-64", "Highest rates: age 8-16 (37.1) and 40-64 (36.5) per 100,000.",
               lambda p, x, y, w, h: mini_age(p, x, y, w, h, "Pedal cyclist", "rate", ["8-16", "40-64"])),
              ("Where", "ACT highest; Vic > NSW", f"ACT {rates['ACT']:.1f} (Aus. {aus:.1f}); Vic {vic:.1f} vs NSW {nsw:.1f}; Vic {vsh:.1%} of cases.",
               lambda p, x, y, w, h: mini_map(p, x, y, w, h, "Pedal cyclist", "ACT")),
              ("When", "March peak", f"March {SEAS['Pedal cyclist'][2] - 1:+.1%}; July {SEAS['Pedal cyclist'][6] - 1:+.1%} (lowest) vs average.",
               lambda p, x, y, w, h: mini_season(p, x, y, w, h, "Pedal cyclist"))]
    p = chapter_page("07", "Pedal cyclist", "cyc", "Chapter: Cyclists (How → Who → Where → When)",
                     "Order follows the finding: most injured cyclists did not collide with anything, so 'How' comes first.",
                     (f"Cyclist hospitalisations rose {chg('Pedal cyclist'):.1%} since 2012, and {nc:.1%} involved no collision at all",
                      f"{chg('Pedal cyclist', True):+.1%} per 100,000 people, 2012→2019. Short stays ({LOS['Pedal cyclist']} days), many admissions."),
                     blocks, f"More riding: in 2020, when every other group fell, cyclists rose\n{GY[('Pedal cyclist', 2020)] / GY[('Pedal cyclist', 2019)] - 1:+.1%} ({GY[('Pedal cyclist', 2019)]:,.0f} → {GY[('Pedal cyclist', 2020)]:,.0f}). Road: many injuries involve no\nother vehicle, so road design matters (WHO, 2026).",
                     "SYSTEM cycling lanes, traffic calming (WHO, 2026)\nDRIVER 1 m passing, 1.5 m over 60 km/h (NSW Gov., n.d.-a)\nEXTRA helmet, brake, lights at night (NSW Gov., n.d.-b)",
                     [(1, "v3 How first: the 44.3% (striped)\nis the surprise of this chapter"),
                      (2, "v3 age measure = per 100,000:\ntwo highlighted groups (8-16 and\n40-64), both with yellow markers"),
                      (3, "Map: ACT is in the inset box and\nis the focus state here"),
                      (4, "Month: March peak ring; the other\ntwo road users grey dashed"),
                      (5, "v5 h2 says the number: 44.3%\ninvolved no collision at all (not\n\"most\"); \"Other or not recorded\""),
                      (6, "v5 Why: COVID 2020 jump (data\nonly); Ahmed 2010 season line (4.3)\non hold; Where adds Vic vs NSW")],
                     "map_cyc_*, ageMeasure_cyc, width, theme")
    stat_strip(p, 116, [(f"{chg('Pedal cyclist'):+.1%}", f"since 2012\n({chg('Pedal cyclist', True):+.1%} per 100,000)"),
                        (f"{CP['Pedal cyclist']['No collision (e.g. fall)']:.1%}", "had no collision\n(e.g. a fall)"), (f"{LOS['Pedal cyclist']} days", "in hospital,\nthe shortest stay")])
    p.badge(704, 118, 6)
    return p


def moto_chapter():
    rates, aus, _, _ = state_rates("Motorcyclist")
    top = max(rates, key=rates.get)
    blocks = [("Trend", "counts vs per 100,000", f"Admissions {chg('Motorcyclist'):+.1%}, but per 100,000 only {chg('Motorcyclist', True):+.1%}.",
               lambda p, x, y, w, h: mini_trend_moto(p, x, y, w, h)),
              ("Who", "age 17-25 highest", "Age 17-25: 71.6 per 100,000, twice the average.",
               lambda p, x, y, w, h: mini_age(p, x, y, w, h, "Motorcyclist", "rate", ["17-25"])),
              ("Where", f"{top} highest; Qld second", f"{top} {rates[top]:.1f} (Aus. {aus:.1f}); Qld {rates['Qld']:.1f}, {rates['Qld'] / aus:.1f}×, {dict(state_share('Motorcyclist'))['Qld']:.1%} of cases.",
               lambda p, x, y, w, h: mini_map(p, x, y, w, h, "Motorcyclist", top)),
              ("How", f"{CP['Motorcyclist']['No collision (e.g. fall)']:.1%} no collision",
               f"{CP['Motorcyclist']['No collision (e.g. fall)']:.1%} had no collision at all (e.g. a fall); {CP['Motorcyclist']['Car, pick-up truck or van']:.1%} a car.",
               lambda p, x, y, w, h: mini_cp(p, x, y, w, h, "Motorcyclist"))]
    p = chapter_page("08", "Motorcyclist", "moto", "Chapter: Motorcyclists (Trend → Who → Where → How)",
                     "v4: How added (41.1% no collision, parallel to the cyclists' 44.3%); When (April) dropped. Same 4-card anatomy as the others.",
                     (f"{GY[('Motorcyclist', 2019)]:,.0f} motorcyclist hospitalisations in 2019; riders aged 17-25 have the highest rate",
                      "More admissions each year, but the population grew too: per 100,000 the rise is small."),
                     blocks, "Risk factors: speeding, no helmet (WHO, 2026). Young riders: rate\nhighest at 17-25; the data cannot say how many are new riders.\nNo collision: many crashes involve no other vehicle (cause not in data).",
                     "SYSTEM roads with adequate facilities for motorcyclists (WHO, 2026).\nEXTRA correct helmet use: risk of death more than 6 times lower,\nbrain injury up to 74% lower (WHO, 2026). 5.2 swap on hold.",
                     [(1, "v3 trend first: counts (solid) and\nper 100,000 (dashed) on one 2012 =\n100 scale, both labelled"),
                      (2, "v3 age per 100,000, 17-25 marked"),
                      (3, f"Map: {top} focus; Australia {aus:.1f}"),
                      (4, "v4 How: 41.1% no collision (striped),\nlike the cyclists' 44.3%; car 25.7%;\nped + cyc as thin context bars"),
                      (5, "v3 colour #8A2EB8 on white\n(6.6:1); dark theme #B36BE0\n(4.6:1), see page 14"),
                      (6, f"v4 h2: by count {MOTO_AGE_TOP_COUNT} is the\nlargest group; 17-25 is only the\nhighest RATE, so the h2 says rate"),
                      (7, "What: helmet line (WHO) stays for\nnow; the Austroads + de Rome swap\n(5.2) is on hold"),
                      (8, "v5 Where: Qld 44.7, 1.3×, 26.2%\nof cases: more impact than NT\n(1.8% of cases)")],
                     "map_moto_*, ageMeasure_moto, width, theme")
    stat_strip(p, 116, [(f"{GY[('Motorcyclist', 2019)]:,.0f}", "hospitalisations in 2019\n(24 a day)"),
                        (f"{SHARE['Motorcyclist'][0]:.1%}", "of all road-crash\nadmissions"), (f"{LOS['Motorcyclist']} days", "in hospital\non average")])
    p.badge(596, 84, 6); p.badge(704, 118, 7)
    return p


def state_map():
    p = Page("09 Chapter map - multi-select and detail", "Chapter map (same in every chapter): pick up to 4 states, compare their trends",
             "v3: click toggles a state (max 4); the line chart shows them grey with the focus state dark; Vic label on a leader line.")
    rates, aus, years, aus_years = state_rates("Pedestrian")
    sel, focus = ["NT", "WA", "Vic"], "NT"
    x = p.chip(20, 62, "Map", True); p.chip(x, 62, "Ranking (bar chart)")
    p.text(250, 62, 460, 26, "Selected (3 of 4):", fs=10.5, bold=True, align="left")
    cx = 370
    for st in sel:
        cx = p.chip(cx, 62, f"{st}  ×", st == focus, w=52)
    p.rect(cx, 62, 64, 26, stroke="none", fill="none", text="Clear all", fs=10.5, color=G1)
    p.badge(16, 75, 1); p.badge(366, 62, 2)
    p.card(20, 98, 400, 460, "Pedestrians per 100,000 people per year, 2011-2021")
    boxes = draw_map(p, 30, 130, 380, 300, rates, selected=sel, focus="Vic")
    p.badge(boxes["NT"][0] + 4, boxes["NT"][1] + 4, 3)
    vb = boxes["Vic"]
    p.badge(vb[0] - 70, vb[1] + vb[3] + 22, 4)
    ramp_legend(p, 32, 440, max(rates.values()), aus, " · ACT enlarged in the box")
    p.text(44, 476, 370, 42, "How to use: Click states to add or remove them (up to 4).\nKeyboard: arrows move, Space adds/removes, Enter = only\nthis state. Esc hides the tooltip.",
           fs=9.5, align="left", valign="top")
    p.badge(32, 484, 5)
    p.rect(30, 524, 380, 26, fill=PAPER, stroke=G2, dash=True, r=6, fs=9, color=G1,
           text="v5 built in the site: drag over bars in the ranking (page 10)")
    p.card(430, 98, 280, 460, "Selected states vs Australia,\npedestrians per 100,000")
    multi_line(p, 462, 170, 624, 430, years, aus_years, sel, focus)
    p.text(444, 448, 260, 42, "Grey = selected states; dark + thick = the\nstate in focus (last clicked or hovered);\ndashed = Australia.",
           fs=9.5, align="left", valign="top")
    p.badge(700, 110, 6)
    (s1, v1), (s2, v2) = state_share("Pedestrian")[:2]
    p.takeaway(24, 566, 690, f"Highest: NT ({rates['NT']:.1f} per 100,000, {rates['NT'] / aus:.1f}× Australia {aus:.1f}). By number, {s1} ({v1:.1%}) and {s2} ({v2:.1%}) have the most.")
    p.text(24, 584, 690, 14, "Sources: (BITRE, 2023a); (ABS, 2026); boundaries (ABS, 2011, via GitHub): ASGS 2011 states, github.com/rowanhogan/australian-states.",
           fs=9, color=G2, align="left")
    p.table_toggle(24, 604, 690)
    p.badge(16, 616, 7)
    p.notes([(1, "Map | Ranking chips always visible"),
             (2, "v3 selection chips: each removable\n(×), \"Clear all\"; a 5th click says\n\"Up to 4 states: remove one first\"\n(announced)"),
             (3, "Selected = ink outline; focus =\nyellow ring with dark edge"),
             (4, "v3 Vic label outside the state on a\nleader line (was cut off inside)"),
             (5, "v3 keyboard: Space = add/remove,\nEnter = select only this state"),
             (6, "v3 lines: selected states GREY, the\nfocus state dark and thick, Australia\ndashed - no new colours per state"),
             (7, "v5 take-away: highest per person\n× Australia, THEN the 2 largest\nstates by count (stateMap.js)"),
             (8, "v4 source line = the file we use\n(GitHub, from ABS ASGS 2011), not\nASGS 2021; swap if ABS STE 2021\nis downloaded")],
            watch="map_<key>_view, map_<key>_sel [≤ 4]")
    return p


def ranking_page():
    p = Page("10 Chapter map - ranking and morph", "Chapter map continued: map ↔ ranking morph, multi-select in the ranking",
             "Same morph as v2 (each state stays one object). v3: bars toggle like the map; a brush is phase 2.")
    rates, aus, years, aus_years = state_rates("Pedestrian")
    fw, fh, fy = 218, 150, 66
    frames = [(20, "1  Map: Ranking chip"), (256, "2  Morph, 0-750 ms"), (492, "3  Ranking")]
    for fx, t in frames:
        p.rect(fx, fy, fw, fh, stroke=G3, r=8)
        p.text(fx + 8, fy + 4, fw - 16, 16, t, fs=10.5, bold=True, align="left")
    draw_map(p, 28, fy + 24, fw - 16, fh - 30, rates, selected=["NT", "WA"], labels=False, inset=True, fs=8)
    b2 = draw_map(p, 262, fy + 26, 110, fh - 52, rates, labels=False, inset=False, fs=8,
                  dim={"WA", "NT", "SA", "Qld", "NSW", "Vic", "Tas", "ACT"})
    order = sorted(rates, key=lambda k: -rates[k])
    vmax = max(rates.values())
    slot_x, slot_y = 392, fy + 30
    for i, code in enumerate(order):
        p.rect(slot_x, slot_y + i * 13, 10 + rates[code] / vmax * 44, 9, fill="none", stroke=G3, sw=0.8, dash=True, r=1)
    for code, solid in (("WA", True), ("NT", True), ("Vic", False)):
        bx, by, bw, bh = b2[code]
        i = order.index(code)
        p.rect(bx, by, bw, bh, fill="none", stroke=INK if solid else G2, sw=1.5 if solid else 1, dash=not solid, r=2)
        p.line([(bx + bw / 2, by + bh / 2), (slot_x - 2, slot_y + i * 13 + 4)], stroke=INK if solid else G2, sw=1.5 if solid else 1, arrow=True)
    p.text(262, fy + fh - 22, fw - 12, 24, "shapes fade (0-340 ms); a box the size of each\nstate grows into its bar slot (0-750 ms)", fs=8.5, italic=True, color=G1, align="left")
    rank_bars(p, 500, fy + 26, fw - 20, fh - 32, rates, aus, selected=["NT", "WA"], fs=8.5)
    for (fx, _), nxt in zip(frames[:2], frames[1:]):
        p.line([(fx + fw + 2, fy + fh / 2), (nxt[0] - 2, fy + fh / 2)], stroke=INK, sw=1.5, arrow=True)
    p.text(20, fy + fh + 4, 690, 14, "v3: the selection is kept across the morph (same map_<key>_sel). Back to map / Esc / Map chip reverses it. Reduced motion: instant.",
           fs=9.5, italic=True, color=G1, align="left")
    p.card(20, 244, 410, 414, "Per 100,000 people per year")
    p.rect(300, 252, 120, 24, fill=INK, stroke=INK, r=12, text="← Back to map", fs=10.5, bold=True, color=PAPER)
    p.badge(296, 250, 1)
    sel = ["NT", "WA", "Vic"]
    order, X, step, bh = rank_bars(p, 34, 290, 386, 270, rates, aus, selected=sel, focus="SA")
    p.badge(X(rates["NT"]) + 40, 290 + 6, 2)
    # phase 2 brush over three bars
    i0 = order.index("SA")
    p.rect(30, 290 + i0 * step - 2, 394, step * 3 + 2, fill="none", stroke=INK, sw=1.2, dash=True, r=3)
    p.text(250, 290 + (i0 + 3) * step + 2, 170, 14, "v5 built: brushY drag", fs=9, italic=True, color=G1, align="right")
    p.badge(424, 290 + i0 * step + 6, 3)
    p.text(32, 566, 390, 28, "Bar length = per 100,000, highest first · dashed line =\nAustralia · colour = the map's 5 classes",
           fs=9, color=G1, align="left", valign="top")
    p.text(44, 600, 380, 42, "How to use: Click bars to add or remove them (up to 4);\nSpace on the keyboard. ← Back to map or Esc returns.",
           fs=9.5, align="left", valign="top")
    p.badge(32, 608, 4)
    p.card(440, 244, 270, 414, "Selected states vs Australia,\npedestrians per 100,000")
    multi_line(p, 470, 320, 626, 540, years, aus_years, sel, "NT")
    p.badge(700, 256, 5)
    p.notes([(1, "\"← Back to map\" only in this view;\nEsc + Map chip do the same"),
             (2, "v3 click a bar = add/remove it\n(same rule as the map, max 4);\nselected bars: ink outline + bold"),
             (3, "v5 (7.1) brushY is built: drag over\nbars to select a run of states (≤ 4);\nkeyboard keeps Space / Enter"),
             (4, "Tab = one stop, ↑ ↓ between bars,\nSpace toggles, Enter = only this"),
             (5, "Detail chart unchanged from page\n09: grey lines, focus state dark")],
            watch="map_<key>_view, map_<key>_sel")
    return p


def summary():
    p = Page("11 Summary - findings and roles", "Summary: one finding per road user, then what the reader can do",
             "v3: three cards (one per chapter) + the role picker moved here; closing line; References link; footer.")
    cards = [("● Pedestrians", f"{LOS['Pedestrian']} days in hospital", f"75+ stay {LOS['ped75']} days;\n{CP['Pedestrian']['Car, pick-up truck or van']:.1%} collided with a car"),
             ("■ Cyclists", f"{chg('Pedal cyclist'):+.1%} since 2012", f"{chg('Pedal cyclist', True):+.1%} per 100,000;\n{CP['Pedal cyclist']['No collision (e.g. fall)']:.1%} no collision at all"),
             ("▲ Motorcyclists", f"{chg('Motorcyclist'):+.1%} hospitalisations", f"but {chg('Motorcyclist', True):+.1%} per 100,000; highest\nrate at 17-25; {CP['Motorcyclist']['No collision (e.g. fall)']:.1%} no collision")]
    for i, (t, big, small) in enumerate(cards):
        cx = 20 + i * 232
        p.rect(cx, 66, 222, 150, stroke=G3, r=10)
        p.line([(cx + 2, 67), (cx + 220, 67)], stroke=YEL, sw=4)
        p.text(cx + 12, 76, 200, 16, t, fs=11, bold=True, color=G1, align="left")
        p.text(cx + 12, 98, 200, 22, big, fs=15, bold=True, align="left")
        p.text(cx + 12, 124, 200, 30, small, fs=9.5, color=G1, align="left", valign="top")
        p.rect(cx + 12, 172, 130, 28, stroke=INK, r=14, text="Revisit chapter", fs=10)
    p.badge(30, 216, 1)
    p.text(20, 232, 690, 20, "What you can do: I am someone who …", fs=13, bold=True, align="left")
    roles_ = [("drives", "car, ute or van"), ("walks", "or my parents do"), ("rides a bike", "or e-bike"),
              ("rides a motorbike", "v3 new role"), ("makes decisions", "council, state")]
    for i, (n, s) in enumerate(roles_):
        p.rect(20 + i * 139, 258, 131, 52, stroke=INK if i == 3 else G3, sw=2 if i == 3 else 1, r=10,
               text=f"{n}\n{s}", fs=10.5, bold=i == 3)
    p.line([(20 + 3 * 139 + 10, 316), (20 + 3 * 139 + 121, 316)], stroke=YEL, sw=4)
    p.badge(16, 258, 2)
    p.rect(20, 326, 690, 150, stroke=G3, r=10)
    p.text(36, 334, 660, 20, "When you ride a motorbike, the numbers that matter to you", fs=13, bold=True, align="left")
    for i, t in enumerate(("Age 17-25: 71.6\nper 100,000", f"{CP['Motorcyclist']['No collision (e.g. fall)']:.1%} had no\ncollision", f"{LOS['Motorcyclist']} days in\nhospital")):
        p.rect(36 + i * 220, 362, 206, 44, fill=G5, stroke="none", r=8, text=t, fs=10.5)
    for i in range(2):
        p.rect(52, 418 + i * 24, 56, 16, fill=INK if i == 0 else PAPER, stroke=INK, sw=1.5, r=3,
               text="SYSTEM" if i == 0 else "RIDER", fs=9, bold=True, color=PAPER if i == 0 else INK)
        p.rect(116, 419 + i * 24, 416, 14, fill=G5, stroke="none", r=3)
        p.text(120, 418 + i * 24, 410, 14, ("Roads with adequate facilities for motorcyclists",
                                             "Correct helmet use: risk of death more than 6 times lower")[i], fs=9, align="left")
        p.rect(540, 417 + i * 24, 150, 16, stroke=G3, r=8, text="(WHO, 2026)", fs=9, color=G1)
    p.badge(692, 334, 3)
    p.line([(20, 492), (20, 526)], stroke=YEL, sw=5)
    p.text(32, 492, 600, 34, "Outside the car, your body is the only crumple zone,\nso the road has to protect it.", fs=13, bold=True, align="left")
    p.rect(20, 536, 210, 28, fill=PAPER, stroke=INK, sw=1.5, r=14, text="References and data notes →", fs=11, bold=True)
    p.rect(240, 536, 150, 28, stroke=G3, r=14, text="Back to the start ↑", fs=11)
    p.badge(400, 550, 4)
    p.rect(20, 576, 690, 88, fill=G5, stroke=G3, r=6, text="project footer (page 12)", fs=11, color=G1)
    p.notes([(1, "v3 one card per road-user chapter;\ncyclist and motorcyclist cards give\nboth numbers (count / per 100k)"),
             (2, "v3 role picker is part of the\nSummary; new role \"rides a\nmotorbike\" (aria-pressed)"),
             (3, "Actions in Safe System order, each\nwith an APA citation; no source =\nnot shown"),
             (4, "Story ends with the link to the\nReferences page"),
             (5, "Cards and roles wrap to 1 column\non phones"),
             (6, "v5 moto card: count AND per 100k,\n\"highest rate\" (not \"lead\"), 41.1%;\nrole stats \"14.7% more\" (no \"+\")")], watch="role")
    return p


def references_page():
    p = Page("12 References page - sources rule", "References page (references.html) + the v3 source rule",
             "Same page as v2, plus: every 'why' and 'what can be done' sentence in the story links to an entry here; no entry = no sentence.")
    x, w = 20, 690
    p.rect(x, 66, w, 604, stroke=INK, sw=1.5, r=8)
    p.rect(x, 66, w, 40, fill=G5, stroke=G3, r=8)
    p.text(x + 12, 70, 150, 32, "Outside the Car", fs=15, bold=True, align="left")
    p.line([(x + 96, 96), (x + 128, 96)], stroke=YEL, sw=4)
    p.rect(x + 300, 74, 130, 24, stroke=G3, r=12, text="← Back to the story", fs=10.5)
    p.rect(x + 438, 74, 84, 24, fill=INK, stroke=INK, r=12, text="References", fs=10.5, color=PAPER, bold=True)
    p.rect(x + 610, 74, 66, 24, r=12, text="☾ Dark", fs=10.5)
    p.text(x + 24, 116, 500, 28, "References and data notes", fs=20, bold=True, align="left")
    p.text(x + 24, 146, 600, 16, "References · Claims and their sources · About the data · How the figures were made", fs=10, bold=True, align="left")
    p.line([(x + 24, 168), (x + w - 24, 168)], stroke=G4, sw=1)
    p.text(x + 24, 172, 300, 18, "References (APA 7)", fs=13, bold=True, align="left")
    for i in range(4):
        p.rect(x + 24, 196 + i * 16, 540 - (i % 2) * 60, 8, fill=G5, stroke="none", r=2)
        p.rect(x + 572 - (i % 2) * 60, 196 + i * 16, 80, 8, fill=PAPER, stroke=G3, r=2)
    p.badge(x + 670, 196, 1)
    p.line([(x + 24, 264), (x + w - 24, 264)], stroke=G4, sw=1)
    p.text(x + 24, 268, 400, 18, "v3 Claims and their sources (working list)", fs=13, bold=True, align="left")
    rows = [("Claim in the story", "Where", "Source", "Who"),
            ("Motorcyclists +15.5% / +3.6% per 100k", "Problem", "BITRE + ABS", "✓"),
            ("Why: older pedestrians frailer, recover slower", "Ped", "Mantilla 2016 p.8, 25; BITRE", "✓"),
            ("Why: speed; older 5× likelier to die", "Ped", "Mantilla 2016 p.25; Burtt 2025 p.5", "✓"),
            ("Do: 30 km/h where many people walk", "Ped", "Mantilla 2016 p.25, 27", "✓"),
            ("Why / Do: winter evenings; Manly crossings", "Ped", "NRMA 2009; TfNSW 2024", "on hold"),
            ("Why: fewer ride in cold, wet weather", "Cyc", "Ahmed et al. 2010 (✓)", "on hold"),
            ("Do: forgiving roadsides; protective clothing", "Moto", "Austroads 2022; de Rome 2011", "on hold"),
            ("Deaths Jul 2020-Dec 2021 missing", "Data", "BITRE 2023b (dictionary)", "check URL"),
            ("Austroads 2021 (title was a moto report)", "Ped", "wrong → dropped", "-")]
    for i, r in enumerate(rows):
        yy = 292 + i * 17
        for j, (t, cw) in enumerate(zip(r, (300, 80, 170, 90))):
            cxx = x + 24 + sum((300, 80, 170, 90)[:j])
            bad = "needs" in t or "deleted" in t or "dropped" in t or "check" in t or "on hold" in t
            p.text(cxx, yy, cw, 16, t, fs=9 if j == 2 else 9.5, bold=i == 0, color=G2 if "dropped" in t else INK, align="left", italic=bad)
        if i == 0:
            p.line([(x + 24, yy + 17), (x + w - 24, yy + 17)], stroke=G3, sw=1)
    p.badge(x + 670, 296, 2)
    p.line([(x + 24, 470), (x + w - 24, 470)], stroke=G4, sw=1)
    p.text(x + 24, 474, 200, 18, "About the data", fs=13, bold=True, align="left")
    for i, t in enumerate(("An admission is not a person.", "No fault (\"collided with\").", "Counting changes (Vic 2012, NSW 2017).",
                           "COVID (2020-21).", "No exposure data (km travelled).", "v5 deaths: none recorded Jul 2020-Dec 2021",
                           "Population: ABS resident population.", "v5 death rates: Jan 2011-Jun 2020 only.")):
        p.text(x + 30 + (i // 4) * 330, 496 + (i % 4) * 16, 320, 14, f"•  {t}", fs=9.5, color=INK if "v5" in t else G1, align="left")
    p.badge(x + 670, 496, 3)
    p.footer(x + 8, 576, w - 16, h=84)
    p.notes([(1, "APA 7 list from sources.js, in-text\n(Author, year) buttons point here"),
             (2, "v3 working list (can stay in the\nrepo, not on the site): each 'why'\n/ action sentence needs a source;\n3 lines each to find; unsourced\nlines are deleted, not guessed"),
             (3, "v5 data note \"Deaths in 2020-2021\":\nno deaths Jul 2020-Dec 2021 (194-268\na year before) = missing, not 0;\nrates Jan 2011-Jun 2020 (ped 2.2%,\ncar 0.6%); else 12-16% too low"),
             (4, "Same header, theme and footer as\nthe story"),
             (5, "v5 BITRE data set becomes 2023a,\nthe data dictionary 2023b (APA)"),
             (6, "v5 \"on hold\" = feedback 3.3, 3.4, 4.3,\n5.2: not on the site until the team\nhas read the source")])
    return p


def a11y_layer():
    p = Page("13 Accessibility layer - one chart card", "Accessibility layer of one chart card (same on every chart)",
             "As v2, with the v3 keyboard changes: Space toggles map states, and page ← → also work after a mouse click.")
    p.rect(20, 70, 470, 560, stroke=G3, r=10)
    p.text(34, 78, 440, 20, "Pedestrians: average days in hospital, by age group", fs=13, bold=True, align="left")
    p.takeaway(34, 102, 440, "Highest: age 75+ (16.0 days).")
    p.rect(34, 126, 440, 32, fill=G5, stroke=G4, r=6, text='chips: role="group" aria-label="Measure" · button aria-pressed', fs=10, color=G1)
    p.rect(34, 168, 440, 250, stroke=INK, sw=1.5, dash=True, r=4)
    p.text(40, 172, 430, 16, '<svg role="group" aria-roledescription="chart" aria-labelledby aria-describedby>', fs=9.5, color=G1, align="left")
    p.text(40, 188, 430, 16, "  <title> chart title   <desc> numbers + conclusion   axes aria-hidden", fs=9.5, color=G1, align="left")
    for i, v in enumerate((4, 5, 6, 7, 10, 13, 16)):
        bx = 70 + i * 56
        p.rect(bx, 400 - v * 12, 40, v * 12, fill=INK if i == 6 else G5, stroke=INK, sw=1.5, r=2)
    p.focus(70 + 6 * 56, 400 - 192, 40, 192)
    p.rect(250, 214, 150, 56, fill=PAPER, stroke=G2, r=6, text="Pedestrians, age 75+\nAdmissions 3,656\nAvg days 16.0", fs=10)
    p.table_toggle(34, 430, 440)
    p.rect(34, 456, 440, 112, stroke=G3, r=4)
    for r_ in range(5):
        p.line([(42, 492 + r_ * 16), (466, 492 + r_ * 16)], stroke=G4, sw=1)
    p.rect(34, 580, 440, 36, fill=PAPER, stroke=INK, dash=True, r=6, text='#tooltip-announcer  class="sr-only"  aria-live="polite"', fs=10, color=G1)
    p.rect(510, 70, 510, 272, fill=G5, stroke=G4, r=8)
    p.text(522, 78, 480, 20, "Keyboard map", fs=13, bold=True, align="left")
    keys = [("Tab", "next control, then ONE stop per chart (roving tabindex)"),
            ("← → ↑ ↓", "next / previous mark, year, month, row or state"),
            ("Home / End", "first / last mark of the chart"),
            ("Space", "v3 map + ranking: add / remove a state (max 4)"),
            ("Enter", "select (v3 map: only this state), chips, roles"),
            ("Esc", "hide the tooltip; ranking → back to the map"),
            ("← → on the page", "v3 next / previous part, also after a mouse click"),
            ("↓ ↑ PgDn", "scroll as usual (never overridden)")]
    for i, (k, t) in enumerate(keys):
        yy = 102 + i * 29
        p.rect(522, yy, 118, 24, fill=PAPER, stroke=G3, r=5, text=k, fs=10.5, bold=True)
        p.text(648, yy + 2, 366, 20, t, fs=10.5, color=INK if t.startswith("v3") else G1, align="left")
    p.notes([(1, "Title + take-away in words; chips aria-pressed"),
             (2, "<title> + <desc>; role=group because marks are focusable"),
             (3, "Focus = same tooltip as hover + polite announcer"),
             (4, "<details> with a real <table> under every chart"),
             (5, "v3 Space toggles states; a 5th state is refused and\nannounced (\"Up to 4 states\")"),
             (6, "v3 ← → after a mouse click: the page still moves\n(mouse focus is ignored for page arrows)")], x=510, y=354, w=510)
    return p


def palette_numbers():
    p = Page("14 Palette and numbers - one sheet", "Palette v3 + the numbers everyone must use (site, KNIME, Design Book)",
             "This is the only page in colour. Contrast is WCAG against the page background; car occupants rely on dash + label.")
    def cr(a, b):
        def L(hx):
            c = [int(hx[i:i + 2], 16) / 255 for i in (1, 3, 5)]
            c = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
            return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
        la, lb = L(a), L(b)
        return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
    pal = [("Pedestrian", "#BF4632", "#D9735C"), ("Pedal cyclist", "#1E5664", "#4FB8CF"),
           ("Motorcyclist", "#8A2EB8", "#B36BE0"), ("Car occupant", "#9A9B9D", "#6E6E6E")]
    p.rect(20, 66, 166, 40 + 4 * 52, fill=PAPER, stroke=G3, r=8)
    p.text(32, 72, 160, 16, "Light  (on #FFFFFF)", fs=11, bold=True, align="left")
    p.rect(190, 66, 170, 40 + 4 * 52, fill="#1F2328", stroke="#1F2328", r=8)
    p.text(200, 72, 160, 16, "Dark  (on #1F2328)", fs=11, bold=True, color="#F2F2F0", align="left")
    for i, (g, lt, dk) in enumerate(pal):
        yy = 98 + i * 52
        p.shape(SHAPE[g], 40, yy + 12, 7, lt)
        p.text(54, yy, 130, 14, NAMES[g], fs=10, bold=True, color=lt, align="left")
        p.text(54, yy + 16, 130, 14, f"{lt}  {cr(lt, '#FFFFFF'):.1f}:1", fs=9.5, color=INK, align="left")
        p.shape(SHAPE[g], 206, yy + 12, 7, dk)
        p.text(220, yy, 130, 14, NAMES[g], fs=10, bold=True, color=dk, align="left")
        p.text(220, yy + 16, 136, 14, f"{dk}  {cr(dk, '#1F2328'):.1f}:1", fs=9.5, color="#F2F2F0", align="left")
    p.rect(190 + 2, 98 + 2 * 52 - 6, 166, 46, fill="none", stroke=YEL, sw=3, r=6)
    p.badge(364, 98 + 2 * 52 + 10, 1)
    p.text(20, 324, 340, 44, f"Was #E2D4F0 on dark (too close to text colour). #8A2EB8\non dark = {cr('#8A2EB8', '#1F2328'):.1f}:1 (fails), so dark uses #B36BE0.\nYellow #F2B705 = annotation only, always with a dark edge.",
           fs=9.5, color=G1, align="left", valign="top")
    # numbers
    p.rect(380, 66, 330, 370, fill=PAPER, stroke=INK, sw=1.2, r=8)
    p.text(392, 72, 300, 18, "Numbers (decision-log)", fs=12, bold=True, align="left")
    nums = [("Hook", f"every {EVERY:.0f} min · {TOTAL19:,.0f} (2019)"),
            ("Icons", "7 + 20 + 24 = 51 per day"),
            ("Stay: ped/75+/cyc/moto", f"{LOS['Pedestrian']} / {LOS['ped75']} / {LOS['Pedal cyclist']} / {LOS['Motorcyclist']} days"),
            ("Car occupants", f"{LOS['Car occupant']} days"),
            ("Cyc 2012→19", f"{chg('Pedal cyclist'):+.1%} · {chg('Pedal cyclist', True):+.1%} /100k"),
            ("Moto 2012→19", f"{chg('Motorcyclist'):+.1%} · {chg('Motorcyclist', True):+.1%} /100k"),
            ("Car 2012→19", f"{chg('Car occupant'):+.1%} · {chg('Car occupant', True):+.1%} /100k"),
            ("Ped 2012→19", f"{chg('Pedestrian'):+.1%} · {chg('Pedestrian', True):+.1%} /100k"),
            ("Ped collided w/ car", f"{CP['Pedestrian']['Car, pick-up truck or van']:.1%}"),
            ("No collision", f"cyc {CP['Pedal cyclist']['No collision (e.g. fall)']:.1%} · moto {CP['Motorcyclist']['No collision (e.g. fall)']:.1%}"),
            ("Moto age 17-25", "71.6 per 100,000"),
            ("Died ≤30 d (to Jun 2020)", f"ped {DIED['Pedestrian']:.1%} · car {DIED['Car occupant']:.1%} · 75+ {DIED['ped75']:.1%}")]
    for i, (k, v) in enumerate(nums):
        yy = 98 + i * 27
        p.rect(392, yy, 306, 23, fill=G5 if i % 2 else PAPER, stroke="none", r=4)
        p.text(398, yy + 3, 130, 16, k, fs=9.5, color=G1, align="left")
        p.text(528, yy + 3, 170, 16, v, fs=10, bold=True, align="left")
    p.badge(712, 166, 2)
    p.rect(20, 440, 690, 120, fill=G5, stroke=G3, r=8, align="left", valign="top", fs=10,
           text="Writing rules\n• Count unit = hospitalisations (admissions), never \"people\".\n• Trends compare 2012 with 2019 (2020-21 = COVID, shaded).\n"
                "• Every growth claim: count AND per 100,000 side by side.\n• \"collided with\", never \"hit by\" (the data records no fault).\n"
                "• A 'why' or 'action' sentence only with a source; otherwise delete it.\n"
                "• v5: percentages and days to 1 decimal (44.3%, 9.2 days); counts as whole numbers.")
    p.badge(712, 448, 3)
    p.rect(20, 572, 690, 66, fill=PAPER, stroke=INK, dash=True, r=8, align="left", valign="top", fs=10,
           text="v5 resolved: no deaths recorded from Jul 2020 to Dec 2021 (missing, not 0). Death rates use\n"
                f"Jan 2011-Jun 2020: ped {DIED['Pedestrian']:.1%}, car {DIED['Car occupant']:.1%}, ped 75+ {DIED['ped75']:.1%}. With the gap they were 12-16% too low.")
    p.badge(712, 580, 4)
    p.notes([(1, "v3 motorcyclist: #8A2EB8 light\n(6.6:1), #B36BE0 dark (4.6:1);\nsoft step + ramp unchanged"),
             (2, "v4 LOS from the KNIME export\n(incl. died): 9.2 / 16.0 / 3.0 / 5.5;\nmoto no collision 41.1% added"),
             (3, "Rules apply to every label,\ntake-away and <desc>"),
             (4, "v5 open check closed: see the\nReferences note (page 12)"),
             (5, "v5 number rule from feedback\n2-12, used on every page")])
    return p


def gallery(pages, files, svgs):
    """Wireframe studio: filter tabs, per-page SVG / PNG 2x export and copy,
    and each page's notes as real text under the drawing (readable, searchable)."""
    import json
    tabs = "".join(f'<button type="button" class="tab" data-f="{i}" aria-pressed="false">{escape(p.name.split(" - ")[0])}</button>'
                   for i, p in enumerate(pages))
    cards = []
    for i, (p, f, svg) in enumerate(zip(pages, files, svgs)):
        v3cls = ' class="v3"'
        notes = "".join(f"<li{v3cls if t.startswith('v5') else ''}><b>{n}</b> {escape(t.replace(chr(10), ' '))}</li>"
                        for n, t in p.note_items)
        watch = f'<p class="watch">Redraws on: <code>{escape(p.watch)}</code></p>' if p.watch else ""
        inline = svg.replace('id="ah"', f'id="ah{i}"').replace("url(#ah)", f"url(#ah{i})").replace("<svg ", f'<svg role="img" aria-labelledby="wt{i}" ', 1).replace("<title>", f'<title id="wt{i}">', 1)
        cards.append(f"""<section class="card" data-i="{i}" aria-labelledby="h{i}">
<div class="head"><div><h2 id="h{i}">{escape(p.title)}</h2><p class="sub">{escape(p.subtitle)}</p></div>
<div class="btns"><button type="button" data-act="copy" data-i="{i}">Copy SVG</button>
<button type="button" data-act="svg" data-i="{i}">Download SVG</button>
<button type="button" data-act="png" data-i="{i}" class="primary">Download PNG 2x</button></div></div>
<div class="wf">{inline}</div>{watch}<ol class="notes">{notes}</ol></section>""")
    names = json.dumps(files)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Outside the Car - wireframes v5</title>
<style>
body{{margin:0;font:15px/1.5 Inter,system-ui,sans-serif;color:#1F2328;background:#F6F6F4}}
header{{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #DCDCDC;padding:10px 24px}}
header h1{{font:700 18px Georgia,serif;margin:0 0 6px}} header p{{margin:0 0 8px;font-size:13px;color:#454545}}
.tabs{{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}}
button{{font:inherit;font-size:13px;border:1px solid #BDBDBD;background:#fff;color:#1F2328;border-radius:999px;padding:4px 12px;cursor:pointer;white-space:nowrap}}
button:hover{{border-color:#1F2328}} button[aria-pressed="true"],button.primary{{background:#1F2328;color:#fff;border-color:#1F2328}}
button:focus-visible{{outline:3px solid #1F2328;outline-offset:2px;box-shadow:0 0 0 6px #F2B705}}
main{{max-width:1120px;margin:0 auto;padding:20px 24px}}
.card{{background:#fff;border:1px solid #DCDCDC;border-radius:12px;padding:14px;margin-bottom:24px}}
.head{{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:10px}}
h2{{font-size:16px;margin:0}} .sub{{margin:2px 0 0;font-size:13px;color:#454545}} .btns{{display:flex;gap:6px;flex-wrap:wrap;align-items:flex-start}}
.wf svg{{width:100%;height:auto;display:block;border:1px solid #EDEDED;border-radius:8px}}
.watch{{font-size:13px;margin:10px 0 0}} code{{background:#F0F0F0;padding:1px 5px;border-radius:4px}}
.notes{{list-style:none;padding:0;margin:10px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:6px}}
.notes li{{font-size:13px;color:#454545;background:#F6F6F4;border-radius:8px;padding:6px 10px}}
.notes li b{{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#F2B705;border:1px solid #1F2328;color:#1F2328;font-size:11px;margin-right:6px}}
.notes li.v3{{color:#1F2328;border-left:4px solid #F2B705}}
#toast{{position:fixed;right:16px;bottom:16px;background:#1F2328;color:#fff;padding:8px 12px;border-radius:8px;font-size:13px;opacity:0;transition:opacity .2s}}
#toast.on{{opacity:1}}
</style></head>
<body><header><h1>Outside the Car - wireframes (web_proto_v5)</h1>
<p>Generated by <code>build_wireframes.py</code>; editable copy in <code>wireframes.drawio</code>. Notes marked v5 (yellow edge) are new in this version (feedback 2-12 + pedestrian sources, 2/12). SVG/PNG drop straight into Canva, Figma or the Design Book.</p>
<div class="tabs" role="group" aria-label="Show wireframe"><button type="button" class="tab" data-f="all" aria-pressed="true">All ({len(pages)})</button>{tabs}</div></header>
<main>{"".join(cards)}</main><div id="toast" role="status" aria-live="polite"></div>
<script>
const FILES = {names};
const toast = (m) => {{ const t = document.getElementById("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2200); }};
const svgText = (i) => '<?xml version="1.0" encoding="UTF-8"?>\\n' + new XMLSerializer().serializeToString(document.querySelector(`.card[data-i="${{i}}"] svg`));
const save = (blob, name) => {{ const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }};
function png(i) {{
  const svg = document.querySelector(`.card[data-i="${{i}}"] svg`), vb = svg.viewBox.baseVal, k = 2;
  const img = new Image(), url = URL.createObjectURL(new Blob([svgText(i)], {{ type: "image/svg+xml" }}));
  img.onload = () => {{ const c = document.createElement("canvas"); c.width = vb.width * k; c.height = vb.height * k;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url); c.toBlob((b) => {{ save(b, FILES[i].replace(".svg", "@2x.png")); toast("PNG saved: " + FILES[i].replace(".svg", "@2x.png")); }}); }};
  img.src = url;
}}
document.addEventListener("click", async (e) => {{
  const b = e.target.closest("button"); if (!b) return;
  if (b.classList.contains("tab")) {{
    document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", t === b));
    document.querySelectorAll(".card").forEach((c) => {{ c.hidden = b.dataset.f !== "all" && c.dataset.i !== b.dataset.f; }});
    return;
  }}
  const i = b.dataset.i;
  if (b.dataset.act === "svg") {{ save(new Blob([svgText(i)], {{ type: "image/svg+xml" }}), FILES[i]); toast("SVG saved: " + FILES[i]); }}
  if (b.dataset.act === "png") png(i);
  if (b.dataset.act === "copy") {{ try {{ await navigator.clipboard.writeText(svgText(i)); toast("SVG copied: paste into Figma or Canva"); }} catch {{ toast("Clipboard blocked: use Download SVG"); }} }}
}});
</script></body></html>"""



def main():
    pages = [overview_desktop(), overview_phone(), start_icons(), trend(), matrix(), ped_chapter(), cyc_chapter(),
             moto_chapter(), state_map(), ranking_page(), summary(), references_page(), a11y_layer(), palette_numbers()]
    svg_dir = os.path.join(HERE, "svg")
    os.makedirs(svg_dir, exist_ok=True)
    for f in os.listdir(svg_dir):
        if f.endswith(".svg"):
            os.remove(os.path.join(svg_dir, f))
    files, svgs = [], []
    for p in pages:
        fn = p.name.split(" ")[0] + "-" + p.name.split(" - ")[-1].lower().replace(" ", "-").replace("+", "and") + ".svg"
        files.append(fn)
        svgs.append(to_svg(p))
        with open(os.path.join(svg_dir, fn), "w", encoding="utf-8") as f:
            f.write(svgs[-1])
    with open(os.path.join(HERE, "wireframes.drawio"), "w", encoding="utf-8") as f:
        f.write('<mxfile host="build_wireframes.py" type="device">'
                + "".join(to_drawio_page(p, i) for i, p in enumerate(pages)) + "</mxfile>")
    with open(os.path.join(HERE, "index.html"), "w", encoding="utf-8") as f:
        f.write(gallery(pages, files, svgs))
    print(f"{len(pages)} pages -> wireframes.drawio + svg/ + index.html")


if __name__ == "__main__":
    main()
