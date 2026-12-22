'use strict';

const AI_KNOWLEDGE = [
    {
        keywords: ['language', 'languages', 'code in', 'program'],
        answer: "He's most comfortable in **Python, JavaScript, and SQL**, with working experience in TypeScript, HTML/CSS, MATLAB, and Next.js. Python is his go-to for data work; JS/Next.js for full-stack projects."
    },
    {
        keywords: ['skill', 'skills', 'tech stack', 'technolog', 'tools', 'know'],
        answer: "His stack spans a few areas: **Languages and SQL** — Python, SQL (CTEs, window functions, joins), JavaScript, TypeScript, HTML/CSS, MATLAB. **Data and ML** — Pandas, NumPy, Matplotlib, PostgreSQL, SQLAlchemy, relational schema design, data cleaning, scikit-learn, XGBoost, LightGBM, SHAP, MLflow, and Jupyter. **BI and web** — Tableau, Power BI, Excel (PivotTables and Power Query), Recharts, REST APIs, FastAPI, Next.js, NextAuth.js, and Vercel. **Tools** — Docker, Cloudflare Workers AI, Codex, Claude Code, Git, GitHub, VS Code, Adobe Creative Suite, and CAD tools like Fusion 360 and AutoCAD."
    },
    {
        keywords: ['name', 'year'],
        answer: "I’m **Nilkanth Patel**, a **Computer Engineering** student at **Rutgers University–New Brunswick**. I build data products, including NBA forecasts and flight-delay analysis tools."
    },
    {
        keywords: ['react', 'next.js', 'nextjs', 'frontend', 'front-end', 'web dev'],
        answer: "His main frontend work is in **Next.js** — the Spotify Personality app used 3 custom Next.js API routes with NextAuth.js for OAuth, deployed on Vercel."
    },
    {
        keywords: ['project', 'projects', 'built', 'build', 'portfolio'],
        answer: "He's built **Courtside**, an NBA forecasting platform, as well as a full-stack **Spotify Personality** web app (Next.js + Spotify OAuth), a **Flight Delay & Airline Performance** analytics pipeline on 5.2M+ flights (Python/PostgreSQL/Tableau), a 3D-printed **Universal Toy Car**, and a **Heat Transfer Analysis** project in MATLAB. Ask about any one by name for more detail."
    },
    {
        keywords: ['spotify'],
        answer: "**Spotify Personality** is a full-stack music-personality app — Spotify OAuth 2.0 login, 3 custom Next.js API routes processing top artists/tracks/playlists, and a responsive multi-page UI on Vercel that maps listening history to 8 personality archetypes."
    },
    {
        keywords: ['flight', 'airline', 'delay', 'tableau', 'data analysis', 'data analyst'],
        answer: "The **Flight Delay & Airline Performance** project analyzed 5.2M+ U.S. flights from BTS government data — normalized PostgreSQL schema, 8 advanced SQL queries, and a 3-page Tableau dashboard. Key finding: Late Aircraft delays drove 41.2% of disruptions across 6 major carriers."
    },
    {
        keywords: ['toy car', 'car', 'id3ea', 'universal design'],
        answer: "The **Universal Toy Car** was a 4-person team project — a 3D-printed electromechanical toy car built in Fusion 360 and printed on a Bambu Lab, meeting 100% of the ID3EA course's universal-design specs."
    },
    {
        keywords: ['heat transfer', 'heat', 'thermal', 'matlab'],
        answer: "For **Heat Transfer Analysis**, he led a 5-person team through six experimental trials comparing conductive heat transfer across metal/nonmetal stacks, validating results against MATLAB-modeled simulations."
    },
    {
        keywords: ['experience', 'work', 'job', 'career', 'intern', 'internship'],
        answer: "He's currently **Center Director** at Code Ninjas, running 8–10 class blocks a week and managing 4–7 Senseis, after starting there as a **Coding Sensei**. Before that, he was an **Engineering Intern** at NJIT's STEMx program, cutting design iteration time from 2 weeks to 5 days."
    },
    {
        keywords: ['code ninjas', 'sensei', 'teach', 'teaching', 'director'],
        answer: "At **Code Ninjas** he's Center Director, overseeing a roster of 75–110 students and a team of 4–7 Senseis at a 7:1 student-to-instructor ratio. He started as a Coding Sensei teaching JavaScript and Godot through the CREATE curriculum."
    },
    {
        keywords: ['njit', 'stemx'],
        answer: "His NJIT STEMx internship (July 2024) focused on rapid prototyping, robotics, and electronics — he cut design iteration time from 2 weeks to 5 days and delivered 3 production-ready prototypes, presenting to 30+ peers and mentors."
    },
    {
        keywords: ['school', 'university', 'college', 'education', 'study', 'studying', 'gpa', 'major'],
        answer: "He's a **Computer Engineering** student at **Rutgers University** (expected May 2028), holding a 3.5/4.0 GPA and on the Dean's List, with the James and Edna Noe Endowed Scholarship."
    },
    {
        keywords: ['contact', 'email', 'reach', 'hire', 'linkedin', 'github', 'connect'],
        answer: "**Get in touch** through the [contact form](#contact), by [email](mailto:nilkanthpat23@gmail.com), or on [LinkedIn](https://www.linkedin.com/in/nilkanthpatel23/). My project code is on [GitHub](https://github.com/nilkanth-p23)."
    },
    {
        keywords: ['who', 'about', 'yourself', 'you'],
        answer: "He's a Computer Engineering student at Rutgers, currently Center Director at Code Ninjas, with hands-on experience in full-stack web dev, data analysis, and rapid prototyping. Ask me about his skills, projects, or experience for specifics."
    },
    {
        keywords: ['volunteer', 'off-tech', 'outside tech', 'community'],
        answer: "**Beyond tech**, he is actively involved in **community leadership and service**. Since July 2021, he has served as a **Youth Mentorship Leader** at **BAPS Shri Swaminarayan Sanstha** in Robbinsville, NJ, mentoring and teaching kids in grades 1–8. He also regularly supports local community initiatives, including **charity walkathons** and **tree-planting drives**."
    },
    {
        keywords: ['free-time', 'hobbies'],
        answer: "In his free time, he stays active by **playing basketball with friends** and following sports closely. He's a big **Los Angeles Lakers** fan, considers **LeBron James** his favorite player, and also tunes in to watch **football**. When unwinding, he's almost always listening to music—his favorite artists include **Drake**, **Don Toliver**, and **The Weeknd**."
    }
];

const AI_COURTSIDE = {
    overview: "His latest project is **[Courtside](#courtside)**, an NBA forecasting platform built on six seasons of data: 6,399 games and nearly 3 million play-by-play events. He ingested the data into PostgreSQL and engineered rolling team and player features in pandas. The Next.js app shows live win probabilities, game replays, and SHAP explanations, with a six-tool Cloudflare Workers AI analyst for game data and forecasts.",
    performance: "On held-out 2025–26 NBA data, **Courtside** predicted **67.5% of pregame winners** and reached **77.9% accuracy across sampled in-game states** using XGBoost and LightGBM. He tracked experiments in MLflow.",
    player: "For **Courtside**, he trained LightGBM models with prediction ranges for points, rebounds, and assists. The scoring model achieved a mean absolute error of **4.83 points**, a **2.7% improvement** over the 10-game rolling average baseline of 4.96 points."
};

const AI_SKILL_TOPICS = [
    {
        pattern: /\btypescript\b/,
        answer: "Yes. **TypeScript** is one of his programming skills alongside Python, SQL, JavaScript, HTML/CSS, and MATLAB."
    },
    {
        pattern: /\b(?:machine learning|ml|scikit[ -]learn|sklearn|xgboost|lightgbm|shap|mlflow)\b/,
        answer: "His machine-learning toolkit includes **scikit-learn, XGBoost, LightGBM, SHAP, and MLflow**. In Courtside, he used XGBoost and LightGBM for predictions, SHAP for explanations, and MLflow to track experiments."
    },
    {
        pattern: /\b(?:sqlalchemy|ctes?|window functions?|joins?|relational schema(?: design)?|data cleaning)\b/,
        answer: "His data engineering skills include **PostgreSQL, SQLAlchemy, relational schema design, and data cleaning**. He also uses SQL CTEs, window functions, and joins, including in his Flight Delay & Airline Performance Analysis."
    },
    {
        pattern: /\b(?:power\s*bi|pivot\s*tables?|power query|recharts|fastapi|rest apis?)\b/,
        answer: "His BI and web toolkit includes **Power BI, Excel (PivotTables and Power Query), Recharts, FastAPI, and REST APIs**, alongside Tableau, Next.js, and Vercel."
    },
    {
        pattern: /\b(?:docker|cloudflare(?: workers(?: ai)?)?|codex|claude(?: code)?)\b/,
        answer: "His developer toolkit includes **Docker, Cloudflare Workers AI, Codex, and Claude Code**. For Courtside, he built a Cloudflare Workers AI analyst with six tools and used Codex to develop and test the tool calls."
    }
];

const CHAT_INTENTS = [
    {
        keywords: ['internships', 'internship status', 'internship search', 'looking job', 'job search', 'looking work', 'roles applying', 'seeking internship', 'summer 2027', 'hiring', 'availability', 'data analyst internships', 'data science internships', 'data engineering internships'],
        answer: `**Summer 2027 internship search**
- I’m actively seeking internships in **Data Science, Data Analytics, and Data Engineering**.
- I’m building data and AI projects and preparing for technical interviews while studying Computer Engineering at Rutgers.`,
        next: ['Projects', 'Skills', 'Contact']
    },
    {
        keywords: ['interests', 'technical interests', 'passions', 'passionate', 'data storytelling', 'industry interests', 'automation', 'data products', 'companies use data', 'analyze data'],
        answer: `**Technical interests**
- Building data products that help people make decisions
- How companies collect, analyze, and use data across teams
- Applied machine learning, NBA analytics, and data storytelling`,
        next: ['Projects', 'Skills', 'Hobbies']
    },
    {
        keywords: ['hobbies', 'hobby', 'free time', 'outside tech', 'outside work', 'outside career', 'basketball', 'music', 'sports', 'personal interests', 'aerospace', 'aviation', 'travel', 'traveling', 'travelling', 'lakers', 'lebron', 'favorite player', 'nba fan', 'nba team'],
        answer: `**Outside tech**
- I play pickup basketball and follow the NBA. I’m a **Los Angeles Lakers** fan, and **LeBron James** is my favorite player.
- I’m interested in aerospace and commercial aviation, and I enjoy traveling and listening to music.
- My playlist includes Drake, Don Toliver, and The Weeknd.`,
        next: ['Interests', 'Projects', 'Education']
    },
    {
        keywords: ['skills', 'skill', 'stack', 'technical skills', 'tools', 'languages', 'frameworks', 'technology', 'programming'],
        answer: `**Technical skills**
- **Languages:** Python, JavaScript, TypeScript, SQL, HTML/CSS, MATLAB
- **Data & ML:** PostgreSQL, SQLAlchemy, pandas, NumPy, scikit-learn, XGBoost, LightGBM, SHAP, MLflow
- **BI & web:** Tableau, Power BI, Excel, FastAPI, Next.js, NextAuth.js, and Recharts
- **Tools:** Docker, Git, GitHub, Vercel, Cloudflare Workers AI, Codex, Claude Code, Fusion 360, AutoCAD`,
        next: ['Projects', 'Experience', 'Internships']
    },
    {
        keywords: ['projects', 'project', 'built', 'build', 'portfolio', 'work samples'],
        answer: `**Selected projects**
- **[Courtside](#courtside):** NBA win forecasts trained on 6,399 games. \`Python\` · \`XGBoost\` · \`Next.js\` · [GitHub](https://github.com/nilkanth-p23/nba-platform)
- **[Flight Delay Analysis](#flight-delay):** Compared delays across six carriers using eight SQL queries. \`PostgreSQL\` · \`Tableau\` · [GitHub](https://github.com/nilkanth-p23/flight-delay-analysis)
- **Spotify Personality:** Built eight listening profiles. \`Next.js\` · [GitHub](https://github.com/nilkanth-p23/spotify-personality)
- **Universal Toy Car:** 3D-printed an accessible electromechanical toy. \`Fusion 360\` · [GitHub](https://github.com/nilkanth-p23/universal-design-proj)
- **Heat Transfer Analysis:** Validated MATLAB simulations with six trials. [GitHub](https://github.com/nilkanth-p23/heat-transfer-project)`,
        next: ['Courtside', 'Flight Delay', 'Skills']
    },
    ...AI_KNOWLEDGE.filter((_, index) => ![0,1,4,16].includes(index)).map(entry => ({
        ...entry,
        keywords: entry.keywords.filter(word => !['you','about','who','intern','internship','job','career','hire','work','know','tableau','data analysis','data analyst','matlab','car'].includes(word)),
        next: ['Internships', 'Projects', 'Contact']
    }))
];

const CHAT_FALLBACK = {
    answer: 'I can help with these topics:\n- **Internships** and current availability\n- **Projects**, **skills**, and **experience**\n- **Education**, **interests**, **hobbies**, and **contact**',
    next: ['Internships', 'Projects', 'Skills']
};

const CHAT_STOP_WORDS = new Set('a an the i me my you your he him his she her they them their it is are was were am be do does did how what which where can could would should tell about for to of and in on at with please currently current'.split(' '));

function chatTokens(text) {
    return (text.toLowerCase().normalize('NFKD').match(/[a-z0-9]+/g) || [])
        .filter(word => !CHAT_STOP_WORDS.has(word));
}

function matchChatIntent(question) {
    const tokens = chatTokens(question);
    const normalized = tokens.join(' ');
    const personalNBA = /\b(fan|favorite|favourite|lakers|lebron|watch|follow|interest|interests)\b/.test(normalized);
    if (/\bnba\b/.test(normalized) && personalNBA && !/\b(courtside|forecast|prediction|model)\b/.test(normalized)) return CHAT_INTENTS[2];
    if (/\b(courtside|nba|latest project|newest project|most recent project)\b/.test(normalized)) {
        let answer = AI_COURTSIDE.overview;
        if (/\b(player|scoring|mae|rebounds|assists)\b/.test(normalized)) answer = AI_COURTSIDE.player;
        else if (/\b(accurate|accuracy|performance|results|metrics|well)\b/.test(normalized)) answer = AI_COURTSIDE.performance;
        else if (/\b(source|github|repo|repository)\b/.test(normalized)) answer = '[Courtside source code](https://github.com/nilkanth-p23/nba-platform)';
        return { answer, next: ['Projects', 'Skills', 'Internships'] };
    }

    let best = CHAT_FALLBACK;
    let bestScore = 1;
    for (const intent of CHAT_INTENTS) {
        let score = 0;
        for (const key of intent.keywords) {
            const words = chatTokens(key);
            if (!words.length) continue;
            const phrase = words.join(' ');
            if (normalized === phrase) score = Math.max(score, 12 + words.length);
            else if ((' ' + normalized + ' ').includes(' ' + phrase + ' ')) score = Math.max(score, 3 * words.length);
            else if (words.length > 1 && words.every(word => tokens.includes(word))) score = Math.max(score, 2 * words.length);
            else if (words.length === 1 && phrase.length > 4 && tokens.some(word => word === phrase + 's' || word + 's' === phrase)) score = Math.max(score, 2);
        }
        if (score > bestScore) {
            best = intent;
            bestScore = score;
        }
    }
    const technical = AI_SKILL_TOPICS.filter(topic => topic.pattern.test(normalized));
    if (technical.length && (best === CHAT_FALLBACK || best === CHAT_INTENTS[3])) {
        return { answer: technical.map(topic => '- ' + topic.answer).join('\n'), next: ['Skills', 'Projects', 'Experience'] };
    }
    return best;
}
