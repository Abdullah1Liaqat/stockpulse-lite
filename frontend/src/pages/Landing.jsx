import { Link } from "react-router-dom";

const ROUTES = {
    overview: "/overview",
    explore: "/explore",
    insights: "/insights",
    products: "/products",
    watchlist: "/watchlist",
    predictions: "/predictions",
    assistant: "/assistant",
    about: "/about",
};

const BAR_HEIGHTS = [58, 52, 66, 62, 78, 70, 64, 88, 104, 150, 205, 160];

const FEATURES = [
    { name: "Overview", to: ROUTES.overview, text: "Revenue, refunds, orders and the best-selling products at a glance." },
    { name: "Explore data", to: ROUTES.explore, text: "Filter by date, country or product and watch the table and charts change." },
    { name: "Insights", to: ROUTES.insights, text: "The main findings from the analysis, each written out in plain language." },
    { name: "Products", to: ROUTES.products, text: "Search one product to see its monthly history, its cancelled rate and a next-month estimate." },
    { name: "Watchlist", to: ROUTES.watchlist, text: "Products that sell far less than before, each with the reason it was flagged." },
    { name: "Predictions", to: ROUTES.predictions, text: "A next-month revenue estimate, always shown beside a simple baseline." },
    { name: "Assistant", to: ROUTES.assistant, text: "Ask about a number or about what a retail metric means." },
];

const LIMITS = [
    { title: "Revenue, not profit", text: "The dataset has no cost information, so the app shows revenue and never claims a profit." },
    { title: "Cancelled and returned are one group", text: "Both appear the same way in the data, so they are reported together and cannot be split." },
    { title: "The last month is incomplete", text: "Monthly charts and the forecast stop at the last full month." },
    { title: "A modest forecast", text: "In testing, the model did not beat a last-month baseline, so every estimate is shown next to that baseline." },
];

const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#315f45]";
const focusLight =
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const frame =
    "border-2 border-[#315f45] bg-white shadow-[8px_8px_0_#315f45]";

function TagIllustration() {
    return (
        <svg
            viewBox="-20 -90 360 490"
            role="img"
            aria-label="Illustration of a price tag with monthly bars that climb to a peak near the end of the year"
            className="mx-auto w-full max-w-sm rotate-3 overflow-visible"
        >
            <path
                d="M150 34 C150 -30 230 -50 310 -70"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <path
                d="M40 0 H260 L300 40 V360 Q300 380 280 380 H20 Q0 380 0 360 V40 Z"
                fill="#ffffff"
                stroke="#315f45"
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <circle cx="150" cy="34" r="11" fill="#315f45" stroke="#315f45" strokeWidth="3" />
            <text
                x="150"
                y="98"
                textAnchor="middle"
                fontSize="26"
                fontWeight="700"
                fill="#315f45"
                style={{ fontFamily: "var(--font-display)" }}
            >
                StockPulse
            </text>
            <line x1="28" y1="330" x2="272" y2="330" stroke="#315f45" strokeWidth="2" />
            {BAR_HEIGHTS.map((h, i) => (
                <rect
                    key={i}
                    x={33 + i * 20}
                    y={330 - h}
                    width="14"
                    height={h}
                    rx="2"
                    fill={i === 10 ? "#ffb627" : "#315f45"}
                />
            ))}
        </svg>
    );
}

function Sticker({ className, children }) {
    return (
        <span
            className={`absolute hidden rounded-full border-2 border-[#315f45] px-4 py-1.5 text-sm font-semibold text-[#315f45] sm:block ${className}`}
        >
            {children}
        </span>
    );
}

function DashboardMock() {
    return (
        <div aria-hidden="true" className={`overflow-hidden rounded-xl ${frame}`}>
            <div className="flex items-center gap-2 border-b-2 border-[#315f45] bg-paper px-4 py-3">
                <span className="h-3 w-3 rounded-full bg-marigold" />
                <span className="h-3 w-3 rounded-full bg-[#315f45]" />
                <span className="h-3 w-3 rounded-full bg-sage" />
            </div>
            <div className="grid grid-cols-[4.5rem_1fr] sm:grid-cols-[8rem_1fr]">
                <div className="space-y-3 border-r-2 border-line p-4">
                    {[70, 55, 80, 60, 75, 50].map((w, i) => (
                        <div
                            key={i}
                            className={`h-2.5 rounded-full ${i === 0 ? "bg-[#315f45]" : "bg-line"}`}
                            style={{ width: `${w}%` }}
                        />
                    ))}
                </div>
                <div className="space-y-5 p-4 sm:p-6">
                    <div className="grid grid-cols-3 gap-3">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="rounded-md border-2 border-line p-3">
                                <div className="h-2 w-2/3 rounded-full bg-line" />
                                <div className="mt-3 h-4 w-1/2 rounded-full bg-[#315f45]/80" />
                            </div>
                        ))}
                    </div>
                    <svg viewBox="0 0 300 110" className="w-full">
                        <polyline
                            points="0,92 30,82 60,87 90,62 120,67 150,47 180,52 210,32 240,22 270,42 300,12"
                            fill="none"
                            stroke="#315f45"
                            strokeWidth="3"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                        />
                        <line x1="0" y1="108" x2="300" y2="108" stroke="#d5dae5" strokeWidth="2" />
                    </svg>
                    <div className="grid grid-cols-2 gap-3">
                        {[0, 1].map((i) => (
                            <div key={i} className="space-y-2.5 rounded-md border-2 border-line p-3">
                                {[90, 70, 55, 40].map((w, j) => (
                                    <div
                                        key={j}
                                        className={`h-2.5 rounded-full ${j === 0 && i === 0 ? "bg-marigold" : "bg-line"}`}
                                        style={{ width: `${w}%` }}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ChatMock() {
    return (
        <div aria-hidden="true" className={`rounded-xl p-5 sm:p-7 ${frame}`}>
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#315f45] px-4 py-3 text-white">
                What does average order value mean?
            </div>
            <div className="mt-4 max-w-[92%] rounded-2xl rounded-bl-sm border-2 border-line px-4 py-3">
                <p className="leading-relaxed">
                    Average order value is revenue divided by the number of orders. It is measured per
                    order, not per customer.
                </p>
                <span className="mt-3 inline-block rounded-full bg-sage px-3 py-1 text-sm font-semibold">
                    Source: Average Order Value, Geckoboard
                </span>
            </div>
            <div className="ml-auto mt-6 max-w-[85%] rounded-2xl rounded-br-sm bg-[#315f45] px-4 py-3 text-white">
                Which products sold the most last quarter?
            </div>
            <div className="mt-4 max-w-[92%] rounded-2xl rounded-bl-sm border-2 border-line px-4 py-3">
                <div className="space-y-2.5">
                    {[85, 68, 52].map((w, i) => (
                        <div
                            key={i}
                            className={`h-2.5 rounded-full ${i === 0 ? "bg-[#315f45]" : "bg-line"}`}
                            style={{ width: `${w}%` }}
                        />
                    ))}
                </div>
                <span className="mt-3 inline-block rounded-full bg-sage px-3 py-1 text-sm font-semibold">
                    Computed from the transactions database
                </span>
            </div>
        </div>
    );
}

export default function Landing() {
    return (
        <div className="min-h-screen bg-paper font-body text-[#315f45]">
            <header className="sticky top-0 z-20 border-b border-white/15 bg-[#315f45] text-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <Link to="/" className={`font-display text-xl font-bold ${focusLight}`}>
                        StockPulse Lite
                    </Link>
                    <nav aria-label="Main" className="flex items-center gap-5 text-base font-semibold sm:gap-7">
                        <Link to={ROUTES.overview} className={`hover:underline ${focusLight}`}>Dashboard</Link>
                        <Link to={ROUTES.assistant} className={`hover:underline ${focusLight}`}>Assistant</Link>
                        <Link to={ROUTES.about} className={`hidden hover:underline sm:inline ${focusLight}`}>About</Link>
                    </nav>
                </div>
            </header>

            <main>
                <div className="bg-[#3f7558] text-white">
                    <section className="mx-auto grid max-w-6xl items-start gap-10 px-6 py-12 md:grid-cols-[1.25fr_0.75fr] md:py-20">
                        <div>
                            <h1 className="font-display text-[clamp(2.35rem,5vw,4.25rem)] font-bold leading-[1.04] tracking-tight">
                                Know what sells, what comes back, and what is slowing down.
                            </h1>
                            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-white/85 sm:text-xl">
                                Turn UK gift-retailer orders into a dashboard, a next-month revenue estimate,
                                and an assistant that answers from the data.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-4">
                                <Link
                                    to={ROUTES.overview}
                                    className={`rounded-md bg-marigold px-7 py-3.5 text-base font-semibold text-[#315f45] hover:bg-white ${focusLight}`}
                                >
                                    Open the dashboard
                                </Link>
                                <Link
                                    to={ROUTES.assistant}
                                    className={`rounded-md border-2 border-white px-7 py-3.5 text-base font-semibold text-white hover:bg-white hover:text-[#315f45] ${focusLight}`}
                                >
                                    Ask the assistant
                                </Link>
                            </div>
                        </div>
                        <div className="relative py-6">
                            <TagIllustration />
                            <Sticker className="left-0 top-16 -rotate-6 bg-white">Best sellers</Sticker>
                            <Sticker className="right-0 top-1/2 rotate-3 bg-sky">Cancelled or returned</Sticker>
                            <Sticker className="bottom-10 left-2 -rotate-3 bg-sage">Slowing down</Sticker>
                        </div>
                    </section>
                </div>

                <section className="bg-butter">
                    <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
                        <div>
                            <h2 className="font-display text-4xl font-bold leading-tight tracking-tight">
                                Filter, search and drill down.
                            </h2>
                            <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-[#315f45]/75">
                                Change the date range, country or product and every chart and table updates.
                                Open a single product to see its history, its cancelled rate and its
                                next-month estimate.
                            </p>
                            <Link
                                to={ROUTES.explore}
                                className={`mt-7 inline-block font-semibold underline underline-offset-4 hover:text-[#315f45] ${focus}`}
                            >
                                Explore the data
                            </Link>
                        </div>
                        <DashboardMock />
                    </div>
                </section>

                <div className="bg-sky">
                    <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-[1.2fr_0.8fr] lg:py-28">
                        <div className="order-2 lg:order-1">
                            <ChatMock />
                        </div>
                        <div className="order-1 lg:order-2">
                            <h2 className="font-display text-4xl font-bold leading-tight tracking-tight">
                                Ask in plain English.
                            </h2>
                            <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-[#315f45]/75">
                                Questions about a number are answered from the database, and every answer states
                                the exact dates it used. Questions about what a metric means are answered from
                                cited sources. Anything else gets an honest "not enough evidence".
                            </p>
                            <Link
                                to={ROUTES.assistant}
                                className={`mt-7 inline-block font-semibold underline underline-offset-4 hover:text-[#315f45] ${focus}`}
                            >
                                Try the assistant
                            </Link>
                        </div>
                    </section>
                </div>

                <section className="bg-white">
                    <div className="mx-auto max-w-6xl px-6 py-20">
                        <h2 className="font-display text-3xl font-bold tracking-tight">What is inside</h2>
                        <ul className="mt-8 divide-y divide-line border-y border-line">
                            {FEATURES.map((f) => (
                                <li key={f.name}>
                                    <Link
                                        to={f.to}
                                        className={`group grid gap-1 py-5 md:grid-cols-[12rem_1fr_auto] md:items-baseline md:gap-8 ${focus}`}
                                    >
                                        <span className="font-display text-xl font-semibold group-hover:text-[#315f45]">
                                            {f.name}
                                        </span>
                                        <span className="max-w-[40rem] text-[#315f45]/75">{f.text}</span>
                                        <span className="font-semibold underline decoration-transparent underline-offset-4 group-hover:text-[#315f45] group-hover:decoration-[#315f45]">
                                            Open
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section className="bg-sage">
                    <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:py-28">
                        <div className="self-start md:sticky md:top-28">
                            <h2 className="font-display text-4xl font-bold leading-tight tracking-tight">
                                What to keep in mind
                            </h2>
                            <p className="mt-4 max-w-[26rem] text-lg leading-relaxed text-[#315f45]/75">
                                The app says plainly what the data can and cannot show.
                            </p>
                        </div>
                        <div className="divide-y divide-[#315f45]/20 border-y border-[#315f45]/20">
                            {LIMITS.map((l) => (
                                <div key={l.title} className="py-6">
                                    <h3 className="font-display text-xl font-semibold">{l.title}</h3>
                                    <p className="mt-2 max-w-[32rem] leading-relaxed text-[#315f45]/80">{l.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="bg-[#315f45] text-white">
                    <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
                        <h2 className="font-display text-[clamp(2.2rem,5vw,3.75rem)] font-bold leading-tight tracking-tight">
                            Start with the overview.
                        </h2>
                        <p className="mt-5 max-w-[32rem] text-lg leading-relaxed text-white/85">
                            Every page reads from the same cleaned dataset, so the numbers agree wherever
                            you look.
                        </p>
                        <div className="mt-9 flex flex-wrap gap-4">
                            <Link
                                to={ROUTES.overview}
                                className={`rounded-md bg-marigold px-7 py-3.5 text-base font-semibold text-[#315f45] hover:bg-white ${focusLight}`}
                            >
                                Open the dashboard
                            </Link>
                            <Link
                                to={ROUTES.about}
                                className={`rounded-md border-2 border-white px-7 py-3.5 text-base font-semibold hover:bg-white hover:text-[#315f45] ${focusLight}`}
                            >
                                Read the methodology
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-10 text-base text-[#315f45]/75">
                <p>A semester project for Introduction to Data Science.</p>
                <a
                    href="https://github.com/Abdullah1Liaqat/stockpulse-lite"
                    className={`font-semibold underline underline-offset-4 hover:text-[#315f45] ${focus}`}
                >
                    View the code on GitHub
                </a>
            </footer>
        </div>
    );
}