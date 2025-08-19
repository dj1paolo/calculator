import { useState } from "react";
import "./Calculator.css"; // or "./Calculator.css" if you moved it

type Prev = "num" | "op" | "dec" | "eq";

export default function App() {
  const [display, setDisplay] = useState("0");   // what #display shows
  const [expr, setExpr] = useState("");          // internal expression string
  const [prev, setPrev] = useState<Prev>("num");

  const lastNumber = (s: string) => {
    // returns the substring after the last operator
    const parts = s.split(/([+\-*/])/);
    // collect tail until encountering an operator from the end
    let acc = "";
    for (let i = parts.length - 1; i >= 0; i--) {
      const t = parts[i];
      if (t === "" ) continue;
      if (/^[+\-*/]$/.test(t)) break;
      acc = t + acc;
    }
    return acc;
  };

  const append = (s: string) => setExpr((e) => e + s);

  const handleClear = () => {
    setDisplay("0");
    setExpr("");
    setPrev("num");
  };

  const handleNumber = (n: string) => {
    if (prev === "eq") {
      // start a fresh calc after equals
      setDisplay(n);
      setExpr(n);
      setPrev("num");
      return;
    }

    // get current number to avoid leading zeros like 0002
    const curr = lastNumber(expr);
    if (curr === "0" && n !== "0" && prev !== "dec") {
      // replace that single leading 0 in the current segment
      setExpr((e) => e.replace(/(?:^|[+\-*/])0(?![\d.])/g, (m) => m.slice(0, -1)) + n);
      setDisplay((d) => (prev === "op" ? n : d === "0" ? n : d + n));
    } else {
      append(n);
      setDisplay((d) => (prev === "op" ? n : d === "0" ? n : d + n));
    }
    setPrev("num");
  };

  const handleDecimal = () => {
    if (prev === "eq") {
      setDisplay("0.");
      setExpr("0.");
      setPrev("dec");
      return;
    }
    const curr = lastNumber(expr);
    if (curr.includes(".")) return; // already has a decimal

    if (prev === "op" || expr === "") {
      append("0.");
      setDisplay("0.");
    } else {
      append(".");
      setDisplay((d) => (d.includes(".") ? d : d + "."));
    }
    setPrev("dec");
  };

  const handleOperator = (op: string) => {
    if (prev === "eq") {
      // continue from result
      setExpr(display + op);
      setPrev("op");
      return;
    }

    if (expr === "" && op !== "-") {
      // starting with op other than minus makes no sense; ignore
      return;
    }

    if (/[-+*/]$/.test(expr)) {
      // currently ends with operator(s)
      if (op === "-" && !/[-+*/]-$/.test(expr)) {
        // allow a negative sign once (e.g., "5 * -")
        append("-");
      } else {
        // collapse any trailing operators to the last one entered
        setExpr((e) => e.replace(/[-+*/]+$/, op));
      }
    } else {
      append(op);
    }
    setPrev("op");
    // keep display as-is (FCC is fine with that)
  };

  const handleEquals = () => {
    if (expr === "") return;
    // trim trailing operators
    let e = expr.replace(/[-+*/]+$/, "");
    if (e === "" || /^[+\-*/]$/.test(e)) return;

    try {
      // eslint-disable-next-line no-eval
      let val = eval(e);
      // round to avoid float noise (e.g., 0.1+0.2)
      if (typeof val === "number") {
        val = Math.round(val * 1e12) / 1e12;
      }
      const out = String(val);
      setDisplay(out);
      setExpr(out);   // continue chaining from result
      setPrev("eq");
    } catch {
      setDisplay("Error");
      setExpr("");
      setPrev("eq");
    }
  };

  return (
    <div id="calculator">
      <div id="display">{display}</div>

      <div className="buttons">
        <button id="clear" onClick={handleClear}>AC</button>
        <button id="divide" onClick={() => handleOperator("/")}>/</button>
        <button id="multiply" onClick={() => handleOperator("*")}>*</button>

        <button id="seven" onClick={() => handleNumber("7")}>7</button>
        <button id="eight" onClick={() => handleNumber("8")}>8</button>
        <button id="nine" onClick={() => handleNumber("9")}>9</button>
        <button id="subtract" onClick={() => handleOperator("-")}>-</button>

        <button id="four" onClick={() => handleNumber("4")}>4</button>
        <button id="five" onClick={() => handleNumber("5")}>5</button>
        <button id="six" onClick={() => handleNumber("6")}>6</button>
        <button id="add" onClick={() => handleOperator("+")}>+</button>

        <button id="one" onClick={() => handleNumber("1")}>1</button>
        <button id="two" onClick={() => handleNumber("2")}>2</button>
        <button id="three" onClick={() => handleNumber("3")}>3</button>
        <button id="equals" onClick={handleEquals}>=</button>

        <button id="zero" onClick={() => handleNumber("0")}>0</button>
        <button id="decimal" onClick={handleDecimal}>.</button>
      </div>
    </div>
  );
}
