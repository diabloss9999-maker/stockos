"""
Stock Dashboard — FastAPI Backend v3
yfinance 100% 버전 (FMP 없이 동작)
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
import math, threading
from datetime import datetime
from cachetools import TTLCache

app = FastAPI(title="Stock Dashboard API", version="3.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

quote_cache  = TTLCache(maxsize=200, ttl=30)
market_cache = TTLCache(maxsize=50,  ttl=60)
fund_cache   = TTLCache(maxsize=100, ttl=14400)
chart_cache  = TTLCache(maxsize=200, ttl=300)
search_cache = TTLCache(maxsize=500, ttl=3600)
news_cache   = TTLCache(maxsize=100, ttl=300)
lock = threading.Lock()

def safe(v, default=None):
    if v is None: return default
    if isinstance(v, float) and (math.isnan(v) or math.isinf(v)): return default
    return v

def pct_chg(cur, prev):
    if not prev or prev == 0: return None
    return round((cur - prev) / prev * 100, 4)

MARKET_SYMBOLS = {
    "SP500":"^GSPC","NASDAQ":"^IXIC","DOW":"^DJI","RUSSELL2K":"^RUT",
    "VIX":"^VIX","US10Y":"^TNX","SPY":"SPY","QQQ":"QQQ",
    "IWM":"IWM","SOXX":"SOXX","USDKRW":"KRW=X",
}
CHART_MAP = {
    "1D":("1d","5m"),"5D":("5d","15m"),"1M":("1mo","1d"),
    "6M":("6mo","1d"),"1Y":("1y","1wk"),"5Y":("5y","1wk"),
}
SECTOR_ETFS = {
    "Technology":"XLK","Semiconductors":"SOXX","AI/Cloud":"CLOU",
    "Healthcare":"XLV","Financials":"XLF","Energy":"XLE",
    "Consumer":"XLY","Industrials":"XLI","Real Estate":"XLRE",
    "Utilities":"XLU","Materials":"XLB",
}

# 자주 검색되는 종목 내장 DB (검색 자동완성용)
TICKER_DB = [
    ("AAPL","Apple Inc.","NASDAQ"),("MSFT","Microsoft Corporation","NASDAQ"),
    ("NVDA","NVIDIA Corporation","NASDAQ"),("GOOGL","Alphabet Inc.","NASDAQ"),
    ("GOOG","Alphabet Inc. Class C","NASDAQ"),("AMZN","Amazon.com Inc.","NASDAQ"),
    ("META","Meta Platforms Inc.","NASDAQ"),("TSLA","Tesla Inc.","NASDAQ"),
    ("AVGO","Broadcom Inc.","NASDAQ"),("TSM","Taiwan Semiconductor","NYSE"),
    ("PLTR","Palantir Technologies","NYSE"),("NBIS","Nebius Group","NASDAQ"),
    ("PDYN","Palladyne AI","NASDAQ"),("MGNI","Magnite Inc.","NASDAQ"),
    ("AMD","Advanced Micro Devices","NASDAQ"),("INTC","Intel Corporation","NASDAQ"),
    ("QCOM","Qualcomm Inc.","NASDAQ"),("MU","Micron Technology","NASDAQ"),
    ("AMAT","Applied Materials","NASDAQ"),("ASML","ASML Holding","NASDAQ"),
    ("ARM","Arm Holdings","NASDAQ"),("SMCI","Super Micro Computer","NASDAQ"),
    ("MRVL","Marvell Technology","NASDAQ"),("KLAC","KLA Corporation","NASDAQ"),
    ("LRCX","Lam Research","NASDAQ"),("NFLX","Netflix Inc.","NASDAQ"),
    ("DIS","Walt Disney Company","NYSE"),("PYPL","PayPal Holdings","NASDAQ"),
    ("SHOP","Shopify Inc.","NYSE"),("SQ","Block Inc.","NYSE"),
    ("COIN","Coinbase Global","NASDAQ"),("MSTR","MicroStrategy","NASDAQ"),
    ("HOOD","Robinhood Markets","NASDAQ"),("SOFI","SoFi Technologies","NASDAQ"),
    ("UPST","Upstart Holdings","NASDAQ"),("AFRM","Affirm Holdings","NASDAQ"),
    ("PATH","UiPath Inc.","NYSE"),("AI","C3.ai Inc.","NYSE"),
    ("SOUN","SoundHound AI","NASDAQ"),("BBAI","BigBear.ai","NYSE"),
    ("IONQ","IonQ Inc.","NYSE"),("RGTI","Rigetti Computing","NASDAQ"),
    ("QUBT","Quantum Computing","NASDAQ"),("ARQQ","Arqit Quantum","NASDAQ"),
    ("SPY","SPDR S&P 500 ETF","NYSE"),("QQQ","Invesco QQQ Trust","NASDAQ"),
    ("IWM","iShares Russell 2000 ETF","NYSE"),("SOXX","iShares Semiconductor ETF","NASDAQ"),
    ("ARKK","ARK Innovation ETF","NYSE"),("TQQQ","ProShares UltraPro QQQ","NASDAQ"),
    ("SQQQ","ProShares UltraPro Short QQQ","NASDAQ"),("VIX","CBOE Volatility Index","CBOE"),
    ("JPM","JPMorgan Chase","NYSE"),("BAC","Bank of America","NYSE"),
    ("GS","Goldman Sachs","NYSE"),("MS","Morgan Stanley","NYSE"),
    ("BRK-B","Berkshire Hathaway","NYSE"),("V","Visa Inc.","NYSE"),
    ("MA","Mastercard Inc.","NYSE"),("UNH","UnitedHealth Group","NYSE"),
    ("JNJ","Johnson & Johnson","NYSE"),("PFE","Pfizer Inc.","NYSE"),
    ("LLY","Eli Lilly","NYSE"),("MRNA","Moderna Inc.","NASDAQ"),
    ("XOM","Exxon Mobil","NYSE"),("CVX","Chevron Corporation","NYSE"),
    ("COST","Costco Wholesale","NASDAQ"),("WMT","Walmart Inc.","NYSE"),
    ("HD","Home Depot","NYSE"),("MCD","McDonald's Corporation","NYSE"),
    ("SBUX","Starbucks Corporation","NASDAQ"),("NKE","Nike Inc.","NYSE"),
    ("ORCL","Oracle Corporation","NYSE"),("CRM","Salesforce Inc.","NYSE"),
    ("NOW","ServiceNow Inc.","NYSE"),("SNOW","Snowflake Inc.","NYSE"),
    ("NET","Cloudflare Inc.","NYSE"),("CRWD","CrowdStrike Holdings","NASDAQ"),
    ("PANW","Palo Alto Networks","NASDAQ"),("ZS","Zscaler Inc.","NASDAQ"),
    ("UBER","Uber Technologies","NYSE"),("LYFT","Lyft Inc.","NASDAQ"),
    ("ABNB","Airbnb Inc.","NASDAQ"),("BKNG","Booking Holdings","NASDAQ"),
    ("RIVN","Rivian Automotive","NASDAQ"),("LCID","Lucid Group","NASDAQ"),
    ("F","Ford Motor Company","NYSE"),("GM","General Motors","NYSE"),
    ("BA","Boeing Company","NYSE"),("LMT","Lockheed Martin","NYSE"),
    ("RTX","RTX Corporation","NYSE"),("GE","GE Aerospace","NYSE"),
]

@app.get("/health")
def health():
    return {"status":"ok","version":"3.0-yfinance"}

# ── 1. 검색 (내장 DB + yfinance) ──────────────────────────
@app.get("/api/search")
def search_stocks(q: str = Query(..., min_length=1)):
    q_up = q.upper().strip()
    with lock:
        if q_up in search_cache:
            return search_cache[q_up]

    results = []
    q_lower = q.lower()

    # 티커 완전 일치 우선
    exact = [(t, n, e) for t, n, e in TICKER_DB if t == q_up]
    # 티커 시작 일치
    starts = [(t, n, e) for t, n, e in TICKER_DB
              if t.startswith(q_up) and t != q_up]
    # 회사명 포함
    name_match = [(t, n, e) for t, n, e in TICKER_DB
                  if q_lower in n.lower() and not t.startswith(q_up)]

    for ticker, name, exchange in (exact + starts + name_match)[:12]:
        results.append({
            "symbol": ticker, "name": name,
            "exchange": exchange, "type": "stock", "sector": "",
        })

    with lock:
        search_cache[q_up] = results
    return results

# ── 2. 시장 개요 ──────────────────────────────────────────
@app.get("/api/market/overview")
def market_overview():
    with lock:
        if "overview" in market_cache:
            return market_cache["overview"]
    result = {}
    for name, sym in MARKET_SYMBOLS.items():
        try:
            hist = yf.Ticker(sym).history(period="2d", interval="1d")
            if len(hist) >= 2:
                price, prev = float(hist["Close"].iloc[-1]), float(hist["Close"].iloc[-2])
            elif len(hist) == 1:
                price = prev = float(hist["Close"].iloc[-1])
            else:
                result[name] = {"symbol":sym,"price":None,"change":None,"changePct":None}
                continue
            result[name] = {"symbol":sym,"price":round(price,4),"prev":round(prev,4),
                            "change":round(price-prev,4),"changePct":pct_chg(price,prev)}
        except:
            result[name] = {"symbol":sym,"price":None,"change":None,"changePct":None}
    with lock:
        market_cache["overview"] = result
    return result

# ── 3. 현재가 ─────────────────────────────────────────────
@app.get("/api/quote/{ticker}")
def get_quote(ticker: str):
    t_up = ticker.upper()
    with lock:
        if t_up in quote_cache:
            return quote_cache[t_up]
    try:
        t    = yf.Ticker(t_up)
        info = t.info
        if not info or info.get("regularMarketPrice") is None and info.get("currentPrice") is None:
            raise HTTPException(status_code=404, detail=f"{t_up} not found")

        price = safe(info.get("currentPrice")) or safe(info.get("regularMarketPrice"))
        prev  = safe(info.get("regularMarketPreviousClose")) or price

        # 시간외
        pm_p   = safe(info.get("preMarketPrice"))
        pm_c   = safe(info.get("preMarketChange"))
        pm_pct = safe(info.get("preMarketChangePercent"))
        ah_p   = safe(info.get("postMarketPrice"))
        ah_c   = safe(info.get("postMarketChange"))
        ah_pct = safe(info.get("postMarketChangePercent"))

        result = {
            "ticker":   t_up,
            "name":     safe(info.get("longName")) or safe(info.get("shortName"), t_up),
            "sector":   safe(info.get("sector"),   ""),
            "industry": safe(info.get("industry"), ""),
            "exchange": safe(info.get("exchange"), ""),
            "currency": safe(info.get("currency"), "USD"),
            "logoUrl":  f"https://logo.clearbit.com/{safe(info.get('website',''), '').replace('https://','').replace('http://','').split('/')[0]}",
            "price":    price,
            "prev":     prev,
            "change":   round(price - prev, 4) if price and prev else None,
            "changePct":pct_chg(price, prev),
            "open":     safe(info.get("open")) or safe(info.get("regularMarketOpen")),
            "dayHigh":  safe(info.get("dayHigh"))  or safe(info.get("regularMarketDayHigh")),
            "dayLow":   safe(info.get("dayLow"))   or safe(info.get("regularMarketDayLow")),
            "marketState":         safe(info.get("marketState"), "CLOSED"),
            "preMarketPrice":      pm_p,
            "preMarketChange":     pm_c,
            "preMarketChangePct":  pm_pct,
            "postMarketPrice":     ah_p,
            "postMarketChange":    ah_c,
            "postMarketChangePct": ah_pct,
            "marketCap":  safe(info.get("marketCap")),
            "volume":     safe(info.get("volume")) or safe(info.get("regularMarketVolume")),
            "avgVolume":  safe(info.get("averageVolume")),
            "week52High": safe(info.get("fiftyTwoWeekHigh")),
            "week52Low":  safe(info.get("fiftyTwoWeekLow")),
            "beta":       safe(info.get("beta")),
        }
        with lock:
            quote_cache[t_up] = result
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── 4. 재무 지표 ──────────────────────────────────────────
@app.get("/api/fundamentals/{ticker}")
def get_fundamentals(ticker: str):
    t_up = ticker.upper()
    with lock:
        if t_up in fund_cache:
            return fund_cache[t_up]
    try:
        info = yf.Ticker(t_up).info

        # 실적 발표일
        earnings_date, earnings_dday = None, None
        ets = safe(info.get("earningsTimestamp"))
        if ets:
            try:
                ed = datetime.fromtimestamp(ets)
                earnings_date = ed.strftime("%Y-%m-%d")
                earnings_dday = (ed - datetime.now()).days
            except: pass

        # 배당락일
        ex_div = safe(info.get("exDividendDate"))
        if ex_div and isinstance(ex_div, (int, float)):
            try: ex_div = datetime.fromtimestamp(ex_div).strftime("%Y-%m-%d")
            except: ex_div = None

        # 목표가
        target = safe(info.get("targetMeanPrice"))
        cur    = safe(info.get("currentPrice")) or safe(info.get("regularMarketPrice"))
        upside = round((target - cur) / cur * 100, 2) if target and cur else None

        result = {
            "ticker": t_up,
            "trailingPE":  safe(info.get("trailingPE")),
            "forwardPE":   safe(info.get("forwardPE")),
            "psr":         safe(info.get("priceToSalesTrailing12Months")),
            "pbr":         safe(info.get("priceToBook")),
            "trailingEps": safe(info.get("trailingEps")),
            "forwardEps":  safe(info.get("forwardEps")),
            "evToRevenue": safe(info.get("enterpriseToRevenue")),
            "evToEbitda":  safe(info.get("enterpriseToEbitda")),
            "revenueGrowth":    safe(info.get("revenueGrowth")),
            "earningsGrowth":   safe(info.get("earningsGrowth")),
            "grossMargins":     safe(info.get("grossMargins")),
            "operatingMargins": safe(info.get("operatingMargins")),
            "profitMargins":    safe(info.get("profitMargins")),
            "roe":              safe(info.get("returnOnEquity")),
            "roa":              safe(info.get("returnOnAssets")),
            "dividendYield":    safe(info.get("dividendYield")),
            "dividendRate":     safe(info.get("dividendRate")),
            "exDividendDate":   ex_div,
            "payoutRatio":      safe(info.get("payoutRatio")),
            "earningsDate":     earnings_date,
            "earningsDday":     earnings_dday,
            "targetMean":       target,
            "targetHigh":       safe(info.get("targetHighPrice")),
            "targetLow":        safe(info.get("targetLowPrice")),
            "upside":           upside,
            "recommendation":   safe(info.get("recommendationKey"), "").upper(),
            "numAnalysts":      safe(info.get("numberOfAnalystOpinions")),
            "revenue":          safe(info.get("totalRevenue")),
            "netIncome":        safe(info.get("netIncomeToCommon")),
            "totalCash":        safe(info.get("totalCash")),
            "totalDebt":        safe(info.get("totalDebt")),
            "debtToEquity":     safe(info.get("debtToEquity")),
            "currentRatio":     safe(info.get("currentRatio")),
            "freeCashflow":     safe(info.get("freeCashflow")),
            "sharesOutstanding":safe(info.get("sharesOutstanding")),
            "longBusinessSummary": safe(info.get("longBusinessSummary"), ""),
        }
        with lock:
            fund_cache[t_up] = result
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── 5. 차트 ──────────────────────────────────────────────
@app.get("/api/chart/{ticker}")
def get_chart(ticker: str, period: str = "6M"):
    t_up = ticker.upper()
    p_up = period.upper()
    ckey = f"chart_{t_up}_{p_up}"
    with lock:
        if ckey in chart_cache:
            return chart_cache[ckey]
    yf_period, yf_interval = CHART_MAP.get(p_up, ("6mo","1d"))
    try:
        hist = yf.Ticker(t_up).history(period=yf_period, interval=yf_interval)
        if hist.empty:
            raise HTTPException(status_code=404, detail="No data")
        hist.index = hist.index.tz_localize(None) if hist.index.tz else hist.index
        candles, volumes = [], []
        for ts, row in hist.iterrows():
            s = ts.isoformat()
            candles.append({"time":s,"open":round(float(row["Open"]),4),
                            "high":round(float(row["High"]),4),"low":round(float(row["Low"]),4),
                            "close":round(float(row["Close"]),4)})
            volumes.append({"time":s,"value":int(row["Volume"]),
                            "color":"#00d97e" if row["Close"]>=row["Open"] else "#ff4d6a"})
        result = {"ticker":t_up,"period":p_up,"candles":candles,"volumes":volumes}
        with lock:
            chart_cache[ckey] = result
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── 6. 비교 차트 ──────────────────────────────────────────
@app.get("/api/chart/compare")
def compare_chart(tickers: str = Query(...), period: str = "6M"):
    symbols = [s.strip().upper() for s in tickers.split(",") if s.strip()][:5]
    yf_period, yf_interval = CHART_MAP.get(period.upper(), ("6mo","1d"))
    result = {}
    for sym in symbols:
        try:
            hist = yf.Ticker(sym).history(period=yf_period, interval=yf_interval)
            if hist.empty: continue
            hist.index = hist.index.tz_localize(None) if hist.index.tz else hist.index
            base = float(hist["Close"].iloc[0])
            result[sym] = [{"time":ts.isoformat(),
                            "value":round((float(r["Close"])-base)/base*100,4)}
                           for ts, r in hist.iterrows()]
        except: continue
    return result

# ── 7. 뉴스 ──────────────────────────────────────────────
@app.get("/api/news/{ticker}")
def get_news(ticker: str, limit: int = 8):
    t_up = ticker.upper()
    with lock:
        if t_up in news_cache:
            return news_cache[t_up]
    try:
        news = yf.Ticker(t_up).news or []
        items = []
        for n in news[:limit]:
            items.append({
                "title":     n.get("title",""),
                "publisher": n.get("publisher",""),
                "link":      n.get("link",""),
                "time":      n.get("providerPublishTime",0),
                "thumbnail": (n.get("thumbnail") or {}).get("resolutions",[{}])[0].get("url"),
            })
        with lock:
            news_cache[t_up] = items
        return items
    except:
        return []

# ── 8. 섹터 히트맵 ────────────────────────────────────────
@app.get("/api/market/sectors")
def sector_heatmap():
    with lock:
        if "sectors" in market_cache:
            return market_cache["sectors"]
    result = []
    for sector, sym in SECTOR_ETFS.items():
        try:
            hist = yf.Ticker(sym).history(period="2d", interval="1d")
            chg  = None
            if len(hist) >= 2:
                chg = pct_chg(float(hist["Close"].iloc[-1]), float(hist["Close"].iloc[-2]))
            result.append({"sector":sector,"symbol":sym,"changePct":chg})
        except:
            result.append({"sector":sector,"symbol":sym,"changePct":None})
    with lock:
        market_cache["sectors"] = result
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
