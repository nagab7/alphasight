// AlphaSight — AI Stock Advisor
// Replace all fetch headers to use window.__ANTHROPIC_KEY__ for self-hosted version

const STOCK_UNIVERSE = [
  {ticker:"NVDA",name:"NVIDIA Corp",sector:"Technology"},
  {ticker:"AAPL",name:"Apple Inc",sector:"Technology"},
  {ticker:"MSFT",name:"Microsoft Corp",sector:"Technology"},
  {ticker:"GOOGL",name:"Alphabet Inc",sector:"Technology"},
  {ticker:"META",name:"Meta Platforms",sector:"Technology"},
  {ticker:"AMZN",name:"Amazon.com Inc",sector:"Consumer"},
  {ticker:"TSLA",name:"Tesla Inc",sector:"Technology"},
  {ticker:"AMD",name:"Advanced Micro Devices",sector:"Technology"},
  {ticker:"INTC",name:"Intel Corp",sector:"Technology"},
  {ticker:"QCOM",name:"Qualcomm Inc",sector:"Technology"},
  {ticker:"AVGO",name:"Broadcom Inc",sector:"Technology"},
  {ticker:"CRM",name:"Salesforce Inc",sector:"Technology"},
  {ticker:"ORCL",name:"Oracle Corp",sector:"Technology"},
  {ticker:"IBM",name:"IBM Corp",sector:"Technology"},
  {ticker:"NOW",name:"ServiceNow Inc",sector:"Technology"},
  {ticker:"ADBE",name:"Adobe Inc",sector:"Technology"},
  {ticker:"SNOW",name:"Snowflake Inc",sector:"Technology"},
  {ticker:"PLTR",name:"Palantir Technologies",sector:"Technology"},
  {ticker:"NET",name:"Cloudflare Inc",sector:"Technology"},
  {ticker:"SHOP",name:"Shopify Inc",sector:"Technology"},
  {ticker:"JPM",name:"JPMorgan Chase",sector:"Finance"},
  {ticker:"BAC",name:"Bank of America",sector:"Finance"},
  {ticker:"WFC",name:"Wells Fargo",sector:"Finance"},
  {ticker:"GS",name:"Goldman Sachs",sector:"Finance"},
  {ticker:"MS",name:"Morgan Stanley",sector:"Finance"},
  {ticker:"BLK",name:"BlackRock Inc",sector:"Finance"},
  {ticker:"AXP",name:"American Express",sector:"Finance"},
  {ticker:"V",name:"Visa Inc",sector:"Finance"},
  {ticker:"MA",name:"Mastercard Inc",sector:"Finance"},
  {ticker:"PYPL",name:"PayPal Holdings",sector:"Finance"},
  {ticker:"UNH",name:"UnitedHealth Group",sector:"Healthcare"},
  {ticker:"JNJ",name:"Johnson & Johnson",sector:"Healthcare"},
  {ticker:"PFE",name:"Pfizer Inc",sector:"Healthcare"},
  {ticker:"MRNA",name:"Moderna Inc",sector:"Healthcare"},
  {ticker:"ABBV",name:"AbbVie Inc",sector:"Healthcare"},
  {ticker:"LLY",name:"Eli Lilly",sector:"Healthcare"},
  {ticker:"BMY",name:"Bristol-Myers Squibb",sector:"Healthcare"},
  {ticker:"GILD",name:"Gilead Sciences",sector:"Healthcare"},
  {ticker:"CVS",name:"CVS Health",sector:"Healthcare"},
  {ticker:"AMGN",name:"Amgen Inc",sector:"Healthcare"},
  {ticker:"XOM",name:"Exxon Mobil",sector:"Energy"},
  {ticker:"CVX",name:"Chevron Corp",sector:"Energy"},
  {ticker:"COP",name:"ConocoPhillips",sector:"Energy"},
  {ticker:"SLB",name:"SLB (Schlumberger)",sector:"Energy"},
  {ticker:"OXY",name:"Occidental Petroleum",sector:"Energy"},
  {ticker:"GE",name:"GE Aerospace",sector:"Industrials"},
  {ticker:"BA",name:"Boeing Co",sector:"Industrials"},
  {ticker:"CAT",name:"Caterpillar Inc",sector:"Industrials"},
  {ticker:"HON",name:"Honeywell Intl",sector:"Industrials"},
  {ticker:"RTX",name:"RTX Corp",sector:"Industrials"},
  {ticker:"WMT",name:"Walmart Inc",sector:"Consumer"},
  {ticker:"TGT",name:"Target Corp",sector:"Consumer"},
  {ticker:"COST",name:"Costco Wholesale",sector:"Consumer"},
  {ticker:"HD",name:"Home Depot",sector:"Consumer"},
  {ticker:"NKE",name:"Nike Inc",sector:"Consumer"},
  {ticker:"SBUX",name:"Starbucks Corp",sector:"Consumer"},
  {ticker:"MCD",name:"McDonald's Corp",sector:"Consumer"},
  {ticker:"KO",name:"Coca-Cola Co",sector:"Consumer"},
  {ticker:"NFLX",name:"Netflix Inc",sector:"Consumer"},
  {ticker:"DIS",name:"Walt Disney Co",sector:"Consumer"},
  {ticker:"UBER",name:"Uber Technologies",sector:"Consumer"},
  {ticker:"ABNB",name:"Airbnb Inc",sector:"Consumer"},
  {ticker:"NEE",name:"NextEra Energy",sector:"Utilities"},
  {ticker:"DUK",name:"Duke Energy",sector:"Utilities"},
  {ticker:"AMT",name:"American Tower",sector:"Real Estate"},
  {ticker:"PLD",name:"Prologis Inc",sector:"Real Estate"},
  {ticker:"EQIX",name:"Equinix Inc",sector:"Real Estate"},
  {ticker:"FCX",name:"Freeport-McMoRan",sector:"Materials"},
  {ticker:"NEM",name:"Newmont Corp",sector:"Materials"},
  {ticker:"LIN",name:"Linde plc",sector:"Materials"},
  {ticker:"COIN",name:"Coinbase Global",sector:"Finance"},
  {ticker:"MSTR",name:"MicroStrategy Inc",sector:"Technology"},
  {ticker:"RIVN",name:"Rivian Automotive",sector:"Consumer"},
  {ticker:"LCID",name:"Lucid Group",sector:"Consumer"},
  {ticker:"AI",name:"C3.ai Inc",sector:"Technology"},
  {ticker:"PLTR",name:"Palantir Technologies",sector:"Technology"},
  {ticker:"LMT",name:"Lockheed Martin",sector:"Industrials"},
  {ticker:"GD",name:"General Dynamics",sector:"Industrials"},
  {ticker:"SPGI",name:"S&P Global Inc",sector:"Finance"},
  {ticker:"CME",name:"CME Group",sector:"Finance"},
  {ticker:"PG",name:"Procter & Gamble",sector:"Consumer"},
  {ticker:"PEP",name:"PepsiCo Inc",sector:"Consumer"},
];

const SECTORS = ["Technology","Finance","Healthcare","Energy","Industrials","Consumer","Utilities","Real Estate","Materials"];
const VERDICTS = ["BUY","HOLD","SELL"];
const RISKS = ["Low","Medium","High"];

function getApiKey() {
  return window.__ANTHROPIC_KEY__ || localStorage.getItem('alphasight_key') || '';
}

function apiHeaders() {
  return {
    "Content-Type": "application/json",
    "x-api-key": getApiKey(),
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true"
  };
}

function seedPrice(ticker) {
  let h = 0;
  for (let i = 0; i < ticker.length; i++) h = (h * 31 + ticker.charCodeAt(i)) & 0xffffffff;
  return { price: +(20 + (Math.abs(h) % 1800) + ((Math.abs(h >> 8) % 100) / 100)).toFixed(2), change: +(((Math.abs(h >> 4) % 1200) - 600) / 100).toFixed(2) };
}

const BASE_STOCKS = STOCK_UNIVERSE.map(m => ({ ...m, ...seedPrice(m.ticker), live: false }));

async function fetchPricesViaClaude(tickers) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: apiHeaders(),
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514", max_tokens: 2000,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      system: `Stock data assistant. Today: ${new Date().toISOString().split("T")[0]}. Search Yahoo Finance for real prices. Respond ONLY with valid JSON.`,
      messages: [{ role: "user", content: `Get current stock prices for: ${tickers.join(", ")}. Return ONLY JSON: {"AAPL":{"price":211.5,"changePercent":0.43},...}` }]
    })
  });
  const data = await res.json();
  const text = (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
  const match = text.replace(/```json|```/g,"").match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON");
  return JSON.parse(match[0]);
}

async function searchSymbolViaClaude(symbol) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: apiHeaders(),
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514", max_tokens: 600,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      system: `Stock data assistant. Today: ${new Date().toISOString().split("T")[0]}. Respond ONLY with valid JSON.`,
      messages: [{ role: "user", content: `Search for stock "${symbol.toUpperCase()}" on Yahoo Finance. Return ONLY: {"ticker":"X","name":"Full Name","sector":"Sector","price":123.45,"changePercent":1.23,"found":true} or {"found":false}` }]
    })
  });
  const data = await res.json();
  const text = (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
  const match = text.replace(/```json|```/g,"").match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON");
  return JSON.parse(match[0]);
}

const Sparkline = ({ positive, seed=1 }) => {
  const pts = Array.from({length:12},(_,i)=>{
    const p = Math.sin(seed*9301+i*49297)*0.5+0.5;
    return Math.max(5,Math.min(55,20+p*20+(positive?i*2.2:-i*1.8)));
  });
  const d = pts.map((y,x)=>`${x===0?"M":"L"} ${(x/11)*100} ${60-y}`).join(" ");
  const gid=`g${positive?"p":"n"}${seed}`;
  return (
    <svg viewBox="0 0 100 60" style={{width:52,height:26}}>
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={positive?"#00ff88":"#ff4d6d"} stopOpacity="0.3"/>
        <stop offset="100%" stopColor={positive?"#00ff88":"#ff4d6d"} stopOpacity="0"/>
      </linearGradient></defs>
      <path d={d+` L 100 60 L 0 60 Z`} fill={`url(#${gid})`}/>
      <path d={d} fill="none" stroke={positive?"#00ff88":"#ff4d6d"} strokeWidth="1.5"/>
    </svg>
  );
};

const Spinner = ({size=32}) => <div style={{width:size,height:size,border:"2px solid rgba(0,255,136,0.1)",borderTopColor:"#00ff88",borderRadius:"50%",animation:"spin 0.8s linear infinite",flexShrink:0}}/>;
const Ldots = () => <span className="ld"><span>.</span><span>.</span><span>.</span></span>;

function App() {
  const { useState, useEffect, useRef, useCallback } = React;
  const [stocks, setStocks] = useState(BASE_STOCKS);
  const [dataStatus, setDataStatus] = useState("demo");
  const [priceLoading, setPriceLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [maxResults, setMaxResults] = useState(25);
  const [sortBy, setSortBy] = useState("change_desc");
  const [filterSector, setFilterSector] = useState("All");
  const [filterVerdict, setFilterVerdict] = useState("All");
  const [filterRisk, setFilterRisk] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedStock, setSelectedStock] = useState(null);
  const [analysis, setAnalysis] = useState({});
  const [aiLoading, setAiLoading] = useState({});
  const [activeTab, setActiveTab] = useState("overview");
  const [marketMood, setMarketMood] = useState(null);
  const [moodLoading, setMoodLoading] = useState(false);
  const [portfolio, setPortfolio] = useState([]);
  const analysisCache = useRef({});

  const loadPrices = useCallback(async () => {
    setPriceLoading(true); setDataStatus("loading");
    try {
      const tickers = STOCK_UNIVERSE.slice(0,25).map(s=>s.ticker);
      const prices = await fetchPricesViaClaude(tickers);
      setStocks(prev => prev.map(s => {
        const d = prices[s.ticker];
        return (d&&d.price>0) ? {...s,price:+d.price.toFixed(2),change:+((d.changePercent??d.change)??0).toFixed(2),live:true} : s;
      }));
      const liveCount = Object.values(prices).filter(d=>d&&d.price>0).length;
      setDataStatus(liveCount>=20?"live":liveCount>0?"partial":"demo");
      setLastRefresh(new Date());
      analysisCache.current={};setAnalysis({});
    } catch(e) { setDataStatus("demo"); }
    setPriceLoading(false);
  }, []);

  useEffect(()=>{loadPrices();},[]);
  useEffect(()=>{
    if(selectedStock){
      const u=stocks.find(s=>s.ticker===selectedStock.ticker);
      if(u&&u.price!==selectedStock.price)setSelectedStock(u);
    }
  },[stocks]);

  async function doSymbolSearch() {
    if(!searchQuery.trim())return;
    setSearchLoading(true);setSearchError("");setSearchResult(null);
    try {
      const r = await searchSymbolViaClaude(searchQuery.trim());
      if(r.found===false){setSearchError(`"${searchQuery.toUpperCase()}" not found.`);}
      else {
        const s={ticker:r.ticker||searchQuery.toUpperCase(),name:r.name||r.ticker,sector:r.sector||"Unknown",price:+r.price.toFixed(2),change:+((r.changePercent??r.change)??0).toFixed(2),live:true,custom:true};
        setSearchResult(s);
        setStocks(prev=>prev.find(x=>x.ticker===s.ticker)?prev.map(x=>x.ticker===s.ticker?{...x,...s}:x):[s,...prev]);
      }
    } catch(e){setSearchError("Search failed. Try again.");}
    setSearchLoading(false);
  }

  async function analyzeStock(stock) {
    if(analysisCache.current[stock.ticker]){setAnalysis(prev=>({...prev,[stock.ticker]:analysisCache.current[stock.ticker]}));return;}
    setAiLoading(prev=>({...prev,[stock.ticker]:true}));
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:apiHeaders(),body:JSON.stringify({
        model:"claude-sonnet-4-20250514",max_tokens:1000,
        system:"Expert stock analyst. Respond ONLY with valid JSON.",
        messages:[{role:"user",content:`Analyze ${stock.ticker} (${stock.name}), sector:${stock.sector}, price:$${stock.price}, change:${stock.change}%, source:${stock.live?"live":"reference"}.
Return ONLY: {"verdict":"BUY"|"HOLD"|"SELL","confidence":1-100,"target_1day":number,"target_1week":number,"target_1month":number,"upside_probability":number,"summary":"2 sentences","bull_case":"1 sentence","bear_case":"1 sentence","buy_strategy":{"entry_price":number,"stop_loss":number,"take_profit":number,"rationale":"1 sentence"},"options_strategy":{"type":"Call"|"Put"|"Straddle"|"Covered Call","strike":number,"expiry":"Jul 18 2026","rationale":"1 sentence"},"risk_level":"Low"|"Medium"|"High","catalysts":["c1","c2","c3"]}`}]
      })});
      const data=await res.json();
      const text=(data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      const match=text.replace(/```json|```/g,"").match(/\{[\s\S]*\}/);
      if(match){const p=JSON.parse(match[0]);analysisCache.current[stock.ticker]=p;setAnalysis(prev=>({...prev,[stock.ticker]:p}));}
    }catch(e){console.error(e);}
    setAiLoading(prev=>({...prev,[stock.ticker]:false}));
  }

  async function getMarketMood(){
    setMoodLoading(true);
    try{
      const top=stocks.slice(0,20).map(s=>`${s.ticker}:${s.change>0?"+":""}${s.change}%`).join(",");
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:apiHeaders(),body:JSON.stringify({
        model:"claude-sonnet-4-20250514",max_tokens:400,system:"Market analyst. Respond ONLY with JSON.",
        messages:[{role:"user",content:`Movements:${top}. Return ONLY: {"mood":"Bullish"|"Bearish"|"Neutral"|"Volatile","score":-100_to_100,"headline":"10-word headline","top_pick":"TICKER","avoid":"TICKER","strategy_of_day":"one sentence"}`}]
      })});
      const data=await res.json();
      const text=(data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      const match=text.replace(/```json|```/g,"").match(/\{[\s\S]*\}/);
      if(match)setMarketMood(JSON.parse(match[0]));
    }catch(e){console.error(e);}
    setMoodLoading(false);
  }

  function selectStock(s){setSelectedStock(s);setActiveTab("overview");analyzeStock(s);}
  function togglePortfolio(t){setPortfolio(prev=>prev.includes(t)?prev.filter(x=>x!==t):[...prev,t]);}

  const verdictOf=t=>analysis[t]?.verdict;
  const riskOf=t=>analysis[t]?.risk_level;
  const filtered=stocks.filter(s=>filterSector==="All"||s.sector===filterSector).filter(s=>filterVerdict==="All"||verdictOf(s.ticker)===filterVerdict).filter(s=>filterRisk==="All"||riskOf(s.ticker)===filterRisk);
  const sorted=[...filtered].sort((a,b)=>{
    if(sortBy==="change_desc")return b.change-a.change;if(sortBy==="change_asc")return a.change-b.change;
    if(sortBy==="price_desc")return b.price-a.price;if(sortBy==="price_asc")return a.price-b.price;
    if(sortBy==="name_asc")return a.name.localeCompare(b.name);return 0;
  });
  const displayed=sorted.slice(0,maxResults);
  const gainers=[...stocks].sort((a,b)=>b.change-a.change).slice(0,5);
  const losers=[...stocks].sort((a,b)=>a.change-b.change).slice(0,5);
  const ai=selectedStock?analysis[selectedStock.ticker]:null;
  const isAiLoading=selectedStock?aiLoading[selectedStock.ticker]:false;
  const VC={BUY:"#00ff88",HOLD:"#ffd700",SELL:"#ff4d6d"};
  const MC={Bullish:"#00ff88",Bearish:"#ff4d6d",Neutral:"#ffd700",Volatile:"#ff9500"};
  const SC={loading:{c:"#ffd700",icon:"⟳",label:"Fetching…"},live:{c:"#00ff88",icon:"●",label:"Live · Yahoo Finance"},partial:{c:"#ff9500",icon:"◑",label:"Partial live"},demo:{c:"#778",icon:"○",label:"Reference prices"}};
  const st=SC[dataStatus]||SC.demo;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}body{background:#080c12;}
        .app{min-height:100vh;background:#080c12;color:#e8eaf0;font-family:'DM Sans',sans-serif;display:grid;grid-template-rows:auto 1fr;}
        .hdr{background:rgba(10,14,22,0.97);border-bottom:1px solid rgba(0,255,136,0.12);padding:12px 20px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100;backdrop-filter:blur(20px);gap:12px;flex-wrap:wrap;}
        .logo{font-family:'Space Mono',monospace;font-size:17px;color:#00ff88;display:flex;align-items:center;gap:8px;flex-shrink:0;}
        .logo-ico{width:27px;height:27px;background:linear-gradient(135deg,#00ff88,#00ccff);border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:13px;}
        .hdr-mid{display:flex;flex:1;max-width:420px;gap:6px;}
        .sinp{flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:7px 12px;color:#e8eaf0;font-size:12px;font-family:'Space Mono',monospace;outline:none;}
        .sinp:focus{border-color:rgba(0,255,136,0.3);}
        .sinp::placeholder{color:#445;}
        .sbtn{padding:7px 14px;background:rgba(0,255,136,0.1);border:1px solid rgba(0,255,136,0.22);border-radius:8px;color:#00ff88;font-size:11px;cursor:pointer;font-family:'Space Mono',monospace;display:flex;align-items:center;gap:6px;}
        .sbtn:hover{background:rgba(0,255,136,0.18);}
        .sbtn:disabled{opacity:0.5;cursor:not-allowed;}
        .hdr-right{display:flex;align-items:center;gap:14px;}
        .spill{display:flex;align-items:center;gap:5px;padding:5px 10px;border-radius:20px;font-size:10px;font-family:'Space Mono',monospace;border:1px solid;cursor:pointer;white-space:nowrap;}
        .hstats{display:flex;gap:14px;}
        .hstat{text-align:center;}
        .hstat-v{font-family:'Space Mono',monospace;font-size:12px;font-weight:700;}
        .hstat-l{font-size:9px;color:#445;text-transform:uppercase;letter-spacing:1px;}
        .main{display:grid;grid-template-columns:340px 1fr;height:calc(100vh - 57px);overflow:hidden;}
        .sidebar{border-right:1px solid rgba(255,255,255,0.05);overflow-y:auto;background:#090d15;display:flex;flex-direction:column;}
        .sidebar::-webkit-scrollbar{width:3px;}.sidebar::-webkit-scrollbar-thumb{background:rgba(0,255,136,0.15);border-radius:2px;}
        .ctrl{padding:10px 10px 6px;border-bottom:1px solid rgba(255,255,255,0.04);}
        .crow{display:flex;align-items:center;gap:6px;margin-bottom:5px;flex-wrap:wrap;}
        .clbl{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#445;white-space:nowrap;min-width:36px;}
        .seg{display:flex;gap:2px;background:rgba(255,255,255,0.03);border-radius:7px;padding:2px;}
        .sb{padding:3px 7px;border-radius:5px;font-size:10px;cursor:pointer;border:none;background:transparent;color:#556;transition:all 0.12s;font-family:'DM Sans',sans-serif;}
        .sb.on{background:rgba(0,255,136,0.1);color:#00ff88;}
        .sb:hover:not(.on){color:#99a;}
        .fr{display:flex;gap:3px;flex-wrap:wrap;}
        .fc{padding:2px 7px;border-radius:20px;font-size:10px;cursor:pointer;border:1px solid rgba(255,255,255,0.07);background:transparent;color:#556;font-family:'DM Sans',sans-serif;}
        .fc.on{background:rgba(0,255,136,0.08);border-color:rgba(0,255,136,0.22);color:#00ff88;}
        .fc.buy.on{background:rgba(0,255,136,0.08);border-color:rgba(0,255,136,0.22);color:#00ff88;}
        .fc.sell.on{background:rgba(255,77,109,0.08);border-color:rgba(255,77,109,0.22);color:#ff4d6d;}
        .fc.hold.on{background:rgba(255,215,0,0.08);border-color:rgba(255,215,0,0.22);color:#ffd700;}
        .mood-bar{margin:10px;padding:11px 13px;background:rgba(0,255,136,0.03);border:1px solid rgba(0,255,136,0.08);border-radius:10px;}
        .mood-hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;}
        .mood-lbl{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#445;}
        .mood-btn{background:rgba(0,255,136,0.08);border:1px solid rgba(0,255,136,0.16);color:#00ff88;padding:3px 8px;border-radius:6px;font-size:10px;cursor:pointer;font-family:'Space Mono',monospace;}
        .mood-v{font-family:'Space Mono',monospace;font-size:15px;font-weight:700;}
        .movers{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,0.04);}
        .movers-ttl{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#445;margin-bottom:6px;display:flex;justify-content:space-between;}
        .mg{display:grid;grid-template-columns:1fr 1fr;gap:5px;}
        .mct{font-size:9px;color:#556;margin-bottom:3px;}
        .mi{display:flex;justify-content:space-between;align-items:center;padding:3px 7px;border-radius:6px;cursor:pointer;background:rgba(255,255,255,0.02);}
        .mi:hover{background:rgba(255,255,255,0.05);}
        .mt{font-family:'Space Mono',monospace;font-size:10px;font-weight:700;}
        .mp{font-size:10px;font-weight:600;}
        .sr{margin:7px 10px;padding:10px 12px;background:rgba(0,255,136,0.04);border:1px solid rgba(0,255,136,0.16);border-radius:9px;cursor:pointer;}
        .sr:hover{background:rgba(0,255,136,0.07);}
        .scard{margin:2px 7px;padding:9px 11px;border-radius:8px;cursor:pointer;border:1px solid transparent;transition:all 0.12s;display:grid;grid-template-columns:1fr auto;gap:2px;align-items:center;background:rgba(255,255,255,0.01);position:relative;}
        .scard:hover{background:rgba(255,255,255,0.03);border-color:rgba(0,255,136,0.08);}
        .scard.active{background:rgba(0,255,136,0.05);border-color:rgba(0,255,136,0.18);}
        .tk{font-family:'Space Mono',monospace;font-size:11px;font-weight:700;color:#e8eaf0;display:flex;align-items:center;gap:4px;}
        .sn{font-size:10px;color:#445;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:155px;}
        .ss{font-size:9px;color:#334;}
        .sp{font-family:'Space Mono',monospace;font-size:11px;text-align:right;}
        .sc{font-size:10px;text-align:right;font-weight:600;}
        .ld2{display:inline-block;width:4px;height:4px;border-radius:50%;background:#00ff88;animation:pulse 2s infinite;}
        .dd{display:inline-block;width:4px;height:4px;border-radius:50%;background:#334;}
        .pin{position:absolute;top:5px;right:5px;background:none;border:none;cursor:pointer;font-size:10px;opacity:0.2;}
        .pin:hover,.pin.on{opacity:1;}
        .content{overflow-y:auto;background:#080c12;padding:18px;}
        .content::-webkit-scrollbar{width:3px;}.content::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:2px;}
        .sth{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:15px;gap:12px;}
        .tbig{font-family:'Space Mono',monospace;font-size:23px;font-weight:700;}
        .nbig{font-size:12px;color:#556;margin-top:2px;}
        .pbig{font-family:'Space Mono',monospace;font-size:28px;font-weight:700;}
        .cbig{font-size:13px;font-weight:600;}
        .lb{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:20px;font-size:9px;margin-top:3px;font-family:'Space Mono',monospace;}
        .lb.live{background:rgba(0,255,136,0.07);border:1px solid rgba(0,255,136,0.16);color:#00ff88;}
        .lb.demo{background:rgba(60,60,80,0.3);border:1px solid rgba(255,255,255,0.06);color:#556;}
        .vb{padding:6px 15px;border-radius:7px;font-family:'Space Mono',monospace;font-size:15px;font-weight:700;letter-spacing:2px;border:2px solid;}
        .tabs{display:flex;gap:2px;margin-bottom:15px;background:rgba(255,255,255,0.03);border-radius:8px;padding:3px;}
        .tab{padding:6px 10px;border-radius:6px;cursor:pointer;font-size:11px;border:none;background:transparent;color:#445;font-family:'DM Sans',sans-serif;flex:1;text-align:center;}
        .tab.active{background:rgba(0,255,136,0.09);color:#00ff88;}
        .g2{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:11px;}
        .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:11px;}
        .card{background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.05);border-radius:10px;padding:13px;}
        .ct{font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:#445;margin-bottom:5px;font-family:'Space Mono',monospace;}
        .cv{font-family:'Space Mono',monospace;font-size:18px;font-weight:700;}
        .cs{font-size:10px;color:#556;margin-top:2px;}
        .tr{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,0.04);}
        .tr:last-child{border-bottom:none;}
        .tl{font-size:11px;color:#667;}
        .tp{font-family:'Space Mono',monospace;font-size:12px;font-weight:700;}
        .tpc{font-size:10px;font-weight:600;}
        .sc2{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);border-radius:10px;padding:14px;margin-bottom:8px;}
        .sh{display:flex;align-items:center;gap:8px;margin-bottom:9px;}
        .si{width:30px;height:30px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:15px;}
        .stype{font-size:13px;font-weight:600;color:#e8eaf0;}
        .ssub{font-size:10px;color:#556;}
        .lr{display:flex;justify-content:space-between;align-items:center;padding:5px 9px;background:rgba(255,255,255,0.02);border-radius:6px;margin-bottom:4px;}
        .ll{font-size:11px;color:#667;}
        .lv{font-family:'Space Mono',monospace;font-size:11px;font-weight:700;}
        .ctg{display:inline-block;padding:2px 7px;background:rgba(0,204,255,0.06);border:1px solid rgba(0,204,255,0.12);border-radius:20px;font-size:10px;color:#00ccff;margin:2px;}
        .cbb{background:rgba(255,255,255,0.05);border-radius:4px;height:4px;overflow:hidden;}
        .cbf{height:100%;border-radius:4px;background:linear-gradient(90deg,#00ff88,#00ccff);}
        .cbl{font-size:9px;color:#556;margin-bottom:2px;}
        .ring{width:68px;height:68px;position:relative;margin:0 auto 4px;}
        .ring svg{transform:rotate(-90deg);}
        .rt{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-family:'Space Mono',monospace;font-size:13px;font-weight:700;}
        .lbox{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:44px;gap:12px;}
        .ltxt{font-size:11px;color:#445;font-family:'Space Mono',monospace;}
        .sum{font-size:13px;line-height:1.7;color:#aab;margin-bottom:12px;}
        .cases{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px;}
        .bc{padding:9px 11px;border-radius:8px;background:rgba(0,255,136,0.04);border:1px solid rgba(0,255,136,0.11);}
        .berc{padding:9px 11px;border-radius:8px;background:rgba(255,77,109,0.04);border:1px solid rgba(255,77,109,0.11);}
        .cl{font-size:9px;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;}
        .ctx{font-size:11px;line-height:1.5;color:#aab;}
        .rb{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:20px;font-size:10px;font-weight:600;}
        .r-low{background:rgba(0,255,136,0.07);color:#00ff88;border:1px solid rgba(0,255,136,0.15);}
        .r-medium{background:rgba(255,215,0,0.07);color:#ffd700;border:1px solid rgba(255,215,0,0.15);}
        .r-high{background:rgba(255,77,109,0.07);color:#ff4d6d;border:1px solid rgba(255,77,109,0.15);}
        .ob{display:inline-block;padding:2px 7px;border-radius:5px;font-size:10px;font-weight:700;font-family:'Space Mono',monospace;}
        .o-call{background:rgba(0,255,136,0.11);color:#00ff88;}
        .o-put{background:rgba(255,77,109,0.11);color:#ff4d6d;}
        .o-straddle{background:rgba(255,215,0,0.11);color:#ffd700;}
        .o-coveredcall,.o-covered{background:rgba(0,204,255,0.11);color:#00ccff;}
        .empty{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;}
        .dv{height:1px;background:rgba(255,255,255,0.04);margin:11px 0;}
        .disc{font-size:9px;color:#334;text-align:center;padding:8px;border-top:1px solid rgba(255,255,255,0.03);margin-top:auto;}
        .grn{color:#00ff88;}.red{color:#ff4d6d;}.gld{color:#ffd700;}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.3;}}
        @keyframes spin{to{transform:rotate(360deg);}}
        @keyframes fi{from{opacity:0;transform:translateY(4px);}to{opacity:1;transform:translateY(0);}}
        .fi{animation:fi 0.2s ease;}
        .ld span{animation:blink 1.2s infinite;}.ld span:nth-child(2){animation-delay:0.2s;}.ld span:nth-child(3){animation-delay:0.4s;}
        @keyframes blink{0%,80%,100%{opacity:0;}40%{opacity:1;}}
      `}</style>
      <div className="app">
        <header className="hdr">
          <div className="logo"><div className="logo-ico">📈</div>ALPHA<span style={{color:"#00ccff"}}>SIGHT</span></div>
          <div className="hdr-mid">
            <input className="sinp" placeholder="Search symbol… NVDA, BTC-USD, SHOP" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doSymbolSearch()}/>
            <button className="sbtn" onClick={doSymbolSearch} disabled={searchLoading}>{searchLoading?<Spinner size={14}/>:"🔍 Search"}</button>
          </div>
          <div className="hdr-right">
            <button className="spill" style={{color:st.c,borderColor:`${st.c}33`,background:`${st.c}0d`}} onClick={loadPrices} disabled={priceLoading}>
              <span>{st.icon}</span>{priceLoading?"Fetching…":st.label}
              {lastRefresh&&!priceLoading&&<span style={{color:"#445",marginLeft:3}}>· {lastRefresh.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span>}
            </button>
            <div className="hstats">
              <div className="hstat"><div className="hstat-v grn">{stocks.filter(s=>s.change>1).length}</div><div className="hstat-l">Bullish</div></div>
              <div className="hstat"><div className="hstat-v red">{stocks.filter(s=>s.change<-0.5).length}</div><div className="hstat-l">Bearish</div></div>
              <div className="hstat"><div className="hstat-v gld">{portfolio.length}</div><div className="hstat-l">Watching</div></div>
            </div>
          </div>
        </header>
        <div className="main">
          <div className="sidebar">
            <div className="ctrl">
              <div className="crow"><span className="clbl">Show</span><div className="seg">{[25,50,100].map(n=><button key={n} className={`sb ${maxResults===n?"on":""}`} onClick={()=>setMaxResults(n)}>{n}</button>)}</div><span style={{fontSize:10,color:"#445"}}>of {filtered.length}</span></div>
              <div className="crow"><span className="clbl">Sort</span><div className="seg">{[["change_desc","Chg↑"],["change_asc","Chg↓"],["price_desc","$↑"],["price_asc","$↓"],["name_asc","A–Z"]].map(([k,l])=><button key={k} className={`sb ${sortBy===k?"on":""}`} onClick={()=>setSortBy(k)}>{l}</button>)}</div></div>
              <div className="crow"><span className="clbl">Sector</span><div className="fr">{["All",...SECTORS].map(s=><button key={s} className={`fc ${filterSector===s?"on":""}`} onClick={()=>setFilterSector(s)}>{s}</button>)}</div></div>
              <div className="crow"><span className="clbl">Verdict</span><div className="fr">{["All",...VERDICTS].map(v=><button key={v} className={`fc ${v.toLowerCase()} ${filterVerdict===v?"on":""}`} onClick={()=>setFilterVerdict(v)}>{v}</button>)}</div></div>
              <div className="crow"><span className="clbl">Risk</span><div className="fr">{["All",...RISKS].map(r=><button key={r} className={`fc ${filterRisk===r?"on":""}`} onClick={()=>setFilterRisk(r)}>{r}</button>)}</div></div>
            </div>
            <div className="mood-bar">
              <div className="mood-hdr"><span className="mood-lbl">AI Market Mood</span><button className="mood-btn" onClick={getMarketMood} disabled={moodLoading}>{moodLoading?"…":"Analyze"}</button></div>
              {moodLoading&&<div style={{fontSize:11,color:"#445"}}>Reading market<Ldots/></div>}
              {marketMood&&!moodLoading&&<div className="fi">
                <div className="mood-v" style={{color:MC[marketMood.mood]||"#ffd700"}}>{marketMood.mood} {marketMood.score>0?"↑":marketMood.score<0?"↓":"→"}</div>
                <div style={{fontSize:11,color:"#aab",margin:"2px 0"}}>{marketMood.headline}</div>
                <div style={{fontSize:10,color:"#667",lineHeight:1.4}}>{marketMood.strategy_of_day}</div>
                {marketMood.top_pick&&<div style={{marginTop:5,display:"flex",gap:8}}><span style={{fontSize:10,color:"#00ff88"}}>🚀 {marketMood.top_pick}</span><span style={{fontSize:10,color:"#ff4d6d"}}>⚠️ {marketMood.avoid}</span></div>}
              </div>}
              {!marketMood&&!moodLoading&&<div style={{fontSize:10,color:"#334"}}>Click Analyze for AI market overview</div>}
            </div>
            {searchError&&<div style={{margin:"0 10px 6px",padding:"7px 10px",background:"rgba(255,77,109,0.07)",border:"1px solid rgba(255,77,109,0.15)",borderRadius:8,fontSize:11,color:"#ff4d6d"}}>{searchError}</div>}
            {searchResult&&!searchLoading&&<div className="sr" onClick={()=>selectStock(searchResult)}>
              <div style={{fontSize:10,color:"#00ff88",marginBottom:5,fontFamily:"Space Mono,monospace"}}>🔍 Search Result</div>
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <div><div style={{fontFamily:"Space Mono,monospace",fontSize:13,fontWeight:700}}>{searchResult.ticker}</div><div style={{fontSize:11,color:"#556"}}>{searchResult.name}</div><div style={{fontSize:10,color:"#445"}}>{searchResult.sector}</div></div>
                <div style={{textAlign:"right"}}><div style={{fontFamily:"Space Mono,monospace",fontSize:14,fontWeight:700,color:searchResult.change>=0?"#00ff88":"#ff4d6d"}}>${searchResult.price.toFixed(2)}</div><div style={{fontSize:11,color:searchResult.change>=0?"#00ff88":"#ff4d6d"}}>{searchResult.change>=0?"▲ +":"▼ "}{Math.abs(searchResult.change)}%</div></div>
              </div>
            </div>}
            <div className="movers">
              <div className="movers-ttl"><span>Today's Top Movers</span><span style={{color:"#334"}}>{displayed.length} shown</span></div>
              <div className="mg">
                <div><div className="mct grn">🔥 Gainers</div>{gainers.map(s=><div key={s.ticker} className="mi" onClick={()=>selectStock(s)}><span className="mt">{s.ticker}</span><span className="mp grn">+{s.change}%</span></div>)}</div>
                <div><div className="mct red">📉 Losers</div>{losers.map(s=><div key={s.ticker} className="mi" onClick={()=>selectStock(s)}><span className="mt">{s.ticker}</span><span className="mp red">{s.change}%</span></div>)}</div>
              </div>
            </div>
            <div style={{overflowY:"auto",flex:1}}>
              {displayed.map((stock,i)=>(
                <div key={stock.ticker} className={`scard ${selectedStock?.ticker===stock.ticker?"active":""}`} onClick={()=>selectStock(stock)}>
                  <div style={{minWidth:0}}>
                    <div className="tk">{stock.ticker}{stock.live?<span className="ld2"/>:<span className="dd"/>}
                      {analysis[stock.ticker]&&<span style={{fontSize:9,padding:"1px 5px",borderRadius:4,fontFamily:"Space Mono,monospace",fontWeight:700,background:VC[analysis[stock.ticker].verdict]+"18",color:VC[analysis[stock.ticker].verdict]}}>{analysis[stock.ticker].verdict}</span>}
                    </div>
                    <div className="sn">{stock.name}</div><div className="ss">{stock.sector}</div>
                  </div>
                  <div style={{textAlign:"right"}}><Sparkline positive={stock.change>=0} seed={i+1}/><div className="sp">${stock.price.toFixed(2)}</div><div className={`sc ${stock.change>=0?"grn":"red"}`}>{stock.change>=0?"▲ +":"▼ "}{Math.abs(stock.change)}%</div></div>
                  <button className={`pin ${portfolio.includes(stock.ticker)?"on":""}`} onClick={e=>{e.stopPropagation();togglePortfolio(stock.ticker);}}>{portfolio.includes(stock.ticker)?"★":"☆"}</button>
                </div>
              ))}
            </div>
            <div className="disc">⚠️ Educational only · Not financial advice</div>
          </div>
          <div className="content">
            {priceLoading&&!selectedStock?(
              <div className="empty"><Spinner size={44}/><div style={{fontFamily:"Space Mono,monospace",fontSize:12,color:"#445"}}>Fetching live prices<Ldots/></div><div style={{fontSize:11,color:"#334",maxWidth:240,lineHeight:1.5}}>Claude is searching Yahoo Finance (~10–15 sec)</div></div>
            ):!selectedStock?(
              <div className="empty">
                <div style={{fontSize:40}}>📊</div>
                <div style={{fontSize:15,color:"#445",fontFamily:"Space Mono,monospace"}}>Select a stock</div>
                <div style={{fontSize:11,color:"#334",maxWidth:240,lineHeight:1.5}}>Click any stock for AI analysis, price targets, buy/sell strategies & options</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"center",marginTop:8}}>
                  {["NVDA","AAPL","TSLA","AMD","COIN"].map(t=><button key={t} onClick={()=>{const s=stocks.find(x=>x.ticker===t);if(s)selectStock(s);}} style={{padding:"4px 11px",background:"rgba(0,255,136,0.06)",border:"1px solid rgba(0,255,136,0.15)",borderRadius:6,color:"#00ff88",cursor:"pointer",fontFamily:"Space Mono,monospace",fontSize:11}}>{t}</button>)}
                </div>
              </div>
            ):(
              <div className="fi">
                <div className="sth">
                  <div><div className="tbig">{selectedStock.ticker}</div><div className="nbig">{selectedStock.name} · {selectedStock.sector}</div><div className={`lb ${selectedStock.live?"live":"demo"}`}><span>{selectedStock.live?"●":"○"}</span>{selectedStock.live?"Live · Yahoo Finance":"Reference data"}</div></div>
                  <div style={{textAlign:"right"}}>
                    <div className="pbig" style={{color:selectedStock.change>=0?"#00ff88":"#ff4d6d"}}>${selectedStock.price.toFixed(2)}</div>
                    <div className={`cbig ${selectedStock.change>=0?"grn":"red"}`}>{selectedStock.change>=0?"▲ +":"▼ "}{selectedStock.change}% today</div>
                    <button onClick={()=>togglePortfolio(selectedStock.ticker)} style={{marginTop:6,padding:"5px 11px",borderRadius:6,cursor:"pointer",background:portfolio.includes(selectedStock.ticker)?"rgba(0,255,136,0.1)":"rgba(255,255,255,0.04)",border:portfolio.includes(selectedStock.ticker)?"1px solid rgba(0,255,136,0.22)":"1px solid rgba(255,255,255,0.07)",color:portfolio.includes(selectedStock.ticker)?"#00ff88":"#667",fontSize:11}}>
                      {portfolio.includes(selectedStock.ticker)?"★ Watching":"☆ Watch"}
                    </button>
                  </div>
                </div>
                {isAiLoading?(<div className="lbox"><Spinner/><div className="ltxt">AI analyzing {selectedStock.ticker}<Ldots/></div></div>):ai?(
                  <>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,flexWrap:"wrap"}}>
                      <div className="vb" style={{color:VC[ai.verdict],borderColor:VC[ai.verdict],background:`${VC[ai.verdict]}11`}}>{ai.verdict}</div>
                      <div className={`rb r-${(ai.risk_level||"medium").toLowerCase()}`}>⚡ {ai.risk_level} Risk</div>
                      <div style={{flex:1,minWidth:120}}><div className="cbl">AI Confidence: {ai.confidence}%</div><div className="cbb"><div className="cbf" style={{width:`${ai.confidence}%`}}/></div></div>
                    </div>
                    <div className="tabs">{[["overview","Overview"],["targets","Targets"],["strategies","Strategies"],["options","Options"]].map(([k,l])=><button key={k} className={`tab ${activeTab===k?"active":""}`} onClick={()=>setActiveTab(k)}>{l}</button>)}</div>
                    {activeTab==="overview"&&<div className="fi">
                      <p className="sum">{ai.summary}</p>
                      <div className="cases"><div className="bc"><div className="cl grn">🐂 Bull</div><div className="ctx">{ai.bull_case}</div></div><div className="berc"><div className="cl red">🐻 Bear</div><div className="ctx">{ai.bear_case}</div></div></div>
                      <div className="g3">
                        <div className="card" style={{textAlign:"center"}}>
                          <div className="ct">Upside Prob.</div>
                          <div className="ring"><svg width="68" height="68" viewBox="0 0 68 68"><circle cx="34" cy="34" r="26" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6"/><circle cx="34" cy="34" r="26" fill="none" stroke={ai.upside_probability>=60?"#00ff88":ai.upside_probability>=40?"#ffd700":"#ff4d6d"} strokeWidth="6" strokeDasharray={`${(ai.upside_probability/100)*163.4} 163.4`} strokeLinecap="round"/></svg><div className="rt" style={{color:ai.upside_probability>=60?"#00ff88":ai.upside_probability>=40?"#ffd700":"#ff4d6d"}}>{ai.upside_probability}%</div></div>
                          <div className="cs">Higher today</div>
                        </div>
                        <div className="card"><div className="ct">Tomorrow</div><div className="cv" style={{color:ai.target_1day>selectedStock.price?"#00ff88":"#ff4d6d"}}>${ai.target_1day?.toFixed(2)}</div><div className="cs" style={{color:ai.target_1day>selectedStock.price?"#00ff88":"#ff4d6d"}}>{ai.target_1day>selectedStock.price?"▲":"▼"} {((Math.abs(ai.target_1day-selectedStock.price)/selectedStock.price)*100).toFixed(2)}%</div></div>
                        <div className="card"><div className="ct">1 Month</div><div className="cv" style={{color:ai.target_1month>selectedStock.price?"#00ff88":"#ff4d6d"}}>${ai.target_1month?.toFixed(2)}</div><div className="cs" style={{color:ai.target_1month>selectedStock.price?"#00ff88":"#ff4d6d"}}>{ai.target_1month>selectedStock.price?"▲":"▼"} {((Math.abs(ai.target_1month-selectedStock.price)/selectedStock.price)*100).toFixed(2)}%</div></div>
                      </div>
                      <div className="card"><div className="ct">Key Catalysts</div><div style={{marginTop:4}}>{(ai.catalysts||[]).map((c,i)=><span key={i} className="ctg">{c}</span>)}</div></div>
                    </div>}
                    {activeTab==="targets"&&<div className="fi">
                      <div className="card" style={{marginBottom:11}}><div className="ct">Price Targets</div>
                        {[["Current",selectedStock.price,null],["Tomorrow",ai.target_1day,selectedStock.price],["1 Week",ai.target_1week,selectedStock.price],["1 Month",ai.target_1month,selectedStock.price]].map(([l,p,base])=>(
                          <div className="tr" key={l}><span className="tl">{l}</span><div style={{display:"flex",alignItems:"center",gap:8}}>{base&&<span className={`tpc ${p>base?"grn":"red"}`}>{p>base?"+":""}{((p-base)/base*100).toFixed(2)}%</span>}<span className="tp" style={{color:base?(p>base?"#00ff88":"#ff4d6d"):"#e8eaf0"}}>${p?.toFixed(2)}</span></div></div>
                        ))}
                      </div>
                      <div className="g2"><div className="card"><div className="ct">Upside Prob.</div><div className="cv grn">{ai.upside_probability}%</div></div><div className="card"><div className="ct">Confidence</div><div className="cv gld">{ai.confidence}%</div></div></div>
                    </div>}
                    {activeTab==="strategies"&&ai.buy_strategy&&<div className="fi">
                      <div className="sc2"><div className="sh"><div className="si" style={{background:"rgba(0,255,136,0.09)"}}>💰</div><div><div className="stype">Buy Strategy</div><div className="ssub">Long position entry</div></div></div>
                        <div className="lr"><span className="ll">Entry</span><span className="lv grn">${ai.buy_strategy.entry_price?.toFixed(2)}</span></div>
                        <div className="lr"><span className="ll">Stop Loss</span><span className="lv red">${ai.buy_strategy.stop_loss?.toFixed(2)}</span></div>
                        <div className="lr"><span className="ll">Take Profit</span><span className="lv gld">${ai.buy_strategy.take_profit?.toFixed(2)}</span></div>
                        <div className="dv"/><div style={{fontSize:12,color:"#aab",lineHeight:1.6}}>{ai.buy_strategy.rationale}</div>
                      </div>
                      <div className="sc2"><div className="sh"><div className="si" style={{background:"rgba(255,77,109,0.08)"}}>📉</div><div><div className="stype">Sell / Exit</div><div className="ssub">Profit taking & risk management</div></div></div>
                        <div className="lr"><span className="ll">Current</span><span className="lv">${selectedStock.price.toFixed(2)}</span></div>
                        <div className="lr"><span className="ll">Target Exit</span><span className="lv gld">${ai.buy_strategy.take_profit?.toFixed(2)}</span></div>
                        <div className="lr"><span className="ll">Potential Gain</span><span className="lv grn">+{((ai.buy_strategy.take_profit-selectedStock.price)/selectedStock.price*100).toFixed(2)}%</span></div>
                        <div className="lr"><span className="ll">Max Loss</span><span className="lv red">-{((selectedStock.price-ai.buy_strategy.stop_loss)/selectedStock.price*100).toFixed(2)}%</span></div>
                      </div>
                    </div>}
                    {activeTab==="options"&&ai.options_strategy&&<div className="fi">
                      <div className="sc2"><div className="sh"><div className="si" style={{background:"rgba(0,204,255,0.08)"}}>🎯</div><div><div className="stype">Options Strategy</div><div className="ssub">Derivatives trade setup</div></div></div>
                        <div style={{marginBottom:9}}><span className={`ob o-${(ai.options_strategy.type||"").toLowerCase().replace(/\s/g,"")}`}>{ai.options_strategy.type}</span></div>
                        <div className="lr"><span className="ll">Strike</span><span className="lv">${ai.options_strategy.strike?.toFixed(2)}</span></div>
                        <div className="lr"><span className="ll">Expiry</span><span className="lv gld">{ai.options_strategy.expiry}</span></div>
                        <div className="lr"><span className="ll">Current Price</span><span className="lv">${selectedStock.price.toFixed(2)}</span></div>
                        <div className="lr"><span className="ll">Moneyness</span><span className="lv" style={{color:ai.options_strategy.strike>selectedStock.price?"#ffd700":"#00ccff"}}>{ai.options_strategy.strike>selectedStock.price?"OTM":"ITM"}</span></div>
                        <div className="dv"/><div style={{fontSize:12,color:"#aab",lineHeight:1.6}}>{ai.options_strategy.rationale}</div>
                      </div>
                      <div className="card"><div className="ct">Options Glossary</div>
                        {[["Call","Right to BUY · profit if price rises"],["Put","Right to SELL · profit if price falls"],["Straddle","Call + Put · profit on large moves"],["Covered Call","Sell call on held stock · earn premium"]].map(([t,d])=>(
                          <div key={t} className="tr"><span className={`ob o-${t.toLowerCase().replace(/\s/g,"")}`}>{t}</span><span style={{fontSize:10,color:"#778",textAlign:"right",maxWidth:190}}>{d}</span></div>
                        ))}
                      </div>
                    </div>}
                  </>
                ):(<div className="lbox"><div style={{color:"#334",fontSize:11}}>Analysis loading…</div></div>)}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// Mount for both self-hosted and Claude.ai contexts
if (typeof window !== 'undefined') {
  window.__mountReactApp = function() {
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(React.createElement(App));
  };
  // Auto-mount if key is already set (or running in Claude.ai)
  if (window.__ANTHROPIC_KEY__ || !document.getElementById('api-gate')) {
    setTimeout(() => window.__mountReactApp && window.__mountReactApp(), 100);
  }
}

// For Claude.ai artifact context (default export)
export default App;
