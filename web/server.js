// Načíta premenné zo súboru .env do process.env
require("dotenv").config();

// configuracia serveru  


//  server zapnem v power shell:
// cd "D:\SJF\5. SEMESTER\Databazy\web_Kronome\web"
// npm.cmd install -> npm.cmd start
// musim byt v tom istom priecinku DUH
// -> http://localhost:3000

// controla /health cez spustenie servera a potom 
// http://localhost:3000/health

// controla Prihlasovanie a HttpOnly cookie
// otvorit http://localhost:3000/prihlasenie.html
// prihlasit sa a skontrolovat si cookies v developeri http://localhost:3000
// mala by vyzeraet:
/*Name: user_id
HttpOnly: true
SameSite: Lax
Path: /
*/
// do conzoly document.cookie
// vypis by mal byt prazdny
// d


// zapinanie cookies -> npm install cookie - parser

const express = require("express"); // naimportuje Express kniznicu pre tvorbu API serveru
const mysql = require("mysql"); // naimportuje kniznicu mysql pre pripojenie k databaze
const app = express(); // zapise Express do premennej kturu potom pouzivame na volanie ????

// process.env obsahuje premenné načítané zo súboru .env.
// Number() prevedie textovú hodnotu PORT/DB_PORT na číslo.
// Operátor || použije predvolenú hodnotu, ak premenná chýba alebo je prázdna.
const PORT = Number(process.env.PORT) || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";
// CORS_ORIGIN musí byť presná adresa klienta bez koncovej lomky.
// replace(/\/+$/, "") odstráni jednu alebo viac lomiek na konci hodnoty.
const CORS_ORIGIN = (process.env.CORS_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");

// pridanie na bcryptjs
const bcrypt = require("bcryptjs");

const { error } = require("node:console"); // na co je to toto?????

app.use(express.json()); // umoznuje serveru prijimat JSON z HTTP poziadaviek ?

const cookieParser = require ("cookie-parser"); // umožní Express serveru čítať prichá-dzajúce cookies z hlavičky Cookie:
app.use(cookieParser());

app.use(express.static(__dirname)); // dava staticke subory z priecinka kde je server.js

// CORS riadi, z ktorých webových pôvodov môže klient volať tento API server.
// Middleware sa spustí pre každú požiadavku pred samotnými routami.
app.use((req, res, next) => {
    // Origin je adresa, z ktorej prehliadač požiadavku odoslal.
    // Hlavičky CORS sa pridajú iba pre povolený pôvod z CORS_ORIGIN.
    if (req.headers.origin === CORS_ORIGIN) {
        // Access-Control-Allow-Origin oznámi prehliadaču povolený pôvod.
        res.setHeader("Access-Control-Allow-Origin", CORS_ORIGIN);
        // Credentials umožní odoslanie HttpOnly cookie spolu s cross-origin požiadavkou.
        res.setHeader("Access-Control-Allow-Credentials", "true");
        // Vary oznámi cache, že odpoveď sa môže líšiť podľa Origin.
        res.setHeader("Vary", "Origin");
    }

    // OPTIONS je predbežná "preflight" požiadavka, ktorú prehliadač odošle
    // pred určitými POST, PUT, PATCH alebo DELETE požiadavkami.
    if (req.method === "OPTIONS") {
        // Oznámime prehliadaču povolené HTTP metódy a požadované hlavičky.
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        // 204 znamená, že preflight bol úspešný a nemá telo odpovede.
        return res.sendStatus(204);
    }

    next();
});


// budeme pouzivat vzdy
//   |
//   |
//   V
const db = mysql.createConnection({ // databazove nastavenie
    // Hodnoty pripojenia sa načítajú z premenných prostredia.
    // || použije predvolenú hodnotu, zatiaľ čo ?? zachová aj prázdne heslo.
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME || "kniznica_db"
});

db.connect(error => { // pripajame sa k databze, ak sa nepodari pripojit chyba sa ulozi do premennej error
    if (error) console.log("Chyba databazy:", error);   // ak nastane chyba vypise do konzoly
    else console.log("Databaza pripojena");             // ak nenastala chyba vypise sa toto
});

// vytvarame API
/*

app.get("/api/knihy", (req, res) => { // server prijme GET poziadajvu na adresu http://localhost:3000/api/knihy
// req - informacie o poziadavke od klienta
// res - objekt ktorym server posiela odpoved klientovi
db.query("SELECT * from knihy", (error, knihy) => { // Požiadavka spustí SQL dotaz: SELECT * FROM knihy;
//Výsledný dotaz načíta všetky riadky a všetky stĺpce z tabuľky knihy
// pri chybe sa pouzije error; vysledky sa automaticky zapisu do premenne j knihy
if(error) return res.status(500).send("Chyba SQL"); // spracovanie chyby
// res.status() - > chyba sa zorazi na stran klienta
res.json(knihy); // odpoved servera
// Výsledky databázového dotazu sa pošlú klientovi vo formáte JSON
});
});

*/
app.get("/api/knihy", (req, res) => {
    const hladat = (req.query.hladat || "").trim() ;
    const zoradit = req.query.zoradit || "id";
    const smer = req.query.smer === "DESC" ? "DESC" : "ASC";
    // Whitelist povolenych stlpcov pre ORDER BY ( ochrana pred SQL Injection )
    const povoleneStlpce = ["id", "nazov", "autor", "rok", "cena"];
    const stlpec = povoleneStlpce.includes(zoradit) ? zoradit : "id";
    let sql = "SELECT * FROM knihy";
    const parametre = [];

    if (hladat !== "") {
        sql += " WHERE nazov LIKE ? OR autor LIKE ?";
        parametre.push(`%${hladat}%`, `%${hladat}%`);
    }
    sql += ` ORDER BY ${stlpec} ${smer}`;
    db.query(sql, parametre, (error, knihy) => {
        if (error) return res.status(500).send("Chyba SQL");
        res.json(knihy);
    });
});


// POST vlozi novy riadok no MySQL
app.post("/api/knihy", (req, res) => { // server caka na POST do aadresy
    const{nazov, autor, rok, cena} = req.body; // udaje z tela poziadavky sa rozdelia do styroch premnnych

    const sql = "INSERT INTO knihy (nazov, autor, rok, cena) VALUES (?, ?, ?, ?)"; // vyrisene s pomocou internetu

        db.query(sql, [nazov, autor, rok, cena], error => { 
        if(error) return res.status(500).send("Chyba SQL"); // ak prikaz zlyha posleme chbu
        res.send("Kniha pridana"); // ak server nezlyha posleme spravu o dopisani knihy
        
    });
});

// DELETE vymaze knihu podla ID
app.delete("/api/knihy/:id", (req, res) =>{ // zaregistruje nedpoint pre http poziadavku DELETE
    //V knihy.js prehliadač posiela požiadavku na /api/knihy/ plus ID, napríklad /api/knihy/7.
    db.query("DELETE FROM knihy WHERE id = ?", [req.params.id], error => { // vykona prikaz, ktory vymaze knihu s danym id
        if (error) return res.status(500).send("Chyba SQL");
        res.send("Kniha vymazana");
    });
});


/** ----- CVIKO 9 ------ */
app.patch("/api/knihy/:id/cena", (req, res) =>{ // PATCH meni vlastnost knihy podla jej id
    const zmena = Number(req.body.zmena); //prevedie hodnotu zmena z JSON tela požiadavky na číslo.
    
    if (!Number.isFinite(zmena)) // skontroluje ci je cislo platne
        return res.status(400).send("Neplatna zmena"); // ak nieje platne

    const sql = "UPDATE knihy SET cena = cena + ? WHERE id = ?"; // vytvorenie SQL prikazu, pripocita cenu
    db.query(sql, [zmena, req.params.id], (error, vysledok) =>{
        if(error) return res.status(500).send("Chyba SQL");
        if(!vysledok.affectedRows) return res.sendStatus(404);
        res.send("Cena zmena");
    });
});

// 13. server.js - upravime nazov autora
app.put("/api/knihy/:id", (req, res) =>{
    const { nazov, autor, rok, cena} = req.body; // z JSON tela vytiahne premenne
        if (!nazov || !autor || !Number.isInteger(rok) || !Number.isFinite(cena) || cena < 0) // kontrola nazvu, autora, roku a ceny
            return res.status(400).send("Neplatne udaje.");
        const sql = 
            "UPDATE knihy SET nazov = ?, autor = ?, rok = ?, cena = ? WHERE id  = ?"; // vytvorenie SQL prikazu
        db.query(sql, [nazov, autor, rok, cena, req.params.id],
            (error, vysledok) => {
                if (error) return res.status(500).send("Chyba SQL");
                if (!vysledok.affectedRows) return res.sendStatus(404);
                res.send("Kniha Upravena")
            });
});

// sprava pouzivatelov cviko 11
// 1. Ziskanie zoznamu pouzivatelov (bez stlpca heslo_hash)
app.get("/api/pouzivatelia", (req, res) => {
    const sql = "SELECT id, meno, email FROM pouzivatelia ORDER BY id ASC";
    db.query(sql, (error, pouzivatelia) => {
        if (error) return res.status(500).send("Chyba SQL");
        res.json(pouzivatelia);
    });
});

// 2. Registracia noveho pouzivatela s hashovanim hesla
app.post("/api/pouzivatelia", async (req, res) => {
    const { meno, email, heslo } = req.body;
    if (!meno || !email || !heslo) {
        return res.status(400).send("Vyplnte meno, e-mail aj heslo");
    }
    if (heslo.length < 6) {
        return res.status(400).send("Heslo musi mat aspon 6 znakov");
    }

    try {
        const hesloHash = await bcrypt.hash(heslo, 10);
        const sql = "INSERT INTO pouzivatelia (meno, email, heslo_hash) VALUES (?, ?, ?)";
        db.query(sql, [meno.trim(), email.trim(), hesloHash], error => {
            if (error) {
                if (error.code === "ER_DUP_ENTRY") {
                    return res.status(409).send("Pouzivatel s tymto e-mailom uz existuje");
                }
                return res.status(500).send("Chyba SQL");
            }
            res.status(201).send("Pouzivatel bol uspesne zaregistrovany");
        });
    } catch (err) {
        res.status(500).send("Chyba pri spracovani hesla");
    }
});

// 3. Vymazanie pouzivatela podla ID
app.delete("/api/pouzivatelia/:id", (req, res) => {
    const sql = "DELETE FROM pouzivatelia WHERE id = ?";
    db.query(sql, [req.params.id], (error, vysledok) => {
        if (error) return res.status(500).send("Chyba SQL");
        if (!vysledok.affectedRows) return res.sendStatus(404);
        res.send("Pouzivatel vymazany");
    });
});

// 4. Overenie prihlasovacich udajov
// endpoint prihlasenia - nastavi HttpOnly cookie
app.post("/api/prihlasenie", (req, res) => {
    const { email, heslo } = req.body;
    if (!email || !heslo) {
        return res.status(400).json({ sprava: "Zadajte e-mail aj heslo" });
    }

    const sql = "SELECT * FROM pouzivatelia WHERE email = ?";
    db.query(sql, [email.trim()], async (error, vysledok) => {
        if (error) return res.status(500).json({ sprava: "Chyba SQL" });
        if (vysledok.length === 0) {
            return res.status(401).json({ sprava: "Nespravny e-mail alebo heslo" });
        }

        const pouzivatel = vysledok[0];
        const zhoda = await bcrypt.compare(heslo, pouzivatel.heslo_hash);
        if (!zhoda) {
            return res.status(401).json({ sprava: "Nespravny e-mail alebo heslo" });
        }

        // Nastavenie bezpecnej cookie (JS cez document . cookie ju neprecita )
        res.cookie("user_id", pouzivatel.id, {
            httpOnly : true,
            sameSite : "lax",
            maxAge : 3600000, // 1 hodina (v ms)
            path : "/"
        });

        res.json({
            sprava: "Prihlasenie uspesne",
            pouzivatel: {
                id: pouzivatel.id,
                meno: pouzivatel.meno,
                email: pouzivatel.email
            }
        });
    });
});

// Overenie aktualne prihlaseneho pouzivatela zo serverovej cookie
app.get("/api/me", (req, res) => {
    const userId = req.cookies.user_id;
    if (!userId) return res.status(401).json({ prihlaseny: false });
    
    const sql = "SELECT id, meno, email FROM pouzivatelia WHERE id = ?";
    db.query(sql, [userId], (error, vysledok) => {
        if (error || vysledok.length === 0) {
            return res.status(401).json({ prihlaseny: false });
        }
        res.json({ prihlaseny: true, pouzivatel: vysledok[0] });
    });
});

// Odhlasenie - vymazanie cookie
app.post("/api/odhlasenie", (req, res) => {
    res.clearCookie("user_id", { path: "/" });
    res.json({ sprava: "Odhlasenie uspesne" });
});

// Poziadanie o vypozicku knihy ( INSERT + UPDATE poctu kusov )
app.post("/api/vypozicky", (req, res) => {
    const userId = req.cookies.user_id;
    if (!userId) return res.status(401).send("Pre vypozicku sa musite prihlasit");
    const knihaId = Number(req.body.kniha_id);
    if (!Number.isInteger(knihaId)) return res.status(400).send("Neplatne ID knihy");

    // Najprv znizime pocet kusov, ak je kniha na sklade.
    const sqlUpdate = "UPDATE knihy SET pocet_kusov = pocet_kusov - 1 WHERE id = ? AND pocet_kusov > 0";
    db.query(sqlUpdate, [knihaId], (err, vysledok) => {
        if (err) return res.status(500).send("Chyba SQL");
        if (vysledok.affectedRows === 0) {
            return res.status(400).send("Kniha nie je na sklade");
        }

        const sqlInsert = "INSERT INTO vypozicky (pouzivatel_id, kniha_id, datum_vypozicky) VALUES(?, ?, CURDATE())";
        db.query(sqlInsert, [userId, knihaId], error => {
            if (error) return res.status(500).send("Chyba pri zapise vypozicky");
            res.status(201).send("Kniha bola uspesne pozicana");
        });
    });
});

// Vratenie knihy ( UPDATE vypozicky + UPDATE knihy )
app.patch("/api/vypozicky/:id/vratit", (req, res) => {
    const userId = req.cookies.user_id;
    if (!userId) return res.status(401).send("Nie ste prihlaseny");

    const sqlSelect = "SELECT kniha_id FROM vypozicky WHERE id = ? AND pouzivatel_id = ? AND vratena = FALSE";
    db.query(sqlSelect, [req.params.id, userId], (err, riadky) => {
        if (err || riadky.length === 0) return res.status(404).send("Aktivna vypozicka neexistuje");

        const knihaId = riadky[0].kniha_id;
        db.query("UPDATE vypozicky SET vratena = TRUE WHERE id = ?", [req.params.id], error => {
            if (error) return res.status(500).send("Chyba SQL");
            db.query("UPDATE knihy SET pocet_kusov = pocet_kusov + 1 WHERE id = ?", [knihaId]);
            res.send("Kniha vratena");
        });
    });
});

// Vymazanie uz vratenych vypoziciek prihlaseneho pouzivatela ( DELETE )
app.delete("/api/vypozicky/vratene", (req, res) => {
    const userId = req.cookies.user_id;
    if (!userId) return res.status(401).send("Nie ste prihlaseny");

    const sql = "DELETE FROM vypozicky WHERE pouzivatel_id = ? AND vratena = TRUE";
    db.query(sql, [userId], (error, vysledok) => {
        if (error) return res.status(500).send("Chyba SQL");
        res.send(`Pocet vymazanych zaznamov: ${vysledok.affectedRows}`);
    });
});

app.get("/api/vystupy/:typ", (req, res) => {
    const typ = req.params.typ;
    let sql = "";
    let parametre = [];

    switch (typ) {
        case "lacne-dostupne":
            sql = `SELECT id, nazov, autor, cena, pocet_kusov
                   FROM knihy
                   WHERE pocet_kusov > 0 AND cena <= 15.00
                   ORDER BY cena ASC`;
            break;

        case "tolkien-herbert":
            // Zatvorky okolo OR su nutne, inak ma AND vyssiu prioritu.
            sql = `SELECT id, nazov, autor, rok, cena
                   FROM knihy
                   WHERE (autor LIKE '%Tolkien%' OR autor LIKE '%Herbert%') AND rok > 1950
                   ORDER BY rok ASC`;
            break;

        case "scifi-fantasy-obdobie":
            sql = `SELECT nazov, autor, kategoria, rok, cena
                   FROM knihy
                   WHERE kategoria IN ('Sci-Fi', 'Fantasy') AND rok BETWEEN 1935 AND 1985
                   ORDER BY kategoria ASC, cena DESC`;
            break;

        case "rizikove-vypozicky":
            sql = `SELECT id, pouzivatel_id, kniha_id, datum_vypozicky, poznamka
                   FROM vypozicky
                   WHERE vratena = FALSE
                     AND (poznamka IS NOT NULL OR datum_vypozicky < '2026-11-20')
                   ORDER BY datum_vypozicky ASC`;
            break;

        case "moje-vypozicky":
            if (!req.cookies.user_id) {
                return res.status(401).send("Pre zobrazenie vasich vypoziciek sa prihlaste");
            }
            sql = `SELECT v.id AS vypozicka_id, k.nazov, k.autor,
                          v.datum_vypozicky, v.vratena
                   FROM vypozicky v
                   JOIN knihy k ON v.kniha_id = k.id
                   WHERE v.pouzivatel_id = ?
                   ORDER BY v.vratena ASC, v.datum_vypozicky DESC`;
            parametre = [req.cookies.user_id];
            break;

        default:
            return res.status(400).send("Neznamy typ vystupu");
    }

    db.query(sql, parametre, (error, riadky) => {
        // Klient dostane iba všeobecnú správu, aby sa SQL detail nezverejnil.
        if (error) return res.status(500).send("Chyba SQL");
        res.json(riadky);
    });
});


// Healthcheck overí, či server beží a či môže vykonať dotaz do databázy.
// SELECT 1 je jednoduchý dotaz, ktorý nečíta ani nemení údaje.
app.get("/health", (req, res) => {
    db.query("SELECT 1", error => {
        if (error) {
            // Detail chyby sa zapisuje iba na server, nie do odpovede klientovi.
            console.error("Healthcheck databazy zlyhal:", error);
            return res.status(503).json({
                status: "error",
                database: "unavailable"
            });
        }

        res.status(200).json({
            status: "ok",
            database: "connected"
        });
    });
});


// 404 stranka sa nenasla
app.use((req, res) => {
    res.status(404).sendFile(__dirname + "/404.html");
});


// app.listen spustí HTTP server. PORT pochádza z .env alebo je 3000.
// Callback sa vykoná až po úspešnom otvorení portu.
app.listen(PORT, () =>{
    console.log(`Environment: ${NODE_ENV}`);
    console.log(`Web: http://localhost:${PORT}`);
});
