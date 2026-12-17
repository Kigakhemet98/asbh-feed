/* Listing clean-up shared by the apps and the GitHub feed job (scripts/clean.js there is a copy).
 * Guides abbreviate: SuperSport's Portuguese Máximo channels write "LI: MCI v FUL", "ALE v HOL";
 * others write "B'mouth", "V'Real", "England 1st ODI", "Lions vs Patriots (Munich Game)".
 * A.cleanEvent(ev) turns these into the real competition, sport and team names, so logos, flags and
 * duplicate-merging all work. It never invents a match: unknown codes are left as they are. */
(function (A) {
  'use strict';
  const slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* ---- sport from the competition / title (the guide's own category is sometimes wrong) ---- */
  const SPORT_FIX = [
    [/handball|starligue|\blnh\b|\behf\b/i, 'handball'],
    [/\baflw?\b|aussie rules|australian football league/i, 'afl'],
    [/padel/i, 'padel'],
    [/le mans|\bwec\b|\belms\b|endurance/i, 'wec'],
    [/\bwrc\b|rally/i, 'wrc'], [/nascar/i, 'nascar'], [/superbike|\bwsbk\b/i, 'superbikes'], [/supercars/i, 'supercars'],
    [/^nfl\b|american football|college football|\bncaa ?f/i, 'nfl'],
    [/^nba\b|euroleague|basketball|basquetebol|\bacb\b|\bbal\b/i, 'basketball'],
    [/one friday fights|muay thai|kickboxing|\bone championship|\bone fight night/i, 'mma'],
    [/^ufc\b/i, 'ufc'], [/volleyball|voleibol/i, 'volleyball'], [/netball/i, 'netball']
  ];

  /* ---- competition names ---- */
  const COMP_FIX = [
    [/^(french cup|coupe de france)\b/i, 'Coupe de France'], [/^portuguese cup\b|^ta[cç]a de portugal\b/i, 'Taça de Portugal'], [/^la ?liga$/i, 'LaLiga'],
    [/^(roshn )?saudi (pro )?league$/i, 'Saudi Pro League'], [/^copa del rey\b/i, 'Copa del Rey'], [/^(carabao|efl) cup\b/i, 'Carabao Cup'],
    [/^LI$/, 'Premier League'], [/^LE$/, 'LaLiga'], [/^LA$/, 'Serie A'], [/^LF$/, 'Ligue 1'], [/^BL$/, 'Bundesliga'],
    [/^Starligue$|^LNH/i, 'French Handball · Starligue'],
    [/^UCL$/, 'UEFA Champions League'], [/^UEL$/, 'UEFA Europa League'], [/^UECL$/, 'UEFA Conference League'], [/^UYL$/, 'UEFA Youth League'], [/^PL$/, 'Premier League'],
    [/^SPL$/, 'Saudi Pro League'], [/^GPR$/, 'Premiership Rugby'], [/^French League - Ligue 1$/i, 'Ligue 1'], [/^French League - Ligue 2$/i, 'Ligue 2'], [/^Betway Prem$/i, 'Betway Premiership'],
    [/^Moto ?GP - World Championship$/i, 'MotoGP'], [/^Formula One World Championship$/i, 'Formula 1'], [/^Taça de Inglaterra$/i, 'FA Cup'], [/^HSBC World Rugby Sevens\b.*/i, 'HSBC SVNS'],
    [/^UCL Match Centre\b.*/i, 'UEFA Champions League · Match Centre'], [/^CAF (Awards|Prémios)\b.*/i, 'CAF Awards'], [/^Next Gen ATP Finals\b.*/i, 'Next Gen ATP Finals'], [/^WAS Champs$/i, 'World Aquatics Swimming Championships'],
    [/^Spanish League - Primera Divisi[oó]n$/i, 'LaLiga'], [/^Spanish League - Segunda Divisi[oó]n$/i, 'LaLiga 2'], [/^Italian League - Serie A$/i, 'Serie A'], [/^German League - Bundesliga$/i, 'Bundesliga'], [/^English League - Premier League$/i, 'Premier League'],
    [/^Investec Champions Cup$/i, 'Champions Cup'], [/^(EPCR|EPCR Challenge Cup|Challenge Cup)$/i, 'EPCR Challenge Cup'],
    [/^JRL$/, 'Japan Rugby League One'], [/^CCC$/, 'CAF Confederation Cup'], [/^CCL$|^CAF CL$/, 'CAF Champions League'], [/^PSC$/, 'Premier Sports Cup'], [/^BCL$/, 'Basketball Champions League'], [/^WDC$|^World Darts Champs\b.*/i, 'PDC World Darts Championship'],
    [/^Nkosi Cup IHOC.*/i, 'Nkosi Cup (hockey)'], [/^UPL$|^Uganda Premier League$/i, 'Uganda Premier League'],
    [/^F2$/, 'Formula 2'], [/^Ligue ?1$/i, 'Ligue 1'], [/^Ligue ?2$/i, 'Ligue 2'], [/^PSA$/, 'PSA World Tour']
  ];

  /* ---- team codes, by competition (club codes clash with country codes: ANG = Angers in Ligue 1, Angola elsewhere) ---- */
  const CLUB_CODES = {
    'dstv diski challenge': { AMA: 'AmaZulu', SUN: 'Mamelodi Sundowns', MSFC: 'Mamelodi Sundowns', RBFC: 'Richards Bay FC', RB: 'Richards Bay FC', PIR: 'Orlando Pirates', OP: 'Orlando Pirates', DC: 'Durban City', GA: 'Golden Arrows', CHI: 'Chippa United', CU: 'Chippa United', MG: 'Magesi', MAG: 'Magesi', PC: 'Polokwane City FC', STF: 'Stellenbosch', STE: 'Stellenbosch', KC: 'Kaizer Chiefs', KCFC: 'Kaizer Chiefs', SEK: 'Sekhukhune', TSG: 'TS Galaxy FC', MAR: 'Marumo Gallants', SIW: 'Siwelele', OC: 'Orbit College' },
    'betway premiership': { AMA: 'AmaZulu', SUN: 'Mamelodi Sundowns', MSFC: 'Mamelodi Sundowns', RBFC: 'Richards Bay FC', RB: 'Richards Bay FC', PIR: 'Orlando Pirates', OP: 'Orlando Pirates', DC: 'Durban City', GA: 'Golden Arrows', CHI: 'Chippa United', CU: 'Chippa United', MG: 'Magesi', MAG: 'Magesi', PC: 'Polokwane City FC', STF: 'Stellenbosch', STE: 'Stellenbosch', KC: 'Kaizer Chiefs', KCFC: 'Kaizer Chiefs', SEK: 'Sekhukhune', TSG: 'TS Galaxy FC', MAR: 'Marumo Gallants', SIW: 'Siwelele', OC: 'Orbit College' },
    'premier league': { ARS: 'Arsenal', AVL: 'Aston Villa', BOU: 'Bournemouth', BRE: 'Brentford', BRI: 'Brighton', BHA: 'Brighton', BUR: 'Burnley', CHE: 'Chelsea', CRY: 'Crystal Palace', EVE: 'Everton', FUL: 'Fulham',
      HUL: 'Hull City', IPS: 'Ipswich Town', LEE: 'Leeds United', LEI: 'Leicester City', LIV: 'Liverpool', MCI: 'Manchester City', MUN: 'Manchester United', NEW: 'Newcastle United', NFO: 'Nottingham Forest', NOT: 'Nottingham Forest',
      SOU: 'Southampton', SUN: 'Sunderland', TOT: 'Tottenham Hotspur', WHU: 'West Ham United', WOL: 'Wolverhampton Wanderers', COV: 'Coventry City', MID: 'Middlesbrough', NOR: 'Norwich City', SHU: 'Sheffield United', WBA: 'West Bromwich Albion' },
    'serie a': { ATA: 'Atalanta', BOL: 'Bologna', CAG: 'Cagliari', COM: 'Como', CRE: 'Cremonese', FIO: 'Fiorentina', FRO: 'Frosinone', GEN: 'Genoa', INT: 'Inter', JUV: 'Juventus', LAZ: 'Lazio', LEC: 'Lecce', MIL: 'AC Milan',
      NAP: 'Napoli', PAR: 'Parma', PIS: 'Pisa', ROM: 'Roma', SAS: 'Sassuolo', TOR: 'Torino', UDI: 'Udinese', VEN: 'Venezia', VER: 'Hellas Verona', PAL: 'Palermo', SPE: 'Spezia', MON: 'Monza', EMP: 'Empoli', SAL: 'Salernitana' },
    'ligue 1': { LEM: 'Le Mans', PFC: 'Paris FC', ANG: 'Angers', AUX: 'Auxerre', BRE: 'Brest', HAC: 'Le Havre', LEN: 'Lens', LIL: 'Lille', LOR: 'Lorient', LYO: 'Lyon', OL: 'Lyon', MAR: 'Marseille', OM: 'Marseille', MET: 'Metz', MON: 'Monaco', NAN: 'Nantes', NIC: 'Nice',
      PAR: 'Paris Saint-Germain', PSG: 'Paris Saint-Germain', PFC: 'Paris FC', REN: 'Rennes', STR: 'Strasbourg', TOU: 'Toulouse', TRO: 'Troyes', SET: 'Saint-Étienne', ASSE: 'Saint-Étienne', MTP: 'Montpellier', REI: 'Reims' },
    'laliga': { ALA: 'Alaves', ATH: 'Athletic Club', ATM: 'Atletico Madrid', BAR: 'Barcelona', BET: 'Real Betis', CEL: 'Celta Vigo', ELC: 'Elche', ESP: 'Espanyol', GET: 'Getafe', GIR: 'Girona', LEV: 'Levante', MLL: 'Mallorca',
      OSA: 'Osasuna', OVI: 'Real Oviedo', RAY: 'Rayo Vallecano', RMA: 'Real Madrid', RSO: 'Real Sociedad', SEV: 'Sevilla', VAL: 'Valencia', VIL: 'Villarreal', RAC: 'Racing Santander', DEP: 'Deportivo La Coruna', MAL: 'Malaga' },
    'nba': { ATL: 'Atlanta Hawks', BOS: 'Boston Celtics', BKN: 'Brooklyn Nets', CHA: 'Charlotte Hornets', CHI: 'Chicago Bulls', CLE: 'Cleveland Cavaliers', DAL: 'Dallas Mavericks', DEN: 'Denver Nuggets', DET: 'Detroit Pistons',
      GSW: 'Golden State Warriors', HOU: 'Houston Rockets', IND: 'Indiana Pacers', LAC: 'LA Clippers', LAL: 'Los Angeles Lakers', MEM: 'Memphis Grizzlies', MIA: 'Miami Heat', MIL: 'Milwaukee Bucks', MIN: 'Minnesota Timberwolves',
      NOP: 'New Orleans Pelicans', NYK: 'New York Knicks', OKC: 'Oklahoma City Thunder', ORL: 'Orlando Magic', PHI: 'Philadelphia 76ers', PHX: 'Phoenix Suns', POR: 'Portland Trail Blazers', SAC: 'Sacramento Kings',
      SAS: 'San Antonio Spurs', TOR: 'Toronto Raptors', UTA: 'Utah Jazz', WAS: 'Washington Wizards' }
  };
  ['uefa champions league', 'uefa europa league', 'uefa conference league', 'uefa youth league'].forEach((k) => { CLUB_CODES[k] = Object.assign({}, CLUB_CODES['ligue 1'], CLUB_CODES['serie a'], CLUB_CODES['laliga'], CLUB_CODES['premier league'], { ARS: 'Arsenal', AVL: 'Aston Villa', CHE: 'Chelsea', LIV: 'Liverpool', MCI: 'Manchester City', MUN: 'Manchester United', NEW: 'Newcastle United', TOT: 'Tottenham Hotspur', BAR: 'Barcelona', RMA: 'Real Madrid', ATM: 'Atletico Madrid', ATH: 'Athletic Club', VIL: 'Villarreal', BET: 'Real Betis', BAY: 'Bayern München', BVB: 'Borussia Dortmund', DOR: 'Borussia Dortmund', RBL: 'RB Leipzig', LEV: 'Bayer Leverkusen', B04: 'Bayer Leverkusen', SGE: 'Eintracht Frankfurt', STU: 'VfB Stuttgart', INT: 'Inter', JUV: 'Juventus', MIL: 'AC Milan', NAP: 'Napoli', ROM: 'Roma', ATA: 'Atalanta', COM: 'Como', PSG: 'Paris Saint-Germain', MON: 'Monaco', LIL: 'Lille', LEN: 'Lens', MAR: 'Marseille', BEN: 'Benfica', POR: 'Porto', SCP: 'Sporting CP', SPO: 'Sporting CP', PSV: 'PSV', FEY: 'Feyenoord', AJA: 'Ajax', BRU: 'Club Brugge', CLB: 'Club Brugge', GAL: 'Galatasaray', FEN: 'Fenerbahçe', SHA: 'Shakhtar Donetsk', SLA: 'Slavia Praha', VIK: 'Viking FK', SAB: 'Sabah FK', AEK: 'AEK Athens', OLY: 'Olympiacos', BOD: 'Bodø/Glimt', LAS: 'LASK', CEL: 'Celtic', SBR: 'Slovan Bratislava' }); });
  CLUB_CODES['efl championship'] = Object.assign({}, CLUB_CODES['premier league'], { BIR: 'Birmingham City', BLB: 'Blackburn Rovers', BRC: 'Bristol City', CHA: 'Charlton Athletic', DER: 'Derby County', MIL: 'Millwall', OXF: 'Oxford United', POR: 'Portsmouth', PRE: 'Preston North End', PNE: 'Preston North End', LUT: 'Luton Town', HUD: 'Huddersfield Town', BAR: 'Barnsley', BRA: 'Bradford City', QPR: 'Queens Park Rangers', SHW: 'Sheffield Wednesday', STO: 'Stoke City', SWA: 'Swansea City', WAT: 'Watford', WRE: 'Wrexham' });
  Object.assign(CLUB_CODES['ligue 1'], { ASM: 'Monaco', TFC: 'Toulouse', OGCN: 'Nice', RCL: 'Lens', LOSC: 'Lille', SRFC: 'Rennes', FCN: 'Nantes', SCO: 'Angers', RCSA: 'Strasbourg' });
  CLUB_CODES['ligue 2'] = CLUB_CODES['ligue 1'];
  CLUB_CODES['efl'] = CLUB_CODES['efl championship'];
  CLUB_CODES['united rugby championship'] = { GLA: 'Glasgow Warriors', LEIN: 'Leinster', LEI: 'Leinster', MUN: 'Munster', ULS: 'Ulster', CON: 'Connacht', EDI: 'Edinburgh', CAR: 'Cardiff Rugby', DRA: 'Dragons', SCA: 'Scarlets', OSP: 'Ospreys', BEN: 'Benetton', ZEB: 'Zebre Parma', STO: 'Stormers', BUL: 'Bulls', SHA: 'Sharks', LIO: 'Lions' };
  CLUB_CODES['premiership rugby'] = { BAT: 'Bath Rugby', BRI: 'Bristol Bears', EXE: 'Exeter Chiefs', GLO: 'Gloucester Rugby', HAR: 'Harlequins', LEI: 'Leicester Tigers', NEW: 'Newcastle Red Bulls', NOR: 'Northampton Saints', SAL: 'Sale Sharks', SAR: 'Saracens' };
  ['champions cup', 'challenge cup', 'investec champions cup', 'epcr challenge cup'].forEach((k) => { CLUB_CODES[k] = Object.assign({}, CLUB_CODES['united rugby championship'], CLUB_CODES['premiership rugby'], { TOU: 'Toulouse', STA: 'Stade Français', SFP: 'Stade Français', RAC: 'Racing 92', R92: 'Racing 92', CLE: 'Clermont', ASM: 'Clermont', LAR: 'La Rochelle', SR: 'La Rochelle', BOR: 'Bordeaux Bègles', UBB: 'Bordeaux Bègles', TLN: 'Toulon', RCT: 'Toulon', CAS: 'Castres', PAU: 'Pau', MHR: 'Montpellier', MON: 'Montpellier', BAY: 'Bayonne', LYO: 'Lyon', LOU: 'Lyon', PER: 'Perpignan', USAP: 'Perpignan', VAN: 'Vannes' }, { MUN: 'Munster', LEI: 'Leicester Tigers', LEIN: 'Leinster', SHA: 'Sharks', NEW: 'Newcastle Red Bulls' }); });
  CLUB_CODES['epcr'] = Object.assign({}, CLUB_CODES['champions cup'], { CHE: 'Cheetahs', DRA: 'Dragons', CHT: 'Cheetahs' });
  CLUB_CODES['nkosi cup (hockey)'] = { MAS: 'Malaysia', RSA: 'South Africa', IRL: 'Ireland', USA: 'USA', NZL: 'New Zealand', AUS: 'Australia', NAM: 'Namibia', ENG: 'England', GER: 'Germany', NED: 'Netherlands', IND: 'India', PAK: 'Pakistan' };
  CLUB_CODES['caf champions league'] = { APL: 'Petro de Luanda', OPFC: 'Orlando Pirates', USMA: 'USM Alger', MSFC: 'Mamelodi Sundowns', SUN: 'Mamelodi Sundowns', PIR: 'Orlando Pirates', AHL: 'Al Ahly', ZAM: 'Zamalek', ESS: 'Espérance de Tunis', EST: 'Espérance de Tunis', RCA: 'Raja Casablanca', WAC: 'Wydad Casablanca', FAR: 'AS FAR', SIM: 'Simba SC', YAN: 'Young Africans', MAS: 'MAS Fes' }; CLUB_CODES['caf confederation cup'] = CLUB_CODES['caf champions league'];
  /* club names that only mean one team inside a competition ("Arrows" = Golden Arrows in South Africa, Red Arrows in Zambia) */
  const COMP_NAMES = { 'betway premiership': { arrows: 'Golden Arrows', galaxy: 'TS Galaxy', chiefs: 'Kaizer Chiefs', pirates: 'Orlando Pirates', sundowns: 'Mamelodi Sundowns', polokwane: 'Polokwane City FC', stellies: 'Stellenbosch' },
    'dstv diski challenge': { arrows: 'Golden Arrows', galaxy: 'TS Galaxy', chiefs: 'Kaizer Chiefs', pirates: 'Orlando Pirates', sundowns: 'Mamelodi Sundowns' },
    'premier sports cup': { range: 'Rangers', hibs: 'Hibernian', 'st-mirren': 'St Mirren' }, 'scottish premiership': { range: 'Rangers', hibs: 'Hibernian' },
    'caf champions league': { hilal: 'Al Hilal Omdurman' }, 'caf confederation cup': { hilal: 'Al Hilal Omdurman' } };
  const clubTable = (comp) => { const c = String(comp || '').toLowerCase(); return Object.keys(CLUB_CODES).find((k) => c === k || c.startsWith(k + ' ')) || null; };
  const compNames = (comp) => { const c = String(comp || '').toLowerCase(); const k = Object.keys(COMP_NAMES).find((x) => c === x || c.startsWith(x + ' ')); return k ? COMP_NAMES[k] : {}; };

  /* Portuguese (SuperSport Máximo) and English / FIFA country codes */
  const PT = { ALE: 'Germany', HOL: 'Netherlands', CAZ: 'Kazakhstan', MOL: 'Moldova', ESL: 'Slovenia', ESQ: 'Slovakia', GAL: 'Wales', DIN: 'Denmark', KOS: 'Kosovo', CHI: 'Cyprus', MON: 'Montenegro', SUI: 'Switzerland', SUE: 'Sweden',
    ING: 'England', ESC: 'Scotland', IRN: 'Northern Ireland', RIR: 'Republic of Ireland', LET: 'Latvia', LIT: 'Lithuania', UCR: 'Ukraine', HUN: 'Hungary', ROM: 'Romania', BUL: 'Bulgaria', GEO: 'Georgia', ARM: 'Armenia', AZE: 'Azerbaijan',
    AND: 'Andorra', MAL: 'Malta', GIB: 'Gibraltar', FER: 'Faroe Islands', LIE: 'Liechtenstein', SMA: 'San Marino', ALB: 'Albania', MAC: 'North Macedonia', BOS: 'Bosnia and Herzegovina', BIE: 'Belarus', ISR: 'Israel', AUS: 'Austria',
    RCH: 'Czechia', CHE: 'Czechia', GRE: 'Greece', ISL: 'Iceland', NOR: 'Norway', FIN: 'Finland', LUX: 'Luxembourg', EST: 'Estonia', SER: 'Serbia', TUR: 'Turkey', CRO: 'Croatia', POL: 'Poland', BEL: 'Belgium', FRA: 'France',
    ITA: 'Italy', ESP: 'Spain', POR: 'Portugal', SLO: 'Slovenia', SVK: 'Slovakia', SVN: 'Slovenia', NED: 'Netherlands', GER: 'Germany', DEN: 'Denmark', WAL: 'Wales', SCO: 'Scotland', ENG: 'England', SUÍ: 'Switzerland', MOR: 'Morocco', MAR: 'Morocco', EGY: 'Egypt', SEN: 'Senegal', NGA: 'Nigeria', NGR: 'Nigeria', MOZ: 'Mozambique', MAW: 'Malawi', MWI: 'Malawi', MTN: 'Mauritania', TAN: 'Tanzania', UGA: 'Uganda', KEN: 'Kenya', RSA: 'South Africa', SEY: 'Seychelles', MAD: 'Madagascar', LBY: 'Libya', TUN: 'Tunisia', ALG: 'Algeria', CIV: "Cote d'Ivoire", GHA: 'Ghana', CMR: 'Cameroon' };
  const CRICKET = { THA: 'Thailand', PNG: 'Papua New Guinea', UAE: 'UAE', NEP: 'Nepal', HK: 'Hong Kong', HKG: 'Hong Kong', NAM: 'Namibia', ZIM: 'Zimbabwe', SCO: 'Scotland', IRE: 'Ireland', NED: 'Netherlands',
    USA: 'USA', CAN: 'Canada', OMA: 'Oman', KEN: 'Kenya', UGA: 'Uganda', SL: 'Sri Lanka', SRI: 'Sri Lanka', PAK: 'Pakistan', IND: 'India', BAN: 'Bangladesh', AFG: 'Afghanistan', AUS: 'Australia', ENG: 'England', NZ: 'New Zealand',
    SA: 'South Africa', RSA: 'South Africa', WI: 'West Indies', BER: 'Bermuda', JER: 'Jersey', ITA: 'Italy', GER: 'Germany', SGP: 'Singapore', MAS: 'Malaysia', INA: 'Indonesia', TAN: 'Tanzania', NGR: 'Nigeria', RWA: 'Rwanda' };
  const NATIONAL = /nations league|afcon|africa cup|qualif|friendl|world cup|euro\b|euros|copa am|cosafa|cecafa|\bchan\b|asian cup|gold cup|\bu-?\d\d\b|olymp|international|^football$/i;

  /* short club names some guides use */
  const SHORT = { 'a-villa': 'Aston Villa', 'b-mouth': 'Bournemouth', 'bmouth': 'Bournemouth', 'n-forest': 'Nottingham Forest', 'nott-m-forest': 'Nottingham Forest', 'sund-land': 'Sunderland', 'sundland': 'Sunderland',
    'c-vigo': 'Celta Vigo', 'r-madrid': 'Real Madrid', 'v-real': 'Villarreal', 'vreal': 'Villarreal', 'sociedad': 'Real Sociedad', 'r-sociedad': 'Real Sociedad', 'bilbao': 'Athletic Club', 'a-bilbao': 'Athletic Club',
    'a-madrid': 'Atletico Madrid', 'atl-madrid': 'Atletico Madrid', 'man-utd': 'Manchester United', 'man-city': 'Manchester City', 'wolves': 'Wolverhampton Wanderers', 'west-ham': 'West Ham United', 'spurs': 'Tottenham Hotspur',
    'l-a-lakers': 'Los Angeles Lakers', 'la-lakers': 'Los Angeles Lakers', 'saint': 'Saint-Raphaël', 'paris-sg': 'Paris Saint-Germain',
    'borussia-m-gladbach': 'Borussia Mönchengladbach', 'm-gladbach': 'Borussia Mönchengladbach', 'gladbach': 'Borussia Mönchengladbach', 'boru': 'Borussia Dortmund', 'darm': 'Darmstadt 98', 'rb-leip': 'RB Leipzig', 'hertha-bs': 'Hertha BSC',
    'valence': 'Valencia', 'sheff-united': 'Sheffield United', 'sheff-utd': 'Sheffield United', 'sheff-wed': 'Sheffield Wednesday', 'west-ham-unit': 'West Ham United', 'r-bay': 'Richards Bay FC', 'dbn-city': 'Durban City',
    'chippa': 'Chippa United', 'gallants': 'Marumo Gallants', 'az': 'AZ Alkmaar', 'rizespor': 'Çaykur Rizespor', 'afc-leopard': 'AFC Leopards', 'singida-bs': 'Singida Black Stars', 'as-maniema': 'AS Maniema Union',
    'atletico-petroleus': 'Petro de Luanda', 'atletico-petroleos': 'Petro de Luanda', 'al-ahili-tripoli': 'Al Ahli Tripoli', 'usma': 'USM Alger', 'as-real-de-bamako': 'AS Real Bamako', 'mas-de-fes': 'MAS Fes', 'diriyah-club': 'Al Diriyah', 'nouadhibou': 'FC Nouadhibou', 'al-faisaily': 'Al Faisaly', 'internazionale': 'Inter', 'inter-milan': 'Inter', 'fc-internazionale': 'Inter', 'atletico-de-madrid': 'Atletico Madrid', 'psv-eindhoven': 'PSV', 'vfb-stuttgart': 'Stuttgart', 'fk-bodo-glimt': 'Bodø/Glimt', 'bodo-glimt': 'Bodø/Glimt', 'c-palace': 'Crystal Palace', 'cr-palace': 'Crystal Palace', 'west-bromwich-albio': 'West Bromwich Albion', 'los-angeles-fc': 'LAFC', 'los-angeles-football-club': 'LAFC',
    'johor-darul-ta-zim': "Johor Darul Ta'zim", 'jdt': "Johor Darul Ta'zim", 'jeonbuk': 'Jeonbuk Hyundai Motors', 'daejeon-hana': 'Daejeon Hana Citizen' };

  const F1_PT = [[/treino livre (\d)/i, 'Practice $1'], [/qualifica[cç][aã]o sprint/i, 'Sprint Qualifying'], [/qualifica[cç][aã]o/i, 'Qualifying'], [/corrida sprint/i, 'Sprint'], [/corrida/i, 'Race'], [/grande pr[eé]mio/i, 'Grand Prix']];

  /* titles that are shows, not live sport */
  A.SHOW_RE = /mundo da bola|^bein champions\b|\brecap\b|goal rush|watch party|match centre|rankings show|football connect|^pltv\b|hora do jogo|team talks|fantasy premier league|prima tecla|\bmagazine\b|highlights|preview show|review show|the f1 show/i;

  /* NBA: every way the guides write a team ("Dallas", "Mavericks", "LA Lakers") → its full name, so listings from different broadcasters merge */
  /* NHL guides use nicknames ("Sharks", "Golden Knights"): the full name keeps San Jose Sharks apart from the Sharks rugby team */
  const NHL_FULL = {"la-kings": "Los Angeles Kings", "ny-rangers": "New York Rangers", "ny-islanders": "New York Islanders", "nj-devils": "New Jersey Devils", "tb-lightning": "Tampa Bay Lightning", "ducks": "Anaheim Ducks", "anaheim-ducks": "Anaheim Ducks", "anaheim": "Anaheim Ducks", "bruins": "Boston Bruins", "boston-bruins": "Boston Bruins", "boston": "Boston Bruins", "sabres": "Buffalo Sabres", "buffalo-sabres": "Buffalo Sabres", "buffalo": "Buffalo Sabres", "flames": "Calgary Flames", "calgary-flames": "Calgary Flames", "calgary": "Calgary Flames", "hurricanes": "Carolina Hurricanes", "carolina-hurricanes": "Carolina Hurricanes", "carolina": "Carolina Hurricanes", "blackhawks": "Chicago Blackhawks", "chicago-blackhawks": "Chicago Blackhawks", "chicago": "Chicago Blackhawks", "avalanche": "Colorado Avalanche", "colorado-avalanche": "Colorado Avalanche", "colorado": "Colorado Avalanche", "blue-jackets": "Columbus Blue Jackets", "columbus-blue-jackets": "Columbus Blue Jackets", "columbus": "Columbus Blue Jackets", "stars": "Dallas Stars", "dallas-stars": "Dallas Stars", "dallas": "Dallas Stars", "red-wings": "Detroit Red Wings", "detroit-red-wings": "Detroit Red Wings", "detroit": "Detroit Red Wings", "oilers": "Edmonton Oilers", "edmonton-oilers": "Edmonton Oilers", "edmonton": "Edmonton Oilers", "panthers": "Florida Panthers", "florida-panthers": "Florida Panthers", "florida": "Florida Panthers", "kings": "Los Angeles Kings", "los-angeles-kings": "Los Angeles Kings", "los-angeles": "Los Angeles Kings", "wild": "Minnesota Wild", "minnesota-wild": "Minnesota Wild", "minnesota": "Minnesota Wild", "canadiens": "Montreal Canadiens", "montreal-canadiens": "Montreal Canadiens", "montreal": "Montreal Canadiens", "predators": "Nashville Predators", "nashville-predators": "Nashville Predators", "nashville": "Nashville Predators", "devils": "New Jersey Devils", "new-jersey-devils": "New Jersey Devils", "new-jersey": "New Jersey Devils", "islanders": "New York Islanders", "new-york-islanders": "New York Islanders", "rangers": "New York Rangers", "new-york-rangers": "New York Rangers", "senators": "Ottawa Senators", "ottawa-senators": "Ottawa Senators", "ottawa": "Ottawa Senators", "flyers": "Philadelphia Flyers", "philadelphia-flyers": "Philadelphia Flyers", "philadelphia": "Philadelphia Flyers", "penguins": "Pittsburgh Penguins", "pittsburgh-penguins": "Pittsburgh Penguins", "pittsburgh": "Pittsburgh Penguins", "sharks": "San Jose Sharks", "san-jose-sharks": "San Jose Sharks", "san-jose": "San Jose Sharks", "kraken": "Seattle Kraken", "seattle-kraken": "Seattle Kraken", "seattle": "Seattle Kraken", "blues": "St. Louis Blues", "st-louis-blues": "St. Louis Blues", "st-louis": "St. Louis Blues", "lightning": "Tampa Bay Lightning", "tampa-bay-lightning": "Tampa Bay Lightning", "tampa-bay": "Tampa Bay Lightning", "maple-leafs": "Toronto Maple Leafs", "toronto-maple-leafs": "Toronto Maple Leafs", "toronto": "Toronto Maple Leafs", "mammoth": "Utah Mammoth", "utah-mammoth": "Utah Mammoth", "utah": "Utah Mammoth", "canucks": "Vancouver Canucks", "vancouver-canucks": "Vancouver Canucks", "vancouver": "Vancouver Canucks", "golden-knights": "Vegas Golden Knights", "vegas-golden-knights": "Vegas Golden Knights", "vegas": "Vegas Golden Knights", "capitals": "Washington Capitals", "washington-capitals": "Washington Capitals", "washington": "Washington Capitals", "jets": "Winnipeg Jets", "winnipeg-jets": "Winnipeg Jets", "winnipeg": "Winnipeg Jets"};
  const NBA_FULL = {"portland-tbl": "Portland Trail Blazers", "hawks": "Atlanta Hawks", "atlanta": "Atlanta Hawks", "atlanta-hawks": "Atlanta Hawks", "boston-celtics": "Boston Celtics", "celtics": "Boston Celtics", "boston": "Boston Celtics", "nets": "Brooklyn Nets", "brooklyn": "Brooklyn Nets", "brooklyn-nets": "Brooklyn Nets", "charlotte": "Charlotte Hornets", "charlotte-hornets": "Charlotte Hornets", "hornets": "Charlotte Hornets", "bulls": "Chicago Bulls", "chicago": "Chicago Bulls", "chicago-bulls": "Chicago Bulls", "cavaliers": "Cleveland Cavaliers", "cleveland-cavaliers": "Cleveland Cavaliers", "cleveland": "Cleveland Cavaliers", "mavericks": "Dallas Mavericks", "dallas": "Dallas Mavericks", "dallas-mavericks": "Dallas Mavericks", "denver-nuggets": "Denver Nuggets", "nuggets": "Denver Nuggets", "denver": "Denver Nuggets", "detroit": "Detroit Pistons", "detroit-pistons": "Detroit Pistons", "pistons": "Detroit Pistons", "warriors": "Golden State Warriors", "golden-state": "Golden State Warriors", "golden-state-warriors": "Golden State Warriors", "houston": "Houston Rockets", "houston-rockets": "Houston Rockets", "rockets": "Houston Rockets", "indiana": "Indiana Pacers", "pacers": "Indiana Pacers", "indiana-pacers": "Indiana Pacers", "la-clippers": "LA Clippers", "clippers": "LA Clippers", "los-angeles-clippers": "LA Clippers", "los-angeles-lakers": "Los Angeles Lakers", "lakers": "Los Angeles Lakers", "memphis-grizzlies": "Memphis Grizzlies", "grizzlies": "Memphis Grizzlies", "memphis": "Memphis Grizzlies", "heat": "Miami Heat", "miami": "Miami Heat", "miami-heat": "Miami Heat", "bucks": "Milwaukee Bucks", "milwaukee-bucks": "Milwaukee Bucks", "milwaukee": "Milwaukee Bucks", "minnesota-timberwolves": "Minnesota Timberwolves", "minnesota": "Minnesota Timberwolves", "timberwolves": "Minnesota Timberwolves", "pelicans": "New Orleans Pelicans", "new-orleans-pelicans": "New Orleans Pelicans", "new-orleans": "New Orleans Pelicans", "knicks": "New York Knicks", "new-york-knicks": "New York Knicks", "new-york": "New York Knicks", "thunder": "Oklahoma City Thunder", "oklahoma-city-thunder": "Oklahoma City Thunder", "oklahoma-city": "Oklahoma City Thunder", "magic": "Orlando Magic", "orlando-magic": "Orlando Magic", "orlando": "Orlando Magic", "76ers": "Philadelphia 76ers", "philadelphia-76ers": "Philadelphia 76ers", "philadelphia": "Philadelphia 76ers", "phoenix-suns": "Phoenix Suns", "phoenix": "Phoenix Suns", "suns": "Phoenix Suns", "portland-trail-blazers": "Portland Trail Blazers", "portland": "Portland Trail Blazers", "trail-blazers": "Portland Trail Blazers", "kings": "Sacramento Kings", "sacramento": "Sacramento Kings", "sacramento-kings": "Sacramento Kings", "spurs": "San Antonio Spurs", "san-antonio": "San Antonio Spurs", "san-antonio-spurs": "San Antonio Spurs", "raptors": "Toronto Raptors", "toronto-raptors": "Toronto Raptors", "toronto": "Toronto Raptors", "utah-jazz": "Utah Jazz", "utah": "Utah Jazz", "jazz": "Utah Jazz", "washington-wizards": "Washington Wizards", "wizards": "Washington Wizards", "washington": "Washington Wizards", "la-lakers": "Los Angeles Lakers", "l-a-lakers": "Los Angeles Lakers", "l-a-clippers": "LA Clippers", "sixers": "Philadelphia 76ers", "blazers": "Portland Trail Blazers", "cavs": "Cleveland Cavaliers", "mavs": "Dallas Mavericks", "wolves": "Minnesota Timberwolves", "t-wolves": "Minnesota Timberwolves", "okc": "Oklahoma City Thunder", "gsw": "Golden State Warriors", "ny-knicks": "New York Knicks", "philadelphia-sixers": "Philadelphia 76ers"};
  /* ---------- rules sent over the air (feed.rules, also state/rules.json in the feed repo) ----------
   * { comps: [[pattern, flags, name]], codes: { competition: { CODE: name } }, names: { slug: name }, compNames: { competition: { slug: name } } }
   * New guide spellings and short codes are fixed without a new app release. */
  A.__CLUB_CODES = CLUB_CODES;   // read by the audit script
  A.addCleanRules = (r) => {
    if (!r || typeof r !== 'object') return;
    (r.comps || []).forEach(([p, f, v]) => { try { COMP_FIX.unshift([new RegExp(p, f || 'i'), v]); } catch (e) { /* bad pattern: skip */ } });
    Object.entries(r.codes || {}).forEach(([k, m]) => { CLUB_CODES[k.toLowerCase()] = Object.assign(CLUB_CODES[k.toLowerCase()] || {}, m); });
    Object.assign(SHORT, r.names || {});
    Object.entries(r.compNames || {}).forEach(([k, m]) => { COMP_NAMES[k.toLowerCase()] = Object.assign(COMP_NAMES[k.toLowerCase()] || {}, m); });
  };
  /* ---------- short codes from one guide ("LEIN v SAL") matched to the same match spelled out by another
   * guide at about the same time ("Leinster v Sale Sharks") – codes never need listing by hand ---------- */
  const isCode = (x) => /^[A-Z][A-Z0-9]{1,4}$/.test(String(x || ''));
  const WEAK = new Set(['fc', 'afc', 'cf', 'sc', 'cd', 'ac', 'as', 'fk', 'sk', 'club', 'de', 'the', 'rugby', 'united', 'city']);
  const codeFits = (code, name) => {
    const c = code.toLowerCase(); const w = slug(name).split('-').filter(Boolean); const k = w.filter((x) => !WEAK.has(x));
    const init = w.map((x) => x[0]).join(''); const init2 = k.map((x) => x[0]).join('');
    const sub = (txt) => { if (!txt || txt[0] !== c[0]) return false; let i = 0; for (const ch of txt) if (ch === c[i]) i++; return i === c.length; };
    return k.some((x) => x.startsWith(c)) || w.join('').startsWith(c) || init === c || init2 === c || (c.length >= 3 && init.startsWith(c)) || (c.length >= 3 && (sub(k.join('')) || sub(w.join(''))));
  };
  const nameFits = (a, b) => { const x = slug(a); const y = slug(b); if (x === y || (x.length >= 4 && y.length >= 4 && (x.startsWith(y) || y.startsWith(x) || x.includes(y) || y.includes(x)))) return true;
    /* "Atletico Madrid" = "Atlético de Madrid", "PSV" = "PSV Eindhoven": every word of the shorter name is in the longer one */
    const W = (z) => z.split('-').filter((w) => w && !WEAK.has(w) && !/^(de|del|la|le|of|und|fk|sc|cf|vfb|afc|rfc|rugby)$/.test(w));
    const wa = W(x), wb = W(y); const [sh, lo] = wa.length <= wb.length ? [wa, wb] : [wb, wa];
    if (sh.length && sh.every((w) => lo.includes(w))) return true;
    /* "S Bratislava" = "Slovan Bratislava", "C Palace" = "Crystal Palace": same last word, first word cut to its initial */
    const p = x.split('-'), q = y.split('-'); if (p.length < 2 || q.length < 2) return false;
    return p[p.length - 1] === q[q.length - 1] && p[p.length - 1].length >= 4 && p[0][0] === q[0][0] && (p[0].length === 1 || q[0].length === 1); };
  const sideFits = (a, b) => (isCode(a) && !isCode(b) ? codeFits(a, b) : nameFits(a, b));
  A.resolveCodes = (events) => {
    const full = events.filter((e) => e.home && e.away && !isCode(e.home) && !isCode(e.away));
    for (const e of events) {
      if (!e.home || !e.away || !(isCode(e.home) || isCode(e.away))) continue;
      const t = +new Date(e.start);
      const hits = full.filter((f) => f !== e && f.sport === e.sport && Math.abs(+new Date(f.start) - t) <= 75 * 60e3 && sideFits(e.home, f.home) && sideFits(e.away, f.away));
      const names = [...new Set(hits.map((f) => f.home + '|' + f.away))];
      if (names.length === 1) { [e.home, e.away] = names[0].split('|'); e.detail = `${e.home} v ${e.away}`; }
      else if (names.length > 1) { const best = names.sort((x, y) => y.length - x.length)[0].split('|');   // several spellings of one match: the fullest
        if (names.every((n) => { const [h, a2] = n.split('|'); return nameFits(h, best[0]) && nameFits(a2, best[1]); })) { [e.home, e.away] = best; e.detail = `${e.home} v ${e.away}`; } }
    }
    /* one spelling per match across guides ("S Bratislava v Shakhtar" → "Slovan Bratislava v Shakhtar Donetsk") so they merge into one listing */
    const named = events.filter((e) => e.home && e.away && !isCode(e.home) && !isCode(e.away));
    for (const e of named) {
      const t = +new Date(e.start);
      const sib = named.filter((f) => f !== e && f.sport === e.sport && Math.abs(+new Date(f.start) - t) <= 75 * 60e3 && nameFits(e.home, f.home) && nameFits(e.away, f.away));
      const best = sib.concat(e).sort((x, y) => (y.home.length + y.away.length) - (x.home.length + x.away.length))[0];
      if (best !== e && best.home.length + best.away.length > e.home.length + e.away.length) { e.home = best.home; e.away = best.away; e.detail = `${e.home} v ${e.away}`; }
    }
    return events;
  };
  A.isTeamCode = isCode;
  A.slugTitle = (d) => slug(String(d || '').replace(/\s+vs?\.?\s+/i, ' v '));
  /* ---------- LiveSoccerTV competition pages (e.g. /competitions/uganda/super-league/): kick-off (epoch ms in
   * the page), teams and the TV channels listed under each match → events on our channel ids ---------- */
  const LST_CH = [[/sanyuka/i, 'st-sanyuka'], [/\bubc\b/i, 'fta-ubc'], [/startimes sports? premium/i, 'st-sports-premium'], [/startimes sports? arena/i, 'st-sports-arena'],
    [/startimes sports? life/i, 'st-sports-life'], [/startimes sports? focus/i, 'st-sports-focus'], [/startimes world football/i, 'st-world-football'],
    [/azam sports ?(\d)/i, (m) => 'azam-' + m[1]], [/sporty ?tv/i, 'sportytv'], [/espn 2/i, 'espn2'], [/^espn\b/i, 'espn']];
  A.LST_CH = LST_CH;
  A.parseLiveSoccerTV = (html, comp, now = Date.now()) => {
    const out = [];
    for (const r0 of String(html).split(/<tr [^>]*class="matchrow/).slice(1)) {
      const r = r0.split('</tr>')[0];
      const dv = /dv=['"](\d{12,14})['"]/.exec(r); const m = /<a href="\/match\/[^"]+" title="([^"]+)"/.exec(r); if (!dv || !m) continue;
      const t = +dv[1]; if (t < now - 3 * 3600e3) continue;   // finished
      const names = [...r.matchAll(/<a href="\/channels\/[^"]*" title="([^"]+)"/g)].map((x) => x[1]);
      const ids = [...new Set(names.map((n) => { for (const [re, id] of LST_CH) { const k = re.exec(n); if (k) return typeof id === 'function' ? id(k) : id; } return null; }).filter(Boolean))];
      if (!ids.length) continue;
      const [home, away] = m[1].replace(/&amp;/g, '&').split(/\s+vs\.?\s+/i); if (!home || !away) continue;
      out.push({ start: new Date(t).toISOString(), end: new Date(t + 115 * 60e3).toISOString(), sport: 'football', comp, detail: `${home.trim()} v ${away.trim()}`, home: home.trim(), away: away.trim(), channels: ids, status: 'L', src: 'guide:livesoccertv', via: 'LiveSoccerTV' });
    }
    return out;
  };
  /* ---------- SuperSport media schedule (wsd.supersport.com/media/ms_schedule.asp): one table row per channel
   * showing: date · sport · competition · title · start · end · channel (CODE) · L/D/R. Only L (live) rows are used.
   * Times are South African (UTC+2) unless the caller passes another offset. ---------- */
  const SSM_CH = [[/m[aá]ximo ?2/, 'ss-maximo-2'], [/m[aá]ximo/, 'ss-maximo-1'], [/premier league/, 'ss-premier-league'], [/la ?liga/, 'ss-laliga'], [/football plus/, 'ss-football-plus'],
    [/kick ?off/, 'ss-kickoff'], [/^(supersport )?football\b/, 'ss-football'], [/action/, 'ss-action'], [/extra ?2/, 'ss-extra-2'], [/extra/, 'ss-extra-1'], [/rugby/, 'ss-rugby'], [/cricket/, 'ss-cricket'],
    [/golf/, 'ss-golf'], [/tennis/, 'ss-tennis'], [/motorsport/, 'ss-motorsport'], [/blitz/, 'ss-blitz'], [/grandstand/, 'ss-grandstand'], [/events/, 'ss-events'], [/wwe/, 'ss-wwe'], [/swahili/, 'ss-swahili'],
    [/awsn|women/, 'awsn'], [/^(supersport )?africa\b/, 'ss-africa'], [/espn ?2/, 'espn2'], [/^espn\b/, 'espn']];
  A.ssMediaChannel = (name) => { const n = String(name).replace(/&nbsp;/g, ' ').replace(/\s*\([^)]*\)\s*$/, '').toLowerCase().replace(/\s+(africa|nigeria|sa|south africa|west africa|east africa|canal\+|portuguese|portugal|mozambique|angola|ghana|kenya)$/g, '').trim();
    for (const [re, id] of SSM_CH) if (re.test(n)) return id; return null; };
  const ssmSport = (sp, comp) => { const x = (sp + ' ' + comp).toLowerCase();
    if (/football|soccer/.test(x) && !/american|nfl/.test(x)) return 'football'; if (/nfl|american football/.test(x)) return 'nfl';
    for (const k of ['rugby', 'cricket', 'tennis', 'golf', 'basketball', 'boxing', 'athletics', 'cycling', 'netball', 'hockey', 'volleyball', 'handball']) if (x.includes(k)) return k;
    if (/formula 1|\bf1\b/.test(x)) return 'f1'; if (/motogp/.test(x)) return 'motogp'; if (/wrestl|wwe/.test(x)) return 'wwe'; if (/\bufc\b/.test(x)) return 'ufc'; if (/mma|efc/.test(x)) return 'mma';
    return 'other'; };
  A.parseSSMedia = (html, offsetH = 2) => {
    const cell = (x) => x.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
    const map = new Map();
    for (const r of String(html).split(/<tr[^>]*class="txt_black_10"[^>]*>/).slice(1)) {
      const td = [...r.split('</tr>')[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => cell(m[1])); if (td.length < 8) continue;
      const [date, sport, comp, title, t0, t1, chName, type] = td; if (type !== 'L' || /^(supersport|news|magazine)/i.test(sport)) continue;
      const ch = A.ssMediaChannel(chName); if (!ch) continue;
      const dm = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date); const tm = /^(\d{1,2}):(\d{2})$/.exec(t0); const te = /^(\d{1,2}):(\d{2})$/.exec(t1); if (!dm || !tm) continue;
      const start = Date.UTC(+dm[1], +dm[2] - 1, +dm[3], +tm[1] - offsetH, +tm[2]); let end = te ? Date.UTC(+dm[1], +dm[2] - 1, +dm[3], +te[1] - offsetH, +te[2]) : start + 2 * 3600e3; if (end <= start) end += 864e5;
      const detail = title.replace(/\b([A-Z])([A-Z])([a-z]{2,})/g, (m, x, y, z) => x + y.toLowerCase() + z).replace(/^(matchday|round|week|game ?week|quarter-?final|semi-?final|final|group [a-z]|play-?off|last 16)[^:]*:\s*/i, '').trim() || title;
      const k = start + '|' + detail.toLowerCase(); const prev = map.get(k);
      if (prev) { if (!prev.channels.includes(ch)) prev.channels.push(ch); continue; }
      map.set(k, { start: new Date(start).toISOString(), end: new Date(end).toISOString(), sport: ssmSport(sport, comp), comp, detail, channels: [ch], status: 'L', src: 'guide:supersport', via: 'SuperSport media schedule' });
    }
    return [...map.values()];
  };
  /* competitions read from LiveSoccerTV (page path → competition name) */
  A.LST_PAGES = [['uganda/super-league', 'Uganda Premier League']];
  A.cleanEvent = (ev) => {
    if (ev.home) ev.home = String(ev.home).replace(/^(grand )?(final|semi-?final|quarter-?final|play-?off|round \d+|match \d+)\s*[|:·-]\s*/i, '');
    if (ev.detail) ev.detail = String(ev.detail).replace(/^(grand )?(final|semi-?final|quarter-?final|play-?off|round \d+)\s*\|\s*/i, '');
    if (/\bIHOC\b|nkosi cup|indoor hockey|hockey/i.test(ev.comp || '') && ev.sport === 'football') ev.sport = 'hockey';
    if (!ev) return ev;
    let comp = String(ev.comp || '').trim(); let detail = String(ev.detail || '').trim();
    for (const [re, v] of COMP_FIX) if (re.test(comp)) { comp = v; break; }
    /* "Legends Cup '26 Arsenal v Harambee" arrives with no separator: the year tag splits competition and match */
    if (/ v(s\.?)? /i.test(comp) || comp === detail) { const m = /^(.*?)\s+'?(\d{2}(?:\/\d{2})?|\d{4}(?:\/\d{2,4})?)\s+(.+ v(?:s\.?)? .+)$/i.exec(detail); if (m) { comp = m[1].trim(); detail = m[3].trim(); for (const [re, v] of COMP_FIX) if (re.test(comp)) { comp = v; break; } } }
    /* generic categories that hide the real event */
    if (/^boxing$/i.test(comp) && /one friday fights/i.test(detail)) { comp = 'ONE Friday Fights'; detail = detail.replace(/^one friday fights\s*/i, '') || 'ONE Friday Fights'; }
    if (/^padel$/i.test(comp) && /premier padel/i.test(detail)) { comp = 'Premier Padel'; detail = detail.replace(/^premier padel\s*[-·:]?\s*/i, '') || 'Day sessions'; }
    if (/^tennis$/i.test(comp) && /atp finals|nitto/i.test(detail)) { comp = 'ATP Finals'; }
    if (/^tennis$|^atp finals$/i.test(comp)) detail = detail.replace(/^M(\d)\b\s*-?\s*(nitto atp finals.*)?$/i, 'Match $1');
    if (ev.sport === 'f1' || /formula 1|^f1\b/i.test(comp)) for (const [re, v] of F1_PT) detail = detail.replace(re, v);
    /* sport */
    let sport = ev.sport || 'other';
    /* the competition decides; the title only when the competition is a bare category ("Handball", "Boxing") */
    const generic = !comp || /^(football|soccer|sport|sports|other|boxing|tennis|handball|padel|basketball|motorsport)$/i.test(comp);
    const hay = generic ? comp + ' ' + detail : comp;
    for (const [re, v] of SPORT_FIX) if (re.test(hay)) { if (!(v === 'basketball' && sport === 'nfl')) sport = v; break; }
    /* teams */
    let home = ev.home, away = ev.away; let us = false;
    if (!home && detail) {
      const at = / @ /.exec(detail);
      if (at) { us = true; away = detail.slice(0, at.index).trim(); home = detail.slice(at.index + 3).trim(); }
      else { const m = / v(?:s\.?)? /i.exec(detail); if (m) { home = detail.slice(0, m.index).trim(); away = detail.slice(m.index + m[0].length).trim(); } }
    }
    if (home && away) {
      const table = CLUB_CODES[clubTable(comp)] || (sport === 'basketball' && /nba/i.test(comp) ? CLUB_CODES.nba : null);
      const nat = !table && NATIONAL.test(comp);
      let stage = '';
      const fix = (t) => {
        let x = String(t).trim();
        const p = /\s*\(([^)]*)\)\s*$/.exec(x); if (p && /\s/.test(p[1])) { stage = stage || p[1]; x = x.slice(0, p.index); }                // "Patriots (Munich Game)"
        const cs = /\s+((?:\d(?:st|nd|rd|th)\s+)?(?:odi|t20i?|test|youth odi)(?:\s+d\d)?)$/i.exec(x); if (cs) { stage = stage || cs[1].replace(/\bd(\d)\b/i, 'Day $1'); x = x.slice(0, cs.index); }  // "England 1st ODI"
        x = x.replace(/(\D)\d+-$/, '$1').trim();                                                                             // "Giants2-"
        const cp = slug(comp); const sx = slug(x); if (cp && sx.startsWith(cp + '-')) x = x.slice(x.toLowerCase().indexOf(comp.toLowerCase()) + comp.length).replace(/^\s*'?\d{2}\s*/, '').trim() || x;   // "Legends Cup '26 Arsenal"
        const code = /^[A-ZÍ]{2,4}$/.test(x) ? x : null;
        if (code && table && table[code]) return table[code];
        if (code && nat && PT[code]) return PT[code];
        if (code && sport === 'cricket' && CRICKET[code]) return CRICKET[code];
        if (sport === 'basketball' && /\bnba\b/i.test(comp) && NBA_FULL[slug(x)]) return NBA_FULL[slug(x)];
        if (sport === 'hockey' && NHL_FULL[slug(x)]) return NHL_FULL[slug(x)];
        return (sport === 'football' && (compNames(comp)[slug(x)] || SHORT[slug(x)])) || (sport === 'basketball' && /^l-?a-lakers$/.test(slug(x)) ? 'Los Angeles Lakers' : x);
      };
      const h = fix(home), a = fix(away);
      if (h !== home || a !== away || stage) {
        detail = us ? `${a} @ ${h}` : `${h} v ${a}`;
        if (stage && !comp.toLowerCase().includes(stage.toLowerCase())) comp = `${comp} · ${stage}`;
      }
      home = h; away = a;
    }
    return Object.assign(ev, { comp, detail, sport, home, away });
  };
  if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? (window.ASBH = window.ASBH || {}) : (globalThis.ASBH = globalThis.ASBH || {}));
