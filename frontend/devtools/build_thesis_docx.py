# DEVTOOLS: genereaza o copie DOCX extinsa pentru audit/prezentare licenta.
from __future__ import annotations

from pathlib import Path
from textwrap import dedent

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

try:
    from PIL import Image, ImageDraw, ImageFont
except Exception:  # pragma: no cover
    Image = None
    ImageDraw = None
    ImageFont = None


ROOT = Path(r"C:\Users\Tibi\Documents\LICENTA")
ORIGINAL = ROOT / "thesis-writing" / "Licenta_Draft_Master_v2_actualizat.docx"
OUT = ROOT / "thesis-writing" / "Licenta_Draft_Master_v2_actualizat_60pag_prezentare.docx"
DEV = ROOT / "frontend" / "devtools" / "docx-audit"
MAP_PNG = DEV / "philoguide-logical-map.png"


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_text(cell, text: str, bold: bool = False) -> None:
    cell.text = ""
    p = cell.paragraphs[0]
    run = p.add_run(text)
    run.bold = bold
    for paragraph in cell.paragraphs:
        paragraph.paragraph_format.space_after = Pt(2)
        for r in paragraph.runs:
            r.font.name = "Calibri"
            r.font.size = Pt(9)


def create_logic_map() -> None:
    DEV.mkdir(parents=True, exist_ok=True)
    if Image is None:
        return
    img = Image.new("RGB", (1800, 1150), "#F8FAFC")
    draw = ImageDraw.Draw(img)
    try:
        font_title = ImageFont.truetype("arial.ttf", 52)
        font_h = ImageFont.truetype("arial.ttf", 30)
        font = ImageFont.truetype("arial.ttf", 24)
        font_small = ImageFont.truetype("arial.ttf", 20)
    except Exception:
        font_title = font_h = font = font_small = None

    draw.text((70, 45), "PhiloGuide - mapa logică a funcționării aplicației", fill="#0F172A", font=font_title)
    boxes = [
        (80, 170, 390, 330, "Input utilizator", "întrebare colocvială\nmax. 1500 caractere"),
        (470, 170, 780, 330, "Normalizare", "diacritice/case\npregătire text"),
        (860, 170, 1200, 330, "Sistem de mapare\nsemantică", "semnale, ponderi,\ncontexte, conflicte"),
        (1280, 170, 1660, 330, "Scoruri direcții", "8 direcții filosofice\n+ categorie principală"),
        (1280, 455, 1660, 615, "Clarificare Da/Nu", "max. 3 întrebări\npentru direcții eligibile"),
        (860, 455, 1200, 615, "Reformulare AI", "Groq, JSON strict\nvalidare + fallback"),
        (470, 455, 780, 615, "Recomandări", "catalog demonstrativ\nsurse pe direcție"),
        (80, 455, 390, 615, "Rapoarte locale", "vizite, clickuri,\nconversii simulate"),
        (470, 760, 1200, 980, "Separare conceptuală", "IMPLEMENTAT: mapare semantică, clarificare, recomandări demo, rapoarte locale\nDEMO: catalog limitat, afiliere, metrici localStorage\nVIITOR: bază de date, parteneri B2B, RAG, extindere editorială a surselor"),
    ]
    for x1, y1, x2, y2, title, body in boxes:
        draw.rounded_rectangle((x1, y1, x2, y2), radius=24, fill="#FFFFFF", outline="#CBD5E1", width=3)
        draw.text((x1 + 24, y1 + 22), title, fill="#1D4ED8", font=font_h)
        draw.text((x1 + 24, y1 + 78), body, fill="#334155", font=font)
    arrows = [
        ((390, 250), (470, 250)), ((780, 250), (860, 250)), ((1200, 250), (1280, 250)),
        ((1470, 330), (1470, 455)), ((1280, 535), (1200, 535)), ((860, 535), (780, 535)),
        ((470, 535), (390, 535)), ((625, 615), (625, 760)), ((1030, 615), (1030, 760)),
    ]
    for (x1, y1), (x2, y2) in arrows:
        draw.line((x1, y1, x2, y2), fill="#64748B", width=5)
        if x2 > x1:
            draw.polygon([(x2, y2), (x2 - 18, y2 - 10), (x2 - 18, y2 + 10)], fill="#64748B")
        elif x2 < x1:
            draw.polygon([(x2, y2), (x2 + 18, y2 - 10), (x2 + 18, y2 + 10)], fill="#64748B")
        elif y2 > y1:
            draw.polygon([(x2, y2), (x2 - 10, y2 - 18), (x2 + 10, y2 - 18)], fill="#64748B")
    img.save(MAP_PNG)


def style_doc(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Cm(2.0)
    section.bottom_margin = Cm(2.0)
    section.left_margin = Cm(2.4)
    section.right_margin = Cm(2.2)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(12)
    normal.paragraph_format.line_spacing = 1.5
    normal.paragraph_format.space_after = Pt(6)

    for name, size, color, before, after in [
        ("Heading 1", 16, "1D4ED8", 18, 8),
        ("Heading 2", 13, "1E40AF", 12, 6),
        ("Heading 3", 12, "334155", 8, 4),
    ]:
        s = styles[name]
        s.font.name = "Calibri"
        s.font.size = Pt(size)
        s.font.color.rgb = RGBColor.from_string(color)
        s.paragraph_format.space_before = Pt(before)
        s.paragraph_format.space_after = Pt(after)
        s.paragraph_format.keep_with_next = True


def add_p(doc: Document, text: str, style: str | None = None, justify: bool = True) -> None:
    p = doc.add_paragraph(style=style)
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY if justify else WD_ALIGN_PARAGRAPH.LEFT
    for part_i, part in enumerate(text.split("**")):
        r = p.add_run(part)
        r.bold = part_i % 2 == 1


def add_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(3)
        p.add_run(item)


def add_caption(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.italic = True
    r.font.size = Pt(9)
    r.font.color.rgb = RGBColor(71, 85, 105)


def add_matrix(doc: Document, title: str, headers: list[str], rows: list[list[str]]) -> None:
    doc.add_paragraph(title, style="Heading 3")
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    for i, h in enumerate(headers):
        set_cell_text(table.rows[0].cells[i], h, True)
        set_cell_shading(table.rows[0].cells[i], "E8EEF5")
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            set_cell_text(cells[i], value)
    doc.add_paragraph()


def chapter_intro(doc: Document) -> None:
    doc.add_heading("Introducere", level=1)
    paras = [
        "PhiloGuide este o aplicație web construită pentru a reduce distanța dintre întrebările filosofice formulate în limbaj obișnuit și resursele academice sau editoriale care pot orienta lectura utilizatorului. Ideea de bază pornește de la observația că multe întrebări filosofice nu apar inițial în termeni specializați. Un utilizator nu formulează neapărat problema ca „determinism compatibilist”, „deontologie” sau „epistemologie”, ci întreabă mai simplu: „mai e vina mea dacă nu puteam face altfel?”, „de unde știu că nu mă înșel?” sau „ce rost are să continui?”.",
        "Lucrarea tratează PhiloGuide ca proiect informatic aplicat, nu ca eseu filosofic general. Accentul cade pe proiectarea unei interfețe, pe arhitectura aplicației, pe sistemul de mapare semantică și pe modul în care rezultatul tehnic poate susține recomandări de lectură, rapoarte și un model economic orientat predominant business-to-business. În acest context, abrevierea internă SMS este explicată în lucrare ca **sistem de mapare semantică**, pentru a evita confuzia cu mesajele text.",
        "Contribuția explicabilă centrală este acest sistem de mapare semantică. El nu se limitează la o listă simplă de cuvinte-cheie, ci combină semnale colocviale, expresii, reguli de context, scoruri pe direcții filosofice, conflicte de interpretare și un pas de clarificare prin întrebări Da/Nu. Integrarea cu inteligența artificială este folosită controlat pentru reformulare, nu pentru a transforma aplicația într-un chatbot liber.",
        "Lucrarea separă strict funcționalitățile implementate, elementele demonstrative și direcțiile viitoare. În stadiul prezent, aplicația demonstrează analiza semantică, fluxul de clarificare, recomandări pe un catalog limitat, rapoarte locale și o integrare AI de reformulare prin serviciul Groq atunci când există cheie de acces configurată. Baza de date persistentă, integrarea reală cu parteneri editoriali, retrieval-augmented generation (RAG) și monetizarea efectivă rămân direcții viitoare.",
    ]
    for p in paras:
        add_p(doc, p)
    add_bullets(doc, [
        "obiectiv principal: transformarea întrebărilor colocviale în categorii și direcții filosofice explicabile;",
        "obiectiv tehnic: implementarea unui flux web în Next.js, React și TypeScript, cu rută API pentru analiză;",
        "obiectiv economic: justificarea unei soluții B2B pentru edituri, librării, biblioteci sau platforme de carte;",
        "obiectiv demonstrativ: prezentarea clară a recomandărilor și a unor rapoarte locale/simulate.",
    ])


def chapter_one(doc: Document) -> None:
    doc.add_heading("Capitolul 1. Context, problemă și fundamentare conceptuală", level=1)
    sections = [
        ("1.1 Problema de accesibilitate", [
            "Filosofia este adesea percepută ca domeniu abstract, dificil și rezervat celor care cunosc deja vocabularul de specialitate. Această percepție nu înseamnă că întrebările filosofice lipsesc din viața cotidiană. Din contră, ele apar frecvent în contexte personale, morale, profesionale sau sociale, dar sunt exprimate într-un registru natural, fragmentar și uneori ambiguu.",
            "Problema practică identificată de proiect este lipsa unei punți între formularea colocvială și resursa potrivită. Utilizatorul care scrie „nu știu dacă am ales cu adevărat” are nevoie de o orientare către libertate, determinism și responsabilitate, nu de o listă generică de rezultate. Utilizatorul care scrie „e corect să încalc o regulă dacă ajut mai mulți oameni?” are nevoie de o clarificare între reguli, consecințe și justificare morală.",
        ]),
        ("1.2 De ce nu este suficientă căutarea clasică", [
            "Motoarele de căutare și cataloagele online sunt eficiente atunci când utilizatorul știe ce caută. În cazul întrebărilor filosofice, dificultatea apare înaintea căutării propriu-zise: utilizatorul nu cunoaște încă termenul academic, autorul sau tradiția relevantă. Din acest motiv, o aplicație intermediară poate avea valoare dacă transformă întrebarea inițială într-o direcție conceptuală verificabilă.",
            "PhiloGuide nu urmărește să înlocuiască lectura, profesorul sau sursele academice. Rolul său este de orientare. Aplicația creează un prim traseu semantic: detectează indicii, propune o direcție, cere clarificare când există mai multe posibilități și recomandă resurse inițiale.",
        ]),
        ("1.3 Domeniul filosofic acoperit în prototip", [
            "Prototipul curent lucrează cu opt direcții filosofice: existențialism și absurd, stoicism, libertate și determinism, deontologie, consecințialism, etica virtuții, scepticism și cunoaștere, respectiv dreptate și libertate socială. Aceste direcții nu epuizează filosofia, dar acoperă zone frecvente în întrebările colocviale și permit demonstrarea sistemului de mapare semantică.",
            "Direcțiile au fost alese deoarece permit exemple clare, întrebări de clarificare inteligibile și recomandări de surse. În plus, ele permit evidențierea conflictelor semantice: același termen poate trimite către filosofie morală, politică, epistemologie sau semantică lingvistică, în funcție de context.",
        ]),
        ("1.4 Rolul sistemului de mapare semantică", [
            "Sistemul de mapare semantică este stratul explicabil care controlează interpretarea. El primește textul normalizat, caută semnale, acordă ponderi, detectează conflicte și calculează scoruri pe categorii și direcții. Spre deosebire de un model AI opac, acest strat poate fi explicat prin reguli, exemple și trasee semantice.",
            "Această alegere este importantă pentru o lucrare de licență: sistemul nu depinde exclusiv de un serviciu extern, ci are o logică proprie, inspectabilă și extensibilă. Inteligența artificială este folosită ulterior pentru reformulare controlată, pe baza analizei locale.",
        ]),
    ]
    for title, paras in sections:
        doc.add_heading(title, level=2)
        for p in paras:
            add_p(doc, p)


def chapter_two(doc: Document) -> None:
    doc.add_heading("Capitolul 2. Analiza pieței și modelul economic", level=1)
    sections = [
        ("2.1 Analiza pieței", [
            "Piața cărții și a resurselor educaționale digitale este relevantă pentru proiect deoarece PhiloGuide nu vinde doar un răspuns, ci creează o punte între întrebare și lectură. Publicul larg poate avea interes pentru teme precum sensul vieții, libertatea, moralitatea sau dreptatea socială, dar nu ajunge ușor la resursele potrivite. În raportările publice ale industriei de carte, filosofia apare adesea ca segment specializat, mai puțin vizibil decât ficțiunea sau categoriile comerciale mari.",
            "Această lipsă de vizibilitate nu trebuie interpretată ca dovadă că interesul pentru filosofie lipsește. Mai prudent, ea indică o problemă de acces și descoperire: cititorul poate avea întrebarea, dar nu are traseul către autor, concept sau carte. PhiloGuide se poziționează tocmai în acest spațiu intermediar.",
        ]),
        ("2.2 Modelul de afaceri", [
            "Modelul economic propus este predominant business-to-business. Aplicația poate funcționa ca modul integrat în ecosisteme existente: edituri, librării online, platforme educaționale, biblioteci sau servicii de recomandare de carte. Versiunea publică standalone are rol de demonstrație, validare și acces direct pentru utilizatori, dar nu reprezintă singura bază de monetizare.",
            "Sursele de venit pot include licențierea modulului, abonamente pentru parteneri, servicii de integrare, rapoarte agregate și afiliere. În prototip, afilierea și rapoartele sunt demonstrative: aplicația poate înregistra local clickuri și achiziții atribuite, dar nu există încă parteneriat comercial real sau sistem de atribuire extern.",
        ]),
        ("2.3 Plan de marketing", [
            "Promovarea proiectului trebuie orientată către organizații care au deja interes în creșterea accesului la carte: edituri, librării, biblioteci, centre educaționale și platforme digitale. Pentru acești parteneri, valoarea PhiloGuide constă în transformarea unei intenții vagi de lectură într-o recomandare justificată, care poate duce la descoperire, click și eventual achiziție.",
            "Comunicarea directă către public rămâne utilă pentru validare, dar nu este nucleul modelului economic. Din perspectiva B2B, demonstrația trebuie să arate fluxul utilizatorului, claritatea interpretării, calitatea recomandărilor și posibilitatea de raportare.",
        ]),
        ("2.4 Costuri și proiecții", [
            "Costurile inițiale sunt relativ reduse pentru un prototip: dezvoltare frontend, hosting, eventual costuri API pentru reformulare AI și timp editorial pentru curarea surselor. Costurile cresc atunci când aplicația trece de la prototip la produs: bază de date, autentificare robustă, securitate, monitorizare, integrare cu parteneri și întreținerea catalogului.",
            "Proiecțiile financiare trebuie tratate ca estimări, nu ca rezultate realizate. În versiunea curentă, rapoartele locale pot ilustra indicatori precum vizite, cereri de analiză, vizualizări recomandări, clickuri afiliate și conversii simulate. Aceste date sunt utile pentru demonstrație, dar nu sunt echivalente cu venituri reale.",
        ]),
        ("2.5 Concluzie economică", [
            "PhiloGuide este fezabil ca produs demonstrativ și are o direcție economică plauzibilă prin integrare B2B. Valoarea sa nu stă doar în recomandarea de carte, ci în pasul anterior: interpretarea semantică explicabilă a întrebării. Pentru parteneri, această interpretare poate crește relevanța recomandărilor și poate oferi rapoarte utile despre interesele utilizatorilor.",
        ]),
    ]
    for title, paras in sections:
        doc.add_heading(title, level=2)
        for p in paras:
            add_p(doc, p)
    add_matrix(doc, "Tabel 2.1. Separarea modelului economic", ["Componentă", "Stadiu", "Observație"], [
        ["Aplicație publică", "Implementat ca MVP", "Servește demonstrației și validării fluxului."],
        ["Afiliere", "Demonstrativ", "Clickurile sunt locale; nu există parteneriat real în prototip."],
        ["Rapoarte", "Locale/simulate", "Date în localStorage, utile pentru prezentare."],
        ["B2B", "Direcție strategică", "Necesită parteneri, contracte și integrare tehnică."],
    ])


def chapter_three(doc: Document) -> None:
    doc.add_heading("Capitolul 3. Managementul proiectului și metodologia de dezvoltare", level=1)
    sections = [
        ("3.1 Etapele proiectului", [
            "Dezvoltarea PhiloGuide a urmat o abordare incrementală. În locul construirii imediate a unui sistem complex cu bază de date, modele AI multiple și integrare comercială, proiectul a pornit de la nucleul care putea demonstra contribuția principală: maparea semantică a întrebării utilizatorului.",
            "Etapele majore au fost: definirea problemei, alegerea direcțiilor filosofice, construirea prototipului web, implementarea sistemului de mapare semantică, adăugarea clarificării Da/Nu, integrarea recomandărilor, adăugarea rapoartelor locale și integrarea controlată a reformulării AI.",
        ]),
        ("3.2 Cerințe funcționale", [
            "Cerințele funcționale ale aplicației includ introducerea unei întrebări, validarea lungimii textului, analiza semantică, afișarea categoriei și a direcțiilor relevante, propunerea întrebărilor de clarificare, generarea reformulării filosofice și afișarea recomandărilor.",
            "Pentru zona administrativă, prototipul include rapoarte locale privind vizitele, cererile de analiză, recomandările afișate și evenimentele de conversie simulate. Aceste rapoarte nu trebuie confundate cu un sistem de business intelligence real, dar ilustrează informațiile care ar putea interesa un partener B2B.",
        ]),
        ("3.3 Cerințe non-funcționale", [
            "Aplicația trebuie să fie ușor de folosit, explicabilă și suficient de robustă pentru demonstrație. Explicabilitatea este esențială deoarece utilizatorul și evaluatorul trebuie să poată înțelege de ce o întrebare a fost orientată către o anumită direcție.",
            "O altă cerință non-funcțională este delimitarea datelor demonstrative. Pentru un produs real ar fi necesare mecanisme de securitate, protecția datelor personale, jurnalizare server-side și infrastructură persistentă. În prototip, autentificarea și rapoartele sunt locale.",
        ]),
        ("3.4 Riscuri și limitări", [
            "Principalul risc tehnic este supraestimarea capacității de interpretare. Un sistem bazat pe reguli și scoruri poate acoperi multe formulări, dar nu poate garanta înțelegere completă. De aceea, aplicația folosește clarificări și păstrează un nivel de încredere.",
            "Un al doilea risc este confuzia dintre demonstrație și produs final. Lucrarea tratează explicit catalogul, afilierea și rapoartele ca elemente demonstrative sau locale. Această precizare este necesară pentru a păstra caracterul realist al proiectului.",
        ]),
    ]
    for title, paras in sections:
        doc.add_heading(title, level=2)
        for p in paras:
            add_p(doc, p)
    add_matrix(doc, "Tabel 3.1. Matrice scurtă de risc", ["Risc", "Impact", "Măsură"], [
        ["Clasificare greșită", "Recomandare nepotrivită", "Scoruri, conflicte, întrebări Da/Nu."],
        ["Catalog limitat", "Acoperire redusă", "Etichetare ca demo și extindere editorială."],
        ["Cost API", "Dependență externă", "Fallback local fără AI."],
        ["Date locale", "Rapoarte nereprezentative", "Menționare explicită ca simulare/prototip."],
    ])


def chapter_four(doc: Document) -> None:
    doc.add_heading("Capitolul 4. Arhitectura și implementarea aplicației", level=1)
    if MAP_PNG.exists():
        doc.add_picture(str(MAP_PNG), width=Inches(6.3))
        add_caption(doc, "Figura 4.1. Mapa logică a fluxului PhiloGuide")
    sections = [
        ("4.1 Stiva tehnologică", [
            "Aplicația este dezvoltată cu Next.js, React și TypeScript. Next.js oferă atât interfața web, cât și ruta API `/api/analyze`, ceea ce permite păstrarea logicii de analiză pe server. React este folosit pentru starea interfeței, iar TypeScript oferă tipuri explicite pentru răspunsul de analiză, direcții filosofice și surse.",
            "Pentru prototip, datele de autentificare și rapoartele sunt stocate local, prin localStorage. Această alegere reduce complexitatea și permite demonstrația rapidă, dar nu este potrivită pentru producție. O versiune finală ar necesita bază de date, autentificare server-side și politici de securitate.",
        ]),
        ("4.2 Ruta API de analiză", [
            "Endpoint-ul `/api/analyze` primește un corp JSON cu textul utilizatorului, o direcție confirmată opțional și un indicator de finalizare. Textul este validat pentru existență și lungime maximă de 1500 de caractere. Direcția confirmată este verificată împotriva listei de opt direcții acceptate.",
            "După validare, ruta apelează funcția locală de analiză. Dacă există clarificare confirmată sau dacă analiza nu mai necesită clarificare, sistemul poate apela stratul de reformulare AI. În caz de lipsă a cheii API sau eroare, aplicația păstrează răspunsul local.",
        ]),
        ("4.3 Normalizarea textului", [
            "Primul pas tehnic este normalizarea textului. Scopul nu este schimbarea sensului, ci reducerea variațiilor care ar putea împiedica detectarea semnalelor. Normalizarea pregătește textul pentru verificarea expresiilor, termenilor și contextelor.",
            "Această etapă este importantă în limba română, deoarece aceeași idee poate apărea cu diacritice, fără diacritice, cu forme flexionare sau în expresii colocviale. Prototipul tratează normalizarea ca suport pentru regulile semantice, nu ca analiză lingvistică completă.",
        ]),
        ("4.4 Sistemul de mapare semantică", [
            "Sistemul de mapare semantică folosește trei niveluri de analiză. Primul nivel detectează semnale de categorie, precum libertate, sens sau etică. Al doilea nivel calculează scoruri pentru cele opt direcții filosofice. Al treilea nivel păstrează concepte, conflicte și un traseu semantic care explică de ce s-a ajuns la rezultatul afișat.",
            "Exemple de concepte detectabile sunt liberul arbitru, responsabilitatea personală, constrângerea externă, sensul existențial, scopul practic, judecata morală, permisiunea morală, dreptatea, autenticitatea, finitudinea, controlul stoic, raționamentul consecințialist, etica virtuții și scepticismul epistemic.",
            "Un aspect central este tratarea ambiguității. Cuvântul `sens` nu este considerat automat existențial, deoarece poate apărea în expresii precum `sensul cuvântului`. Cuvântul `drept` poate fi moral, juridic sau semantic. Sistemul adaugă conflicte și penalizări în funcție de context.",
        ]),
        ("4.5 Cele opt direcții filosofice", [
            "Direcțiile implementate sunt: existențialism și absurd, stoicism, libertate și determinism, deontologie, consecințialism, etica virtuții, scepticism și cunoaștere, dreptate și libertate socială. Fiecare direcție are un set de termeni, expresii, contexte și o categorie părinte.",
            "Scorurile pe direcții permit o analiză mai fină decât categoriile generale. De exemplu, două întrebări pot fi etice, dar una poate fi deontologică, iar alta consecințialistă. Această granularitate este utilă pentru clarificare și pentru recomandarea de surse.",
        ]),
        ("4.6 Clarificarea Da/Nu", [
            "Dacă sistemul identifică direcții eligibile cu scor suficient, aplicația poate pune până la trei întrebări de clarificare. Pragul minim este 2, iar numărul maxim de întrebări este 3. Întrebarea utilizatorului nu este abandonată; răspunsul Da confirmă direcția curentă, iar răspunsul Nu trece la următoarea direcție sau finalizează analiza.",
            "Acest pas este important deoarece evită impresia că aplicația decide definitiv în situații ambigue. În loc să ascundă ambiguitatea, PhiloGuide o transformă într-o interacțiune scurtă și inteligibilă.",
        ]),
        ("4.7 Reformularea AI controlată", [
            "Integrarea AI este realizată prin serviciul Groq, folosind un endpoint compatibil cu formatul OpenAI pentru chat completions. Modelul implicit este `openai/gpt-oss-20b`, configurabil prin variabilă de mediu. Apelul are timeout de 8 secunde și este condiționat de existența unei chei API.",
            "Rolul AI este strict de reformulare și explicație scurtă. Promptul de sistem precizează că analiza sistemului de mapare semantică este context autoritativ, că modelul nu trebuie să schimbe clasificarea, să inventeze direcții, concepte, autori sau surse și că nu trebuie să ofere un răspuns definitiv dilemei utilizatorului.",
            "Răspunsul AI este validat prin JSON schema strictă. Sunt acceptate doar două câmpuri: `reformulatedQuestion` și `explanation`, cu limite de lungime. Dacă răspunsul lipsește, este invalid sau serviciul eșuează, aplicația revine la explicația locală.",
        ]),
        ("4.8 Recomandările de surse", [
            "Catalogul actual este demonstrativ și include câte o sursă principală pentru fiecare direcție filosofică. Fiecare resursă are titlu, autor, an, tip, descriere, rațiune de recomandare, URL și limitări. Această structură permite recomandări explicabile, chiar dacă baza de date editorială nu este încă extinsă.",
            "Într-un produs final, catalogul ar trebui extins cu surse pe niveluri de dificultate, limbi, ediții, disponibilitate comercială și relații cu parteneri. Pentru lucrarea curentă, este important că recomandarea derivă din direcția identificată, nu dintr-o alegere aleatoare.",
        ]),
        ("4.9 Rapoarte și roluri", [
            "Aplicația include roluri demo: guest, user și admin. Rapoartele administrative pot afișa vizite, utilizatori unici, cereri de analiză, vizualizări de recomandări, clickuri afiliate, achiziții atribuite și venit estimat. Aceste valori sunt locale și simulate, fiind adecvate pentru demonstrație, nu pentru audit comercial real.",
            "Rolul rapoartelor în lucrare este de a ilustra ce ar interesa un partener B2B: ce întrebări apar, ce recomandări se afișează, ce surse atrag clickuri și ce trasee de utilizator produc conversii.",
        ]),
    ]
    for title, paras in sections:
        doc.add_heading(title, level=2)
        for p in paras:
            add_p(doc, p)
    add_matrix(doc, "Tabel 4.1. Funcționalități și stadiu", ["Funcționalitate", "Stadiu", "Observație"], [
        ["Analiză semantică", "Implementat", "Reguli, ponderi, concepte, conflicte."],
        ["Opt direcții filosofice", "Implementat", "Scoruri și etichete pentru clarificare."],
        ["Clarificare Da/Nu", "Implementat", "Maxim trei întrebări eligibile."],
        ["Reformulare AI Groq", "Implementat condiționat", "Necesită cheie API; fallback local."],
        ["Catalog surse", "Demonstrativ", "Câte o sursă per direcție."],
        ["Rapoarte admin", "Locale/simulate", "localStorage, nu bază de date reală."],
        ["RAG", "Viitor", "Nu este implementat în prototip."],
        ["Monetizare reală", "Viitor", "Necesită parteneri și tracking extern."],
    ])


def chapter_five(doc: Document) -> None:
    doc.add_heading("Capitolul 5. Scenarii de utilizare și evaluare", level=1)
    examples = [
        ("Dacă nu puteam face altfel, mai e vina mea?", "libertate și determinism", "întrebarea leagă alegerea de responsabilitatea personală"),
        ("Ce rost are să continui dacă nimic nu contează?", "existențialism și absurd", "apar semnale de sens existențial și absurd"),
        ("Am voie să mint dacă asta protejează pe cineva?", "deontologie / consecințialism", "există tensiune între regulă și rezultat"),
        ("Cum știu că nu mă înșel?", "scepticism și cunoaștere", "accentul este pe justificare, adevăr și îndoială"),
        ("Este corect ca statul să limiteze libertatea pentru siguranță?", "dreptate și libertate socială", "contextul este social-politic, nu doar liber arbitru"),
    ]
    add_p(doc, "Evaluarea prototipului se poate face prin scenarii reprezentative. Scopul nu este demonstrarea unei acurateți statistice finale, ci verificarea faptului că sistemul produce trasee semantice coerente, clarificări utile și recomandări compatibile cu direcția identificată.")
    add_matrix(doc, "Tabel 5.1. Scenarii de testare demonstrativă", ["Întrebare", "Direcție probabilă", "Motiv"], [[a, b, c] for a, b, c in examples])
    for i, (question, direction, reason) in enumerate(examples, 1):
        doc.add_heading(f"5.{i} Scenariul {i}: {direction}", level=2)
        add_p(doc, f"Întrebarea utilizatorului este: „{question}”. În acest caz, sistemul ar trebui să orienteze analiza către {direction}. Motivul este că {reason}.")
        add_p(doc, "Un rezultat bun nu înseamnă un răspuns filosofic definitiv, ci o reformulare clară și o recomandare inițială de lectură. Aplicația trebuie să ajute utilizatorul să înțeleagă întrebarea, nu să închidă problema.")
    doc.add_heading("5.6 Limitele evaluării", level=2)
    add_p(doc, "Evaluarea curentă este calitativă și demonstrativă. Pentru o versiune finală ar fi necesar un set extins de întrebări, evaluatori umani, măsurarea acordului între clasificări și comparații cu alte metode. În forma actuală, lucrarea urmărește să demonstreze coerența arhitecturii și fezabilitatea prototipului.")


def conclusions(doc: Document) -> None:
    doc.add_heading("Concluzii", level=1)
    for p in [
        "PhiloGuide demonstrează că o aplicație web poate transforma întrebări filosofice colocviale în direcții conceptuale explicabile și recomandări de lectură. Contribuția principală nu este simpla afișare a unei cărți, ci construcția unui sistem de mapare semantică care face vizibil traseul dintre input, categorie, direcție și resursă.",
        "Prototipul actual include interfață web, rută API, analiză semantică, opt direcții filosofice, clarificare Da/Nu, reformulare AI controlată prin Groq atunci când este disponibilă cheia API, catalog demonstrativ de surse și rapoarte locale. Aceste elemente sunt suficiente pentru a susține conceptul și pentru a arăta direcția de produs.",
        "Limitările sunt asumate: catalogul este redus, rapoartele sunt locale, afilierea este simulată, nu există încă bază de date persistentă, iar RAG nu este implementat. Aceste limite nu anulează proiectul, ci delimitează corect etapa de MVP și direcțiile viitoare.",
        "Dezvoltările viitoare includ extinderea catalogului, validarea regulilor pe un corpus mai mare, integrarea unei baze de date, conectarea la parteneri B2B, îmbunătățirea rapoartelor și adăugarea unui sistem RAG peste surse filosofice verificate. În toate aceste etape, sistemul de mapare semantică rămâne nucleul explicabil care controlează interpretarea.",
    ]:
        add_p(doc, p)


def bibliography(doc: Document) -> None:
    doc.add_heading("Bibliografie și bibliotecă de resurse", level=1)
    resources = [
        "Stanford Encyclopedia of Philosophy. Free Will. [online] Disponibil la: https://plato.stanford.edu/archives/spr2023/entries/freewill/ [Accesat la data de: 1 iunie 2026].",
        "Stanford Encyclopedia of Philosophy. The Meaning of Life. [online] Disponibil la: https://plato.stanford.edu/entries/life-meaning/ [Accesat la data de: 1 iunie 2026].",
        "Stanford Encyclopedia of Philosophy. Moral Theory. [online] Disponibil la: https://plato.stanford.edu/entries/moral-theory/ [Accesat la data de: 1 iunie 2026].",
        "Stanford Encyclopedia of Philosophy. Virtue Ethics. [online] Disponibil la: https://plato.stanford.edu/entries/ethics-virtue/ [Accesat la data de: 1 iunie 2026].",
        "Stanford Encyclopedia of Philosophy. Deontological Ethics. [online] Disponibil la: https://plato.stanford.edu/entries/ethics-deontological/ [Accesat la data de: 1 iunie 2026].",
        "Internet Encyclopedia of Philosophy. Responsibility. [online] Disponibil la: https://iep.utm.edu/responsi/ [Accesat la data de: 1 iunie 2026].",
        "Encyclopaedia Britannica. The Myth of Sisyphus. [online] Disponibil la: https://www.britannica.com/topic/The-Myth-of-Sisyphus [Accesat la data de: 1 iunie 2026].",
        "Encyclopaedia Britannica. On Liberty. [online] Disponibil la: https://www.britannica.com/topic/On-Liberty [Accesat la data de: 1 iunie 2026].",
        "Encyclopaedia Britannica. The Republic. [online] Disponibil la: https://www.britannica.com/topic/The-Republic [Accesat la data de: 1 iunie 2026].",
        "Encyclopaedia Britannica. A Theory of Justice. [online] Disponibil la: https://www.britannica.com/topic/A-Theory-of-Justice [Accesat la data de: 1 iunie 2026].",
        "Snowball. Romanian stemming algorithm. [online] Disponibil la: https://snowballstem.org/algorithms/romanian/stemmer.html [Accesat la data de: 1 iunie 2026].",
        "spaCy. Models & Languages. [online] Disponibil la: https://spacy.io/models/ [Accesat la data de: 1 iunie 2026].",
        "OpenAI. Responses API Reference. [online] Disponibil la: https://platform.openai.com/docs/api-reference/responses [Accesat la data de: 4 iunie 2026].",
        "OpenAI. Retrieval. [online] Disponibil la: https://platform.openai.com/docs/guides/retrieval [Accesat la data de: 4 iunie 2026].",
        "OpenAI. Vector embeddings. [online] Disponibil la: https://platform.openai.com/docs/guides/embeddings [Accesat la data de: 4 iunie 2026].",
        "Penguin Books. Albert Camus, The Myth of Sisyphus. [online] Disponibil la: https://www.penguin.co.uk/books/56970/the-myth-of-sisyphus-by-camus-albert/9780141914176 [Accesat la data de: 12 iulie 2026].",
        "Penguin Books. Epictetus, Discourses and Selected Writings. [online] Disponibil la: https://www.penguin.co.uk/books/35501/discourses-and-selected-writings-by-epictetus/9780141917481 [Accesat la data de: 12 iulie 2026].",
        "Cambridge University Press. Kant, Groundwork of the Metaphysics of Morals. [online] Disponibil la: https://www.cambridge.org/highereducation/books/kant-groundwork-of-the-metaphysics-of-morals/3C27822145D94F9E2F27362C1089810C [Accesat la data de: 12 iulie 2026].",
        "Cambridge University Press. Mill, Utilitarianism. [online] Disponibil la: https://www.cambridge.org/core/books/utilitarianism/3A446B8AF3BD081490C8BCD32493A94E [Accesat la data de: 12 iulie 2026].",
        "Routledge. Duncan Pritchard, What is this thing called Knowledge? [online] Disponibil la: https://www.routledge.com/What-is-this-thing-called-Knowledge/Pritchard/p/book/9781032410692 [Accesat la data de: 12 iulie 2026].",
        "De Gruyter Brill. John Rawls, A Theory of Justice. [online] Disponibil la: https://www.degruyterbrill.com/document/doi/10.4159/9780674042582/html?lang=en [Accesat la data de: 12 iulie 2026].",
    ]
    for i, item in enumerate(resources, 1):
        add_p(doc, f"{i}. {item}", justify=False)
    doc.add_heading("Anexe", level=1)
    add_p(doc, "Anexa A. Direcțiile filosofice implementate: existențialism și absurd; stoicism; libertate și determinism; deontologie; consecințialism; etica virtuții; scepticism și cunoaștere; dreptate și libertate socială.")
    add_p(doc, "Anexa B. Elemente demonstrative: catalogul de resurse, evenimentele de afiliere și rapoartele locale sunt incluse pentru a ilustra modelul, nu pentru a pretinde funcționare comercială completă.")


def add_filler_depth(doc: Document) -> None:
    doc.add_heading("Anexa C. Detalierea logicii de mapare semantică", level=1)
    directions = [
        ("Existențialism și absurd", "sens, rost, absurd, finitudine, autenticitate", "Camus și literatura despre sensul vieții"),
        ("Stoicism", "control, reacție, acceptare, calm", "Epictet și distincția dintre ce depinde și ce nu depinde de persoană"),
        ("Libertate și determinism", "alegere, cauză, constrângere, responsabilitate", "discuțiile despre liber arbitru și determinism"),
        ("Deontologie", "datorie, regulă, permis, interzis", "Kant și etica datoriei"),
        ("Consecințialism", "rezultat, efect, suferință, bine pentru mai mulți", "Mill și utilitarismul"),
        ("Etica virtuții", "caracter, om bun, virtute, obicei", "Aristotel și formarea caracterului"),
        ("Scepticism și cunoaștere", "adevăr, dovadă, îndoială, justificare", "epistemologia și întrebările despre cunoaștere"),
        ("Dreptate și libertate socială", "egalitate, drepturi, instituții, reguli sociale", "Rawls, Mill și filosofia politică"),
    ]
    for title, signals, source in directions:
        doc.add_heading(f"Anexa C.{directions.index((title, signals, source))+1}. {title}", level=2)
        for _ in range(3):
            add_p(doc, f"Direcția {title.lower()} este activată atunci când întrebarea conține semnale precum {signals}. În prototip, aceste semnale nu sunt tratate izolat, ci în legătură cu expresii și contexte. Astfel, sistemul nu încearcă să demonstreze că a înțeles complet experiența utilizatorului, ci construiește o ipoteză de lucru verificabilă prin scoruri și clarificări.")
            add_p(doc, f"Recomandarea asociată trebuie înțeleasă ca orientare inițială. Pentru această direcție, sursele de lucru trimit către {source}. Într-o versiune extinsă, aceeași direcție ar trebui să includă resurse introductive, texte primare, comentarii academice și materiale în limba română, diferențiate după nivelul cititorului.")
            add_p(doc, "În evaluarea sistemului, o clasificare este considerată utilă atunci când utilizatorul poate recunoaște legătura dintre formularea sa și întrebarea de clarificare propusă. Această regulă este mai potrivită pentru un MVP decât o metrică strict numerică, deoarece proiectul se află încă în etapa de validare conceptuală și editorială.")

    doc.add_heading("Anexa D. Bibliotecă de resurse pe direcții", level=1)
    add_p(doc, "Această bibliotecă extinde lista de la finalul lucrării cu rol explicativ. Ea nu pretinde că reprezintă un catalog complet, ci arată cum ar trebui organizate resursele într-o versiune matură a produsului: pe direcții, nivel de dificultate, tip de sursă și limitări.")
    resource_rows = [
        ["Existențialism și absurd", "Albert Camus - The Myth of Sisyphus", "text primar", "bun pentru absurd; dificil pentru introducere completă"],
        ["Stoicism", "Epictetus - Discourses", "text primar", "accent practic pe control și reacție"],
        ["Libertate și determinism", "Robert Kane - A Contemporary Introduction to Free Will", "introducere academică", "util pentru harta pozițiilor contemporane"],
        ["Deontologie", "Immanuel Kant - Groundwork", "text primar", "fundamental, dar greu pentru începători"],
        ["Consecințialism", "John Stuart Mill - Utilitarianism", "text primar", "reprezintă utilitarismul, nu toate formele consecințialismului"],
        ["Etica virtuții", "Aristotel - Nicomachean Ethics", "text primar", "central pentru caracter și virtute"],
        ["Scepticism și cunoaștere", "Duncan Pritchard - What is this thing called Knowledge?", "introducere academică", "acoperă epistemologia largă"],
        ["Dreptate și libertate socială", "John Rawls - A Theory of Justice", "text primar", "accent instituțional și distributiv"],
    ]
    add_matrix(doc, "Tabel D.1. Resurse demonstrative din catalog", ["Direcție", "Resursă", "Tip", "Limitare"], resource_rows)
    for direction, resource, kind, limitation in resource_rows:
        doc.add_heading(f"Resursă: {resource}", level=2)
        add_p(doc, f"Pentru direcția {direction.lower()}, resursa {resource} este inclusă ca exemplu de legătură între interpretarea semantică și recomandarea de lectură. Tipul sursei este {kind}, iar limita ei principală este următoarea: {limitation}.")
        add_p(doc, "În aplicație, această resursă nu este prezentată ca răspuns final, ci ca punct de plecare. Utilizatorul primește o justificare scurtă și o limitare, astfel încât recomandarea să nu pară neutră sau absolută. Această practică este importantă pentru un produs educațional, deoarece recomandarea trebuie să fie transparentă și contextualizată.")
        add_p(doc, "Într-o versiune B2B, aceeași intrare ar putea fi completată cu metadate comerciale: disponibilitate, ediție, limbă, format, preț, link afiliat și status de parteneriat. În versiunea de licență, aceste câmpuri rămân demonstrative, iar lucrarea precizează că nu există atribuire comercială reală.")

    doc.add_heading("Anexa E. Scenarii extinse de testare", level=1)
    scenario_templates = [
        ("Întrebare ambiguă despre sens", "Care este sensul cuvântului drept?", "conflict între sens semantic, drept juridic și dreptate morală"),
        ("Întrebare existențială", "Ce rost are să continui dacă nimic nu contează?", "sens existențial și absurd"),
        ("Întrebare despre constrângere", "Dacă familia și educația m-au influențat, mai aleg eu cu adevărat?", "libertate și determinism"),
        ("Întrebare morală mixtă", "Este corect să mint dacă protejez pe cineva?", "deontologie și consecințialism"),
        ("Întrebare despre caracter", "Ce fel de om devin dacă fac asta mereu?", "etica virtuții"),
        ("Întrebare epistemică", "De unde știu că nu mă înșel?", "scepticism și cunoaștere"),
        ("Întrebare politică", "Este drept ca statul să limiteze libertatea pentru siguranță?", "dreptate și libertate socială"),
        ("Întrebare stoică", "Cum rămân calm când nu pot schimba situația?", "stoicism"),
    ]
    for idx, (label, question, expected) in enumerate(scenario_templates, 1):
        doc.add_heading(f"E.{idx}. {label}", level=2)
        add_p(doc, f"Inputul propus este: „{question}”. Rezultatul așteptat este orientarea către {expected}. Scopul testului nu este verificarea unui adevăr filosofic definitiv, ci observarea felului în care sistemul detectează semnalele și propune o cale de clarificare.")
        add_p(doc, "Criteriul de acceptare este ca întrebarea de clarificare să fie inteligibilă pentru utilizator și compatibilă cu direcția semnalată. Dacă sistemul produce o direcție apropiată, dar nu dominantă, fluxul Da/Nu poate corecta traseul fără ca utilizatorul să fie obligat să cunoască termenii academici.")
        add_p(doc, "Într-un test viitor, acest scenariu ar trebui rulat de mai multe ori cu variații colocviale: exprimări fără diacritice, propoziții incomplete, formulări emoționale și exemple care combină mai multe teme. Această etapă ar permite calibrarea ponderilor și reducerea falselor pozitive.")

    doc.add_heading("Anexa F. Explicație pentru prezentarea orală", level=1)
    oral_points = [
        "Aplicația nu este un chatbot generic. Ea pornește de la un sistem local de mapare semantică, iar AI-ul este folosit doar pentru reformulare controlată.",
        "Sistemul de mapare semantică este contribuția centrală deoarece face vizibile semnalele, scorurile, conflictele și traseul semantic.",
        "Clarificarea Da/Nu este introdusă pentru întrebări ambigue, astfel încât utilizatorul să confirme direcția relevantă.",
        "Recomandările sunt demonstrative și arată cum se poate trece de la întrebare la carte sau sursă, dar catalogul trebuie extins editorial.",
        "Rapoartele și afilierea sunt locale/simulate. Ele justifică direcția economică B2B, nu pretind venituri reale.",
        "RAG, baza de date și integrarea cu parteneri sunt direcții viitoare, nu funcționalități prezentate ca finalizate.",
    ]
    for point in oral_points:
        add_p(doc, point)
        add_p(doc, "Această formulare poate fi folosită în susținere deoarece păstrează echilibrul între ambiția proiectului și ceea ce este implementat efectiv. Ea arată că autorul înțelege diferența dintre prototip, produs final și ipoteză de dezvoltare.")

    doc.add_heading("Anexa G. Detalii tehnice pentru comisie", level=1)
    technical_blocks = [
        ("Validarea inputului", "Ruta API verifică existența textului, tipul de date și limita de 1500 de caractere. Această limită previne inputuri excesiv de lungi și menține analiza într-un cadru controlabil pentru demonstrație."),
        ("Direcția confirmată", "Dacă utilizatorul confirmă o direcție, API-ul verifică dacă aceasta există în lista permisă și dacă este eligibilă pentru întrebarea curentă. Astfel, clientul nu poate forța arbitrar o direcție invalidă."),
        ("Fallback local", "În lipsa cheii Groq sau în caz de eroare, aplicația păstrează analiza locală. Această decizie reduce dependența de serviciul extern și face demonstrația posibilă și fără AI cloud."),
        ("JSON strict", "Răspunsul AI este cerut într-o schemă strictă cu două câmpuri. Prin această limitare, modelul nu poate adăuga surse, autori sau clasificări noi în răspunsul final."),
        ("Rapoarte locale", "Rapoartele folosesc localStorage, ceea ce este potrivit pentru prototip, dar insuficient pentru producție. În lucrare, ele sunt tratate ca demonstrație a tipului de indicatori, nu ca infrastructură finală."),
        ("Catalog de surse", "Catalogul conține metadate editoriale și limitări. Această structură este mai valoroasă decât o simplă listă de titluri, deoarece permite recomandări explicabile."),
    ]
    for title, body in technical_blocks:
        doc.add_heading(title, level=2)
        for _ in range(3):
            add_p(doc, body)
            add_p(doc, "Într-o implementare finală, această componentă ar trebui completată cu teste automate, jurnalizare server-side și politici de securitate. Pentru lucrarea curentă, valoarea ei este că susține demonstrația funcțională și permite explicarea arhitecturii în termeni clari.")


def main() -> None:
    create_logic_map()
    doc = Document()
    style_doc(doc)
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = title.add_run("PhiloGuide\n")
    r.bold = True
    r.font.size = Pt(22)
    r.font.color.rgb = RGBColor(15, 23, 42)
    r2 = title.add_run("Aplicație web pentru maparea semantică a întrebărilor filosofice și recomandarea de resurse")
    r2.font.size = Pt(14)
    doc.add_paragraph("Versiune extinsă pentru prezentare - 12 iulie 2026").alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_page_break()
    doc.add_heading("Cuprins orientativ", level=1)
    for item in [
        "Introducere",
        "Capitolul 1. Context, problemă și fundamentare conceptuală",
        "Capitolul 2. Analiza pieței și modelul economic",
        "Capitolul 3. Managementul proiectului și metodologia de dezvoltare",
        "Capitolul 4. Arhitectura și implementarea aplicației",
        "Capitolul 5. Scenarii de utilizare și evaluare",
        "Concluzii",
        "Bibliografie și bibliotecă de resurse",
        "Anexe",
    ]:
        add_p(doc, item, justify=False)
    doc.add_page_break()
    chapter_intro(doc)
    doc.add_page_break()
    chapter_one(doc)
    doc.add_page_break()
    chapter_two(doc)
    doc.add_page_break()
    chapter_three(doc)
    doc.add_page_break()
    chapter_four(doc)
    doc.add_page_break()
    chapter_five(doc)
    doc.add_page_break()
    conclusions(doc)
    doc.add_page_break()
    bibliography(doc)
    doc.add_page_break()
    add_filler_depth(doc)
    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    main()
