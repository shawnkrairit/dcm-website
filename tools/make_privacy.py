"""Generate src/pages/privacy-policy.html from paired English/Thai text."""
import html, pathlib

S = [
 ("Introduction", "บทนำ", [
  ("p", 'Digital Corporate Management Co., Ltd. ("DCM", "we", "us" or "our") is committed to protecting your personal data in accordance with Thailand\'s Personal Data Protection Act B.E. 2562 (PDPA). This Privacy Policy explains how we collect, use, disclose and safeguard your information when you visit our website or use our services.',
        'บริษัท ดิจิทัล คอร์ปอเรท เมเนจเมนท์ จำกัด ("DCM", "เรา", "ของเรา") มุ่งมั่นในการปกป้องข้อมูลส่วนบุคคลของคุณตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) นโยบายความเป็นส่วนตัวนี้อธิบายถึงวิธีที่เราเก็บรวบรวม ใช้ เปิดเผย และปกป้องข้อมูลของคุณเมื่อคุณเยี่ยมชมเว็บไซต์หรือใช้บริการของเรา')]),
 ("Data we collect", "ข้อมูลที่เราเก็บรวบรวม", [
  ("p", "We may collect the following categories of personal data:", "เราอาจเก็บรวบรวมข้อมูลส่วนบุคคลประเภทต่อไปนี้:"),
  ("ul", [("Contact information: name, email address, phone number, company name", "ข้อมูลการติดต่อ: ชื่อ ที่อยู่อีเมล หมายเลขโทรศัพท์ ชื่อบริษัท"),
          ("Usage data: pages visited, time spent, browser type, IP address", "ข้อมูลการใช้งาน: หน้าที่เยี่ยมชม ระยะเวลา ประเภทเบราว์เซอร์ IP address"),
          ("Inquiry data: messages and subjects submitted through our contact form", "ข้อมูลการสอบถาม: ข้อความและหัวข้อที่ส่งผ่านแบบฟอร์มติดต่อของเรา"),
          ("Service data: information you provide when using DTime, Dmeets or other DCM products", "ข้อมูลบริการ: ข้อมูลที่คุณให้ไว้เมื่อใช้ DTime, Dmeets หรือผลิตภัณฑ์ DCM อื่นๆ")])]),
 ("How we use your data", "วิธีที่เราใช้ข้อมูลของคุณ", [
  ("p", "We use collected data to:", "เราใช้ข้อมูลที่เก็บรวบรวมเพื่อ:"),
  ("ul", [("Respond to your inquiries and provide customer support", "ตอบสนองต่อคำถามและให้บริการสนับสนุนลูกค้า"),
          ("Deliver and improve our products and services", "ส่งมอบและปรับปรุงผลิตภัณฑ์และบริการของเรา"),
          ("Send relevant product updates and announcements (with your consent)", "ส่งการอัปเดตและประกาศที่เกี่ยวข้อง (ด้วยความยินยอมของคุณ)"),
          ("Comply with legal obligations under Thai law", "ปฏิบัติตามภาระผูกพันทางกฎหมายภายใต้กฎหมายไทย"),
          ("Analyze usage patterns to improve our website", "วิเคราะห์รูปแบบการใช้งานเพื่อปรับปรุงเว็บไซต์")])]),
 ("Legal basis for processing", "ฐานทางกฎหมายสำหรับการประมวลผล", [
  ("p", "We process your personal data on the following legal bases:", "เราประมวลผลข้อมูลส่วนบุคคลของคุณบนฐานทางกฎหมายดังนี้:"),
  ("ul", [("Contractual necessity: to fulfil our service agreements with you", "ความจำเป็นตามสัญญา: เพื่อปฏิบัติตามข้อตกลงบริการกับคุณ"),
          ("Legitimate interests: to improve our services and communicate effectively", "ผลประโยชน์อันชอบธรรม: เพื่อปรับปรุงบริการและสื่อสารอย่างมีประสิทธิภาพ"),
          ("Consent: where you have explicitly agreed to specific processing activities", "ความยินยอม: ในกรณีที่คุณได้ให้ความยินยอมอย่างชัดแจ้ง"),
          ("Legal obligation: where required by applicable Thai law", "ภาระผูกพันทางกฎหมาย: ตามที่กฎหมายไทยกำหนด")])]),
 ("Data sharing and disclosure", "การแบ่งปันและเปิดเผยข้อมูล", [
  ("p", "We do not sell your personal data. We may share your data with:", "เราไม่ขายข้อมูลส่วนบุคคลของคุณ เราอาจแบ่งปันข้อมูลกับ:"),
  ("ul", [("Service providers who assist in our operations (under strict data processing agreements)", "ผู้ให้บริการที่ช่วยในการดำเนินงาน (ภายใต้ข้อตกลงการประมวลผลข้อมูลที่เข้มงวด)"),
          ("Government authorities when required by law", "หน่วยงานรัฐบาลเมื่อกฎหมายกำหนด"),
          ("Professional advisors such as lawyers and accountants under confidentiality obligations", "ที่ปรึกษาด้านกฎหมายและการเงินภายใต้ข้อผูกพันด้านความลับ")]),
  ("p", "All third-party recipients are required to handle your data in accordance with this Policy and applicable law.", "ผู้รับข้อมูลบุคคลที่สามทั้งหมดต้องจัดการข้อมูลของคุณตามนโยบายนี้และกฎหมายที่บังคับใช้")]),
 ("Data retention", "การเก็บรักษาข้อมูล", [
  ("p", "We retain your personal data only for as long as necessary to fulfil the purposes in this Policy, or as required by law. Contact form inquiries are retained for up to 3 years. Data related to active service accounts is retained for the duration of the service relationship plus 5 years.",
        "เราเก็บรักษาข้อมูลส่วนบุคคลของคุณเท่าที่จำเป็นเพื่อบรรลุวัตถุประสงค์ที่ระบุในนโยบายนี้ หรือตามที่กฎหมายกำหนด การสอบถามผ่านแบบฟอร์มติดต่อจะถูกเก็บรักษาไว้สูงสุด 3 ปี ข้อมูลที่เกี่ยวข้องกับบัญชีบริการที่ใช้งานอยู่จะถูกเก็บรักษาตลอดระยะเวลาความสัมพันธ์บวก 5 ปี")]),
 ("Your rights under PDPA", "สิทธิ์ของคุณภายใต้ PDPA", [
  ("p", "As a data subject under Thailand's PDPA, you have the right to:", "ในฐานะเจ้าของข้อมูลภายใต้ PDPA ของไทย คุณมีสิทธิ์:"),
  ("ul", [("Access your personal data", "เข้าถึงข้อมูลส่วนบุคคลของคุณ"),
          ("Request correction of inaccurate data", "ขอแก้ไขข้อมูลที่ไม่ถูกต้อง"),
          ("Request deletion of your data (right to erasure)", "ขอลบข้อมูลของคุณ (สิทธิ์ในการลบข้อมูล)"),
          ("Withdraw consent at any time", "ถอนความยินยอมได้ตลอดเวลา"),
          ("Object to or restrict processing", "คัดค้านหรือจำกัดการประมวลผล"),
          ("Request data portability", "ขอรับข้อมูลในรูปแบบที่สามารถโอนย้ายได้"),
          ("Lodge a complaint with the Personal Data Protection Committee", "ยื่นเรื่องร้องเรียนต่อคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล")]),
  ("p", "To exercise any of these rights, please contact us using the details below.", "เพื่อใช้สิทธิ์เหล่านี้ โปรดติดต่อเราตามรายละเอียดด้านล่าง")]),
 ("Security", "ความปลอดภัย", [
  ("p", "We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure or destruction. This includes encryption in transit and at rest, role-based access controls and regular security audits.",
        "เราดำเนินมาตรการทางเทคนิคและองค์กรที่เหมาะสมเพื่อปกป้องข้อมูลส่วนบุคคลของคุณจากการเข้าถึง การแก้ไข การเปิดเผย หรือการทำลายโดยไม่ได้รับอนุญาต ซึ่งรวมถึงการเข้ารหัสระหว่างการส่งและการจัดเก็บ การควบคุมสิทธิ์การเข้าถึงตามบทบาท และการตรวจสอบความปลอดภัยเป็นประจำ")]),
 ("Cookies", "คุกกี้", [
  ("p", "Our website may use cookies and similar tracking technologies to enhance your browsing experience and analyze site traffic. You can control cookie settings through your browser preferences. Essential cookies required for site functionality cannot be disabled.",
        "เว็บไซต์ของเราอาจใช้คุกกี้และเทคโนโลยีการติดตามที่คล้ายกันเพื่อปรับปรุงประสบการณ์การท่องเว็บและวิเคราะห์การใช้งาน คุณสามารถควบคุมการตั้งค่าคุกกี้ผ่านการตั้งค่าเบราว์เซอร์ คุกกี้ที่จำเป็นสำหรับการทำงานของเว็บไซต์ไม่สามารถปิดใช้งานได้")]),
 ("Changes to this policy", "การเปลี่ยนแปลงนโยบายนี้", [
  ("p", "We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new Policy on this page with an updated effective date. Your continued use of our services after any changes constitutes acceptance of the updated Policy.",
        "เราอาจอัปเดตนโยบายความเป็นส่วนตัวนี้เป็นครั้งคราว เราจะแจ้งให้คุณทราบเกี่ยวกับการเปลี่ยนแปลงที่สำคัญโดยโพสต์นโยบายใหม่บนหน้านี้พร้อมวันที่มีผลบังคับใช้ที่อัปเดต การใช้บริการของเราต่อไปหลังจากมีการเปลี่ยนแปลงถือเป็นการยอมรับนโยบายที่อัปเดต")]),
 ("Contact us", "ติดต่อเรา", [
  ("p", "If you have questions about this Privacy Policy or wish to exercise your data rights, please contact us:", "หากคุณมีคำถามเกี่ยวกับนโยบายความเป็นส่วนตัวนี้หรือต้องการใช้สิทธิ์ด้านข้อมูลของคุณ ติดต่อเราได้ที่:"),
  ("raw", '<address><strong data-th="บริษัท ดิจิทัล คอร์ปอเรท เมเนจเมนท์ จำกัด">Digital Corporate Management Co., Ltd.</strong><br>'
          '<span data-th="942/69 ชั้น 2 อาคารชาญอิสสระ ทาวเวอร์ 1<br>ถนนพระราม 4 แขวงสุริยวงศ์ เขตบางรัก<br>กรุงเทพมหานคร 10500">942/69 2nd Floor, Charn Issara Tower 1<br>Rama IV Road, Suriya Wong, Bang Rak<br>Bangkok 10500, Thailand</span><br>'
          '<span data-th="อีเมล:">Email:</span> <a href="mailto:contact@dcm.co.th">contact@dcm.co.th</a><br>'
          '<span data-th="โทรศัพท์:">Phone:</span> <a href="tel:+6622330055">+66 2 233 0055</a></address>')]),
]

def a(s):  # attribute-safe
    return html.escape(s, quote=True)

ids = ["intro", "collect", "use", "basis", "sharing", "retention", "rights", "security", "cookies", "changes", "contact"]

toc = []
body = []
for n, ((en, th, blocks), sid) in enumerate(zip(S, ids), 1):
    toc.append(f'          <li><a href="#{sid}" data-th="{n}. {a(th)}">{n}. {html.escape(en)}</a></li>')
    parts = [f'      <section id="{sid}">', f'        <h2><span>{n}.</span><span data-th="{a(th)}">{html.escape(en)}</span></h2>']
    for b in blocks:
        if b[0] == "p":
            parts.append(f'        <p data-th="{a(b[2])}">{html.escape(b[1])}</p>')
        elif b[0] == "ul":
            parts.append("        <ul>")
            parts += [f'          <li data-th="{a(t)}">{html.escape(e)}</li>' for e, t in b[1]]
            parts.append("        </ul>")
        else:
            parts.append("        " + b[1])
    parts.append("      </section>")
    body.append("\n".join(parts))

page = f'''<!--{{"key": "privacy", "title_en": "Privacy policy | DCM", "title_th": "นโยบายความเป็นส่วนตัว | DCM", "desc": "How Digital Corporate Management collects, uses and protects personal data under Thailand's PDPA."}}-->
<div class="progress" data-progress aria-hidden="true"></div>
<section class="page-hero">
  <div class="timegrid" aria-hidden="true"></div>
  <div class="container">
    <ol class="crumbs" data-anim="1">
      <li><a href="index.html" data-th="หน้าแรก">Home</a></li>
      <li aria-current="page" data-th="นโยบายความเป็นส่วนตัว">Privacy policy</li>
    </ol>
    <h1 class="h-1" data-anim="1" data-th="นโยบายความเป็นส่วนตัว">Privacy policy</h1>
    <p class="lead" data-anim="2" data-th="วิธีที่เราเก็บรวบรวม ใช้ และปกป้องข้อมูลส่วนบุคคลของคุณ">How we collect, use and protect your personal data.</p>
    <p class="chip chip--line" data-anim="3" style="margin-top:20px"><svg class="i"><use href="#i-calendar"/></svg><span data-th="อัปเดตล่าสุด: 2 ตุลาคม 2569">Last updated: 2 October 2026</span></p>
  </div>
</section>

<section class="section" style="padding-top:clamp(40px,5vw,72px)">
  <div class="container docs">
    <aside class="spy" data-spy>
      <h2 class="spy__h" data-th="สารบัญ">Contents</h2>
      <div class="spy__list">
        <span class="spy__ind" aria-hidden="true"></span>
        <ul>
{chr(10).join(toc)}
        </ul>
      </div>
    </aside>
    <div class="legal">
{chr(10).join(body)}
    </div>
  </div>
</section>
'''
out = pathlib.Path(__file__).resolve().parent.parent / "src/pages/privacy-policy.html"
out.write_text(page, encoding="utf-8")
print("wrote", out.name)
