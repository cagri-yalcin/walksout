const path = require("path"), text = (h) => Buffer.from(h.slice(1), "hex").toString(), hex = (s) => `x${Buffer.from(s).toString("hex")}`;
for (const line of require("fs").readFileSync(0, "utf8").trim().split("\n")) { const [base, name] = line.split(" ").map(text); console.log(hex(path.join(base, name)), hex(path.resolve(base, name))); }
