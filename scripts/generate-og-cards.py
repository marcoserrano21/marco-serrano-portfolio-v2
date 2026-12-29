# Generate per-page Deep Forest OG cards (1200x630 PNG + .b64).
# Local only (needs Pillow); CI/build decodes the committed .b64 files
# via scripts/decode-og.mjs. Re-run after copy changes.
from PIL import Image, ImageDraw, ImageFont
import base64, pathlib
R=pathlib.Path.home()/"workspace/portfolio-deep-forest/public"
FOREST=(16,35,27); CREAM=(247,246,243); SPROUT=(216,243,165); MUTED=(196,212,200)
B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; N="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
cards={
 "home":("MARCO SERRANO",["Websites people","finish using."],"UI/UX, product, digital marketing. Orlando, Florida."),
 "orlando":("SERRANO SIGNAL · ORLANDO",["Websites, marketing,","and numbers."],"Orlando, Florida, and remote. Discovery $400, first 3 clients."),
 "proof":("SERRANO SIGNAL · PROOF",["Seven businesses.","Same stuck step."],"Concept demos, labeled concept. No client results claimed."),
 "promise":("SERRANO SIGNAL · PROMISE",["Every price,","in writing."],"Discovery $400 first 3, then $600. Design $1,500. Launch $900."),
 "scorecard":("SERRANO SIGNAL · SCORECARD",["Zero clients,","in writing."],"Real numbers, updated weekly. Never rounded up."),
 "resume":("MARCO SERRANO · RESUME",["UI/UX, product,","digital marketing."],"Target roles in Orlando, Florida. B.S. expected 2027."),
 "apply":("SERRANO SIGNAL · APPLY",["Tell Marco","what is stuck."],"12 questions, about 4 minutes. Orlando, Florida."),
}
for key,(eye,lines,sub) in cards.items():
    im=Image.new("RGB",(1200,630),FOREST); d=ImageDraw.Draw(im)
    d.rounded_rectangle([72,64,132,124],radius=14,fill=SPROUT)
    d.text((90,76),"M",font=ImageFont.truetype(B,34),fill=FOREST)
    d.text((156,84),eye,font=ImageFont.truetype(B,26),fill=SPROUT)
    y=190
    for ln in lines:
        d.text((72,y),ln,font=ImageFont.truetype(B,82),fill=CREAM); y+=100
    d.text((72,y+18),sub,font=ImageFont.truetype(N,30),fill=MUTED)
    d.rectangle([72,548,1128,554],fill=SPROUT)
    d.text((72,570),"marco-serrano.com",font=ImageFont.truetype(B,26),fill=CREAM)
    p=R/f"og-{key}.png"; im.save(p,optimize=True)
    (R/f"og-{key}.png.b64").write_text(base64.b64encode(p.read_bytes()).decode())
    print(key,p.stat().st_size)
