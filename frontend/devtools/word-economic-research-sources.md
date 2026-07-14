<!-- DEVTOOLS: research intern pentru documentația Word; nu este conținut public al aplicației. -->

# PhiloGuide — audit de surse pentru argumentul economic

**Checkpoint:** 2026-07-14

**Data accesării surselor:** 14 iulie 2026

**Scop:** validarea rutei `book discovery / information overload → recommender systems → valoare economică → Goodreads → aplicare prudentă la PhiloGuide`.
**Material de pornire:** conversația brută din `pasted-text.txt`; aceasta nu este sursă bibliografică.

## Verdict executiv

Ruta propusă este defensabilă dacă argumentul este formulat modest: oferta digitală abundentă poate îngreuna descoperirea; sistemele de recomandare filtrează și ordonează opțiunile; literatura economică studiază explicit valoarea lor pentru firme; Goodreads demonstrează relevanța problemei în domeniul cărților; PhiloGuide aplică aceeași funcție generală de sprijin al descoperirii într-o nișă filosofică. Nu rezultă însă că PhiloGuide va crește vânzările, retenția ori profitul. Acestea rămân ipoteze testabile numai într-o implementare reală.

Cea mai solidă cifră taxonomică este **135 de lucrări** în versiunea peer-reviewed a review-ului din 2024. Cifrele Goodreads din 2011 sunt confirmate oficial: **20 de miliarde de puncte de date**, aproape **6 milioane de membri**, **190 de milioane de cărți adăugate pe rafturi** și aproximativ **140 de cărți pe rafturile membrului mediu**. Cele **4,6 milioane de utilizatori și 100 de milioane de ratinguri** descriu baza Discovereads la achiziția din martie 2011, nu exact baza Goodreads la lansarea motorului din septembrie.

## Auditul afirmațiilor din conversație

Legendă: **confirmată** = susținută direct de o sursă adecvată; **confirmată cu corecție/context** = cifra sau ideea există, dar formularea inițială supraextinde dovada; **neverificată** = nu există suport accesibil suficient; **respinsă** = contrazisă sau neacceptabilă ca inferență.

| Afirmație din material | Verdict | Ce poate fi afirmat academic |
|---|---|---|
| Goodreads este „cea mai mare platformă” de recomandări/cititori. | Confirmată cu context | Goodreads se autodescrie drept „world's largest site for readers and book recommendations”. Este o afirmație oficială a companiei, nu un clasament independent auditat. |
| Motorul Goodreads analiza 20 de miliarde de relații/date. | Confirmată cu corecție | Anunțul oficial din 2011 spune **20 de miliarde de puncte de date** și descrie conexiuni între cărți; „20 de miliarde de relații” nu trebuie pus între ghilimele ca formulare exactă. |
| Utilizatorul Goodreads mediu avea circa 140 de cărți salvate. | Confirmată | La lansarea recomandărilor, Goodreads declara că membrul mediu avea **140 de cărți pe rafturile sale**. Este o cifră istorică din 2011. |
| Goodreads avea 4,6 milioane utilizatori și 100 milioane ratinguri când și-a lansat motorul. | Confirmată cu corecție | Aceste cifre descriau baza **Discovereads**, achiziționată în martie 2011. La lansarea motorului Goodreads, în septembrie, platforma declara aproape **6 milioane de membri** și **190 milioane de cărți adăugate pe rafturi**. |
| Goodreads a cumpărat Discovereads deoarece descoperirea cărților devenea mai dificilă. | Confirmată | Anunțul oficial al achiziției formulează explicit problema descoperirii și descrie Discovereads ca motor de recomandare bazat pe ratinguri. Motivația este însă relatarea companiei. |
| Goodreads dovedește valoarea economică/profitabilitatea recomandărilor. | Respinsă | Sursele publice consultate demonstrează utilizarea și scara sistemului, nu un efect cauzal asupra veniturilor sau profitului Goodreads. Este studiu de caz de **relevanță funcțională**, nu dovadă de ROI. |
| Review-ul din 2024 analizează 133 de lucrări. | Confirmată cu corecție | Preprintul arXiv raporta **133**; articolul final peer-reviewed din *Electronic Commerce Research and Applications* raportează **135 de lucrări relevante**. În Word trebuie folosit 135, explicând diferența doar dacă apare nevoia. |
| Review-ul demonstrează că recomandările cresc retenția, loialitatea și profitul. | Confirmată cu corecție | Review-ul arată că literatura investighează valoarea de business, retenția/loialitatea și optimizarea directă a profitabilității. Nu concluzionează că orice sistem produce automat toate aceste efecte. |
| Sistemele de recomandare reduc information overload și ajută descoperirea rapidă. | Confirmată | Abstractul review-ului din 2024 leagă recomandările de descoperirea rapidă în condiții de supraîncărcare informațională. Literatura suplimentară peer-reviewed tratează recomandarea ca sprijin pentru decizie. |
| Sistemele de recomandare cresc conversia, coșul, timpul în aplicație și satisfacția. | Neverificată ca afirmație generală | Conversația nu furnizează studii pentru fiecare indicator. Efectele sunt dependente de platformă, design, metrică și experiment; nu trebuie enumerate drept rezultate universale. |
| O recenzie *New York Times* crește vânzările unei cărți cu 78% în primele cinci zile. | Confirmată cu corecție | Working paper-ul NBER estimează **78%**. Rezumatul AEA al versiunii publicate raportează **55%** în primele cinci zile. Se recomandă folosirea rezultatului publicat (55%) sau prezentarea explicită a evoluției 78%→55%, nu amestecarea lor. |
| Ratingurile Amazon au efect măsurabil asupra vânzărilor. | Confirmată | Reimers și Waldfogel estimează o elasticitate a vânzărilor față de ratingul în stele; working paper-ul raportează aproximativ **0,75**. Rezultatul privește informația pre-achiziție pentru cărți, nu un recommender personalizat. |
| Recenziile online influențează vânzările; cele negative au efect mai mare. | Confirmată cu context | Chevalier și Mayzlin găsesc că îmbunătățirea review-urilor la un retailer crește vânzările relative acolo și că review-urile de o stea au impact mai mare decât cele de cinci stele. Studiul folosește ranguri de vânzări și nu dovedește profit pentru retailer. |
| Queens Public Library procesa 75 milioane operațiuni manuale anual în 62 de locații. | Confirmată cu context | Cazul Urban Libraries Council descrie aproximativ **75 milioane de acțiuni manuale de check-in/check-out**, plus 2 milioane de tranzacții mici cu numerar, în **62 de biblioteci**. Sunt acțiuni/procese, nu 75 milioane de împrumuturi distincte. |
| RFID în biblioteci are amortizare de 3–7 ani. | Confirmată cu corecție | Raportul ALA citează estimarea unui reprezentant 3M de **3–7 ani**, considerată plauzibilă de autor, dar subliniază dependența de variabile și lipsa datelor longitudinale. Nu este o lege generală sau un rezultat experimental universal. |
| Park Ridge a ajuns la 90% self-checkout în 3 luni și apoi la 97%. | Confirmată cu context | Procentele sunt raportate într-un studiu de caz al furnizorului Bibliotheca. Sunt valide ca afirmații ale companiei despre propriul client, dar nu constituie evaluare independentă. |
| Personalul Park Ridge nu mai procesa aproximativ 60.000 de cărți lunar. | Confirmată cu corecție | Sursa spune că, înainte, fiecare articol era verificat de două ori, rezultând **până la 60.000 de operațiuni de check-in lunar**. Nu spune 60.000 de cărți distincte și nici că toate operațiunile umane au dispărut. |
| Kioskul de librărie reduce costuri și îmbunătățește experiența. | Confirmată doar ca obiectiv de proiect | Articolul Naidu et al. prezintă un prototip și aceste obiective; nu oferă o măsurare operațională robustă a costurilor, veniturilor sau ROI într-o librărie reală. |
| Studiul RFID+kiosk 2025 arată -40% timp, -25% intervenții, satisfacție 3,4→4,2 și ROI 3–5 ani. | Confirmată ca raportare, respinsă ca dovadă centrală | Cifrele apar în articolul IJERT, dar calitatea metodologică și coerența raportării sunt insuficiente pentru o afirmație economică centrală; ROI este proiectat, nu observat. Poate fi omis fără pierdere. |
| Kioskurile demonstrează că PhiloGuide va economisi costuri de personal. | Respinsă | Kioskurile automatizează circulația/checkout-ul; PhiloGuide sprijină descoperirea și recomandarea. Analogia permite discutarea autoservirii și a realocării potențiale a timpului, nu transferul cifrelor sau al ROI-ului. |
| Un client cu prea multe opțiuni pleacă fără să cumpere. | Neverificată în această formă | Este un scenariu intuitiv, nu un rezultat demonstrat de sursele selectate. Se poate spune prudent că abundența poate mări costul căutării și dificultatea deciziei. |
| PhiloGuide poate produce aceleași beneficii economice ca marile platforme. | Respinsă ca rezultat; acceptabilă ca ipoteză | Fără trafic, experimente, conversii, costuri și comparație de control, beneficiile economice ale PhiloGuide nu pot fi cuantificate. Pot fi formulate ca mecanisme și ipoteze pentru evaluare ulterioară. |

## Fir argumentativ recomandat pentru subsecțiunea Word

1. **Problema de descoperire.** Creșterea volumului de produse și informații face selecția relevantă mai costisitoare cognitiv; literatura sistemelor de recomandare tratează explicit filtrarea și descoperirea rapidă drept răspuns la information overload.
2. **Soluția tehnico-economică.** Recommender systems nu optimizează doar acuratețea: review-ul sistematic final din 2024 inventariază **135 de lucrări** despre obiective și evaluări economice, inclusiv retenție, loialitate, preț și profitabilitate. Aceasta dovedește existența și maturitatea ariei, nu succesul automat al oricărui produs.
3. **Informația pre-achiziție are valoare măsurabilă în piața cărții.** Versiunea publicată a studiului Reimers–Waldfogel raportează în rezumatul AEA un efect de aproximativ **55%** al unei recenzii NYT asupra vânzărilor în primele cinci zile; working paper-ul anterior estima 78%. Studiile despre review-uri arată și efecte asupra vânzărilor relative. Aceste rezultate susțin importanța ghidării informaționale, dar nu sunt efecte ale personalizării PhiloGuide.
4. **Goodreads este cazul de domeniu.** La lansarea motorului său din 2011, Goodreads raporta aproape **6 milioane de membri**, **190 milioane de cărți adăugate**, un membru mediu cu **140 de cărți** pe rafturi și algoritmi care analizau **20 miliarde de puncte de date**. Cifrele arată scara și importanța funcției de book discovery, nu rentabilitatea ei izolată.
5. **Aplicarea prudentă la PhiloGuide.** PhiloGuide restrânge căutarea prin interpretarea unei întrebări sau preocupări filosofice și recomandă titluri dintr-un catalog controlat. Valoarea propusă este reducerea efortului de căutare și creșterea relevanței percepute; conversia, retenția, economia de personal și ROI trebuie prezentate numai ca ipoteze de testat.

## Ce poate și ce nu poate susține analogia kiosk/RFID

Poate susține secundar ideea că autoservirea digitală poate transfera anumite operațiuni de la personal către utilizator și poate elibera timp pentru interacțiuni cu valoare mai mare. Cazurile Queens și Park Ridge oferă volum și adopție observată, dar sunt din biblioteci și privesc circulația fizică, nu recomandarea ori vânzarea de carte. Estimările de amortizare sunt dependente de infrastructură și provin parțial de la furnizori.

Nu se pot transfera către PhiloGuide procentele de adopție, economiile, timpii ori perioada de amortizare. Dacă analogia este păstrată, trebuie să ocupe un paragraf secundar B2B și să fie etichetată ca analogie operațională.

## Indicatori necesari pentru o validare economică viitoare PhiloGuide

- rata de pornire și finalizare a recomandării;
- click-through către detaliile unei cărți sau către comerciant;
- timp până la identificarea unui titlu relevant, față de căutare/browse fără ghidare;
- rată de acceptare/salvare a recomandării și revenire;
- conversie, numai dacă există integrare comercială și consimțământ pentru măsurare;
- costuri de operare AI, mentenanță și conținut, comparate cu valoarea observată;
- experiment controlat sau comparație pre/post, cu evitarea atribuirii cauzale din simple corelații.

## Bibliografie reutilizabilă

### Surse centrale

1. **De Biasio, Alvise; Navarin, Nicolò; Jannach, Dietmar. (2024).** „Economic recommender systems — a systematic review.” *Electronic Commerce Research and Applications*, 63, 101352. DOI: [10.1016/j.elerap.2023.101352](https://doi.org/10.1016/j.elerap.2023.101352). [Pagina oficială a articolului](https://www.sciencedirect.com/science/article/pii/S1567422323001175). Accesat 14.07.2026. Susține: 135 lucrări în versiunea finală; information overload; obiective economice și evaluarea valorii de business.

2. **De Biasio, Alvise; Navarin, Nicolò; Jannach, Dietmar. (2023).** „Economic Recommender Systems: A Systematic Review.” Preprint arXiv:2308.11998. [URL direct](https://arxiv.org/abs/2308.11998). Accesat 14.07.2026. Susține exclusiv explicația pentru cifra istorică de 133; în lucrare se citează versiunea finală de 135.

3. **Chung, Kyusik / Goodreads. (2011, 15 septembrie).** „Announcing Goodreads Personalized Recommendations.” *Goodreads Blog*. [URL direct](https://www.goodreads.com/blog/show/303-announcing-goodreads-personalized-recommendations). Accesat 14.07.2026. Susține: 20 miliarde de puncte de date; aproape 6 milioane de membri; 190 milioane de cărți adăugate; media de 140 de cărți pe rafturi; pragul de minimum 20 de evaluări pentru recomandări. Sursă oficială/comercială despre propriul produs.

4. **Chandler, Otis / Goodreads. (2011, 10 martie).** „Recommendations And Discovering Good Reads.” *Goodreads Blog*. [URL direct](https://www.goodreads.com/blog/show/271-recommendations-and-discovering-good-reads). Accesat 14.07.2026. Susține: achiziția Discovereads; baza de 100 milioane de ratinguri de la 4,6 milioane de utilizatori; formularea problemei de book discoverability. Sursă oficială/comercială.

5. **Reimers, Imke C.; Waldfogel, Joel. (2021).** „Digitization and Pre-Purchase Information: The Causal and Welfare Impacts of Reviews and Crowd Ratings.” *American Economic Review*, 111(6), 1944–1971. DOI: [10.1257/aer.20200153](https://doi.org/10.1257/aer.20200153). [Fișa bibliografică instituțională](https://experts.umn.edu/en/publications/digitization-and-pre-purchase-information-the-causal-and-welfare-). Accesat 14.07.2026. Susține efectul informației pre-achiziție și al ratingurilor asupra vânzărilor și bunăstării consumatorului.

6. **Reimers, Imke C.; Waldfogel, Joel. (2020).** „Digitization and Pre-Purchase Information: The Causal and Welfare Impacts of Reviews and Crowd Ratings.” *NBER Working Paper* 26776. DOI: [10.3386/w26776](https://doi.org/10.3386/w26776). [Pagina NBER](https://www.nber.org/papers/w26776). Accesat 14.07.2026. Susține estimarea de 78% din working paper și elasticitatea de aproximativ 0,75 pentru ratingurile Amazon. Pentru versiunea publicată, vezi articolul AER; [rezumatul AEA](https://www.aeaweb.org/research/amazon-stars-times-reviews-consumer) raportează 55%.

7. **Chevalier, Judith A.; Mayzlin, Dina. (2006).** „The Effect of Word of Mouth on Sales: Online Book Reviews.” *Journal of Marketing Research*, 43(3), 345–354. Versiune inițială: NBER Working Paper 10148 (2003). DOI working paper: [10.3386/w10148](https://doi.org/10.3386/w10148). [Pagina NBER](https://www.nber.org/papers/w10148); [rezumat NBER](https://www.nber.org/digest/may04/effect-word-mouth-sales-online-book-reviews). Accesat 14.07.2026. Susține: relația dintre review-uri și vânzările relative și asimetria review-urilor negative; nu susține profitul retailerului.

8. **Zeng, Wei; Zeng, An; Liu, Hao; Shang, Ming-Sheng; Zhou, Tao. (2014).** „Uncovering the information core in recommender systems.” *Scientific Reports*, 4, 6140. DOI: [10.1038/srep06140](https://doi.org/10.1038/srep06140). [Înregistrare PubMed](https://pubmed.ncbi.nlm.nih.gov/25142186/). Accesat 14.07.2026. Susține rolul sistemelor de recomandare ca sprijin al deciziei în fața volumului copleșitor de informație; nu este o evaluare economică a cărților.

9. **Murray, Simone. (2021).** „Secret agents: Algorithmic culture, Goodreads and datafication of the contemporary book world.” *European Journal of Cultural Studies*. DOI: [10.1177/1367549419886026](https://doi.org/10.1177/1367549419886026). Accesat 14.07.2026. Oferă context academic critic despre Goodreads, algoritmi și dataficarea lumii cărții; nu cuantifică ROI.

### Surse secundare pentru analogia kiosk/RFID

10. **Urban Libraries Council / Queens Public Library. (f.a.).** „Deploying Self-Service Technology to 62 Libraries.” [URL direct](https://www.urbanlibraries.org/innovations/deploying-self-service-technology-to-62-libraries). Accesat 14.07.2026. Susține: 62 locații, aproximativ 75 milioane de acțiuni manuale anuale și obiectivele de automatizare. Studiu de caz instituțional, nu articol peer-reviewed.

11. **Queens Public Library. (2019).** „Request for Proposals: Self-Checkout System.” [PDF oficial](https://www.queenslibrary.org/sites/default/files/2019-05/Self-Checkout%20RFP%20%20-%20Final.pdf). Accesat 14.07.2026. Coroborează dimensiunea rețelei și infrastructura de self-checkout; nu măsoară impactul recomandărilor.

12. **Ayre, Lori Bowen. (2012).** „Chapter 2: RFID Costs, Benefits, and ROI.” *Library Technology Reports*, American Library Association. [URL direct](https://journals.ala.org/ltr/article/view/4513/5299). Accesat 14.07.2026. Susține estimarea condiționată de 3–7 ani și limitele calculului ROI; cifra provine inițial de la un reprezentant 3M.

13. **Bibliotheca. (f.a.).** „Park Ridge Public Library: Streamlining Service With RFID + Self-Service Tech.” [URL direct](https://www.bibliotheca.com/library-story-park-ridge/). Accesat 14.07.2026. Susține: 90% self-service după trei luni, ulterior 97%, și până la 60.000 de operațiuni manuale lunare înaintea automatizării. Studiu de caz comercial al furnizorului; nu este verificare independentă.

14. **Naidu, Pooveneswary et al. (2024).** „Dynamic Bookstore Self-Ordering Kiosk System.” *Multidisciplinary Applied Research and Innovation*, 5(1), 247–255. [Pagina articolului](https://publisher.uthm.edu.my/periodicals/index.php/mari/article/view/12451). Accesat 14.07.2026. Susține obiectivele și evaluarea unui prototip de kiosk; nu oferă rezultate economice operaționale suficient de robuste.

15. **International Journal of Engineering Research & Technology. (2025).** „Enhancing Library Efficiency and User Experience through RFID and Kiosk Integration.” [URL direct](https://www.ijert.org/enhancing-library-efficiency-and-user-experience-through-rfid-and-kiosk-integration). Accesat 14.07.2026. Conține cifrele 40%, 25%, 3,4→4,2 și proiecția 3–5 ani. Din cauza limitărilor metodologice și a ROI-ului doar proiectat, nu este recomandată drept sursă centrală.

## Formulare de concluzie sigură pentru Word

„Literatura de specialitate tratează sistemele de recomandare ca instrumente de reducere a supraîncărcării informaționale și analizează explicit valoarea lor economică pentru firme. În domeniul cărții, Goodreads ilustrează investiția într-o infrastructură algoritmică de mare scară pentru descoperirea personalizată, iar studiile asupra informației pre-achiziție arată că recenziile și ratingurile pot influența măsurabil vânzările. PhiloGuide se înscrie funcțional în această arie prin restrângerea căutării după sensul unei preocupări filosofice. În absența unei implementări comerciale și a unui experiment controlat, efectele asupra conversiei, retenției, costurilor sau profitului trebuie considerate ipoteze de evaluare, nu rezultate demonstrate.”
