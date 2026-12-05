"""Buat fixture validasi regresi linier sederhana dari scikit-learn.

Hasilnya tests/fixtures/regresi-sklearn.json, dibaca tests/regresi.test.mjs.
Tiap kasus menyimpan x, y, lalu hasil LinearRegression (intercept, coef) dan
metrik sklearn (MAE, MSE, RMSE, R²) untuk garis terbaik. Kasus "garis-tetap"
memakai garis yang ditentukan sendiri (seperti garis yang digeser mahasiswa di
widget), supaya metrik juga dicek untuk garis yang bukan least squares.

Jalankan dari root repo (butuh uv, tidak mengubah Python global):

    npm run fixture:regresi
"""

from __future__ import annotations

import csv
import json
from pathlib import Path

import numpy as np
import sklearn
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

ROOT = Path(__file__).resolve().parent.parent

SUHU_X = [24, 22, 21, 20, 22, 19, 20, 23, 24, 25]
SUHU_Y = [10, 5, 6, 3, 6, 4, 5, 9, 11, 13]
SUHU_Y_OUTLIER = SUHU_Y.copy()
SUHU_Y_OUTLIER[2] = 14


def tiket():
    with open(ROOT / "public" / "data" / "tiket-helpdesk.csv", encoding="utf8") as f:
        rows = list(csv.DictReader(f))
    return [float(r["Antrean"]) for r in rows], [float(r["Durasi"]) for r in rows]


def metr(y, yhat):
    return {
        "mae": mean_absolute_error(y, yhat),
        "mse": mean_squared_error(y, yhat),
        "rmse": float(np.sqrt(mean_squared_error(y, yhat))),
        "r2": r2_score(y, yhat),
    }


def case(name, x, y, line=None):
    X = np.asarray(x, dtype=float).reshape(-1, 1)
    yy = np.asarray(y, dtype=float)
    m = LinearRegression().fit(X, yy)
    out = {"name": name, "x": list(map(float, x)), "y": list(map(float, y)),
           "fit": {"a": float(m.intercept_), "b": float(m.coef_[0])},
           "best": metr(yy, m.predict(X))}
    if line:
        out["line"] = line
        out["lineMetrics"] = metr(yy, line["a"] + line["b"] * X[:, 0])
    return out


tx, ty = tiket()
CASES = [
    case("slide-suhu", SUHU_X, SUHU_Y, {"a": 7.2, "b": 0.0}),  # tebak rata-rata: R² = 0
    case("slide-suhu-outlier", SUHU_X, SUHU_Y_OUTLIER, {"a": -20.0, "b": 1.2}),
    case("tiket-antrean", tx, ty, {"a": 3.0, "b": 0.5}),
]

out = ROOT / "tests" / "fixtures" / "regresi-sklearn.json"
out.write_text(json.dumps({"sklearn": sklearn.__version__, "cases": CASES}, indent=1), encoding="utf8")
print("ok", out, "sklearn", sklearn.__version__)
