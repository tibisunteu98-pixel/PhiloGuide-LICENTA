<!-- DEVTOOLS: checklist manual pentru acceptanta finala; nu face parte din UI-ul public. -->
# Checklist manual de release PhiloGuide

Ruleaza serverul o singura data cu `pnpm dev:safe`. Pentru fiecare caz, incepe o
analiza noua. Textele exacte sunt aceleasi cu testul automat
`dev:journey-test`.

## Directii si recomandari

| Caz | Intrebare | Confirmare vizata | Rezultat asteptat |
| --- | --- | --- | --- |
| Existentialism | Ce rost are sa continui daca nimic nu conteaza? | Da pentru sens/existentialism | 3 carti: Camus, Sartre, Bakewell |
| Stoicism | Cum raman calm si ma ocup doar de ce tine de mine? | Da pentru stoicism | 3 carti: Epictet, Marcus Aurelius, Seneca |
| Libertate | Simt ca familia si educatia mea ma controleaza si nu aleg cu adevarat. | Da pentru libertate/determinism | 3 carti: Kane, Pereboom, Dennett |
| Deontologie | Trebuie sa tin promisiunea indiferent de rezultat? | Da pentru regula/datorie | 3 carti: Kant, Ross, O'Neill |
| Consecintialism | Este corect daca ajuta cat mai multi si reduce suferinta? | Da pentru consecinte | 3 carti: Mill, Bentham, Singer |
| Etica virtutii | Ce fel de om devin daca mint mereu? | Da pentru caracter | 3 carti: Aristotel, MacIntyre, Foot |
| Scepticism | Cum stiu ca ceea ce cred este adevarat si daca ma insel? | Da pentru cunoastere | 3 carti: Pritchard, Descartes, Hume |
| Dreptate sociala | Este corect ca statul sa distribuie banii in mod egal intre cetateni? | Da pentru reguli/institutii | 3 carti: Rawls, Nozick, Sen |
| Etica generala | Este gresit sa mint? | Nu la deontologie, apoi Da la etica generala | 1 carte: Blackburn |
| General | Este ok telefonul dupa actualizare? | Fara clarificare | 2 carti: Plato si Nagel |

La fiecare rezultat verifica si: rezumatul public al temei, traducerea filosofica,
titlul/autorul/descrierea cartilor, deschiderea sursei si absenta diagnosticului
SMS pentru guest/user.

## Variatiile clarificarii

1. Introdu: `Respect regula chiar daca provoaca mai multa suferinta si afecteaza mai multi oameni?`
2. Prima rulare: raspunde **Da** la deontologie; trebuie sa primesti Kant/Ross/O'Neill.
3. Reia analiza: raspunde **Nu** la deontologie si **Da** la consecintialism; trebuie sa primesti Mill/Bentham/Singer.
4. Introdu: `Este ok sa ranesc persoane care m-au ranit?`
5. Verifica prin reluari separate cele trei ramuri: Da la consecintialism; Nu apoi Da la etica generala; Nu, Nu, apoi Da la etica virtutii.
6. Reia acelasi caz si raspunde **Nu la toate**; analiza trebuie sa se finalizeze local, fara eroare si fara apel cloud obligatoriu.

## Functii principale

- Guest: analiza functioneaza, sursa se deschide, salvarea cartii cere autentificare.
- User: analiza finala intra o singura data in istoric; Vreau sa citesc/Citita se muta corect; contorul zilnic creste; logout/login pastreaza datele.
- Profil: cele doua coloane si istoricul compact sunt corecte pe desktop si mobil.
- Admin: raportul vede analiza, utilizatorul activ, recomandarile si starile cartilor; guest/user nu pot accesa ruta.
- Protectie: mai multe cereri de clarificare nu dubleaza istoricul; fallback-ul local ramane functional cand AI nu este disponibil.

Pentru verificarea automata completa ruleaza `pnpm dev:release-test`; nu consuma API
Groq si nu modifica baza demo.
