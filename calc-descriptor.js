'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "mx-ptu-calc",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "MX",
    "jurisdiction": "MX-Federal",
    "taxYear": "2025-2026",
    "effectiveFrom": "2026-02-01",
    "effectiveTo": "2027-01-31",
    "reviewDue": "2027-01-15",
    "authority": "STPS · SAT · SCJN · INEGI (LFT Art. 117–131 & LISR Art. 93 XIV)",
    "officialUrl": "https://www.sat.gob.mx/",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Mexico_City",
    "sources": [
      "S1: SAT — Participación de los Trabajadores en las Utilidades (PTU): 10% pool, 50% days + 50% wages, Art. 127 VIII cap, 15 UMA exemption (https://www.sat.gob.mx/)",
      "S2: SCJN — Constitucionalidad del Tope Máximo de PTU (Art. 127 Fracción VIII LFT) (https://www.scjn.gob.mx/)",
      "INEGI UMA: 2026 daily UMA MXN 117.31 (effective 2026-02-01); 2025 daily UMA MXN 113.14 (effective 2025-02-01)"
    ],
    "exclusions": [
      "Excludes full progressive ISR withholding tables under Art. 96 LISR or Art. 174 RLISR; reports exact 15 UMA exempt and taxable excess split."
    ],
    "assumptions": [
      "All MXN monetary values computed in integer centavos with BigInt half-up rounding (HALF_UP) and zero-drift division."
    ]
  },
  "ruleSets": [
    {
      "id": "mx-ptu-2025",
      "from": "2025-02-01",
      "toExclusive": "2026-02-01",
      "paramsRef": "mx2025"
    },
    {
      "id": "mx-ptu-2026",
      "from": "2026-02-01",
      "toExclusive": "2027-02-01",
      "paramsRef": "mx2026"
    }
  ],
  "format": {
    "currency": "MXN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "poolMode",
      "type": "enum",
      "options": [
        "ptu",
        "profit"
      ],
      "default": "ptu",
      "privacy": "public",
      "required": true
    },
    {
      "id": "poolInput",
      "type": "money",
      "min": "0",
      "max": "100000000000000",
      "default": "1800000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "companyTotalDays",
      "type": "integer",
      "min": "0",
      "max": "1000000000",
      "default": "14600",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "companyTotalWages",
      "type": "money",
      "min": "0",
      "max": "100000000000000",
      "default": "12000000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "umaYear",
      "type": "enum",
      "options": [
        "auto",
        "2026",
        "2025",
        "custom"
      ],
      "default": "auto",
      "privacy": "public",
      "required": true
    },
    {
      "id": "customUma",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "empDays",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "365",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "empWages",
      "type": "money",
      "min": "0",
      "max": "10000000000000",
      "default": "360000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "empMonthlySalary",
      "type": "money",
      "min": "0",
      "max": "1000000000000",
      "default": "30000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "threeYearAvg",
      "type": "money",
      "min": "0",
      "max": "1000000000000",
      "default": "42000.00",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "trustCapEnabled",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "highestBaseAnnualWage",
      "type": "money",
      "min": "0",
      "max": "10000000000000",
      "default": "280000.00",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "oneMonthCapEnabled",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "sample-individual-2026",
      "kind": "synthetic",
      "values": {
        "poolMode": "ptu",
        "poolInput": "1800000.00",
        "companyTotalDays": "14600",
        "companyTotalWages": "12000000.00",
        "umaYear": "2026",
        "customUma": "0",
        "empDays": "365",
        "empWages": "360000.00",
        "empMonthlySalary": "30000.00",
        "threeYearAvg": "42000.00",
        "trustCapEnabled": false,
        "highestBaseAnnualWage": "280000.00",
        "oneMonthCapEnabled": false
      }
    }
  ],
  "params": {
    "mx2025": {
      "defaultUmaYear": "2025",
      "umaRates": {
        "2025": {
          "dailyCents": "11314"
        },
        "2026": {
          "dailyCents": "11731"
        }
      },
      "profitRatePct": "10",
      "exemptUmaDays": "15",
      "trustFactorPct": "120"
    },
    "mx2026": {
      "defaultUmaYear": "2026",
      "umaRates": {
        "2025": {
          "dailyCents": "11314"
        },
        "2026": {
          "dailyCents": "11731"
        }
      },
      "profitRatePct": "10",
      "exemptUmaDays": "15",
      "trustFactorPct": "120"
    }
  },
  "nodes": [
    {
      "id": "isProfitMode",
      "op": "logic.eq",
      "args": [
        "$in.poolMode",
        {
          "literal": "profit"
        }
      ]
    },
    {
      "id": "profitTenPctCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.poolInput",
        "$p.profitRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ptuPoolCents",
      "op": "logic.if",
      "args": [
        "$n.isProfitMode",
        "$n.profitTenPctCents",
        "$in.poolInput"
      ]
    },
    {
      "id": "halfDaysPoolCents",
      "op": "math.divRound",
      "args": [
        "$n.ptuPoolCents",
        {
          "int": "2"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "halfWagesPoolCents",
      "op": "math.sub",
      "args": [
        "$n.ptuPoolCents",
        "$n.halfDaysPoolCents"
      ]
    },
    {
      "id": "checkedEmpDays",
      "op": "round.clamp",
      "args": [
        "$in.empDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "366"
      },
      "errorField": "empDays"
    },
    {
      "id": "hasHighestBase",
      "op": "logic.gt",
      "args": [
        "$in.highestBaseAnnualWage",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "applyTrustFactor",
      "op": "logic.and",
      "args": [
        "$in.trustCapEnabled",
        "$n.hasHighestBase"
      ]
    },
    {
      "id": "rawTrustMaxWageCents",
      "op": "math.mulDivRound",
      "args": [
        "$in.highestBaseAnnualWage",
        "$p.trustFactorPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trustMaxWageCents",
      "op": "logic.if",
      "args": [
        "$n.applyTrustFactor",
        "$n.rawTrustMaxWageCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasTrustMaxWage",
      "op": "logic.gt",
      "args": [
        "$n.trustMaxWageCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "clampedTrustWageCents",
      "op": "math.min",
      "args": [
        "$in.empWages",
        "$n.trustMaxWageCents"
      ]
    },
    {
      "id": "empEffectiveWageCents",
      "op": "logic.if",
      "args": [
        "$n.hasTrustMaxWage",
        "$n.clampedTrustWageCents",
        "$in.empWages"
      ]
    },
    {
      "id": "empWageExceedsTrust",
      "op": "logic.gt",
      "args": [
        "$in.empWages",
        "$n.trustMaxWageCents"
      ]
    },
    {
      "id": "trustWageCapped",
      "op": "logic.and",
      "args": [
        "$n.hasTrustMaxWage",
        "$n.empWageExceedsTrust"
      ]
    },
    {
      "id": "hasCompanyDays",
      "op": "logic.gt",
      "args": [
        "$in.companyTotalDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "empDaysExceedsCompany",
      "op": "logic.gt",
      "args": [
        "$n.checkedEmpDays",
        "$in.companyTotalDays"
      ]
    },
    {
      "id": "daysMismatch",
      "op": "logic.and",
      "args": [
        "$n.hasCompanyDays",
        "$n.empDaysExceedsCompany"
      ]
    },
    {
      "id": "hasCompanyWages",
      "op": "logic.gt",
      "args": [
        "$in.companyTotalWages",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "empWagesExceedsCompany",
      "op": "logic.gt",
      "args": [
        "$n.empEffectiveWageCents",
        "$in.companyTotalWages"
      ]
    },
    {
      "id": "wagesMismatch",
      "op": "logic.and",
      "args": [
        "$n.hasCompanyWages",
        "$n.empWagesExceedsCompany"
      ]
    },
    {
      "id": "effectiveCompanyDays",
      "op": "math.max",
      "args": [
        "$in.companyTotalDays",
        "$n.checkedEmpDays"
      ]
    },
    {
      "id": "effectiveCompanyWagesCents",
      "op": "math.max",
      "args": [
        "$in.companyTotalWages",
        "$n.empEffectiveWageCents"
      ]
    },
    {
      "id": "hasEffectiveDays",
      "op": "logic.gt",
      "args": [
        "$n.effectiveCompanyDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "canComputeDaysShare",
      "op": "logic.and",
      "args": [
        "$n.hasCompanyDays",
        "$n.hasEffectiveDays"
      ]
    },
    {
      "id": "safeCompanyDaysDen",
      "op": "logic.if",
      "args": [
        "$n.canComputeDaysShare",
        "$n.effectiveCompanyDays",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawDaysShareCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.halfDaysPoolCents",
        "$n.checkedEmpDays",
        "$n.safeCompanyDaysDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "daysShareCents",
      "op": "logic.if",
      "args": [
        "$n.canComputeDaysShare",
        "$n.rawDaysShareCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasEffectiveWages",
      "op": "logic.gt",
      "args": [
        "$n.effectiveCompanyWagesCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "canComputeWagesShare",
      "op": "logic.and",
      "args": [
        "$n.hasCompanyWages",
        "$n.hasEffectiveWages"
      ]
    },
    {
      "id": "safeCompanyWagesDen",
      "op": "logic.if",
      "args": [
        "$n.canComputeWagesShare",
        "$n.effectiveCompanyWagesCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawWagesShareCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.halfWagesPoolCents",
        "$n.empEffectiveWageCents",
        "$n.safeCompanyWagesDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "wagesShareCents",
      "op": "logic.if",
      "args": [
        "$n.canComputeWagesShare",
        "$n.rawWagesShareCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "uncappedPtuCents",
      "op": "math.add",
      "args": [
        "$n.daysShareCents",
        "$n.wagesShareCents"
      ]
    },
    {
      "id": "threeMonthsSalaryCents",
      "op": "math.mul",
      "args": [
        "$in.empMonthlySalary",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "standardCapCents",
      "op": "math.max",
      "args": [
        "$n.threeMonthsSalaryCents",
        "$in.threeYearAvg"
      ]
    },
    {
      "id": "statutoryCapCents",
      "op": "logic.if",
      "args": [
        "$in.oneMonthCapEnabled",
        "$in.empMonthlySalary",
        "$n.standardCapCents"
      ]
    },
    {
      "id": "hasCapBasis",
      "op": "logic.gt",
      "args": [
        "$n.statutoryCapCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "exceedsCap",
      "op": "logic.gt",
      "args": [
        "$n.uncappedPtuCents",
        "$n.statutoryCapCents"
      ]
    },
    {
      "id": "capApplied",
      "op": "logic.and",
      "args": [
        "$n.hasCapBasis",
        "$n.exceedsCap"
      ]
    },
    {
      "id": "finalPtuCents",
      "op": "logic.if",
      "args": [
        "$n.capApplied",
        "$n.statutoryCapCents",
        "$n.uncappedPtuCents"
      ]
    },
    {
      "id": "rawCapSavedCents",
      "op": "math.sub",
      "args": [
        "$n.uncappedPtuCents",
        "$n.finalPtuCents"
      ]
    },
    {
      "id": "capSavedCents",
      "op": "logic.if",
      "args": [
        "$n.capApplied",
        "$n.rawCapSavedCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "avgExceedsThreeMonths",
      "op": "logic.gt",
      "args": [
        "$in.threeYearAvg",
        "$n.threeMonthsSalaryCents"
      ]
    },
    {
      "id": "standardCapBasis",
      "op": "logic.if",
      "args": [
        "$n.avgExceedsThreeMonths",
        {
          "literal": "threeYearAvg"
        },
        {
          "literal": "threeMonths"
        }
      ]
    },
    {
      "id": "capBasis",
      "op": "logic.if",
      "args": [
        "$in.oneMonthCapEnabled",
        {
          "literal": "oneMonth"
        },
        "$n.standardCapBasis"
      ]
    },
    {
      "id": "isUmaAuto",
      "op": "logic.eq",
      "args": [
        "$in.umaYear",
        {
          "literal": "auto"
        }
      ]
    },
    {
      "id": "isUmaCustom",
      "op": "logic.eq",
      "args": [
        "$in.umaYear",
        {
          "literal": "custom"
        }
      ]
    },
    {
      "id": "umaLookupKeyNoAuto",
      "op": "logic.if",
      "args": [
        "$n.isUmaCustom",
        "$p.defaultUmaYear",
        "$in.umaYear"
      ]
    },
    {
      "id": "umaLookupKey",
      "op": "logic.if",
      "args": [
        "$n.isUmaAuto",
        "$p.defaultUmaYear",
        "$n.umaLookupKeyNoAuto"
      ]
    },
    {
      "id": "tableUmaDailyCents",
      "op": "lookup.exact",
      "args": [
        "$p.umaRates",
        "$n.umaLookupKey"
      ],
      "field": "dailyCents"
    },
    {
      "id": "hasCustomUma",
      "op": "logic.gt",
      "args": [
        "$in.customUma",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "useCustomUma",
      "op": "logic.and",
      "args": [
        "$n.isUmaCustom",
        "$n.hasCustomUma"
      ]
    },
    {
      "id": "umaDailyCentsRaw",
      "op": "logic.if",
      "args": [
        "$n.useCustomUma",
        "$in.customUma",
        "$n.tableUmaDailyCents"
      ]
    },
    {
      "id": "umaDailyCents",
      "op": "math.add",
      "args": [
        "$n.umaDailyCentsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "exemptLimitCents",
      "op": "math.mul",
      "args": [
        "$n.umaDailyCents",
        "$p.exemptUmaDays"
      ]
    },
    {
      "id": "exemptPtuCents",
      "op": "math.min",
      "args": [
        "$n.finalPtuCents",
        "$n.exemptLimitCents"
      ]
    },
    {
      "id": "taxablePtuCents",
      "op": "math.sub",
      "args": [
        "$n.finalPtuCents",
        "$n.exemptPtuCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "ptuPoolCents",
      "ref": "$n.ptuPoolCents",
      "type": "money"
    },
    {
      "id": "halfDaysPoolCents",
      "ref": "$n.halfDaysPoolCents",
      "type": "money"
    },
    {
      "id": "halfWagesPoolCents",
      "ref": "$n.halfWagesPoolCents",
      "type": "money"
    },
    {
      "id": "daysShareCents",
      "ref": "$n.daysShareCents",
      "type": "money"
    },
    {
      "id": "wagesShareCents",
      "ref": "$n.wagesShareCents",
      "type": "money"
    },
    {
      "id": "uncappedPtuCents",
      "ref": "$n.uncappedPtuCents",
      "type": "money"
    },
    {
      "id": "threeMonthsSalaryCents",
      "ref": "$n.threeMonthsSalaryCents",
      "type": "money"
    },
    {
      "id": "statutoryCapCents",
      "ref": "$n.statutoryCapCents",
      "type": "money"
    },
    {
      "id": "hasCapBasis",
      "ref": "$n.hasCapBasis",
      "type": "boolean"
    },
    {
      "id": "capApplied",
      "ref": "$n.capApplied",
      "type": "boolean"
    },
    {
      "id": "capBasis",
      "ref": "$n.capBasis",
      "type": "text"
    },
    {
      "id": "finalPtuCents",
      "ref": "$n.finalPtuCents",
      "type": "money"
    },
    {
      "id": "capSavedCents",
      "ref": "$n.capSavedCents",
      "type": "money"
    },
    {
      "id": "umaDailyCents",
      "ref": "$n.umaDailyCents",
      "type": "money"
    },
    {
      "id": "exemptLimitCents",
      "ref": "$n.exemptLimitCents",
      "type": "money"
    },
    {
      "id": "exemptPtuCents",
      "ref": "$n.exemptPtuCents",
      "type": "money"
    },
    {
      "id": "taxablePtuCents",
      "ref": "$n.taxablePtuCents",
      "type": "money"
    },
    {
      "id": "empEffectiveWageCents",
      "ref": "$n.empEffectiveWageCents",
      "type": "money"
    },
    {
      "id": "trustWageCapped",
      "ref": "$n.trustWageCapped",
      "type": "boolean"
    },
    {
      "id": "trustMaxWageCents",
      "ref": "$n.trustMaxWageCents",
      "type": "money"
    },
    {
      "id": "daysMismatch",
      "ref": "$n.daysMismatch",
      "type": "boolean"
    },
    {
      "id": "wagesMismatch",
      "ref": "$n.wagesMismatch",
      "type": "boolean"
    },
    {
      "id": "effectiveCompanyDays",
      "ref": "$n.effectiveCompanyDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "effectiveCompanyWagesCents",
      "ref": "$n.effectiveCompanyWagesCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "finalPtuCents",
          "exemptPtuCents",
          "taxablePtuCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "MX-PTU-LAWSPEC-01",
      "MX-PTU-LAWSPEC-02",
      "MX-PTU-LAWSPEC-03",
      "MX-PTU-LAWSPEC-04",
      "MX-PTU-LAWSPEC-05",
      "MX-PTU-UMA-2025-RULESET",
      "MX-PTU-ODD-POOL-TRUST-1MO",
      "MX-PTU-DEFAULT-SAMPLE"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
