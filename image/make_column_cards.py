from PIL import Image, ImageDraw, ImageFont
import os

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = "/System/Library/Fonts/AppleSDGothicNeo.ttc"

CARD_W, CARD_H = 800, 1000
RADIUS = 48
BG_COLOR = (108, 88, 74)   # warm brownish #6C584A

CIRCLE_D = 620
CIRCLE_X = (CARD_W - CIRCLE_D) // 2
CIRCLE_Y = 60

COLUMNS = [
    {
        "file": "col1_wound_comfort.png",
        "out": "card1_wound_comfort.png",
        "title": "상처받은 마음을\n위로하는 법",
    },
    {
        "file": "col2_relationship.png",
        "out": "card2_relationship.png",
        "title": "관계가 어려운\n당신에게",
    },
    {
        "file": "col3_anxiety_habit.png",
        "out": "card3_anxiety_habit.png",
        "title": "불안을 다루는\n작은 습관",
    },
    {
        "file": "col4_love_courage.png",
        "out": "card4_love_courage.png",
        "title": "다시 사랑할\n용기에 대하여",
    },
]


def rounded_rect_mask(w, h, r):
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=r, fill=255)
    return mask


def circle_mask(size):
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([0, 0, size - 1, size - 1], fill=255)
    return mask


def make_card(col):
    photo_path = os.path.join(OUTPUT_DIR, col["file"])
    photo = Image.open(photo_path).convert("RGBA")

    # crop photo to square then resize to circle diameter
    pw, ph = photo.size
    side = min(pw, ph)
    left = (pw - side) // 2
    top = (ph - side) // 2
    photo = photo.crop((left, top, left + side, top + side))
    photo = photo.resize((CIRCLE_D, CIRCLE_D), Image.LANCZOS)

    # card base
    card = Image.new("RGBA", (CARD_W, CARD_H), BG_COLOR + (255,))

    # dark gradient overlay at bottom of circle (for text readability)
    grad = Image.new("RGBA", (CARD_W, CARD_H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for i in range(220):
        alpha = int((i / 220) ** 1.5 * 160)
        y = CARD_H - 220 + i
        gd.line([(0, y), (CARD_W, y)], fill=(30, 20, 15, alpha))

    # paste circle photo
    cmask = circle_mask(CIRCLE_D)
    card.paste(photo, (CIRCLE_X, CIRCLE_Y), cmask)
    card.alpha_composite(grad)

    draw = ImageDraw.Draw(card)

    # fonts — AppleSDGothicNeo.ttc index 0=Regular, 3=Bold, 7=ExtraBold (approximate)
    try:
        font_label = ImageFont.truetype(FONT_PATH, 28, index=0)
        font_title = ImageFont.truetype(FONT_PATH, 68, index=7)
        font_brand = ImageFont.truetype(FONT_PATH, 24, index=0)
    except Exception:
        font_label = ImageFont.truetype(FONT_PATH, 28, index=0)
        font_title = ImageFont.truetype(FONT_PATH, 68, index=0)
        font_brand = ImageFont.truetype(FONT_PATH, 24, index=0)

    # "YOUR MIND COACH" top-left
    draw.text((40, 38), "YOUR MIND COACH", font=font_label, fill=(220, 205, 195, 200))

    # title text bottom-left
    title_y = CARD_H - 240
    draw.text((44, title_y), col["title"], font=font_title, fill=(255, 255, 255, 255))

    # "당신의 마음코치" bottom-right
    brand_text = "당신의 마음코치"
    bbox = draw.textbbox((0, 0), brand_text, font=font_brand)
    bw = bbox[2] - bbox[0]
    draw.text((CARD_W - bw - 40, CARD_H - 50), brand_text, font=font_brand, fill=(200, 185, 175, 180))

    # apply rounded rect mask to entire card
    rrect_mask = rounded_rect_mask(CARD_W, CARD_H, RADIUS)
    card.putalpha(rrect_mask)

    out_path = os.path.join(OUTPUT_DIR, col["out"])
    card.save(out_path, "PNG")
    print(f"Saved: {out_path}")


for col in COLUMNS:
    make_card(col)

print("All 4 cards done.")
