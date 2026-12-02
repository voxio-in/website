'''
PDF fixtures for the PDF mapper (docs/PDF_MAP_PLAN.md). Realistic university documents with the hard cases.
Run with any Python that has PyMuPDF :  python scripts/pdfmap/make_fixtures.py
Writes scripts/pdfmap/fixtures/*.pdf and expected.json (what the mapper must find).
'''

import os
import json
import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE , 'fixtures')
os.makedirs(OUT , exist_ok = True)

W , H = 595 , 842          # A4
BODY = 10.5
LOREM = ('The university is committed to academic excellence and student welfare. Students are advised to read this '
         'section carefully and keep a copy for their records. Details may change; the latest notice on the website prevails.')


class Doc :
    '''A page cursor with a running header/footer on every page and a printed page number (optionally offset).'''

    def __init__(self , header : str , footer : str = 'JECRC-like University · Prospectus 2027' , number_offset : int = 0) :
        self.doc = pymupdf.open()
        self.header , self.footer , self.offset = header , footer , number_offset
        self.page = None
        self.y = 0
        self.toc : list = []

    def new_page(self) :
        self.page = self.doc.new_page(width = W , height = H)
        n = len(self.doc)
        self.page.insert_text((50 , 35) , self.header , fontsize = 8 , fontname = 'helv')
        self.page.insert_text((50 , H - 25) , self.footer , fontsize = 8 , fontname = 'helv')
        printed = n - self.offset
        if printed > 0 :
            self.page.insert_text((W - 70 , H - 25) , f'Page {printed}' , fontsize = 8 , fontname = 'helv')
        self.y = 70

    def need(self , h) :
        if self.page is None or self.y + h > H - 60 :
            self.new_page()

    def heading(self , text , level = 1 , bookmark = True) :
        size = {1 : 18 , 2 : 14 , 3 : 12}[level]
        self.need(size + 30)
        self.y += 10
        self.page.insert_text((50 , self.y) , text , fontsize = size , fontname = 'hebo')
        if bookmark :
            self.toc.append([level , text , len(self.doc)])
        self.y += size + 8

    def para(self , text = LOREM , size = BODY) :
        words = text.split()
        line = ''
        for w in words :
            if pymupdf.get_text_length(line + ' ' + w , fontsize = size) > W - 110 :
                self.need(size + 4)
                self.page.insert_text((55 , self.y) , line.strip() , fontsize = size , fontname = 'helv')
                self.y += size + 4
                line = ''
            line += ' ' + w
        if line.strip() :
            self.need(size + 4)
            self.page.insert_text((55 , self.y) , line.strip() , fontsize = size , fontname = 'helv')
            self.y += size + 4
        self.y += 6

    def table(self , caption , header , rows , cols = None , repeat_header = True) :
        cols = cols or [55 + i * (480 // len(header)) for i in range(len(header))]
        self.need(60)
        self.page.insert_text((55 , self.y) , caption , fontsize = 10 , fontname = 'hebo')
        self.y += 18

        def head() :
            for x , h in zip(cols , header) :
                self.page.insert_text((x , self.y) , h , fontsize = 9.5 , fontname = 'hebo')
            self.y += 15

        head()
        for r in rows :
            if self.y + 14 > H - 60 :
                self.new_page()
                if repeat_header :
                    self.page.insert_text((55 , self.y) , caption + ' (continued)' , fontsize = 10 , fontname = 'hebo')
                    self.y += 18
                    head()
            for x , c in zip(cols , r) :
                self.page.insert_text((x , self.y) , c , fontsize = 9.5 , fontname = 'helv')
            self.y += 14
        self.y += 10

    def save(self , name , outline = True) :
        if outline and self.toc :
            self.doc.set_toc(self.toc)
        self.doc.save(os.path.join(OUT , name))


PROGRAMS = ['B.Tech CSE' , 'B.Tech CSE (AI & ML)' , 'B.Tech ECE' , 'B.Tech Mechanical' , 'B.Tech Civil' , 'BCA' , 'MCA' ,
            'BBA' , 'MBA' , 'B.Com (Hons)' , 'B.Sc Physics' , 'B.Sc Chemistry' , 'M.Tech CSE' , 'B.Des' , 'B.Arch' ,
            'LLB' , 'BA LLB' , 'B.Pharm' , 'M.Pharm' , 'BPT' , 'B.Sc Nursing' , 'MA English' , 'MSc Data Science' ,
            'PhD Engineering' , 'Diploma Civil' , 'B.Voc Software' , 'BHM' , 'BJMC' , 'MJMC' , 'B.Sc Agriculture' ,
            'M.Sc Chemistry' , 'MBA (Business Analytics)' , 'B.Tech IT' , 'B.Tech Biotech' , 'BA Psychology' , 'MA Psychology']


def fee(i , base) :
    v = base + i * 7_500
    return f'Rs {v:,}'


# * 1. prospectus.pdf : outline (nested) , a long fee table across pages with a repeated header , eligibility , hostel ,
# *    scholarships ; the word "fee" appears in many sections
d = Doc('University Prospectus 2027')
d.new_page()
d.page.insert_text((50 , 300) , 'University Prospectus 2027' , fontsize = 28 , fontname = 'hebo')
d.toc.append([1 , 'Cover' , 1])
d.new_page()
d.heading('1. About the University')
for _ in range(6) : d.para()
d.heading('2. Programmes Offered')
d.heading('2.1 Engineering' , 2)
d.para('Engineering programmes: ' + ', '.join(PROGRAMS[:5]) + '. All engineering programmes are four years.')
d.heading('2.2 Management and Commerce' , 2)
d.para('BBA, MBA, B.Com (Hons) and MBA (Business Analytics). Application fee details are in section 5.')
for _ in range(4) : d.para()
d.heading('3. Eligibility Criteria')
d.heading('3.1 Undergraduate Programmes' , 2)
d.para('B.Tech: 10+2 with Physics and Mathematics, minimum 50 percent aggregate (45 percent for reserved categories). '
       'BCA: 10+2 in any stream with 45 percent. B.Arch: 10+2 with 50 percent and a valid NATA score.')
d.heading('3.2 Postgraduate Programmes' , 2)
d.para('MBA: graduation with 50 percent and CAT/MAT/CMAT score. MCA: BCA or B.Sc with Mathematics, 50 percent.')
for _ in range(3) : d.para()
d.heading('4. Fee Structure')
d.para('The annual tuition fee for each programme is listed below. The examination fee and hostel fee are charged separately.')
d.table('Table 4.1 - Annual Tuition Fee 2027-28' , ['Programme' , 'Duration' , 'Tuition (per year)' , 'Caution money'] ,
        [[p , '4 years' if 'B.Tech' in p else '3 years' , fee(i , 95_000) , 'Rs 10,000'] for i , p in enumerate(PROGRAMS)] ,
        cols = [55 , 230 , 320 , 450])
d.heading('4.2 Examination Fee' , 2)
d.para('The examination fee is Rs 4,500 per semester for all programmes, payable before the admit card is issued.')
d.heading('5. Admission Process')
d.heading('5.1 How to Apply' , 2)
d.para('Apply online on the application portal. The application fee is Rs 1,200 (non-refundable). Upload your marksheets, '
       'photograph and category certificate.')
d.heading('5.2 Important Dates' , 2)
d.table('Table 5.2 - Admission Calendar' , ['Event' , 'Date'] ,
        [['Applications open' , '15 January 2027'] , ['Last date to apply' , '31 May 2027'] , ['Entrance test' , '14 June 2027'] ,
         ['Counselling' , '1-5 July 2027'] , ['Classes begin' , '1 August 2027']] , cols = [55 , 300])
d.heading('6. Hostel and Accommodation')
d.para('Separate hostels for boys and girls with Wi-Fi, mess and laundry. The hostel fee is Rs 1,10,000 per year for a '
       'triple-sharing room and Rs 1,45,000 for a double-sharing AC room, including mess charges.')
for _ in range(3) : d.para()
d.heading('7. Scholarships')
d.para('Merit scholarship: 25 percent tuition fee waiver for 90 percent and above in 10+2; 15 percent for 85 percent and above. '
       'Sports quota and single-girl-child scholarships are also available. A scholarship is renewed every year if the CGPA stays above 8.')
d.heading('8. Rules and Refund Policy')
d.para('Fee once paid is refunded as per UGC guidelines: full refund less Rs 1,000 if withdrawn before classes begin.')
for _ in range(5) : d.para()
d.heading('9. Contact')
d.para('Admissions office: admissions@university.example, +91 141 000 0000, Monday to Saturday, 9 am to 5 pm.')
d.save('prospectus.pdf')
pros_pages = len(pymupdf.open(os.path.join(OUT , 'prospectus.pdf')))

# * 2. no-outline.pdf : the same kind of content , headings only by type size (no bookmarks) , unnumbered headings
d = Doc('Academic Regulations')
d.new_page()
for title , text in [
    ('Attendance' , 'A minimum of 75 percent attendance in each course is required to sit the end-semester examination.'),
    ('Grading System' , 'Grades are awarded on a 10 point scale: O (10), A+ (9), A (8), B+ (7), B (6), C (5), P (4), F (0).'),
    ('Re-evaluation' , 'Apply for re-evaluation within 7 days of the result with a fee of Rs 800 per paper.'),
    ('Anti-Ragging' , 'Ragging is a criminal offence. The anti-ragging helpline is 1800 180 5522, available 24 hours.'),
    ('Library' , 'The central library is open from 8 am to 10 pm on working days. Students may borrow 4 books for 14 days.'),
] :
    d.heading(title , 1 , bookmark = False)
    d.para(text)
    for _ in range(4) : d.para()
d.save('no-outline.pdf' , outline = False)

# * 3. toc-offset.pdf : no bookmarks , a contents page with dotted leaders , printed page numbers start after 2 front pages
d = Doc('Student Handbook' , number_offset = 2)
d.new_page()
d.page.insert_text((50 , 300) , 'Student Handbook 2027' , fontsize = 26 , fontname = 'hebo')
d.new_page()
d.page.insert_text((50 , 90) , 'Contents' , fontsize = 16 , fontname = 'hebo')
entries = [('Code of Conduct' , 1) , ('Dress Code' , 3) , ('Transport Facility' , 4) , ('Medical Facilities' , 6) , ('Placement Cell' , 7)]
y = 130
for t , p in entries :
    dots = '.' * (70 - len(t))
    d.page.insert_text((50 , y) , f'{t} {dots} {p}' , fontsize = 11 , fontname = 'helv')
    y += 20
d.new_page()
bodies = {
    'Code of Conduct' : 'Students must carry their ID card on campus at all times.',
    'Dress Code' : 'Formal dress on Mondays and during placement drives.',
    'Transport Facility' : 'University buses run on 22 routes across the city. The bus fee is Rs 32,000 per year.',
    'Medical Facilities' : 'A 24-hour medical room with a doctor on call; an ambulance is available on campus.',
    'Placement Cell' : 'Over 300 companies visited in 2026; the highest package was 42 LPA and the average 6.2 LPA.',
}
targets = {}
for t , p in entries :
    while len(d.doc) < p + 2 :
        d.new_page()
    d.heading(t , 1 , bookmark = False)
    targets[t] = len(d.doc)
    d.para(bodies[t])
    d.para()
d.save('toc-offset.pdf' , outline = False)

# * 4. two-column.pdf : a newsletter page in two columns ; each column has its own heading
doc = pymupdf.open()
for n in range(2) :
    page = doc.new_page(width = W , height = H)
    page.insert_text((50 , 35) , 'Campus Newsletter - November 2027' , fontsize = 8)
    for col , (title , text) in enumerate([('Hackathon Winners' if n == 0 else 'Convocation 2027' ,
                                             'Team ByteForge won the national hackathon with a prize of Rs 2 lakh.' if n == 0 else
                                             'The convocation will be held on 20 December 2027 in the main auditorium.'),
                                            ('Sports Meet' if n == 0 else 'New Research Centre' ,
                                             'The annual sports meet starts on 5 December with 18 events.' if n == 0 else
                                             'A centre for AI research opens with a grant of Rs 5 crore.')]) :
        x = 50 + col * 270
        page.insert_text((x , 90) , title , fontsize = 15 , fontname = 'hebo')
        yy = 115
        line = ''
        for w in text.split() + [None] :
            if w is None or len(line) + len(w) > 36 :
                page.insert_text((x , yy) , line.strip() , fontsize = BODY)
                yy += 14
                line = ''
            if w is not None : line += ' ' + w
        for k in range(14) :
            page.insert_text((x , yy) , LOREM[k * 12 : k * 12 + 38] , fontsize = BODY)
            yy += 14
    page.insert_text((50 , H - 25) , 'Campus Newsletter' , fontsize = 8)
doc.save(os.path.join(OUT , 'two-column.pdf'))

# * 5. scanned.pdf : a printed notice photographed : pages are images only , no text layer
src = pymupdf.open()
p = src.new_page(width = W , height = H)
p.insert_text((50 , 100) , 'NOTICE: Cut-off marks for B.Tech CSE 2027' , fontsize = 16)
p.insert_text((50 , 140) , 'General 92.4 percentile, OBC 88.1, SC 71.0, ST 65.3' , fontsize = 12)
pix = p.get_pixmap(dpi = 110)
doc = pymupdf.open()
for _ in range(2) :
    page = doc.new_page(width = W , height = H)
    page.insert_image(page.rect , pixmap = pix)
doc.save(os.path.join(OUT , 'scanned.pdf'))

# * 6. notice.pdf : one short page , nothing to map but the page itself
doc = pymupdf.open()
page = doc.new_page(width = W , height = H)
page.insert_text((50 , 90) , 'Holiday Notice' , fontsize = 14 , fontname = 'hebo')
page.insert_text((50 , 120) , 'The university will remain closed on 2 October 2027 on account of Gandhi Jayanti.' , fontsize = BODY)
doc.save(os.path.join(OUT , 'notice.pdf'))

# * 7. big.pdf : 300 pages , outline with 60 chapters (time budget)
d = Doc('Course Catalogue 2027')
for c in range(60) :
    d.heading(f'{c + 1}. Course Area {c + 1}: {PROGRAMS[c % len(PROGRAMS)]} Syllabus')
    for _ in range(60) : d.para()
d.save('big.pdf')

expected = {
    'prospectus.pdf' : {
        'pages' : pros_pages , 'source' : 'outline' ,
        'sections' : ['1. About the University' , '4. Fee Structure' , '6. Hostel and Accommodation' , '7. Scholarships'] ,
        'tables' : ['Table 4.1' , 'Table 5.2'] ,
        'queries' : [
            {'q' : 'What is the tuition fee for B.Tech CSE?' , 'top' : 'Table 4.1'} ,
            {'q' : 'How much is the hostel fee?' , 'top' : '6. Hostel and Accommodation'} ,
            {'q' : 'what is the last date to apply' , 'top' : 'Table 5.2'} ,
            {'q' : 'Am I eligible for MBA?' , 'top' : '3.2 Postgraduate Programmes'} ,
            {'q' : 'is there any scholarship for merit students' , 'top' : '7. Scholarships'} ,
            {'q' : 'exam fee per semester' , 'top' : '4.2 Examination Fee'} ,
            {'q' : 'Do you have a swimming pool?' , 'top' : None} ,
            {'q' : 'refund if I withdraw' , 'top' : '8. Rules and Refund Policy'} ,
            {'q' : 'how much is the application fee' , 'top' : '5.1 How to Apply'} ,
        ] ,
        'read' : {'Table 4.1' : ['B.Tech CSE (AI & ML)' , 'MSc Data Science']} ,
    } ,
    'no-outline.pdf' : {
        'source' : 'headings' ,
        'sections' : ['Attendance' , 'Grading System' , 'Re-evaluation' , 'Anti-Ragging' , 'Library'] ,
        'queries' : [{'q' : 'what is the minimum attendance' , 'top' : 'Attendance'} ,
                     {'q' : 'anti ragging helpline number' , 'top' : 'Anti-Ragging'} ,
                     {'q' : 'library timings' , 'top' : 'Library'}] ,
    } ,
    'toc-offset.pdf' : {
        'source' : 'toc' , 'targets' : targets ,
        'queries' : [{'q' : 'bus fee for transport' , 'top' : 'Transport Facility'} ,
                     {'q' : 'placement highest package' , 'top' : 'Placement Cell'}] ,
    } ,
    'two-column.pdf' : {
        'sections' : ['Hackathon Winners' , 'Sports Meet' , 'Convocation 2027' , 'New Research Centre'] ,
        'queries' : [{'q' : 'when is the convocation' , 'top' : 'Convocation 2027'}] ,
    } ,
    'scanned.pdf' : {'scanned' : [1 , 2]} ,
    'notice.pdf' : {'pages' : 1} ,
    'big.pdf' : {'pages_min' : 200 , 'sections_min' : 60 , 'map_ms_max' : 15000} ,
}
json.dump(expected , open(os.path.join(OUT , 'expected.json') , 'w') , indent = 2)
print('fixtures:' , sorted(os.listdir(OUT)))
