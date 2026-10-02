const terrainChangeData = {
    "Ahmednagar": {
        forest2014: 12,
        forest2024: 9,
        urban2014: 13,
        urban2024: 22,
        agriculture2014: 59,
        agriculture2024: 52,
        barren2014: 16,
        barren2024: 17,
        impact: "Medium",
        summary: "Ahmednagar shows moderate urban growth and reduction in agricultural land."
    },

    "Akola": {
        forest2014: 10,
        forest2024: 8,
        urban2014: 12,
        urban2024: 20,
        agriculture2014: 63,
        agriculture2024: 56,
        barren2014: 15,
        barren2024: 16,
        impact: "Medium",
        summary: "Akola shows medium terrain change due to settlement expansion and agricultural land-use changes."
    },

    "Amravati": {
        forest2014: 24,
        forest2024: 20,
        urban2014: 13,
        urban2024: 21,
        agriculture2014: 50,
        agriculture2024: 46,
        barren2014: 13,
        barren2024: 13,
        impact: "Medium",
        summary: "Amravati shows moderate urban growth along with slight forest and agriculture reduction."
    },

    "Aurangabad": {
        forest2014: 14,
        forest2024: 11,
        urban2014: 18,
        urban2024: 29,
        agriculture2014: 54,
        agriculture2024: 46,
        barren2014: 14,
        barren2024: 14,
        impact: "High",
        summary: "Aurangabad shows high urban expansion and reduction in agricultural land."
    },

    "Chhatrapati Sambhajinagar": {
        forest2014: 14,
        forest2024: 11,
        urban2014: 18,
        urban2024: 29,
        agriculture2014: 54,
        agriculture2024: 46,
        barren2014: 14,
        barren2024: 14,
        impact: "High",
        summary: "Chhatrapati Sambhajinagar shows high urban expansion and reduction in agricultural land."
    },

    "Beed": {
        forest2014: 8,
        forest2024: 6,
        urban2014: 11,
        urban2024: 18,
        agriculture2014: 62,
        agriculture2024: 54,
        barren2014: 19,
        barren2024: 22,
        impact: "Medium",
        summary: "Beed shows moderate terrain change with agricultural decline and dry barren land increase."
    },

    "Bhandara": {
        forest2014: 28,
        forest2024: 25,
        urban2014: 8,
        urban2024: 14,
        agriculture2014: 55,
        agriculture2024: 52,
        barren2014: 9,
        barren2024: 9,
        impact: "Low",
        summary: "Bhandara shows low terrain change with agriculture and forest remaining dominant."
    },

    "Buldhana": {
        forest2014: 13,
        forest2024: 10,
        urban2014: 11,
        urban2024: 18,
        agriculture2014: 61,
        agriculture2024: 56,
        barren2014: 15,
        barren2024: 16,
        impact: "Medium",
        summary: "Buldhana shows moderate changes due to settlement growth and agricultural land-use shift."
    },

    "Chandrapur": {
        forest2014: 38,
        forest2024: 32,
        urban2014: 13,
        urban2024: 22,
        agriculture2014: 35,
        agriculture2024: 31,
        barren2014: 14,
        barren2024: 15,
        impact: "High",
        summary: "Chandrapur shows high terrain impact due to mining, industrial activity, and forest change."
    },

    "Dhule": {
        forest2014: 16,
        forest2024: 13,
        urban2014: 12,
        urban2024: 20,
        agriculture2014: 55,
        agriculture2024: 49,
        barren2014: 17,
        barren2024: 18,
        impact: "Medium",
        summary: "Dhule shows moderate terrain change with urban expansion and dry land variation."
    },

    "Gadchiroli": {
        forest2014: 68,
        forest2024: 64,
        urban2014: 5,
        urban2024: 8,
        agriculture2014: 21,
        agriculture2024: 21,
        barren2014: 6,
        barren2024: 7,
        impact: "Low",
        summary: "Gadchiroli remains largely forest-dominated with comparatively low urban growth."
    },

    "Gondia": {
        forest2014: 34,
        forest2024: 31,
        urban2014: 7,
        urban2024: 12,
        agriculture2014: 51,
        agriculture2024: 49,
        barren2014: 8,
        barren2024: 8,
        impact: "Low",
        summary: "Gondia shows low terrain change with small settlement growth and stable agricultural land."
    },

    "Hingoli": {
        forest2014: 9,
        forest2024: 7,
        urban2014: 9,
        urban2024: 15,
        agriculture2014: 67,
        agriculture2024: 61,
        barren2014: 15,
        barren2024: 17,
        impact: "Medium",
        summary: "Hingoli shows moderate change mainly due to agriculture and settlement pattern changes."
    },

    "Jalgaon": {
        forest2014: 12,
        forest2024: 9,
        urban2014: 14,
        urban2024: 23,
        agriculture2014: 60,
        agriculture2024: 53,
        barren2014: 14,
        barren2024: 15,
        impact: "Medium",
        summary: "Jalgaon shows visible urban growth and agricultural land-use changes."
    },

    "Jalna": {
        forest2014: 8,
        forest2024: 6,
        urban2014: 12,
        urban2024: 19,
        agriculture2014: 65,
        agriculture2024: 58,
        barren2014: 15,
        barren2024: 17,
        impact: "Medium",
        summary: "Jalna shows moderate terrain change due to expanding settlements and farming shifts."
    },

    "Kolhapur": {
        forest2014: 25,
        forest2024: 22,
        urban2014: 14,
        urban2024: 22,
        agriculture2014: 51,
        agriculture2024: 45,
        barren2014: 10,
        barren2024: 11,
        impact: "Medium",
        summary: "Kolhapur shows medium terrain change with growth in built-up area and changes in agriculture."
    },

    "Latur": {
        forest2014: 8,
        forest2024: 6,
        urban2014: 12,
        urban2024: 20,
        agriculture2014: 61,
        agriculture2024: 52,
        barren2014: 19,
        barren2024: 22,
        impact: "High",
        summary: "Latur shows agricultural reduction and barren land increase due to drought-prone terrain."
    },

    "Mumbai": {
        forest2014: 8,
        forest2024: 5,
        urban2014: 78,
        urban2024: 88,
        agriculture2014: 2,
        agriculture2024: 1,
        barren2014: 12,
        barren2024: 6,
        impact: "Very High",
        summary: "Mumbai has very high urban land coverage with very limited agriculture and natural terrain remaining."
    },

    "Mumbai City": {
        forest2014: 5,
        forest2024: 3,
        urban2014: 85,
        urban2024: 92,
        agriculture2014: 1,
        agriculture2024: 0,
        barren2014: 9,
        barren2024: 5,
        impact: "Very High",
        summary: "Mumbai City shows extremely high urban land coverage with very little natural terrain remaining."
    },

    "Mumbai Suburban": {
        forest2014: 10,
        forest2024: 7,
        urban2014: 72,
        urban2024: 84,
        agriculture2014: 3,
        agriculture2024: 1,
        barren2014: 15,
        barren2024: 8,
        impact: "Very High",
        summary: "Mumbai Suburban shows very high urban expansion and reduction in open land."
    },

    "Nagpur": {
        forest2014: 24,
        forest2024: 20,
        urban2014: 20,
        urban2024: 31,
        agriculture2014: 42,
        agriculture2024: 36,
        barren2014: 14,
        barren2024: 13,
        impact: "High",
        summary: "Nagpur shows high urban growth along with reduction in agricultural and forest areas."
    },

    "Nanded": {
        forest2014: 13,
        forest2024: 10,
        urban2014: 13,
        urban2024: 21,
        agriculture2014: 59,
        agriculture2024: 53,
        barren2014: 15,
        barren2024: 16,
        impact: "Medium",
        summary: "Nanded shows medium terrain change with settlement growth and agricultural shifts."
    },

    "Nandurbar": {
        forest2014: 35,
        forest2024: 31,
        urban2014: 7,
        urban2024: 11,
        agriculture2014: 44,
        agriculture2024: 42,
        barren2014: 14,
        barren2024: 16,
        impact: "Low",
        summary: "Nandurbar shows relatively low change with some forest and agricultural variation."
    },

    "Nashik": {
        forest2014: 26,
        forest2024: 22,
        urban2014: 16,
        urban2024: 27,
        agriculture2014: 47,
        agriculture2024: 40,
        barren2014: 11,
        barren2024: 11,
        impact: "High",
        summary: "Nashik shows increasing urban and industrial development with visible agricultural land-use change."
    },

    "Osmanabad": {
        forest2014: 7,
        forest2024: 5,
        urban2014: 10,
        urban2024: 17,
        agriculture2014: 64,
        agriculture2024: 56,
        barren2014: 19,
        barren2024: 22,
        impact: "Medium",
        summary: "Osmanabad shows moderate terrain change mainly due to dry land increase and agricultural change."
    },

    "Dharashiv": {
        forest2014: 7,
        forest2024: 5,
        urban2014: 10,
        urban2024: 17,
        agriculture2014: 64,
        agriculture2024: 56,
        barren2014: 19,
        barren2024: 22,
        impact: "Medium",
        summary: "Dharashiv shows moderate terrain change mainly due to dry land increase and agricultural change."
    },

    "Palghar": {
        forest2014: 34,
        forest2024: 29,
        urban2014: 15,
        urban2024: 26,
        agriculture2014: 39,
        agriculture2024: 34,
        barren2014: 12,
        barren2024: 11,
        impact: "High",
        summary: "Palghar shows high land-use change because of coastal development and urban growth."
    },

    "Parbhani": {
        forest2014: 8,
        forest2024: 6,
        urban2014: 10,
        urban2024: 17,
        agriculture2014: 67,
        agriculture2024: 60,
        barren2014: 15,
        barren2024: 17,
        impact: "Medium",
        summary: "Parbhani shows medium change with agricultural and settlement expansion."
    },

    "Pune": {
        forest2014: 18,
        forest2024: 14,
        urban2014: 22,
        urban2024: 36,
        agriculture2014: 48,
        agriculture2024: 38,
        barren2014: 12,
        barren2024: 12,
        impact: "Very High",
        summary: "Pune shows very high terrain change due to rapid urbanization, infrastructure growth, and reduction in agricultural land."
    },

    "Raigad": {
        forest2014: 36,
        forest2024: 31,
        urban2014: 14,
        urban2024: 25,
        agriculture2014: 38,
        agriculture2024: 32,
        barren2014: 12,
        barren2024: 12,
        impact: "High",
        summary: "Raigad shows high terrain change due to coastal development, industry, and urban growth."
    },

    "Ratnagiri": {
        forest2014: 43,
        forest2024: 39,
        urban2014: 8,
        urban2024: 14,
        agriculture2014: 39,
        agriculture2024: 36,
        barren2014: 10,
        barren2024: 11,
        impact: "Medium",
        summary: "Ratnagiri shows moderate terrain change with coastal and hilly region development."
    },

    "Sangli": {
        forest2014: 10,
        forest2024: 8,
        urban2014: 13,
        urban2024: 21,
        agriculture2014: 64,
        agriculture2024: 57,
        barren2014: 13,
        barren2024: 14,
        impact: "Medium",
        summary: "Sangli shows moderate terrain change with agricultural land-use variation."
    },

    "Satara": {
        forest2014: 28,
        forest2024: 25,
        urban2014: 12,
        urban2024: 19,
        agriculture2014: 49,
        agriculture2024: 44,
        barren2014: 11,
        barren2024: 12,
        impact: "Medium",
        summary: "Satara shows moderate changes in agriculture and settlement growth."
    },

    "Sindhudurg": {
        forest2014: 50,
        forest2024: 46,
        urban2014: 6,
        urban2024: 10,
        agriculture2014: 35,
        agriculture2024: 34,
        barren2014: 9,
        barren2024: 10,
        impact: "Low",
        summary: "Sindhudurg shows low terrain change with forest and coastal land remaining important."
    },

    "Solapur": {
        forest2014: 9,
        forest2024: 7,
        urban2014: 14,
        urban2024: 23,
        agriculture2014: 58,
        agriculture2024: 49,
        barren2014: 19,
        barren2024: 21,
        impact: "High",
        summary: "Solapur shows high terrain change because of dry land increase and urban growth."
    },

    "Thane": {
        forest2014: 30,
        forest2024: 24,
        urban2014: 28,
        urban2024: 43,
        agriculture2014: 30,
        agriculture2024: 22,
        barren2014: 12,
        barren2024: 11,
        impact: "Very High",
        summary: "Thane shows very high terrain change due to rapid urban and industrial expansion."
    },

    "Wardha": {
        forest2014: 13,
        forest2024: 10,
        urban2014: 12,
        urban2024: 19,
        agriculture2014: 62,
        agriculture2024: 56,
        barren2014: 13,
        barren2024: 15,
        impact: "Medium",
        summary: "Wardha shows moderate terrain change because of agriculture and settlement growth."
    },

    "Washim": {
        forest2014: 9,
        forest2024: 7,
        urban2014: 9,
        urban2024: 15,
        agriculture2014: 68,
        agriculture2024: 62,
        barren2014: 14,
        barren2024: 16,
        impact: "Medium",
        summary: "Washim shows moderate changes in agricultural land and settlement growth."
    },

    "Yavatmal": {
        forest2014: 18,
        forest2024: 15,
        urban2014: 11,
        urban2024: 18,
        agriculture2014: 56,
        agriculture2024: 50,
        barren2014: 15,
        barren2024: 17,
        impact: "Medium",
        summary: "Yavatmal shows medium terrain change with dry land and agriculture-related shifts."
    }
};