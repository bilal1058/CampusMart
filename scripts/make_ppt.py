from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

# ---- Theme colors ----
ORANGE   = RGBColor(0xF3, 0x71, 0x21)   # campus orange
ORANGE_D = RGBColor(0xC0, 0x5A, 0x00)
BLACK    = RGBColor(0x00, 0x00, 0x00)
WHITE    = RGBColor(0xFF, 0xFF, 0xFF)
DARK_GRAY= RGBColor(0x33, 0x33, 0x33)
MID_GRAY = RGBColor(0x66, 0x66, 0x66)
LIGHT_GRAY = RGBColor(0xF2, 0xF2, 0xF2)

SS = "screenshots"   # screenshot directory

prs = Presentation()
prs.slide_width  = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]
SW, SH = prs.slide_width, prs.slide_height

def rect(slide, l, t, w, h, color, line=None):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, l, t, w, h)
    s.fill.solid(); s.fill.fore_color.rgb = color
    if line is None: s.line.fill.background()
    else: s.line.color.rgb = line
    s.shadow.inherit = False
    return s

def text(slide, l, t, w, h, content, size, color, bold=False, align=PP_ALIGN.LEFT,
         font="Calibri", italic=False, space_after=4):
    tb = slide.shapes.add_textbox(l, t, w, h)
    tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    lines = content if isinstance(content, list) else [content]
    for i, ln in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align; p.space_after = Pt(space_after)
        r = p.add_run(); r.text = ln
        r.font.size = Pt(size); r.font.color.rgb = color
        r.font.bold = bold; r.font.name = font; r.font.italic = italic
    return tb

def bullets(slide, l, t, w, h, items, size=16, color=DARK_GRAY, space_after=8):
    tb = slide.shapes.add_textbox(l, t, w, h)
    tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        r = p.add_run(); r.text = "▸  "
        r.font.size = Pt(size); r.font.color.rgb = ORANGE; r.font.bold = True
        r2 = p.add_run(); r2.text = item
        r2.font.size = Pt(size); r2.font.color.rgb = color; r2.font.name = "Calibri"
    return tb

def header(slide, title, num, total):
    rect(slide, 0, 0, SW, Inches(0.10), ORANGE)
    text(slide, Inches(0.55), Inches(0.35), Inches(11), Inches(0.7), title, 30, BLACK, bold=True)
    rect(slide, Inches(0.55), Inches(1.05), Inches(1.8), Inches(0.05), ORANGE)
    rect(slide, 0, SH - Inches(0.38), SW, Pt(2), ORANGE)
    text(slide, Inches(0.55), SH - Inches(0.34), Inches(9), Inches(0.25),
         "CampusMart — Multi-Vendor Campus Marketplace", 10, MID_GRAY)
    text(slide, SW - Inches(1.5), SH - Inches(0.34), Inches(1), Inches(0.25),
         f"{num} / {total}", 10, MID_GRAY, align=PP_ALIGN.RIGHT)

TOTAL = 8

# ================= SLIDE 1: TITLE =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, BLACK)
rect(s, 0, Inches(1.15), SW, Inches(0.10), ORANGE)
rect(s, 0, SH - Inches(1.5), SW, Inches(0.10), ORANGE)
text(s, Inches(0.8), Inches(2.0), SW - Inches(1.6), Inches(1.7), "CampusMart",
     62, ORANGE, bold=True, align=PP_ALIGN.CENTER)
text(s, Inches(0.8), Inches(3.5), SW - Inches(1.6), Inches(0.7),
     "Multi-Vendor Campus Marketplace", 26, WHITE, bold=True, align=PP_ALIGN.CENTER)
text(s, Inches(0.8), Inches(4.2), SW - Inches(1.6), Inches(0.4),
     "AWT Course Project  •  COMSATS University Islamabad", 15, RGBColor(0xAA, 0xAA, 0xAA), align=PP_ALIGN.CENTER)
text(s, Inches(0.8), Inches(4.65), SW - Inches(1.6), Inches(0.4),
     "Advanced Web Technologies  •  22nd-Dec-2026", 13, RGBColor(0x88, 0x88, 0x88), align=PP_ALIGN.CENTER)
text(s, Inches(0.8), Inches(5.7), SW - Inches(1.6), Inches(1.0),
     ["Muhammad Bilal   FA23-BAI-029", "Ashtar Zaidi   FA23-BAI-049"],
     18, WHITE, align=PP_ALIGN.CENTER)

# ================= SLIDE 2: INTRODUCTION =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, WHITE)
header(s, "Introduction", 2, TOTAL)
text(s, Inches(0.55), Inches(1.35), SW - Inches(1.1), Inches(0.5), "What is CampusMart?", 20, BLACK, bold=True)
rect(s, Inches(0.55), Inches(1.85), Inches(1.8), Inches(0.05), ORANGE)
text(s, Inches(0.55), Inches(2.05), SW - Inches(1.1), Inches(1.9),
     "CampusMart is a multi-vendor campus marketplace built for COMSATS University Islamabad. "
     "It enables students to buy and sell products within the campus community with role-based "
     "access control for buyers, vendors, and administrators.",
     17, DARK_GRAY)
text(s, Inches(0.55), Inches(4.1), SW - Inches(1.1), Inches(0.5), "Core Principles", 20, BLACK, bold=True)
rect(s, Inches(0.55), Inches(4.6), Inches(1.8), Inches(0.05), ORANGE)
bullets(s, Inches(0.55), Inches(4.85), SW - Inches(1.1), Inches(2.2), [
    "Real student-to-student trading within the campus community",
    "Role-based access: Buyer, Vendor, Administrator",
    "Production-ready Next.js 15 App Router architecture",
    "ISR / SSG / SSR rendering strategies for performance",
    "Atomic stock management and protected routes",
], size=15)

# ================= SLIDE 3: TECH STACK =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, WHITE)
header(s, "Tech Stack", 3, TOTAL)
rows = [
    ("Layer", "Technology", "Purpose"),
    ("Framework", "Next.js 15.1 (App Router)", "Production React framework with App Router"),
    ("UI Library", "React 19", "User interface components"),
    ("Language", "TypeScript", "Type-safe JavaScript"),
    ("Styling", "Tailwind CSS", "Utility-first CSS framework"),
    ("ORM", "Prisma 5.22.0", "Type-safe database access"),
    ("Database", "SQLite (dev.db)", "Relational database (development)"),
    ("Authentication", "Session cookie (httpOnly, sameSite lax)", "Role-based user sessions"),
    ("Validation", "Zod", "Schema validation for forms"),
    ("Payments", "Cash on Delivery", "Order payment method"),
]
tbl_shape = s.shapes.add_table(len(rows), 3, Inches(0.55), Inches(1.5), SW - Inches(1.1), Inches(4.6))
tbl = tbl_shape.table
tbl.columns[0].width = Inches(2.4)
tbl.columns[1].width = Inches(4.4)
tbl.columns[2].width = Inches(5.3)
tbl.first_row = True
for j, htxt in enumerate(rows[0]):
    c = tbl.cell(0, j)
    c.fill.solid(); c.fill.fore_color.rgb = BLACK
    c.margin_left = Inches(0.1); c.margin_right = Inches(0.1)
    c.margin_top = Inches(0.05); c.margin_bottom = Inches(0.05)
    p = c.text_frame.paragraphs[0]; p.alignment = PP_ALIGN.LEFT
    r = p.add_run(); r.text = htxt
    r.font.size = Pt(15); r.font.bold = True; r.font.color.rgb = WHITE
for i, (layer, tech, purpose) in enumerate(rows[1:], start=1):
    fill = LIGHT_GRAY if i % 2 == 0 else WHITE
    for j, val in enumerate([layer, tech, purpose]):
        c = tbl.cell(i, j)
        c.fill.solid(); c.fill.fore_color.rgb = fill
        c.margin_left = Inches(0.1); c.margin_right = Inches(0.1)
        p = c.text_frame.paragraphs[0]; p.alignment = PP_ALIGN.LEFT
        r = p.add_run(); r.text = val
        r.font.size = Pt(13); r.font.color.rgb = BLACK
        r.font.bold = (j == 0)

# ================= SLIDE 4: RENDERING STRATEGY =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, WHITE)
header(s, "Rendering Strategy", 4, TOTAL)
cards = [
    ("ISR", "revalidate=60s", "Product catalogue revalidates every 60 seconds; fresh data without full rebuild."),
    ("SSG", "generateStaticParams", "Help articles pre-built at build time; served as static HTML."),
    ("SSR", "cookie/session reads", "Protected buyer, vendor, admin pages render on request with session data."),
    ("CSR", "usePathname + debounce", "Navbar active-link highlighting and search debounce run in the browser."),
]
card_w = Inches(2.95); gap = Inches(0.12)
x0 = Inches(0.55)
for i, (tag, sub, desc) in enumerate(cards):
    x = x0 + Inches(i) * (card_w + gap)
    rect(s, x, Inches(1.7), card_w, Inches(1.05), LIGHT_GRAY)
    rect(s, x, Inches(1.7), card_w, Inches(0.10), ORANGE)
    text(s, x + Inches(0.15), Inches(1.9), card_w - Inches(0.3), Inches(0.35), tag, 18, ORANGE_D, bold=True)
    text(s, x + Inches(0.15), Inches(2.25), card_w - Inches(0.3), Inches(0.3), sub, 12, MID_GRAY, bold=True)
    text(s, x + Inches(0.15), Inches(2.6), card_w - Inches(0.3), Inches(0.9), desc, 11.5, DARK_GRAY)

text(s, Inches(0.55), Inches(3.0), SW - Inches(1.1), Inches(0.5), "Why this mix?", 20, BLACK, bold=True)
rect(s, Inches(0.55), Inches(3.5), Inches(1.8), Inches(0.05), ORANGE)
bullets(s, Inches(0.55), Inches(3.75), SW - Inches(1.1), Inches(3.0), [
    "ISR keeps the catalogue fresh without blocking deploys.",
    "SSG makes help articles instant and cacheable.",
    "SSR guarantees session-aware protected pages.",
    "CSR keeps the UI responsive for search and navigation.",
], size=15)

# ================= SLIDE 5: DATABASE SCHEMA =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, WHITE)
header(s, "Database Schema", 5, TOTAL)
bullets(s, Inches(0.55), Inches(1.5), SW - Inches(1.1), Inches(4.6), [
    "User — buyers, vendors, admins (role-based)",
    "Vendor — approved campus vendors with products",
    "Category — product categories with nesting",
    "Product — listings with price, stock, status",
    "ProductImage — multiple images per product",
    "Order & OrderItem — purchases and line items",
    "Review — product ratings (one per user per product)",
    "WishlistItem — saved products per buyer",
    "Prisma ORM v5.22.0 with SQLite (dev.db)",
    "Seeded: 5000 orders, 2000 reviews, 2000 product images",
], size=15)

# ================= SLIDE 6: USER INTERFACE =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, WHITE)
header(s, "User Interface", 6, TOTAL)
imgs = [
    (f"{SS}/01-home.png", "Homepage", Inches(0.55), Inches(1.55)),
    (f"{SS}/02-products.png", "Product Catalogue", Inches(4.9), Inches(1.55)),
    (f"{SS}/03-login.png", "Login", Inches(9.25), Inches(1.55)),
    (f"{SS}/12-vendor-dashboard.png", "Vendor Dashboard", Inches(0.55), Inches(4.0)),
    (f"{SS}/15-admin.png", "Admin Dashboard", Inches(4.9), Inches(4.0)),
]
img_w = Inches(4.0); img_h = Inches(2.35)
for path, label, l, t in imgs:
    try:
        s.shapes.add_picture(path, l, t, width=img_w, height=img_h)
    except Exception:
        pass
    text(s, l, t + img_h + Inches(0.05), img_w, Inches(0.3), label, 12, MID_GRAY, align=PP_ALIGN.CENTER)

# ================= SLIDE 7: KEY FEATURES =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, WHITE)
header(s, "Key Features", 7, TOTAL)
bullets(s, Inches(0.55), Inches(1.5), SW - Inches(1.1), Inches(5.0), [
    "Role-based access control (Buyer / Vendor / Admin)",
    "Atomic stock decrement on purchase (raw SQL, row-level check)",
    "Protected route middleware redirecting to /login?next=",
    "ISR / SSG / SSR rendering strategies per route",
    "Seeded database: 5000 orders, 2000 reviews, 2000 images",
    "Multi-role checkout flow with cash on delivery",
    "Zod validation on all forms and Server Actions",
    "Responsive design with Tailwind CSS",
], size=15)

# ================= SLIDE 8: GITHUB =================
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, SW, SH, WHITE)
header(s, "GitHub Repository", 8, TOTAL)
rect(s, Inches(0.55), Inches(1.7), SW - Inches(1.1), Inches(2.2), LIGHT_GRAY)
rect(s, Inches(0.55), Inches(1.7), Inches(0.10), Inches(2.2), ORANGE)
text(s, Inches(0.9), Inches(2.0), SW - Inches(1.8), Inches(0.5),
     "Project Source Code", 24, BLACK, bold=True)
text(s, Inches(0.9), Inches(2.6), SW - Inches(1.8), Inches(0.6),
     "https://github.com/bilal1058/CampusMart", 20, ORANGE_D, bold=True)
text(s, Inches(0.9), Inches(3.3), SW - Inches(1.8), Inches(0.9),
     "Full source code, seeded database, and screenshot assets.",
     14, DARK_GRAY)
text(s, Inches(0.55), Inches(4.6), SW - Inches(1.1), Inches(0.5), "Submission Note", 20, BLACK, bold=True)
rect(s, Inches(0.55), Inches(5.1), Inches(1.8), Inches(0.05), ORANGE)
bullets(s, Inches(0.55), Inches(5.35), SW - Inches(1.1), Inches(1.5), [
    "Only one student submits on Teams (per WhatsApp notice)",
    "Report and PPT uploaded; GitHub link included in report",
], size=14)

prs.save("CampusMart_Presentation.pptx")
print("Saved CampusMart_Presentation.pptx")
