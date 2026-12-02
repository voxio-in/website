# Builds a demo replica of the JNU Jaipur website (jnujaipur.ac.in) for a Voxio Web-Nav demo.
# Programme fees were read from the live site on 2026-11-27. Not the official website.
#   python build.py  ->  writes the .html pages next to this file
import html, os

HERE = os.path.dirname(os.path.abspath(__file__))

# name, duration, tuition fee per year (Rs), selection
UG = [
  ("BBA / BBA (Honours) / BBA (Honours with Research)", "3 / 4 Years", 78600, "Entrance Test + PI"),
  ("B.Tech. (Computer Science Engineering)", "4 Years", 136780, "Entrance Test + PI"),
  ("B.Tech CSE (Data Science) Hons.", "4 Years", 119460, "Entrance Test + PI"),
  ("BCA", "3 Years", 82700, "Merit + Personal Interview"),
  ("B.Tech CSE (AI & ML) Hons. in collaboration with Samatrix.io", "4 Years", 151840, "Entrance Test + PI"),
  ("B.Com. / B.Com. (Honours) / B.Com. (Honours with Research)", "3 / 4 Years", 57100, "Merit"),
  ("B.Tech CSE (Cyber Security) Hons. in collaboration with Cybercure Technologies", "4 Years", 147650, "Entrance Test + PI"),
  ("B.Tech. CSE (AI) Hons. (Industry Partner: Coding Pro)", "4 Years", 151840, "Entrance Test + PI"),
  ("B.Tech. (AI & ML) (Industry Partner: Coding Pro)", "4 Years", 151840, "Entrance Test + PI"),
  ("B.Tech AI & DS (Artificial Intelligence and Data Science)", "4 Years", 151840, "Entrance Test + PI"),
  ("Bachelor of Arts (Hons.) in English", "4 Years", 34900, "Merit"),
  ("B.A., LL.B.", "5 Years", 131400, "Entrance Test + PI"),
  ("BBA LL.B. (Hons.)", "5 Years", 131400, "Entrance Test + PI"),
  ("LLB", "3 Years", 54800, "Entrance Test + PI"),
  ("B.Sc. Nursing", "4 Years", 143200, "Entrance Test"),
  ("B.Tech. (Biotechnology)", "4 Years", 126220, "Entrance Test + PI"),
  ("B.Tech. (Biomedical Engineering)", "4 Years", 126220, "Entrance Test + PI"),
  ("B.Tech. (Food Technology)", "4 Years", 122200, "Entrance Test + PI"),
  ("B.Tech. (Mechanical Engineering)", "4 Years", 109100, "Entrance Test + PI"),
  ("B.Tech. (Electrical Engineering)", "4 Years", 109100, "Entrance Test + PI"),
  ("B. Pharm", "4 Years", 96000, "Merit"),
  ("Bachelor of Nutrition and Dietetics (Honours)", "4 Years", 26600, "Merit"),
  ("Bachelor in Medical Radiology and Imaging Technology (BMRIT)", "4 Years", 78000, "Merit"),
  ("Bachelor in Anaesthesia & Operation Theatre Technology", "4 Years", 78000, "Merit"),
  ("Bachelor in Cardiovascular Technology / Cath Lab Technology", "3 + 1 Years", 78000, "Merit"),
  ("Bachelor of Optometry (B. Optom)", "5 Years", 78000, "Merit"),
  ("B.Sc. (Pass Course)", "3 Years", 28000, "Merit"),
]
PG = [
  ("MBA (Dual Specialization)", "2 Years", 199600, "Entrance Test + GD + PI"),
  ("MBA (Hospital and Healthcare Management)", "2 Years", 199600, "Entrance Test + GD + PI"),
  ("MCA", "2 Years", 92100, "Entrance Test + PI"),
  ("M.Tech. in Chemical Engineering", "2 Years", 71000, "Entrance Test + PI"),
  ("MA (Journalism & Mass Communication)", "2 Years", 86100, "Entrance Test + PI"),
  ("M. Pharm (Pharmaceutics)", "2 Years", 94500, "Entrance Test + PI"),
  ("M. Pharm (Pharmaceutical Chemistry)", "2 Years", 94500, "Entrance Test + PI"),
  ("M. Pharm (Pharmaceutical Quality Assurance)", "2 Years", 94500, "Entrance Test + PI"),
  ("M. Pharm (Pharmacology)", "2 Years", 94500, "Entrance Test + PI"),
  ("M.Sc. (Chemistry)", "2 Years", 35900, "Merit"),
  ("M.Sc. (Physics)", "2 Years", 35900, "Merit"),
  ("M.Sc. (Mathematics)", "2 Years", 33400, "Merit"),
  ("M.Sc. (Microbiology)", "2 Years", 72600, "Merit"),
  ("M.Sc. (Botany)", "2 Years", 30300, "Merit"),
]

NAV = [("index.html", "Home"), ("about.html", "About Us"), ("admissions.html", "Admissions"),
       ("programmes.html", "Programmes & Fees"), ("scholarships.html", "Scholarships"),
       ("campus-life.html", "Campus Life"), ("placements.html", "Placements"), ("contact.html", "Contact")]

def rupees(n: int) -> str:
  s = str(n); head, tail = s[:-3], s[-3:]
  parts = []
  while len(head) > 2: parts.insert(0, head[-2:]); head = head[:-2]
  if head: parts.insert(0, head)
  return "₹ " + ",".join(parts + [tail]) if parts else "₹ " + tail

def page(file: str, title: str, body: str) -> None:
  nav = "".join(f'<a href="{h}"{" class=on" if h == file else ""}>{t}</a>' for h, t in NAV)
  out = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>{title} | Jaipur National University</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css"></head>
<body>
<div class="topbar"><div class="wrap">
  <a href="admissions.html#disclosures">NCTE Mandatory Disclosure</a><a href="admissions.html#disclosures">Public Self Disclosure</a>
  <span class="call">Call us at <b>1800-102-1900</b></span></div></div>
<header><div class="wrap head">
  <a class="brand" href="index.html"><span class="crest">JNU</span><span><b>JAIPUR NATIONAL</b><b>UNIVERSITY</b><small>NAAC Accredited A+</small></span></a>
  <nav>{nav}</nav>
  <a class="apply" href="admissions.html#apply">Apply Now</a>
</div></header>
<main>{body}</main>
<footer><div class="wrap cols">
  <div><b>Jaipur National University</b><p>Jagatpura, Jaipur – 302017, Rajasthan<br>Toll free: 1800-102-1900<br>Admissions: 0141-3127028<br>admissions@jnujaipur.ac.in</p></div>
  <div><b>Admissions</b><a href="admissions.html">Admission Process</a><a href="programmes.html">Programmes & Fees</a><a href="scholarships.html">Scholarships</a><a href="admissions.html#jest">JEST 2026</a></div>
  <div><b>Campus</b><a href="campus-life.html#hostel">Hostel</a><a href="campus-life.html#transport">Transport</a><a href="placements.html">Placements</a><a href="contact.html">Contact</a></div>
</div><p class="demo">Demo replica prepared by Voxio for Jaipur National University, using information from jnujaipur.ac.in. Not the official website.</p></footer>
<!-- Voxio Web-Nav: put the widget/SDK snippet for this agent here -->
</body></html>"""
  open(os.path.join(HERE, file), "w", encoding="utf-8").write(out)

def table(rows, anchor):
  trs = "".join(
    f'<tr id="{anchor}-{i+1}"><td>{html.escape(n)}</td><td>{d}</td><td class="fee">{rupees(f)}</td><td>{s}</td></tr>'
    for i, (n, d, f, s) in enumerate(rows))
  return f'<table class="fees"><thead><tr><th>Programme</th><th>Duration</th><th>Tuition Fee (per year)</th><th>Selection</th></tr></thead><tbody>{trs}</tbody></table>'

page("index.html", "Best Private University in Rajasthan", """
<section class="hero"><div class="wrap">
  <p class="eyebrow">Admissions Open 2026–27</p>
  <h1>Shape your future at<br>Jaipur National University</h1>
  <p>NAAC A+ accredited · 14+ schools · 100+ programmes · 2,500+ students living on campus</p>
  <div class="cta"><a class="btn" href="admissions.html#apply">Apply Online</a><a class="btn ghost" href="programmes.html">Programmes & Fees</a></div>
</div></section>
<section class="wrap stats">
  <div><b>A+</b><span>NAAC Accredited</span></div><div><b>14+</b><span>Schools of study</span></div>
  <div><b>100+</b><span>UG, PG & doctoral programmes</span></div><div><b>2500+</b><span>Students in hostels</span></div>
</section>
<section class="wrap"><h2>Explore our schools</h2><div class="grid">
""" + "".join(f'<a class="card" href="programmes.html">{s}</a>' for s in [
  "School of Engineering & Technology", "School of Business & Management", "School of Computer & Systems Sciences",
  "School of Pharmaceutical Sciences", "Seedling School of Law and Governance", "Seedling School of Nursing",
  "School of Allied and Healthcare Sciences", "School of Life & Basic Sciences", "School of Media Studies",
  "School of Hotel Management & Catering Technology", "School of Agricultural Sciences", "School of Fashion Design"]) + """
</div></section>
<section class="band"><div class="wrap"><h2>Joint Entrance cum Scholarship Test (JEST) 2026</h2>
<p>One test for admission and scholarship. Register now to secure your seat and a fee waiver.</p>
<a class="btn" href="admissions.html#jest">Know more</a></div></section>
""")

page("about.html", "About Us", """
<section class="wrap prose"><h1>JNU at a Glance</h1>
<p>Jaipur National University is a NAAC A+ accredited private university in Jaipur, Rajasthan, with schools spanning engineering, management, computer science, pharmacy, law, nursing, allied health, sciences, media, design, agriculture and hotel management.</p>
<h2 id="vision">Vision & Mission</h2><p>To provide quality, industry-relevant education that prepares students for careers and for life, with research and social impact at its core.</p>
<h2 id="accreditation">Accreditations</h2><p>NAAC A+. Programmes are approved by the relevant regulatory bodies (UGC, AICTE, PCI, BCI, INC and others as applicable).</p></section>""")

page("admissions.html", "Admissions", """
<section class="wrap prose"><h1>Admissions 2026–27</h1>
<h2 id="process">Admission Process</h2>
<ol><li>Choose your programme on the <a href="programmes.html">Programmes & Fees</a> page.</li>
<li>Apply online and pay the application fee.</li>
<li>Appear for JEST or the programme's selection process (entrance test, GD, personal interview or merit).</li>
<li>Receive your offer letter and pay the first instalment of fees to confirm your seat.</li></ol>
<h2 id="jest">JEST 2026</h2><p>The Joint Entrance cum Scholarship Test is JNU's own admission test. Your JEST score decides both admission and your scholarship. See <a href="scholarships.html">Scholarships</a>.</p>
<h2 id="eligibility">Eligibility</h2><p>UG programmes: 10+2 in a relevant stream, typically with a minimum of 50% marks (45% for reserved categories where applicable). PG programmes: a relevant bachelor's degree with the required percentage.</p>
<h2 id="lateral">Lateral Entry</h2><p>Diploma holders can join B.Tech directly in the second year, subject to eligibility.</p>
<h2 id="documents">Documents required</h2><ul><li>10th and 12th mark sheets</li><li>Graduation mark sheets (for PG)</li><li>Transfer and migration certificates</li><li>Aadhaar card and passport-size photographs</li><li>Anti-ragging affidavit</li></ul>
<h2 id="apply">Apply Online</h2><p>Applications are open. Call our admission helpdesk at <b>0141-3127028</b> or toll free <b>1800-102-1900</b>, or write to admissions@jnujaipur.ac.in.</p>
<h2 id="disclosures">Disclosures</h2><p>Mandatory and public self disclosures are available on request from the admissions office.</p></section>""")

page("programmes.html", "Programmes & Fees", f"""
<section class="wrap prose"><h1>Programmes & Fee Structure 2026–27</h1>
<p>Tuition fee is per year. Caution money of ₹ 2,000 is payable once at admission (refundable). Lab and library fees are charged separately. Hostel and transport fees are extra.</p>
<h2 id="ug">Undergraduate Programmes</h2>{table(UG, "ug")}
<h2 id="pg">Postgraduate Programmes</h2>{table(PG, "pg")}
<p class="note">Fees as listed on jnujaipur.ac.in on 27 November 2026.</p></section>""")

page("scholarships.html", "Scholarships", """
<section class="wrap prose"><h1>Scholarships and Financial Assistance</h1>
<p>Financial constraints should not stand in the way of a good education. JNU offers several scholarships:</p>
<ul><li><b>JEST scholarship:</b> based on your score in the Joint Entrance cum Scholarship Test.</li>
<li><b>Merit scholarship:</b> for JNU students who score more than 75% in their course.</li>
<li><b>Toppers:</b> scholarships for the topper of each programme.</li>
<li><b>Progression:</b> for JNU students moving from diploma to UG, or from UG to PG.</li>
<li><b>Government scholarships:</b> through government-funded agencies, for eligible students.</li>
<li><b>Research:</b> fellowships for JRF/NET qualified scholars.</li></ul></section>""")

page("campus-life.html", "Campus Life", """
<section class="wrap prose"><h1>Campus Life</h1>
<h2 id="hostel">Hostel & Accommodation</h2><p>Separate hostels for boys, girls and international students provide a home-like stay for over 2,500 students, with ergonomically designed rooms, mess facilities, Wi-Fi and 24×7 security. Contact the admissions office for current hostel fees and room options.</p>
<h2 id="transport">Transportation</h2><p>University buses connect the campus with all major parts of Jaipur. Transport fee depends on the route.</p>
<h2 id="facilities">Facilities</h2><ul><li>Libraries and e-resources</li><li>Laboratories and centres of excellence</li><li>Auditoriums</li><li>Cafeteria</li><li>Sports facilities and gymnasium</li><li>Medical help on campus</li><li>Innovation and incubation centre</li><li>Student clubs and societies</li></ul></section>""")

page("placements.html", "Placements", """
<section class="wrap prose"><h1>Placements</h1>
<p>The Corporate Resource Cell connects students with recruiters through placement drives, industrial training, internships and live projects. Students receive aptitude, soft-skills and interview preparation throughout their programme.</p></section>""")

page("contact.html", "Contact", """
<section class="wrap prose"><h1>Contact Us</h1>
<p><b>Jaipur National University</b><br>Jagatpura, Jaipur – 302017, Rajasthan</p>
<p>Toll free: <b>1800-102-1900</b><br>Admission helpdesk: <b>0141-3127028</b><br>Email: admissions@jnujaipur.ac.in</p>
<p>Book a campus visit by calling the admission helpdesk.</p></section>""")
print("ok")
