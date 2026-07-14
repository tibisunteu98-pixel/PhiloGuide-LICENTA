# DEVTOOLS - internal DOCX enrichment script for PhiloGuide thesis.
from copy import deepcopy
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH


BASE = Path(
    r"C:\Users\Tibi\Documents\LICENTA\thesis-writing\PhiloGuide Doc - prima pagina verificata flow si pagini.docx"
)
OUT = Path(
    r"C:\Users\Tibi\Documents\LICENTA\thesis-writing\PhiloGuide Doc - prima pagina verificata flow pagini fir metodologic.docx"
)


INSERTIONS = {
    "Introducere": [
        "Lucrarea este structurată astfel încât cititorul să urmărească trecerea de la o problemă generală de accesibilitate la o soluție tehnică demonstrabilă. În loc să trateze aplicația ca pe un simplu formular de recomandări, proiectul pornește de la dificultatea interpretării limbajului natural: utilizatorul formulează întrebări personale, uneori incomplete sau ambigue, iar sistemul trebuie să le transforme într-un traseu filosofic inteligibil.",
        "Din acest motiv, firul metodologic al lucrării urmărește relația dintre problemă, decizie de proiectare și componentă implementată. Fiecare capitol explică o parte a acestei relații: de ce este necesară maparea semantică, de ce recomandările trebuie justificate, de ce clarificarea Da/Nu reduce interpretările greșite și de ce funcționalitățile economice ale prototipului sunt prezentate separat de extensiile viitoare.",
    ],
    "1.1 Problema de accesibilitate": [
        "Această problemă de accesibilitate a fost una dintre primele dificultăți conceptuale ale proiectului. O aplicație orientată către filosofie nu poate presupune că utilizatorul cunoaște deja vocabularul domeniului. În practică, întrebarea apare de multe ori înaintea termenului academic: utilizatorul nu pornește de la „deontologie”, „determinism” sau „scepticism”, ci de la o nelămurire formulată în limbaj comun.",
        "Prin urmare, soluția propusă nu este doar afișarea unei liste de autori sau cărți, ci construirea unui strat intermediar care interpretează formularea inițială. Acest strat permite aplicației să identifice indicii semantice, să observe conflicte de sens și să apropie întrebarea de o direcție filosofică fără a elimina ambiguitatea naturală a limbajului.",
    ],
    "1.2 De ce nu este suficientă căutarea clasică": [
        "În timpul proiectării aplicației a devenit clar că o căutare clasică pe bază de termeni nu este suficientă pentru tipul de utilizator vizat. Dacă utilizatorul nu cunoaște termenul specializat, nu are nici instrumentul prin care să formuleze o căutare eficientă. Această limitare a justificat trecerea de la o logică de tip catalog la o logică de interpretare semantică.",
    ],
    "1.4 Rolul sistemului de mapare semantică": [
        "Dificultatea principală a acestui strat este faptul că același cuvânt poate avea sensuri diferite în funcție de context. Termenul „sens”, de exemplu, poate indica o problemă existențială, o problemă semantică legată de limbaj sau o întrebare practică despre utilitate. Într-un sistem simplu de cuvinte-cheie, aceste diferențe ar fi greu de controlat.",
        "Pentru a trata această dificultate, sistemul de mapare semantică a fost gândit ca un mecanism explicabil. El nu stabilește doar o categorie finală, ci păstrează urme ale deciziei: concepte identificate, conflicte, scoruri și nivel de încredere. Astfel, proiectul poate fi explicat atât tehnic, cât și metodologic, iar rezultatul nu depinde exclusiv de o decizie opacă a unui model extern.",
    ],
    "3.1 Etapele proiectului": [
        "Dezvoltarea aplicației a urmat o logică iterativă. Într-o primă etapă, accentul a fost pus pe definirea problemei și pe construirea unui flux minim funcțional: introducerea întrebării, analiza locală și afișarea unei interpretări. Ulterior, proiectul a fost extins cu direcții filosofice, clarificare, recomandări și rapoarte demonstrative.",
        "Această ordine a fost importantă deoarece aplicația depinde de calitatea interpretării inițiale. Dacă întrebarea este încadrată greșit, recomandarea de surse devine secundară sau chiar nerelevantă. De aceea, dezvoltarea a prioritizat mai întâi sistemul de mapare semantică, iar funcționalitățile economice și administrative au fost tratate ca straturi ulterioare.",
    ],
    "3.4 Riscuri și limitări": [
        "Un risc metodologic important a fost supradimensionarea promisiunilor față de stadiul real al implementării. Pentru a evita această problemă, lucrarea separă funcționalitățile implementate efectiv de datele demonstrative și de direcțiile viitoare. Această delimitare este necesară mai ales în zone precum inteligența artificială, rapoartele economice, baza de date și afilierea comercială.",
        "O altă limitare este caracterul local al unor componente. Autentificarea, rapoartele și anumite interacțiuni de administrare sunt potrivite pentru demonstrarea fluxului, dar nu reprezintă încă o infrastructură de producție. Prin urmare, ele sunt prezentate ca prototip funcțional și ca fundament pentru extinderi ulterioare, nu ca sistem finalizat la scară comercială.",
    ],
    "4.2 Ruta API de analiză": [
        "Ruta de analiză a fost introdusă pentru a separa interfața vizuală de logica de interpretare. Această separare rezolvă o problemă practică de arhitectură: interfața trebuie să rămână simplă pentru utilizator, în timp ce procesarea întrebării presupune validare, normalizare, mapare semantică și pregătirea răspunsului structurat.",
        "Prin această organizare, aplicația poate fi extinsă fără a rescrie întregul flux vizual. De exemplu, integrarea unui model lingvistic mare sau a unei baze de date de surse poate fi adăugată în zona de procesare, în timp ce pagina principală continuă să primească un rezultat într-un format coerent.",
    ],
    "4.3 Normalizarea textului": [
        "Normalizarea textului răspunde unei dificultăți concrete: utilizatorii pot scrie aceeași idee în forme diferite, cu diacritice, fără diacritice, cu greșeli minore sau cu variații colocviale. Dacă aceste variații sunt tratate ca intrări complet diferite, sistemul devine instabil și poate rata indicii semantice importante.",
        "Prin reducerea diferențelor de formă, aplicația poate concentra analiza asupra conținutului întrebării. Normalizarea nu rezolvă singură interpretarea filosofică, dar creează condițiile tehnice pentru ca regulile de mapare semantică să funcționeze mai predictibil.",
    ],
    "4.4 Sistemul de mapare semantică": [
        "În construcția sistemului de mapare semantică, dificultatea nu a fost doar alegerea unor categorii filosofice, ci găsirea unei metode prin care întrebările obișnuite să poată fi apropiate de aceste categorii. Un utilizator poate exprima problema liberului arbitru prin formulări precum „nu am avut de ales” sau „mai este vina mea?”, fără a folosi termenii consacrați ai dezbaterii.",
        "Soluția adoptată combină semnale lexicale, expresii colocviale, reguli de context și conflicte semantice. Această combinație permite aplicației să evite unele erori ale unei simple liste de cuvinte-cheie. De exemplu, prezența unui termen precum „drept” nu indică automat o problemă morală, deoarece poate apărea și într-un context juridic sau lingvistic.",
        "Rezultatul acestei etape este o componentă care poate fi apărată academic deoarece decizia ei este inspectabilă. Sistemul nu afirmă doar o categorie, ci poate arăta de ce o anumită direcție a primit un scor mai mare și ce ambiguități au fost detectate. Această transparență este una dintre contribuțiile centrale ale proiectului.",
    ],
    "4.5 Cele opt direcții filosofice": [
        "Extinderea către opt direcții filosofice a apărut din nevoia de a evita o clasificare prea săracă. Primele categorii generale pot orienta utilizatorul, dar nu acoperă suficient diferențele dintre etica regulilor, etica rezultatelor, problema caracterului, scepticismul sau libertatea socială. În același timp, o listă prea mare de direcții ar face sistemul greu de explicat și testat.",
        "Cele opt direcții au fost alese ca un compromis între acoperire și claritate. Ele permit aplicației să ofere trasee distincte, dar rămân suficient de puține pentru a putea fi explicate în lucrare, testate prin scenarii și asociate cu resurse demonstrative.",
    ],
    "4.6 Clarificarea Da/Nu": [
        "Clarificarea Da/Nu răspunde unei probleme apărute în interpretarea întrebărilor mixte. Unele formulări conțin indicii pentru mai multe direcții, iar alegerea automată a unei singure variante poate simplifica excesiv intenția utilizatorului. În astfel de cazuri, o întrebare scurtă de confirmare este mai potrivită decât o clasificare rigidă.",
        "Această componentă păstrează utilizatorul în fluxul decizional. Aplicația propune o direcție, dar cere confirmare atunci când există incertitudine relevantă. Astfel, sistemul devine mai robust și mai ușor de explicat, deoarece interpretarea finală nu este prezentată ca infailibilă.",
    ],
    "4.7 Reformularea AI controlată": [
        "Integrarea inteligenței artificiale a fost tratată cu prudență deoarece un chatbot generic ar putea îndepărta aplicația de scopul ei principal. În proiect, inteligența artificială nu este gândită ca autoritate liberă, ci ca instrument de reformulare controlată pe baza rezultatului produs de sistemul de mapare semantică.",
        "Această alegere rezolvă două riscuri: lipsa de explicație a unui răspuns generat automat și posibilitatea ca modelul să ignore structura filosofică urmărită de aplicație. Prin trimiterea către model a unei analize locale deja structurate, proiectul păstrează controlul asupra cadrului interpretativ.",
    ],
    "4.8 Recomandările de surse": [
        "Recomandările de surse au fost tratate ca etapă ulterioară interpretării, nu ca punct de plecare. Motivul este simplu: o recomandare devine relevantă doar dacă întrebarea a fost încadrată suficient de bine. În lipsa mapării semantice, aplicația ar risca să recomande resurse potrivite doar la nivel superficial.",
        "În prototip, catalogul de resurse are rol demonstrativ și este organizat pe direcții filosofice. Această formă permite validarea fluxului complet, de la întrebare la interpretare și apoi la resursă, fără a afirma că aplicația dispune deja de o bază editorială completă sau de integrare comercială reală.",
    ],
    "4.9 Rapoarte și roluri": [
        "Funcționalitățile de rapoarte și roluri au fost introduse pentru a lega aplicația de modelul economic propus. Dacă PhiloGuide este privită doar ca instrument individual, valoarea ei rămâne educațională. Dacă însă datele de utilizare sunt agregate și prezentate partenerilor, aplicația poate susține un model business-to-business bazat pe interes, conversie și recomandare.",
        "În stadiul actual, aceste rapoarte sunt locale și demonstrative. Ele arată ce tip de indicatori ar putea fi urmăriți într-o versiune extinsă: vizite, întrebări analizate, recomandări vizualizate, clickuri de afiliere și conversii atribuite. Separarea lor ca date simulate este importantă pentru a păstra rigoarea lucrării.",
    ],
    "5.1 Scenariul 1: libertate și determinism": [
        "Acest scenariu testează una dintre dificultățile centrale ale aplicației: legătura dintre libertate, constrângere și responsabilitate. Formulări precum „nu am avut de ales” sau „mai este vina mea?” nu sunt simple întrebări psihologice, ci pot indica o problemă filosofică despre liber arbitru și imputabilitate morală.",
    ],
    "5.2 Scenariul 2: existențialism și absurd": [
        "Scenariul existențial este relevant deoarece verifică dacă aplicația poate distinge între sensul ca semnificație lingvistică și sensul ca problemă a vieții. Această diferență a influențat direct regulile de context ale sistemului de mapare semantică.",
    ],
    "5.3 Scenariul 3: deontologie / consecințialism": [
        "Scenariul moral mixt arată de ce proiectul are nevoie de clarificare suplimentară. Întrebările despre reguli și consecințe pot aparține mai multor tradiții etice, iar aplicația trebuie să identifice tensiunea dintre respectarea unei norme și evaluarea rezultatului produs.",
    ],
    "5.6 Limitele evaluării": [
        "Evaluarea prototipului urmărește mai ales coerența fluxului și capacitatea aplicației de a produce explicații verificabile. Nu se poate afirma, în această etapă, că sistemul acoperă întreaga complexitate a limbajului filosofic sau că recomandările sunt exhaustive. Valoarea testării constă în observarea cazurilor în care regulile funcționează, dar și în identificarea zonelor în care sistemul trebuie extins.",
    ],
    "Concluzii": [
        "Privită în ansamblu, dezvoltarea aplicației poate fi înțeleasă ca o succesiune de probleme și decizii de proiectare. Problema limbajului colocvial a condus la normalizare și mapare semantică; problema ambiguității a condus la reguli de context și conflicte; problema incertitudinii a condus la clarificare Da/Nu; problema valorii economice a condus la rapoarte demonstrative și la separarea modelului business-to-business de accesul public al utilizatorului.",
        "Această succesiune arată că PhiloGuide nu este doar o interfață de recomandare, ci un prototip construit în jurul unei idei metodologice: întrebarea utilizatorului trebuie interpretată înainte de a fi transformată în recomandare. Sistemul de mapare semantică rămâne astfel contribuția explicabilă centrală, iar integrarea ulterioară a inteligenței artificiale poate fi înțeleasă ca extindere controlată a acestei logici, nu ca înlocuire a ei.",
    ],
}


def insert_paragraph_after(paragraph, text, style_name="Normal"):
    new_p = deepcopy(paragraph._p)
    paragraph._p.addnext(new_p)
    inserted = paragraph._parent.paragraphs[
        list(paragraph._parent._body._body).index(new_p)
    ] if False else None
    # python-docx has no official insert-after API; wrap the inserted XML node.
    from docx.text.paragraph import Paragraph

    p = Paragraph(new_p, paragraph._parent)
    p.clear()
    p.style = style_name
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run = p.add_run(text)
    run.font.name = "Times New Roman"
    run.font.size = paragraph.style.font.size
    return p


def add_block_after_heading(doc, heading_text, paragraphs):
    matches = [p for p in doc.paragraphs if p.text.strip() == heading_text]
    matches = [p for p in matches if not (p.style and p.style.name.startswith("toc"))]
    if not matches:
        raise RuntimeError(f"Heading not found: {heading_text}")
    anchor = matches[0]
    current = anchor
    for text in reversed(paragraphs):
        # insert in reverse so final order below heading is preserved
        current = insert_paragraph_after(anchor, text)


def main():
    doc = Document(BASE)
    for heading, paragraphs in INSERTIONS.items():
        add_block_after_heading(doc, heading, paragraphs)
    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    main()
