import { useState, useMemo } from "react";

const DOMESTIC_SLABS_UNDER500 = [
  { from: 0, to: 100, tnerc: 4.95, subsidy: 0, fixed: 0 },
  { from: 101, to: 200, tnerc: 4.95, subsidy: 2.35, fixed: 0 },
  { from: 201, to: 400, tnerc: 4.95, subsidy: 4.70, fixed: 0 },
  { from: 401, to: 500, tnerc: 6.65, subsidy: 6.30, fixed: 0 },
];

const DOMESTIC_SLABS_ABOVE500 = [
  { from: 0, to: 100, tnerc: 4.95, subsidy: 4.95, fixed: 0 },
  { from: 101, to: 200, tnerc: 4.95, subsidy: 4.95, fixed: 0 },
  { from: 201, to: 400, tnerc: 4.95, subsidy: 4.95, fixed: 0 },
  { from: 401, to: 500, tnerc: 6.65, subsidy: 6.65, fixed: 0 },
  { from: 501, to: 600, tnerc: 8.80, subsidy: 8.40, fixed: 0 },
  { from: 601, to: 800, tnerc: 9.95, subsidy: 9.45, fixed: 0 },
  { from: 801, to: 1000, tnerc: 11.05, subsidy: 10.50, fixed: 0 },
  { from: 1001, to: Infinity, tnerc: 12.15, subsidy: 11.55, fixed: 0 },
];

const TAX_RATE = 0.05;

function calculate(units: number, mode: string) {
  const slabs = units <= 500 ? DOMESTIC_SLABS_UNDER500 : DOMESTIC_SLABS_ABOVE500;
  let remaining = units;
  let totalEnergy = 0;
  let totalTnerc = 0;
  const breakdown = [];

  for (const slab of slabs) {
    if (remaining <= 0) break;
    const slabWidth = slab.to === Infinity ? remaining : slab.to - slab.from + 1;
    const used = Math.min(remaining, slabWidth);
    const rate = mode === "subsidized" ? slab.subsidy : slab.tnerc;
    const tnercAmt = Math.round(used * slab.tnerc * 100) / 100;
    const amt = Math.round(used * rate * 100) / 100;
    totalEnergy += amt;
    totalTnerc += tnercAmt;
    breakdown.push({
      label: slab.to === Infinity ? `${slab.from}+` : `${slab.from} – ${slab.to}`,
      units: used,
      rate,
      tnercRate: slab.tnerc,
      amount: amt,
      tnercAmount: tnercAmt,
    });
    remaining -= used;
  }

  const subsidyAmt = Math.round((totalTnerc - totalEnergy) * 100) / 100;
  const tax = Math.round(totalEnergy * TAX_RATE * 100) / 100;
  const total = Math.round((totalEnergy + tax) * 100) / 100;

  return { breakdown, totalEnergy: Math.round(totalEnergy * 100) / 100, subsidyAmt, tax, total, totalTnerc: Math.round(totalTnerc * 100) / 100 };
}

export default function TNEBCalc() {
  const [inputMode, setInputMode] = useState("units");
  const [currentReading, setCurrentReading] = useState("");
  const [prevReading, setPrevReading] = useState("");
  const [directUnits, setDirectUnits] = useState("");
  const [showTax, setShowTax] = useState(true);

  const units = useMemo(() => {
    if (inputMode === "meter") {
      const c = parseInt(currentReading);
      const p = parseInt(prevReading);
      if (!isNaN(c) && !isNaN(p) && c >= p) return c - p;
      return 0;
    }
    const u = parseInt(directUnits);
    return isNaN(u) || u < 0 ? 0 : u;
  }, [inputMode, currentReading, prevReading, directUnits]);

  const mode = "subsidized";
  const result = useMemo(() => calculate(units, mode), [units, mode]);

  const barMax = Math.max(...result.breakdown.map((b) => b.amount), 1);

  const rateColors = [
    "#0F6E56", "#1D9E75", "#5DCAA5", "#378ADD", "#D85A30", "#993C1D", "#A32D2D", "#791F1F",
  ];

  return (
    <div style={{ fontFamily: "var(--font-sans, system-ui)", maxWidth: 600, padding: "0.5rem 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 22, fontWeight: 500 }}>TNEB bill calculator</span>
        <span style={{ fontSize: 12, padding: "2px 8px", borderRadius: 6, background: "var(--color-background-info, #E6F1FB)", color: "var(--color-text-info, #185FA5)" }}>FY 2025–26</span>
      </div>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary, #666)", margin: "0 0 1.25rem" }}>
        Domestic (LT-IA) · Bi-monthly · Subsidized rates · TNERC order effective 01.07.2025
      </p>

      {/* Input mode toggle */}
      <div style={{ display: "flex", gap: 0, marginBottom: 16, borderRadius: 8, overflow: "hidden", border: "0.5px solid var(--color-border-tertiary, #ddd)", width: "fit-content" }}>
        {[
          { key: "meter", label: "Meter readings" },
          { key: "units", label: "Direct units" },
        ].map((m) => (
          <button key={m.key} onClick={() => setInputMode(m.key)} style={{
            padding: "8px 18px", fontSize: 13, fontWeight: 500, cursor: "pointer", border: "none",
            background: inputMode === m.key ? "var(--color-text-primary, #222)" : "transparent",
            color: inputMode === m.key ? "var(--color-background-primary, #fff)" : "var(--color-text-secondary, #666)",
            transition: "all 0.15s",
          }}>{m.label}</button>
        ))}
      </div>

      {/* Inputs */}
      {inputMode === "meter" ? (
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 140px" }}>
            <label style={{ fontSize: 13, color: "var(--color-text-secondary, #666)", display: "block", marginBottom: 4 }}>Current reading</label>
            <input type="number" value={currentReading} onChange={(e) => setCurrentReading(e.target.value)} placeholder="e.g. 31135" style={{
              width: "100%", padding: "10px 12px", fontSize: 16, borderRadius: 8, border: "0.5px solid var(--color-border-secondary, #bbb)",
              background: "var(--color-background-primary, #fff)", color: "var(--color-text-primary, #222)", boxSizing: "border-box",
            }} />
          </div>
          <div style={{ flex: "1 1 140px" }}>
            <label style={{ fontSize: 13, color: "var(--color-text-secondary, #666)", display: "block", marginBottom: 4 }}>Previous reading</label>
            <input type="number" value={prevReading} onChange={(e) => setPrevReading(e.target.value)} placeholder="e.g. 30720" style={{
              width: "100%", padding: "10px 12px", fontSize: 16, borderRadius: 8, border: "0.5px solid var(--color-border-secondary, #bbb)",
              background: "var(--color-background-primary, #fff)", color: "var(--color-text-primary, #222)", boxSizing: "border-box",
            }} />
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: 20, maxWidth: 220 }}>
          <label style={{ fontSize: 13, color: "var(--color-text-secondary, #666)", display: "block", marginBottom: 4 }}>Units consumed (bi-monthly)</label>
          <input type="number" value={directUnits} onChange={(e) => setDirectUnits(e.target.value)} placeholder="e.g. 415" style={{
            width: "100%", padding: "10px 12px", fontSize: 16, borderRadius: 8, border: "0.5px solid var(--color-border-secondary, #bbb)",
            background: "var(--color-background-primary, #fff)", color: "var(--color-text-primary, #222)", boxSizing: "border-box",
          }} />
        </div>
      )}

      {/* Units badge */}
      {units > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ padding: "10px 20px", borderRadius: 10, background: "var(--color-background-secondary, #f5f5f0)" }}>
            <span style={{ fontSize: 13, color: "var(--color-text-secondary, #666)" }}>Total units</span>
            <span style={{ fontSize: 26, fontWeight: 500, marginLeft: 12, color: "var(--color-text-primary, #222)" }}>{units.toLocaleString()}</span>
          </div>
          <span style={{
            fontSize: 12, padding: "4px 10px", borderRadius: 6,
            background: units <= 500 ? "var(--color-background-success, #EAF3DE)" : "var(--color-background-warning, #FAEEDA)",
            color: units <= 500 ? "var(--color-text-success, #3B6D11)" : "var(--color-text-warning, #854F0B)",
          }}>
            {units <= 100 ? "Free tier" : units <= 500 ? "Subsidized (≤500)" : "Above 500 — higher rates apply"}
          </span>
        </div>
      )}

      {/* Breakdown table */}
      {units > 0 && (
        <>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, marginBottom: 8 }}>
            <thead>
              <tr style={{ borderBottom: "0.5px solid var(--color-border-secondary, #bbb)" }}>
                <th style={{ textAlign: "left", padding: "8px 4px", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary, #666)" }}>Slab</th>
                <th style={{ textAlign: "center", padding: "8px 4px", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary, #666)" }}>Units</th>
                <th style={{ textAlign: "center", padding: "8px 4px", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary, #666)" }}>Rate</th>
                <th style={{ textAlign: "right", padding: "8px 4px", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary, #666)" }}>Amount</th>
                <th style={{ textAlign: "right", padding: "8px 4px", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary, #666)", width: "30%" }}></th>
              </tr>
            </thead>
            <tbody>
              {result.breakdown.map((row, i) => (
                <tr key={i} style={{ borderBottom: "0.5px solid var(--color-border-tertiary, #eee)" }}>
                  <td style={{ padding: "10px 4px", color: "var(--color-text-primary, #222)", whiteSpace: "nowrap" }}>{row.label}</td>
                  <td style={{ padding: "10px 4px", textAlign: "center" }}>{row.units}</td>
                  <td style={{ padding: "10px 4px", textAlign: "center", color: row.rate === 0 ? "var(--color-text-success, #3B6D11)" : "var(--color-text-primary, #222)" }}>
                    {row.rate === 0 ? "Free" : `₹${row.rate.toFixed(2)}`}
                  </td>
                  <td style={{ padding: "10px 4px", textAlign: "right", fontWeight: 500 }}>₹{row.amount.toFixed(2)}</td>
                  <td style={{ padding: "10px 4px" }}>
                    <div style={{ height: 14, borderRadius: 3, width: `${Math.max((row.amount / barMax) * 100, 2)}%`, background: rateColors[i] || "#378ADD", opacity: 0.75, transition: "width 0.3s" }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Summary */}
          <div style={{ marginTop: 16, padding: "16px 20px", background: "var(--color-background-secondary, #f5f5f0)", borderRadius: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 14, color: "var(--color-text-secondary, #666)" }}>Energy charges</span>
              <span style={{ fontSize: 14, fontWeight: 500 }}>₹{result.totalEnergy.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>

            {result.subsidyAmt > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 14, color: "var(--color-text-success, #3B6D11)" }}>Govt subsidy saved</span>
                <span style={{ fontSize: 14, color: "var(--color-text-success, #3B6D11)" }}>−₹{result.subsidyAmt.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 14, color: "var(--color-text-secondary, #666)" }}>Electricity tax (5%)</span>
                <button onClick={() => setShowTax(!showTax)} style={{
                  fontSize: 11, padding: "2px 8px", borderRadius: 4, cursor: "pointer", border: "0.5px solid var(--color-border-tertiary, #ddd)",
                  background: showTax ? "var(--color-text-primary, #222)" : "transparent",
                  color: showTax ? "var(--color-background-primary, #fff)" : "var(--color-text-secondary, #666)",
                }}>{showTax ? "On" : "Off"}</button>
              </div>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{showTax ? `₹${result.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : "—"}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 14, color: "var(--color-text-secondary, #666)" }}>Fixed charges</span>
              <span style={{ fontSize: 14 }}>₹0</span>
            </div>

            <div style={{ borderTop: "0.5px solid var(--color-border-secondary, #bbb)", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 16, fontWeight: 500 }}>Estimated total</span>
              <span style={{ fontSize: 28, fontWeight: 500, color: "var(--color-text-info, #185FA5)" }}>
                ₹{(showTax ? result.total : result.totalEnergy).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Per-unit cost */}
          <div style={{ marginTop: 12, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 120px", padding: "10px 14px", background: "var(--color-background-secondary, #f5f5f0)", borderRadius: 8 }}>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary, #666)", display: "block" }}>Avg cost/unit</span>
              <span style={{ fontSize: 18, fontWeight: 500 }}>₹{(result.totalEnergy / Math.max(units, 1)).toFixed(2)}</span>
            </div>
            <div style={{ flex: "1 1 120px", padding: "10px 14px", background: "var(--color-background-secondary, #f5f5f0)", borderRadius: 8 }}>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary, #666)", display: "block" }}>Monthly equiv.</span>
              <span style={{ fontSize: 18, fontWeight: 500 }}>₹{Math.round((showTax ? result.total : result.totalEnergy) / 2).toLocaleString()}</span>
            </div>
            <div style={{ flex: "1 1 120px", padding: "10px 14px", background: "var(--color-background-secondary, #f5f5f0)", borderRadius: 8 }}>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary, #666)", display: "block" }}>Daily avg units</span>
              <span style={{ fontSize: 18, fontWeight: 500 }}>{(units / 60).toFixed(1)}</span>
            </div>
          </div>

          {/* Warning if near 500 */}
          {units > 420 && units <= 500 && (
            <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 8, background: "var(--color-background-warning, #FAEEDA)", fontSize: 13, color: "var(--color-text-warning, #854F0B)" }}>
              You're close to the 500-unit threshold. Crossing it means all units get charged at higher non-subsidized rates — even the first 100 won't be free. A small reduction can save hundreds.
            </div>
          )}
          {units > 500 && (
            <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 8, background: "var(--color-background-danger, #FCEBEB)", fontSize: 13, color: "var(--color-text-danger, #A32D2D)" }}>
              Above 500 units: the free 100-unit subsidy is removed and all slabs are charged at full/near-full TNERC rates. Reducing by {units - 500} units would bring significant savings.
            </div>
          )}

          {/* Slab reference */}
          <details style={{ marginTop: 20 }}>
            <summary style={{ cursor: "pointer", fontSize: 13, color: "var(--color-text-secondary, #666)", fontWeight: 500 }}>View full slab rate reference</summary>
            <div style={{ marginTop: 8, fontSize: 12, color: "var(--color-text-secondary, #666)", lineHeight: 1.8 }}>
              <div style={{ fontWeight: 500, marginBottom: 4 }}>Consumption ≤ 500 units (subsidized)</div>
              <div>0–100: Free · 101–200: ₹2.35 · 201–400: ₹4.70 · 401–500: ₹6.30</div>
              <div style={{ fontWeight: 500, marginTop: 8, marginBottom: 4 }}>Consumption &gt; 500 units (full/near-full rates)</div>
              <div>0–100: ₹4.95 · 101–200: ₹4.95 · 201–400: ₹4.95 · 401–500: ₹6.65</div>
              <div>501–600: ₹8.40 · 601–800: ₹9.45 · 801–1000: ₹10.50 · 1000+: ₹11.55</div>
              <div style={{ marginTop: 8, fontStyle: "italic" }}>Source: TNERC Order SMT.No.6 of 2025, effective 01.07.2025. Tax: 5% electricity duty. No fixed charges for domestic.</div>
            </div>
          </details>
        </>
      )}

      {units === 0 && (
        <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--color-text-tertiary, #999)" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>⚡</div>
          <div style={{ fontSize: 14 }}>Enter your meter reading or units to see the bill breakdown</div>
        </div>
      )}
    </div>
  );
}
