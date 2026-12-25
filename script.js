const $ = (s) => document.querySelector(s);
const clock = () =>
  ($("time").textContent = new Date().toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  }));
clock();
setInterval(clock, 10000);
const { sin, cos, exp, pow, abs } = Math;
function path(c, pts, fill, stroke, width = 1) {
  c.beginPath();
  pts.forEach((p) => c.lineTo(...p));
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
// Geometric Brownian motion. Reusing the shocks isolates the effect of sigma.
let sample = 71,
  sigma = 0.2;
function simulate() {
  const canvas = $("#paths"),
    c = canvas.getContext("2d");
  let seed = sample;
  const uniform = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const normal = () =>
    Math.sqrt(-2 * Math.log(uniform())) * cos(2 * Math.PI * uniform());
  const paths = Array.from({ length: 256 }, () => {
    let z = 0;
    return Array.from({ length: 253 }, (_, day) => {
      if (day)
        z +=
          (0.06 - (sigma * sigma) / 2) / 252 +
          (sigma * normal()) / Math.sqrt(252);
      return z;
    });
  });
  const last = paths.map((p) => p[252]).sort((a, b) => a - b);
  const median = 50 * (exp(last[127]) + exp(last[128]));
  const x = (t) => 95 + t * 3.78,
    y = (v) => 388 - v * 550;
  const green = "#104436",
    orange = "#ef5222";
  c.clearRect(0, 0, 1400, 820);
  c.font = "34px Mono,monospace";
  c.fillStyle = green;
  c.fillText("MONTE CARLO  /  256 PATHS", 10, 39);
  c.textAlign = "right";
  c.fillText("1 YEAR", 1384, 39);
  c.textAlign = "left";
  for (let d = 0; d <= 252; d += 63) {
    path(
      c,
      [
        [x(d), 85],
        [x(d), 710],
      ],
      null,
      "#16463834",
      2,
    );
    c.fillText(
      ["0", "3M", "6M", "9M", "12M"][d / 63],
      x(d) - (d === 252 ? 42 : 16),
      767,
    );
  }
  for (const price of [60, 80, 100, 125, 160]) {
    const h = y(Math.log(price / 100));
    c.fillText(String(price), 9, h + 8);
    c.setLineDash([7, 8]);
    path(
      c,
      [
        [95, h],
        [1367, h],
      ],
      null,
      price === 100 ? "#164638aa" : "#16463840",
      2,
    );
    c.setLineDash([]);
  }
  c.save();
  c.beginPath();
  c.rect(88, 76, 1298, 641);
  c.clip();
  for (const p of paths)
    path(
      c,
      p.map((v, t) => [x(t), y(v)]),
      null,
      "#07554224",
      2.25,
    );
  const bins = Array(55).fill(0);
  for (const v of last) {
    const b = Math.floor((y(v) - 76) / 12);
    if (b >= 0 && b < bins.length) bins[b]++;
  }
  c.fillStyle = orange;
  bins.forEach((count, k) =>
    c.fillRect(1080, 76 + k * 12, (count * 280) / Math.max(...bins), 9),
  );
  const line = paths[0];
  path(
    c,
    line.map((v, t) => [x(t), y(v)]),
    null,
    "#fff8eb",
    11,
  );
  path(
    c,
    line.map((v, t) => [x(t), y(v)]),
    null,
    orange,
    6,
  );
  dot(c, x(252), y(line[252]), 11, orange);
  dot(c, 95, 388, 11, green);
  c.restore();
  c.fillStyle = green;
  c.fillText("END PRICES", 1150, 767);
  const desc =
    "At " +
    sigma * 100 +
    "% annual volatility, the median final price is " +
    median.toFixed(2) +
    " from a starting price of 100.";
  canvas.setAttribute("aria-label", desc);
  $("#simResult").textContent = desc;
  document
    .querySelectorAll("[data-vol]")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.vol === sigma));
}
document.querySelectorAll("[data-vol]").forEach(
  (b) =>
    (b.onclick = () => {
      sigma = Number(b.dataset.vol);
      simulate();
    }),
);
$("#regen").onclick = () => {
  sample += 17;
  simulate();
};
simulate();
document.fonts.ready.then(simulate);
function illustrations() {
  const [a, b, c] = Array.from(document.querySelectorAll(".art canvas"), (e) =>
    e.getContext("2d"),
  );
  for (let j = 0; j < 38; j++) {
    let line = [];
    for (let i = 0; i <= 440; i++) {
      let x = i * 2,
        y =
          314 +
          j * 5 -
          0.2 * x +
          32 * sin(i * 0.038 + j * 0.07) +
          17 * cos(i * 0.084) +
          6 * sin(i * 0.34) +
          4 * sin(i * 0.91) -
          85 * exp(-((i - 310) ** 2) / 1300) * cos(j * 0.06);
      line.push([x, y]);
    }
    path(a, line, null, j === 9 ? "#ff8653" : "#b9ebbb", j === 9 ? 5 : 1.6);
  }
  for (let j = 0; j < 11; j++) {
    let x = 85 + j * 59,
      y = 433 - j * 9,
      h = [63, 95, 155, 104, 70, 140, 223, 164, 112, 205, 236][j];
    let p = [x, y - h],
      q = [x + 47, y - h - 19],
      r = [x + 80, y - h],
      s = [x + 33, y - h + 19];
    path(b, [p, s, [x + 33, y + 19], [x, y], p], "#ed5424", "#472413", 2);
    path(b, [s, r, [x + 80, y], [x + 33, y + 19], s], "#442417", "#472413", 2);
    path(b, [p, q, r, s, p], "#ffdab0", "#472413", 2);
  }
  let seed = 43;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 2400; j++) {
    let k = j % 2,
      x = rand() + rand() + rand() - 1.5,
      y = rand() + rand() + rand() - 1.5;
    dot(
      c,
      263 + k * 300 + x * 199,
      312 - k * 59 + y * 103 - x * 59,
      2 + rand() * 4,
      k ? "#333594cb" : "#fbfaffde",
    );
  }
  path(
    c,
    [
      [330, 490],
      [515, 50],
    ],
    null,
    "#151644",
    3,
  );
}
illustrations();

// Recorded runs from the backtest integrity report. Changes are cumulative.
const runs = [
  [
    "Baseline",
    "107.76",
    "3.12",
    "21.42",
    "I charged just 0.01% per trade and allowed every eligible stock. A result this high made me check the engine first.",
  ],
  [
    "Costs",
    "100.78",
    "2.99",
    "21.60",
    "I raised trading costs to 0.25%. That shaved 6.98 percentage points off annual growth. Costs alone couldn’t explain the result.",
  ],
  [
    "₹1 cr floor",
    "99.27",
    "2.96",
    "21.59",
    "I added a minimum daily traded value of ₹1 crore. The small change suggests that even low-priced stocks could clear this floor.",
  ],
  [
    "Top 200",
    "56.78",
    "2.00",
    "24.83",
    "I kept only the 200 most traded stocks at each rebalance. Annual growth fell by 42.49 percentage points, the biggest change. The original strategy depended heavily on less traded names.",
  ],
  [
    "No size tilt",
    "49.71",
    "1.88",
    "20.36",
    "I removed the preference for smaller companies because I only had current share counts. Even this result is an optimistic upper bound. Historical membership is still missing.",
  ],
];
const cutoffs = [
  [
    "0.20",
    "14.4",
    "90.6",
    "0.248",
    "This catches about 91 of every 100 actual cases. Only about 14 of every 100 flags are correct, so a review team would investigate many false alarms.",
  ],
  [
    "0.50",
    "28.2",
    "68.0",
    "0.399",
    "At the default cutoff the model catches just over two thirds of cases. About 28 in every 100 flags are correct.",
  ],
  [
    "0.67",
    "39.0",
    "52.6",
    "0.448",
    "This gave the highest F1 in the notebook. Of 2,005 actual cases, the model found 1,055 and missed 950. It also flagged 1,649 of 27,995 people without the outcome.",
  ],
];
const github = "https://github.com/Sohail-Rasul/";
const projects = {
  qrp: [
    "Quant Research Platform",
    "quant-research-platform",
    "I built a backtester for Indian equities. When it more than doubled the portfolio each year on average, I stopped adding features and started checking the result.",
    `<h3>How the strategy works</h3><p>I loaded prices for 454 stocks from a snapshot of the NSE 500. Each month I ranked stocks against their peers using 63-day momentum, volatility and company size. I rewarded recent gains and penalised volatility and size. The top 20 got weights inversely proportional to their volatility, so steadier stocks received more capital.</p>
 <p>I used the previous close to decide what to buy and the next close to execute. The Python engine reads from PostgreSQL. The Streamlit dashboard calls the same function as the command-line runner.</p>
 <h3>Could the code see the future?</h3><p>I rewrote prices after a cutoff and checked every earlier trade. None changed. Other tests caught a real accounting bug. Buys could execute before the sales that funded them. I fixed the order of execution, included selling costs and repaired the passive benchmark. The cash fix left growth unchanged in a 40-stock regression test.</p>
 <h3>The comparison that changed my mind</h3><p>With the ₹1 crore floor, the strategy grew at 99.27% a year. Even five random portfolios averaged 46.82%. Simply buying equal amounts of the 374 stocks available at the start produced 58.83%, versus 33.29% for the Nifty 500.</p>
 <p>I had used today’s members to simulate the past. Companies that later disappeared could be missing entirely. The gap also reflects different weights, a small-cap rally and possibly dividends. It can’t tell me the exact size of survivorship bias.</p>
 <h3>What I’d test next</h3><p>The first trade landed on 3 April 2020, just after the COVID crash. I need other start dates, a separate test period, historical constituents, delisted prices and more realistic trading costs. The engine supports historical membership, but I still need the data. I wouldn’t use any of these returns as a forecast.</p>
 <a class="solid" href="${github}quant-research-platform/blob/main/Quant%20Research%20Platform%20Backtest%20Integrity%20Research%20Report.md">Read the full report ↗</a>`,
  ],
  book: [
    "Limit Order Book",
    "cpp-limit-order-book",
    "I wrote a single-stock matching engine in C++17. This browser version replays the same opening orders and lets you change what happens next.",
    `<h3>Why S3 goes first</h3><p>Submit the default buy for ten shares. S3 arrived last but asks only 100 ticks. It sells three shares first. S1 and S2 both ask 101, so the earlier order, S1, sells all five before S2 sells two. S2 stays on the book with two shares left.</p>
 <h3>Try a different limit</h3><p>Reset and buy ten at 100. The remaining seven wait as a bid because the next seller wants 101. Submit a sell at 99 and it trades at the resting buyer’s price of 100. Cancelling removes only the unfilled quantity.</p>
 <h3>What the engine covers</h3><p>The C++ tests cover partial fills, price and time priority, cancellation and invalid inputs. This JavaScript demo keeps orders in memory for one instrument. Refreshing clears your session.</p>`,
  ],
  risk: [
    "Credit Risk Classifier",
    "credit-risk-classifier",
    "I trained a model on 150,000 borrower records to flag people who would fall at least 90 days behind on a payment within two years.",
    `<h3>Why accuracy failed me</h3><p>Only 6.7% of records in Give Me Some Credit had the outcome. Predicting “no” every time would score 93.3% accuracy and catch nobody. I used a stratified 80/20 split, handled missing income and dependants, capped extreme values and gave the rare class more weight.</p>
 <h3>Ranking versus decisions</h3><p>Logistic regression scored 0.8596 ROC-AUC. XGBoost reached 0.8678, meaning it ranked the positive case higher in about 87% of random positive-negative pairs. The cutoff determines which scores trigger a flag.</p>
 <h3>Which cutoff wins?</h3><p>F1 combines precision and recall using their harmonic mean. It gives no monetary value to either mistake. Choosing a cutoff would require knowing the cost of missing a case and the cost of reviewing a false alarm. I’d validate the chosen cutoff on fresh data before relying on it.</p>`,
  ],
};
function explorer() {
  $(".panel").innerHTML =
    "<small>Notebook results / 30,000 test records</small><p>Choose a recorded XGBoost score cutoff. Lower values flag more people. Precision measures how many flags were correct. Recall measures how many actual cases were found.</p>";
  choose(
    cutoffs.map((r) => r[0]),
    (i) => {
      const [, a, b, c, note] = cutoffs[i];
      return (
        stats([
          ["Precision", a + "%"],
          ["Recall", b + "%"],
          ["F1", c],
        ]) +
        [
          ["Precision", a],
          ["Recall", b],
        ]
          .map(
            ([label, v]) =>
              `<div class="measure"><small>${label}</small><div class="bar"><div style="width:${v}%"></div></div><small>${v}%</small></div>`,
          )
          .join("") +
        "<p>" +
        note +
        "</p>" +
        grid(
          ["Cutoff", "Precision", "Recall", "F1"],
          cutoffs.map(([t, p, r, f]) => [t, p + "%", r + "%", f]),
        )
      );
    },
    2,
  );
}
function orderBook() {
  $(".panel").innerHTML =
    `<small>Matching simulator / one stock</small><p>Buy sets the most you’ll pay. Sell sets the least you’ll accept. Enter a limit in whole price ticks and a quantity in shares.</p>
 <form class="choices"><label>Side<select id="side"><option>Buy</option><option>Sell</option></select></label><label>Limit<input id="price" type="number" min="1" max="999999" required value="101"></label><label>Shares<input id="qty" type="number" min="1" max="999999" required value="10"></label><button class="solid">Submit order</button><button type="button" id="restart">Reset</button></form>
 <div id="quote"></div><table><thead><tr><th>ID</th><th>Side</th><th>Ticks</th><th>Shares</th><th></th></tr></thead><tbody></tbody></table><h3>Activity</h3><div id="log" aria-live="polite"></div>`;
  let orders, ids;
  function draw(lines) {
    const bid = orders.find((o) => o.side === "Buy"),
      ask = orders.find((o) => o.side === "Sell");
    $("#quote").innerHTML =
      stats([
        ["Best bid", bid?.price ?? "—"],
        ["Best ask", ask?.price ?? "—"],
        ["Spread", bid && ask ? ask.price - bid.price : "—"],
      ]) + "<small>Highest buy / lowest sell / gap in ticks</small>";

    $("tbody").innerHTML =
      orders
        .map(
          (o) =>
            `<tr><td>${o.id}</td><td>${o.side}</td><td>${o.price}</td><td>${o.qty}</td><td><button data-id="${o.id}" aria-label="Cancel ${o.id}">Cancel</button></td></tr>`,
        )
        .join("") || '<tr><td colspan="5">Book is empty</td></tr>';
    $("#log").insertAdjacentHTML(
      "afterbegin",
      "<p>" + lines.join("<br>") + "</p>",
    );
    $("#log").scrollTop = 0;
  }
  function reset() {
    $("form").reset();
    ids = { Buy: 0, Sell: 3 };
    orders = [
      [3, 100, 3],
      [1, 101, 5],
      [2, 101, 4],
    ].map(([n, price, qty]) => ({ id: "S" + n, side: "Sell", price, qty }));
    $("#log").textContent = "";
    draw(["S1, S2 and S3 entered in that order. Try the default buy."]);
  }
  $("#restart").onclick = reset;
  reset();
  $("tbody").onclick = (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    orders = orders.filter((o) => o.id !== id);
    draw([id + " cancelled."]);
  };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const side = $("#side").value,
      price = +$("#price").value,
      id = side[0] + ++ids[side];
    let qty = +$("#qty").value;
    const lines = [`${id} · ${side} ${qty} at limit ${price}`];
    for (const resting of orders) {
      if (!qty) break;
      if (
        resting.side === side ||
        (side === "Buy" ? resting.price > price : resting.price < price)
      )
        continue;
      const fill = Math.min(qty, resting.qty);
      qty -= fill;
      resting.qty -= fill;
      lines.push(
        `${id} matched ${fill} with ${resting.id} at ${resting.price} ticks.`,
      );
    }
    orders = orders.filter((o) => o.qty);
    if (qty) {
      orders.push({ side, price, id, qty });
      lines.push(`${qty} remaining on the book for ${id}.`);
    }
    // Stable sort preserves arrival order within a price level.
    orders.sort((a, b) =>
      a.side !== b.side
        ? a.side === "Buy"
          ? -1
          : 1
        : a.side === "Buy"
          ? b.price - a.price
          : a.price - b.price,
    );
    draw(lines);
  };
}
const monthly = {
    AAPL: [
      0.032, 0.015, -0.008, 0.042, 0.019, -0.011, 0.027, 0.033, -0.005, 0.048,
      0.021, 0.013,
    ],
    GOOGL: [
      0.021, 0.043, 0.011, -0.017, 0.035, 0.028, 0.014, -0.009, 0.031, 0.022,
      0.039, -0.003,
    ],
    TSLA: [
      -0.015, 0.067, 0.029, -0.043, 0.081, 0.054, -0.022, 0.038, 0.071, -0.031,
      0.044, 0.018,
    ],
    AMZN: [
      0.028, 0.011, 0.037, 0.009, -0.014, 0.052, 0.023, -0.007, 0.041, 0.016,
      0.033, 0.025,
    ],
    MSFT: [
      0.041, 0.022, 0.018, -0.006, 0.034, 0.029, 0.011, 0.047, -0.012, 0.038,
      0.026, 0.019,
    ],
  },
  allocations = {
    INV001: { AAPL: 0.25, GOOGL: 0.2, TSLA: 0.4, AMZN: 0.15 },
    INV002: { AAPL: 0.3, MSFT: 0.3, AMZN: 0.2, GOOGL: 0.2 },
    INV003: { MSFT: 0.5, AAPL: 0.3, GOOGL: 0.2 },
  };

function grid(head, rows) {
  return `<div class="scroll" tabindex="0"><table><thead><tr>${head.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function notes(rows) {
  return rows
    .map(
      ([label, body]) =>
        `<details><summary>${label}</summary><p>${body}</p></details>`,
    )
    .join("");
}
function stats(items) {
  return `<div class="stats">${items.map(([l, v]) => `<div><small>${l}</small><strong>${v}</strong></div>`).join("")}</div>`;
}
function choose(labels, render, initial = 0) {
  $(".panel").innerHTML +=
    `<div class="choices">${labels.map((x) => `<button>${x}</button>`).join("")}</div><div id="result" aria-live="polite"></div>`;
  const buttons = document.querySelectorAll(".panel .choices button");
  function pick(i) {
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    $("#result").innerHTML = render(i);
  }
  buttons.forEach((b, i) => (b.onclick = () => pick(i)));
  pick(initial);
}
function dashboard() {
  $(".panel").innerHTML =
    `<small>Indian equities / Recorded backtests</small><h3>Strategy configuration</h3><p>Pick one of the five runs from my report. Each run adds one change to the previous setup. Expand a setting to see how it affects selection.</p>`;
  choose(
    [
      "Baseline",
      "A · Costs",
      "B · ₹1 cr floor",
      "C · Top 200",
      "D · No size tilt",
    ],
    (i) => {
      const [, a, b, c, note] = runs[i],
        change = (j) =>
          j ? (runs[j][1] - runs[j - 1][1]).toFixed(2) + " pp" : "—";
      return `<div class="quick"><small>Selected CAGR</small> <b>${a}%</b> · ${i ? change(i) + " vs previous run" : "Starting point"}</div><div class="settings">${notes(
        [
          [
            "Universe · 454 stocks",
            "I imported 454 of 504 rows in the NSE 500 snapshot. The other tickers failed ingestion. The dashboard lets me select tickers. Every run here starts from the same loaded pool, including names that joined the index later.",
          ],
          [
            "Period · Jan 2020 – Jan 2024",
            "1 January 2020 to 1 January 2024. Prices must cover a full lookback before I can rank a stock. The first trade was 3 April 2020. A later listing waits until it has enough observations.",
          ],
          [
            "Indicators · 63 / 63 days",
            "Momentum divides the latest adjusted close by the close 63 sessions earlier and subtracts one. Volatility measures the spread of daily returns over 63 sessions, annualised. Shortening either window makes the signal more sensitive to recent moves.",
          ],
          [
            "Factor weights · 0.6 / −0.2 / " + (i === 4 ? "0" : "−0.2"),
            "I subtract the peer average and divide by the peer standard deviation for each factor on each date. The score adds 0.6 times momentum and subtracts 0.2 times volatility. " +
              (i === 4
                ? "Run D drops size because historic share counts are missing."
                : "Subtracting 0.2 times log market cap favours smaller firms. I used one share count per stock across all dates.") +
              " These numbers control rank, not how much cash goes into a stock.",
          ],
          [
            "Ranking · Top 20",
            "After filtering the eligible universe, the highest 20 composite scores win. Top 20 determines portfolio breadth. The Top 200 switch limits the candidates before selection. The dashboard’s initial Top N field is 1, but I used 20 in the report.",
          ],
          [
            "Weighting · Inverse volatility",
            "I divide each selected stock’s reciprocal volatility by the sum of all reciprocals. A stock with half the volatility gets twice the target weight. Equal weighting would give each of 20 names 5% before rounding to whole shares.",
          ],
          [
            "Rebalancing · Monthly",
            "The engine refreshes targets monthly. The alternative quarterly schedule would trade less frequently and let weights drift longer. A signal uses the prior close and fills at the next close. Sales fund purchases.",
          ],
          [
            "Trading cost · " + (i ? "25 bps" : "1 bp"),
            "One basis point is 0.01%. On ₹1 lakh traded, the model deducts ₹" +
              (i ? "250" : "10") +
              " per side. Charging every stock the same rate misses the impact of placing large orders in thin markets.",
          ],
          [
            "Liquidity floor · " + (i >= 2 ? "₹1 crore" : "Off"),
            "I average daily price times volume for each stock. The dashboard defaults to 20 sessions. From B onward I require ₹10 million a day on average. An active penny stock can still qualify.",
          ],
          [
            "Liquid universe · " + (i >= 3 ? "Top 200" : "Off"),
            "C and D keep the 200 highest average traded values on each signal date. The list changes through time, but the input pool still omits firms missing from the snapshot.",
          ],
          [
            "Capital & survivorship controls",
            "The app starts the capital field at ₹10 lakh. Cash affects rounding to whole shares. Historical membership would check eligibility on each date. The delisting slider ranges from sale at the last price to a total loss. Neither control can recover missing histories. These are app options, not additional reported runs.",
          ],
        ],
      )}</div>
 <h3>Performance</h3>${stats([
   ["CAGR", a + "%"],
   ["Sharpe", b],
   ["Max drawdown", "−" + c + "%"],
 ])}
 <div class="finding"><small>${i ? "Change from previous run · " + change(i) : "Starting assumptions"}</small><p>${note}</p></div>
 <h3>Annualised growth by run</h3>${runs.map(([name, val], j) => `<div class="measure"><small>${name}</small><div class="bar"><div style="background:${i === j ? "var(--hot)" : "#206852"};width:${(100 * val) / 107.76}%"></div></div><small>${val}%</small></div>`).join("")}
 ${grid(
   ["Run", "CAGR", "Change", "Sharpe", "Max drawdown"],
   runs.map((r, j) => [
     ["Base", "A", "B", "C", "D"][j],
     r[1] + "%",
     change(j),
     r[2],
     "−" + r[3] + "%",
   ]),
 )}
 ${notes([
   [
     "How to read these figures",
     "CAGR is the constant yearly rate that compounds to the same ending value. Changes are in percentage points (pp). Sharpe divides excess return by volatility, with a zero risk-free rate here. Maximum drawdown measures the deepest decline from a prior peak. C has the deepest loss even though its annual growth fell.",
   ],
   [
     "Equity curve, drawdown and trade log",
     "The full dashboard plots daily account value and its distance below the previous peak. Positions show what the portfolio owns, the summary tracks cash and value, and the log records executions. The report gives summary statistics only. Reproducing those views, total return and realised volatility requires the original run outputs.",
   ],
 ])}`;
    },
  );
}
projects.qrp[2] =
  "My baseline Indian equity backtest showed 107.76% annual growth. By the fifth run it was 49.71%. Here’s why I still don’t trust that number.";
projects.qrp[3] =
  `<small>Backtest integrity / Research notes</small><h2>Where the return went</h2><p>Four changes across five runs produced a 58.05 percentage point drop. The biggest step came from narrowing the candidate list. That alone took 42.49 points off CAGR. The return depended heavily on the less traded part of the universe. It can’t tell me how much of the return was survivorship bias.</p>` +
  projects.qrp[3]
    .replace(
      "<h3>The comparison",
      `<h3>Other failures I checked</h3>${notes([
        [
          "Adjusted prices and bad rows",
          "An append-only update could leave earlier adjusted closes stale after splits or dividends. A fake jump could enter the momentum score. I tested the refresh fix with a simulated feed and rejected missing or zero prices during backfill. I have yet to audit the stored series for jumps.",
        ],
        [
          "Missing prices and the investable set",
          "One missing quote used to stop the run. The engine now carries forward the last price and logs the gap. I also fixed the peer set for standardisation so excluded names do not change eligible stocks’ scores. A permanent delisting needs separate treatment.",
        ],
        [
          "A failed benchmark and an open question",
          "The passive strategy needed fixes to its indicators, metadata and weighting inputs. Synthetic tests caught a failure that code review missed. In another check, I saw ten positions with Top N set to twenty. I still need to verify whether that was just the table viewport.",
        ],
      ])}<h3>The comparison`,
    )
    .replace(
      "<p>With the ₹1 crore",
      `${grid(
        ["Portfolio", "CAGR", "Sharpe", "Max drawdown"],
        [
          ["Run B", "99.27%", "2.96", "−21.59%"],
          ["Random 20 · mean", "46.82%", "—", "—"],
          ["Equal weight · 374", "58.83%", "2.97", "−16.75%"],
          ["Nifty 500", "33.29%", "1.91", "−18.48%"],
        ],
      )}<p>The five random runs ranged from 37.99% to 51.25%. Run B beat their average by 52.45 points, but its Sharpe was slightly below passive equal weighting. Comparing these controls to C or D would require rerunning them with the same restrictions.</p><p>With the ₹1 crore`,
    );

projects.risk[3] += `<h3>From raw records to scores</h3>
<p>The source has 139,974 negative and 10,026 positive examples. After cleaning, I used 120,000 rows for training and 30,000 for evaluation. Here’s what changed along the way.</p>
${notes([
  [
    "Missing values and extremes",
    "I filled 29,731 missing incomes and 3,924 missing dependant counts with medians. I replaced one zero age with 52, capped utilisation at 1 and late counts at 10, and clipped debt ratio and income at the 99th percentile. This reduces the influence of extreme entries but loses distinctions in the tail.",
  ],
  [
    "Logistic regression",
    "I standardised the inputs and used balanced class weights. The model caught 1,509 of 2,005 cases. It also raised 5,560 false alarms. Giving the minority class more influence made errors on that class more costly during training.",
  ],
  [
    "Boosted trees",
    "I used 300 trees with maximum depth 5 and a learning rate of 0.05. Depth limits the combinations each tree can learn. The learning rate controls how much each tree changes the score. A positive example received nine times the training weight. Treat the result as a ranking score until calibration is checked.",
  ],
])}
<h3>Did a more complex model help?</h3>
${grid(
  ["Model", "ROC-AUC", "Precision", "Recall", "F1"],
  [
    ["Logistic", "0.8596", "21.3%", "75.3%", "0.333"],
    ["XGBoost · 0.50", "0.8678", "28.2%", "68.0%", "0.399"],
    ["XGBoost · 0.67", "0.8678", "39.0%", "52.6%", "0.448"],
  ],
)}
<p>At 0.50 the trees improved precision but missed more positives than logistic regression. Changing the threshold moves the decision boundary while leaving the ranking unchanged.</p>
<img class="plot" src="assets/thresholds.png" alt="Original notebook chart of precision, recall and F1 across score cutoffs">
<h3>Who gets flagged at 0.67?</h3>${grid(
  ["Observed outcome", "Flagged", "Unflagged"],
  [
    ["90+ days late", "1,055", "950"],
    ["No such delinquency", "1,649", "26,346"],
  ],
)}
<p>The false alarm rate is 1,649 out of 27,995 negatives, or 5.9%. Among the 2,704 flags, however, 61% were false alarms. The two percentages answer different questions because their denominators differ.</p>
<h3>What I would change before trusting the score</h3><p>I searched 80 cutoffs from 0.10 to 0.89 against the same test labels I used to report F1. That can make the winner look too good. I also calculated medians and caps before splitting, so the test distribution influenced preprocessing. I’d fit those steps only on training folds, pick a cutoff on validation data and evaluate once on untouched records.</p>`;
projects.book[3] += `<h3>Trace the default order</h3>
${grid(
  ["Seller", "Price", "Shares filled", "B1 left", "Seller left"],
  [
    ["S3", "100", "3", "7", "0"],
    ["S1", "101", "5", "2", "0"],
    ["S2", "101", "2", "0", "2"],
  ],
)}
<p>The buyer spends 1,007 ticks across ten shares, an average of 100.7 per share. The 101 limit is a ceiling. The first three shares save one tick each because S3 was already offering the better price.</p>
<h3>How the C++ engine decides</h3>
${notes([
  [
    "Validate the order",
    "The native engine requires a nonempty ID, Buy or Sell, and positive integer ticks and shares. It rejects an ID while it rests, even on the opposite side. Once cancelled or filled, that ID becomes available. The browser generates IDs automatically.",
  ],
  [
    "Find the next counterparty",
    "The C++ vector stores arrival order. I scan for the lowest ask on a buy, or highest bid on a sell. I replace the current candidate only on a strictly better price. Replacing it on a tie would let S2 jump S1.",
  ],
  [
    "Fill and update",
    "I trade the smaller remaining quantity at the resting price. Both quantities decrease by the same amount. I erase exhausted orders and scan again because erasing shifts vector indices and invalidates references. The browser keeps the book sorted for display.",
  ],
  [
    "Cancel by ID",
    "The terminal example tries S9 first. Nothing changes because S9 is absent. Cancelling S2 then removes its remaining two shares and leaves an empty book. Reset restores all three original sells.",
  ],
])}
<h3>Where it slows down</h3><p>All 15 native regression checks passed, including invalid submissions and ID reuse. These checks cover behaviour, not throughput. Scanning n orders costs O(n). A large incoming order that removes one entry at a time can require O(n²) work. My next design would group orders by price, queue them by arrival and index IDs for cancellation.</p>`;
projects.stock = [
  "Stock Price Analysis & Backtesting",
  "Stock-Price-Data-Analysis",
  "I compared holding Apple with a rule that moves into cash when the short moving average falls below the long one. The rule missed much of the gain.",
  `<h3>Why did the rule lag?</h3><p>The notebook contains 752 closes and 751 daily returns from 3 January 2022 through 30 December 2024. The strategy starts out of the market while the averages warm up. It also earns zero during later gaps. A moving average reacts after a move begins, so a rebound can arrive before the next entry.</p>
<img class="plot" src="assets/apple.png" alt="Original notebook chart comparing growth of one dollar in the crossover and buy-and-hold portfolios">
<p>The rule finished 27.3 percentage points behind on rounded totals. That gap reflects the entire time spent in and out of the market. The chart alone cannot separate delayed re-entry from warmup or repeated reversals.</p>
<h3>Reading the notebook scorecard</h3>${notes([
    [
      "Trend and momentum",
      "The final close of $250.83 exceeded the 200-day average of $211.52. The 20-day average was above the 50-day average. The 14-day RSI was 58.4 and price was above the Bollinger midline, but MACD was below its signal. Only the 20/50 comparison drives the backtest.",
    ],
    [
      "Volume and risk",
      "On-balance volume adds volume on up days and subtracts it on down days. It supported the uptrend at the snapshot. Annualised volatility was 27.11%. Beta of 1.21 measures sensitivity to the market benchmark, while volatility includes company-specific moves.",
    ],
    [
      "Valuation and fundamentals",
      "The notebook snapshot shows trailing P/E of 32.2, forward P/E of 27.2, revenue growth of 6.4% and net income growth of 19.5%. These figures provide context. The simulation never uses the later financial snapshot to make earlier trades.",
    ],
    [
      "Annualisation and drawdown",
      "The notebook compounds daily returns and uses 252 sessions per year. Its Sharpe divides mean daily strategy return by daily standard deviation and scales by √252. A −29% drawdown means a peak value of $100 fell to $71 before recovery or the end of the window.",
    ],
  ])}<h3>What the test leaves open</h3><p>The notebook counts 17 signal changes, including both entries and exits. It charges no fees or slippage. Shifting the signal by a day prevents using today’s move to predict itself, but earning a full close-to-close return still assumes an execution price. I’d test the next available fill, add costs and repeat on other stocks and periods.</p>`,
];
function stock() {
  $(".panel").innerHTML =
    "<small>AAPL / Notebook backtest · 2022–2024</small><p>Switch between the two recorded strategies. Ending values scale the rounded returns to a $1,000 starting balance.</p>";
  choose(
    ["20 / 50 crossover", "Buy & hold"],
    (i) =>
      stats([
        ["Total return", i ? "40.8%" : "13.5%"],
        ["Annualised", i ? "12.2%" : "4.3%"],
        ["Ending value", i ? "$1,408" : "$1,135"],
      ]) +
      `<p>${i ? "The passive benchmark stays invested throughout. It captures every decline and every recovery. Its return is the hurdle the timing rule has to beat." : "If yesterday’s 20-day average exceeded its 50-day average, the strategy earns today’s stock return. Otherwise it earns zero. Its Sharpe was 0.34 and maximum drawdown was −29.0%."}</p>` +
      grid(
        ["Metric", "Crossover", "Buy & hold"],
        [
          ["Total return", "13.5%", "40.8%"],
          ["Annualised", "4.3%", "12.2%"],
          ["Sharpe", "0.34", "—"],
          ["Max drawdown", "−29.0%", "—"],
        ],
      ) +
      "<p>Dashes mark metrics absent from the benchmark scorecard.</p>",
  );
}

projects.cov = [
  "Portfolio Risk & Covariance Analytics",
  "Portfolio-Risk-and-Covariance-Analytics-System",
  `We built an Oracle database to investigate how stocks move together and what that means for portfolio risk. This calculator uses all 60 monthly observations and all three portfolios from our sample data.`,
  `<h3>How the database builds the result</h3>
${notes([
  [
    "Assets, investors and holdings",
    "The assets table identifies each ticker. The portfolio table links each investor to assets and weights. A weight of 0.30 assigns 30% of the portfolio to that asset. The three sample allocations each add to 100%.",
  ],
  [
    "Monthly observations and expected return",
    "The SQL view averages each asset’s twelve monthly returns. The portfolio mean multiplies each average by its weight and sums the results. These are arithmetic monthly averages from the sample. They do not describe compounded annual growth.",
  ],
  [
    "Covariance matrix",
    "For every pair, SQL joins observations by month, subtracts the two asset means, multiplies those deviations and averages over all twelve months. Positive values mean the assets tended to move together. Negative values mean they tended to offset each other. The diagonal contains individual variances.",
  ],
  [
    "Portfolio variance and risk",
    "The stored procedure multiplies each covariance by both portfolio weights, then sums all ordered pairs. The square root of that variance gives monthly standard deviation in return units. The off-diagonal terms capture co-movement. Ignoring them treats assets as uncorrelated.",
  ],
  [
    "Where the result can fail",
    "The procedure returns zero when the join produces no covariance data. That can make missing data look safe. I would check date coverage, weight totals and matrix completeness before computing risk. I would also flag stale covariance rows after adding returns.",
  ],
])}
<h3>What the labels mean</h3><p>The app orders the three portfolios by calculated standard deviation. Low, medium and high are relative positions within this tiny sample. Adding a different investor could change a label without changing a single holding. Twelve sample months are also too few to establish a stable long-term relationship.</p>`,
];
function covariance() {
  const assets = Object.keys(monthly),
    mean = (a) => a.reduce((x, y) => x + y, 0) / a.length,
    round = (x, n) => +x.toFixed(n),
    pct = (x) => (100 * x).toFixed(3) + "%";
  const mu = assets.map((k) => round(mean(monthly[k]), 6));
  const matrix = assets.map((a, i) =>
    assets.map((b, j) =>
      round(
        mean(monthly[a].map((r, t) => (r - mu[i]) * (monthly[b][t] - mu[j]))),
        10,
      ),
    ),
  );
  const results = Object.entries(allocations).map(([id, allocation]) => {
    const w = assets.map((k) => allocation[k] || 0),
      sum = (a) => a.reduce((x, y) => x + y, 0);
    const variance = sum(
      w.map((x, i) => sum(w.map((y, j) => x * y * matrix[i][j]))),
    );
    return {
      id,
      w,
      variance,
      sd: Math.sqrt(variance),
      alone: Math.sqrt(sum(w.map((x, i) => x * x * matrix[i][i]))),
      ret: sum(w.map((x, i) => x * mu[i])),
    };
  });
  const sorted = [...results].sort((a, b) => a.sd - b.sd);
  $(".panel").innerHTML =
    "<small>Portfolio risk calculator / 2024 sample data</small><p>Select an investor ID to load its original weights. The browser reproduces the SQL calculation with the project’s sample returns.</p>";
  choose(
    results.map((x) => x.id),
    (i) => {
      const r = results[i];
      return (
        stats([
          ["Monthly mean", pct(r.ret)],
          ["Monthly risk", pct(r.sd)],
          ["Risk rank", ["Low", "Medium", "High"][sorted.indexOf(r)]],
        ]) +
        grid(
          ["Asset", "Weight", "Mean / month", "Risk / month"],
          assets.map((k, j) => [
            k,
            Math.round(100 * r.w[j]) + "%",
            pct(mu[j]),
            pct(Math.sqrt(matrix[j][j])),
          ]),
        ) +
        `<div class="finding"><small>Portfolio variance · ${r.variance.toFixed(8)}</small><p>Ignoring co-movement gives ${pct(r.alone)} monthly risk. Including the cross terms gives ${pct(r.sd)}. ${r.sd > r.alone ? "Positive covariance dominates. Ignoring it would understate risk." : "Negative covariance dominates. Ignoring it would overstate risk."}</p></div>
 <h3>Portfolio comparison</h3>${grid(
   ["ID", "Mean", "Risk", "Rank"],
   sorted.map((x, k) => [
     x.id,
     pct(x.ret),
     pct(x.sd),
     ["Low", "Medium", "High"][k],
   ]),
 )}
 <details><summary>Covariance matrix · decimal returns</summary>${grid(
   ["Asset", ...assets],
   matrix.map((row, j) => [assets[j], ...row.map((x) => x.toFixed(7))]),
 )}</details>
 <details><summary>Historical returns · monthly</summary>${grid(
   ["Month", ...assets],
   monthly.AAPL.map((_, j) => [
     j + 1,
     ...assets.map((k) => pct(monthly[k][j])),
   ]),
 )}</details>`
      );
    },
  );
}

const title = document.title;
function route() {
  const key = location.hash.slice(1);
  const active = Object.hasOwn(projects, key);
  $("#portfolio").hidden = active;
  $("#detail").hidden = !active;
  if (!active) {
    document.title = title;
    if (["work", "about", "contact"].includes(key))
      document.getElementById(key).scrollIntoView();
    else window.scrollTo(0, 0);
    return;
  }
  const [name, repo, lead, body] = projects[key];
  document.title = name + " — Sohail Rasul";
  const next = {
    qrp: "book",
    book: "risk",
    risk: "stock",
    stock: "cov",
    cov: "qrp",
  }[key];
  $("#detail").innerHTML =
    `<div class="heading"><a href="#work">← Selected work</a><a href="${github + repo}">Source code ↗</a></div><h1>${name}<span>.</span></h1>${key === "cov" ? `<p><small>Group project</small><br>Built by Sohail Rasul, <a style="text-decoration:underline;text-underline-offset:4px" href="https://www.linkedin.com/in/sumay-s-gaitonde-72a646330/">Sumay S. Gaitonde ↗</a> and <a style="text-decoration:underline;text-underline-offset:4px" href="https://www.linkedin.com/in/aditya-srinidhi-mit/">Aditya Srinidhi ↗</a>.</p>` : ""}<p>${lead}</p><div class="panel"></div>${body}<a class="row" style="margin-top:46px" href="#${next}">Next project · ${projects[next][0]} →</a>`;
  if (key === "book") orderBook();
  else if (key === "risk") explorer();
  else if (key === "stock") stock();
  else if (key === "cov") covariance();
  else dashboard();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
